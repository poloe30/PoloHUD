"""Prepare PoloHUD on the player's computer using verified upstream wheels."""
from contextlib import contextmanager
import hashlib
import io
import json
import msvcrt
from pathlib import Path, PurePosixPath
import shutil
import stat
import sys
import time
import urllib.request
from urllib.parse import urlsplit
import uuid
import zipfile

RUNTIME = Path(__file__).resolve().parent
LOCK_HASH = '8f7edf231d2eae1e42e99445a598d680ab2a6e82e108def895d2ca167b19dfd0'
HOST = 'files.pythonhosted.org'


def message(text):
    print(text, flush=True)


def sha256(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256')


def check_path(path):
    if path.is_symlink() or path.is_junction() or path.resolve() != path:
        raise ValueError(f'Invalid component path: {path.name}')


def safe_directory(path):
    check_path(path)
    path.mkdir(exist_ok=True)
    return path


@contextmanager
def setup_lock():
    path = RUNTIME / 'setup.lock'
    check_path(path)
    with path.open('a+b') as handle:
        deadline = time.monotonic() + 900
        waiting = False
        while True:
            handle.seek(0)
            try:
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
                break
            except OSError as error:
                if time.monotonic() >= deadline:
                    raise TimeoutError('Another setup is still running') from error
                if not waiting:
                    message('正在等待另一个窗口准备组件… Waiting for setup in another window…')
                    waiting = True
                time.sleep(1)
        try:
            yield
        finally:
            handle.seek(0)
            msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)


class RejectRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise ValueError('Unexpected download redirect')


def fetch(name, package):
    url = urlsplit(package['url'])
    if (url.scheme != 'https' or url.netloc != HOST or url.query or url.fragment
            or url.path.split('/')[-1] != package['filename']):
        raise ValueError('Invalid upstream address')
    expected_size = package['size']
    opener = urllib.request.build_opener(RejectRedirect())
    request = urllib.request.Request(package['url'], headers={'User-Agent': 'PoloHUD-setup/36'})
    for attempt in range(1, 4):
        try:
            wheel = io.BytesIO()
            digest = hashlib.sha256()
            with opener.open(request, timeout=35) as response:
                next_percent = 20
                while block := response.read(512 * 1024):
                    if wheel.tell() + len(block) > expected_size:
                        raise ValueError('Download exceeded expected size')
                    wheel.write(block)
                    digest.update(block)
                    if wheel.tell() * 100 >= next_percent * expected_size:
                        message(f'    {name}  {next_percent}%')
                        next_percent += 20
            if wheel.tell() < expected_size:
                raise OSError('Incomplete download')
            if digest.hexdigest() != package['sha256']:
                raise ValueError(f'SHA-256 verification failed for {name}')
            wheel.seek(0)
            return wheel
        except OSError:
            if attempt >= 3:
                raise
            message(f'网络中断，正在重试… Retrying {name} ({attempt + 1}/3)')
            time.sleep(2 ** attempt)


def verify_folder(path, package):
    check_path(path)
    if not path.exists():
        return False
    entries = []
    for file in path.rglob('*'):
        check_path(file)
        if file.is_file():
            entries.append((file.relative_to(path).as_posix(), sha256(file).digest()))
    digest = hashlib.sha256()
    for filename, file_hash in sorted(entries):
        digest.update(filename.encode('utf-8') + b'\0' + file_hash)
    if len(entries) != package['file_count'] or digest.hexdigest() != package['tree_sha256']:
        raise ValueError(f'Component files changed: {path.name}')
    return True


def installed_file(path, expected_hash):
    check_path(path)
    if not path.exists():
        return False
    if not path.is_file() or sha256(path).hexdigest() != expected_hash:
        raise ValueError(f'Component file changed: {path.name}')
    return True


