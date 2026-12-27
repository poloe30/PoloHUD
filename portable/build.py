"""Build the Windows x64 offline edition from pinned upstream archives.

Requires Python 3.11+ on the build computer. No site packages are needed.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import sys
import urllib.request
import zipfile

HERE = Path(__file__).resolve().parent


def digest(file):
    with file.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def acquire(cache, package):
    """Only cache an archive whose bytes match its reviewed lock entry."""
    target = cache / package['filename']
    if target.parent.resolve() != cache:
        raise ValueError('Invalid archive path')
    if not target.exists():
        request = urllib.request.Request(package['url'], headers={'User-Agent': 'PoloHUD-build/35'})
        with urllib.request.urlopen(request, timeout=90) as response:
            data = response.read(200_000_001)
        if len(data) > 200_000_000 or hashlib.sha256(data).hexdigest() != package['sha256']:
            raise ValueError(f'Unexpected bytes for {target.name}')
        with target.open('xb') as output:
            output.write(data)
    if digest(target) != package['sha256']:
        raise ValueError(f'Unexpected digest for {target}')
    return target


def unpack(archive, target):
    """Install unmodified CPython files and pure-layout wheels; never execute setup hooks."""
    with zipfile.ZipFile(archive) as bundle:
        for member in bundle.infolist():
            if member.is_dir():
                continue
            relative = PurePosixPath(member.filename)
            if any(part.endswith('.data') for part in relative.parts):
                raise ValueError(f'Wheel requires an installation scheme: {archive}')
            destination = (target / relative).resolve()
            if not destination.is_relative_to(target) or ':' in member.filename:
                raise ValueError('Invalid archive member')
            # Unused ImageMath native code carries GHSA-rr9w-vmjp-9cg9.
            # This app uses direct image and text compositing only.
            if member.filename.startswith(('PIL/_imagingmath.', 'PIL/ImageMath.')):
                continue
            if member.filename.startswith('cv2/opencv_videoio_ffmpeg'):
                continue
            if member.filename == 'python314._pth':
                continue
            destination.parent.mkdir(parents=True, exist_ok=True)
            with bundle.open(member) as source, destination.open('xb') as output:
                shutil.copyfileobj(source, output)


def runtime(folder, cache):
    packages = json.loads((HERE / 'packages.json').read_text(encoding='utf-8'))
    cache.mkdir(exist_ok=True, parents=True)
    folder.mkdir(parents=True, exist_ok=False)
    libraries = folder / 'Lib/site-packages'
    for name, package in packages.items():
        print(f'Checking {name} {package["version"]}', flush=True)
        archive = acquire(cache, package)
        if name == 'python':
            unpack(archive, folder)
        elif name == 'imageio-ffmpeg':
            with zipfile.ZipFile(archive) as bundle:
                binary, = [p for p in bundle.namelist() if p.endswith('.exe')]
                licence, = [p for p in bundle.namelist() if p.endswith('/licenses/LICENSE')]
                with bundle.open(binary) as source, (folder / 'ffmpeg.exe').open('xb') as output:
                    shutil.copyfileobj(source, output)
                (folder / 'imageio-ffmpeg-LICENSE.txt').write_bytes(bundle.read(licence))
        else:
            unpack(archive, libraries)
    # Keep user / system packages and the working directory off sys.path.
    (folder / 'python314._pth').write_bytes(b'python314.zip\r\n.\r\nLib\\site-packages\r\n')
    shutil.copyfile(HERE / 'packages.json', folder / 'packages.json')
    if digest(folder / 'ffmpeg.exe') != '3256173f3f8bffd7df12227c68adf68025edb1832273a9530688a7bb1ed8edec':
        raise RuntimeError('The FFmpeg executable does not match its upstream release digest')
    verify_runtime(folder)


def verify_runtime(folder):
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith('PYTHON')}
    env['PATH'] = str(folder) + os.pathsep + str(Path(env['SYSTEMROOT']) / 'System32')
    check = """
from pathlib import Path
import sys
import av, cv2, numpy, PIL.Image, PIL.ImageFont
base = Path(sys.executable).parent
assert sys.flags.isolated and sys.flags.no_user_site and sys.flags.no_site
import importlib.util
assert importlib.util.find_spec('PIL._imagingmath') is None
assert all(Path(item).resolve().is_relative_to(base) for item in sys.path)
assert all(Path(module.__file__).resolve().is_relative_to(base) for module in (av, cv2, numpy, PIL.Image))
for codec in ['libx264', 'prores_ks', 'aac']:
    assert av.codec.Codec(codec, 'w').is_encoder