def ffmpeg_files(package):
    return [
        (RUNTIME / 'imageio-ffmpeg-LICENSE.txt', package['licence'], package['licence_sha256']),
        (RUNTIME / 'ffmpeg.exe', package['exe'], package['exe_sha256']),
    ]


def install_ffmpeg(archive, package):
    for destination, member, expected_hash in ffmpeg_files(package):
        if installed_file(destination, expected_hash):
            continue
        stage = RUNTIME / (uuid.uuid4().hex + '.part')
        with archive.open(member) as source, stage.open('xb') as target:
            shutil.copyfileobj(source, target)
        if not installed_file(stage, expected_hash):
            raise ValueError('Incomplete FFmpeg installation')
        stage.rename(destination)


def install_library(archive, package, destination):
    # Extract to a private sibling first. A cancelled installation never becomes importable.
    stage = destination.parent / (uuid.uuid4().hex + '.part')
    stage.mkdir()
    for member in archive.infolist():
        if member.is_dir():
            continue
        # Exclude unused ImageMath code (GHSA-rr9w-vmjp-9cg9) and the OpenCV video plugin.
        if member.filename.startswith(('PIL/_imagingmath.', 'PIL/ImageMath.', 'cv2/opencv_videoio_ffmpeg')):
            continue
        relative = PurePosixPath(member.filename)
        if (relative.is_absolute() or '..' in relative.parts or ':' in member.filename
                or '\\' in member.filename or stat.S_ISLNK(member.external_attr >> 16)):
            raise ValueError('Invalid archive path')
        path = stage / relative
        if not path.resolve().is_relative_to(stage):
            raise ValueError('Unexpected output path')
        path.parent.mkdir(exist_ok=True, parents=True)
        with archive.open(member) as source, path.open('xb') as target:
            shutil.copyfileobj(source, target)
    if not verify_folder(stage, package):
        raise ValueError('Incomplete component installation')
    stage.rename(destination)


def setup(offline):
    lock = (RUNTIME / 'bootstrap-lock.json').read_text(encoding='utf-8')
    if hashlib.sha256(lock.encode('utf-8')).hexdigest() != LOCK_HASH:
        raise ValueError('Unexpected dependency lock')
    packages = json.loads(lock)
    with setup_lock():
        vendor = safe_directory(RUNTIME / 'vendor')
        message('PoloHUD 36  ·  正在核验本地组件  Checking local components')
        pending = []
        for name, package in packages.items():
            if name == 'imageio-ffmpeg':
                ready = all(installed_file(path, digest) for path, _, digest in ffmpeg_files(package))
            else:
                ready = verify_folder(vendor / name, package)
            if not ready:
                pending.append(name)
        if not pending:
            return
        if offline:
            raise ValueError('Some components are missing. Run once online.')
        megabytes = sum(packages[name]['size'] for name in pending) / 1_000_000
        message(f'首次使用，正在从 PyPI 获取组件  Downloading from PyPI ({megabytes:.1f} MB)')
        message('只下载运行组件，视频保留在本机。 Your media stays on this computer.')
        for number, name in enumerate(pending, 1):
            package = packages[name]
            message(f'[{number}/{len(pending)}]  {name} {package["version"]}')
            with fetch(name, package) as data, zipfile.ZipFile(data) as archive:
                message('    SHA-256 通过  Verified')
                if name == 'imageio-ffmpeg':
                    install_ffmpeg(archive, package)
                else:
                    install_library(archive, package, vendor / name)
        message('准备完成，以后可以离线使用。 Ready for offline use.')


if __name__ == '__main__':
    try:
        setup('--offline' in sys.argv[1:])
    except (ValueError, OSError, KeyError, zipfile.BadZipFile) as exc:
        message(f'准备中止  Setup stopped  ·  {exc}')
        message('检查网络和文件夹写入权限，再次双击开始使用即可重试。')
        message('Check your connection and folder permissions, then run the launcher again.')
        message('校验失败请重新解压至新目录。 If verification failed, extract a fresh copy.')
        sys.exit(1)