print(sys.version, av.__version__, cv2.__version__, numpy.__version__, PIL.__version__)
"""
    subprocess.run([folder / 'python.exe', '-I', '-B', '-X', 'utf8', '-c', check], check=True, env=env)
    info = subprocess.check_output([folder / 'ffmpeg.exe', '-version'], env=env, text=True)
    print(info.splitlines()[0])
    if '--enable-nonfree' in info:
        raise RuntimeError('FFmpeg is not redistributable')
    (folder / 'FFmpeg-build.txt').write_text(info, encoding='utf-8')

def launcher(action):
    """The child process uses only app-local interpreters and Windows system tools."""
    lines = [
        '@echo off',
        'setlocal EnableExtensions DisableDelayedExpansion',
        '"%SystemRoot%\\System32\\chcp.com" 65001 >nul',
        'pushd "%~dp0" || exit /b 1',
        'set "PATH=%~dp0runtime;%SystemRoot%\\System32;%SystemRoot%"',
        'set "POLO_PORTABLE=1"',
        'set "PYTHONPATH="',
        'set "PYTHONHOME="',
        'set "NoDefaultCurrentDirectoryInExePath=1"',
        f'"%~dp0runtime\\python.exe" -I -B -X utf8 "%~dp0desktop.py" {action} %*',
        'set "RESULT=%ERRORLEVEL%"',
        'popd',
        'if not defined POLO_BATCH if not "%RESULT%"=="0" pause',
        'exit /b %RESULT%',
    ]
    return ('\r\n'.join(lines) + '\r\n').encode('ascii')


def copy_project(source, output):
    # Explicitly copy the static application, never sessions or the build folder.
    manifest = json.loads((source / 'engine.json').read_text(encoding='utf-8-sig'))
    files = [Path(name) for name in ('desktop.py', 'prepare.py', 'windows_dialogs.py',
                                     'engine.json', 'engine/defaults.json', '先读.md')]
    for name in manifest:
        relative = Path('engine') / name
        if not (source / relative).resolve().is_relative_to(source / 'engine'):
            raise ValueError(f'Unexpected engine path: {name}')
        if relative.suffix not in {'.js', '.py', '.html', '.txt', '.css', '.json'}:
            raise ValueError(f'Unexpected engine resource: {name}')
        files.append(relative)
    for pattern in ('README*.md', 'docs/**/*.md', 'SECURITY.md', 'USAGE.md', 'LICENSE', 'LICENSE.md'):
        files += [path.relative_to(source) for path in source.glob(pattern)]
    for relative in sorted(set(files)):
        item = (source / relative).resolve(strict=True)
        if item != source / relative or not item.is_relative_to(source):
            raise ValueError(f'Unexpected project path: {relative}')
        destination = output / relative
        destination.parent.mkdir(exist_ok=True, parents=True)
        with item.open('rb') as src, destination.open('xb') as dst:
            shutil.copyfileobj(src, dst)
    for command, action in [('开始使用', 'start'), ('导入', 'import'), ('启动', 'open')]:
        (output / f'{command}.cmd').write_bytes(launcher(action))


def include_notices(folder, cache):
    notices = folder / 'ThirdParty'
    notices.mkdir()
    shutil.copyfile(HERE / 'NOTICES.md', notices / 'NOTICES.md')
    for text in (HERE / 'licenses').glob('*.txt'):
        shutil.copyfile(text, notices / text.name)
    metadata = json.loads((HERE / 'sources.json').read_text(encoding='utf-8'))
    shutil.copyfile(HERE / 'sources.json', notices / 'sources.json')
    for item in metadata.values():
        archive = acquire(cache, item)
        shutil.copyfile(archive, notices / archive.name)


def package(folder, destination):
    files = sorted(path for path in folder.rglob('*') if path.is_file())
    if any(p.resolve() != p or not p.is_relative_to(folder) or p.suffix.lower() in
           {'.mov', '.mp4', '.wav', '.lrc', '.m4a', '.gif', '.log'} for p in files):
        raise ValueError('Unexpected file in distribution')
    hashes = folder / 'SHA256SUMS.txt'
    with hashes.open('x', encoding='utf-8', newline='\n') as stream:
        for path in files:
            stream.write(f'{digest(path)}  {path.relative_to(folder).as_posix()}\n')
    with zipfile.ZipFile(destination, 'x', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as output:
        for path in files + [hashes]:
            name = 'PoloHUD/' + path.relative_to(folder).as_posix()
            entry = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            entry.create_system = 0
            entry.compress_type = zipfile.ZIP_STORED if name.endswith(('.xz', '.gz', '.zip')) else zipfile.ZIP_DEFLATED
            with output.open(entry, 'w') as out, path.open('rb') as src:
                shutil.copyfileobj(src, out)
    with zipfile.ZipFile(destination) as check:
        if check.testzip() is not None:
            raise RuntimeError('ZIP verification failed')
    sha = digest(destination)
    with destination.with_suffix('.zip.sha256').open('x', encoding='ascii') as checksum:
        checksum.write(f'{sha}  {destination.name}\n')
    print(destination, destination.stat().st_size, 'bytes', sha)
    print('Extracted', sum(p.stat().st_size for p in files + [hashes]), 'bytes')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=HERE.parent)
    parser.add_argument('--output', type=Path, required=True, help='New directory for build output')
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--offline', action='store_true', help='Only use archives already present in the cache')
    args = parser.parse_args()
    source = args.source.resolve(strict=True)
    target = args.output.resolve()
    if target.is_relative_to(source) or target.is_relative_to(args.cache.resolve()):
        raise ValueError('Use separate source, cache and output paths')
    if args.offline:
        def deny_network(event, args):
            if event in {'urllib.Request', 'socket.connect', 'socket.getaddrinfo'}:
                raise RuntimeError('Offline mode requires every archive in the cache')
        sys.addaudithook(deny_network)
        for name in ('packages.json', 'sources.json'):
            for artifact in json.loads((HERE / name).read_text(encoding='utf-8')).values():
                if not (args.cache / artifact['filename']).is_file():
                    raise FileNotFoundError(args.cache / artifact['filename'])
    target.mkdir(exist_ok=False, parents=True)
    folder = target / 'PoloHUD'
    runtime(folder / 'runtime', args.cache.resolve())
    include_notices(folder / 'runtime', args.cache.resolve())
    copy_project(source, folder)
    package(folder, target / 'PoloHUD-35.1-Windows-x64.zip')


if __name__ == '__main__':
    main()
