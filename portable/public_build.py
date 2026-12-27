"""Build the Windows first-run edition. The public ZIP embeds only CPython and PoloHUD."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import zipfile

import build

HERE = Path(__file__).resolve().parent
ZIP_NAME = 'PoloHUD-36-Windows-x64.zip'
REQUIRED_DOCS = (
    'README.md', 'README.zh-Hant.md', 'README.ja.md', 'README.en.md',
    'docs/使用教程.md', 'docs/Guide.zh-Hant.md', 'docs/Guide.ja.md', 'docs/Guide.en.md',
    'USAGE.md', 'SECURITY.md', 'ROADMAP.md', '先读.md',
)


def first_run_launcher(action):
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
        '"%~dp0runtime\\python.exe" -I -B -X utf8 "%~dp0runtime\\bootstrap.py"',
        'if errorlevel 1 goto finish',
        f'"%~dp0runtime\\python.exe" -I -B -X utf8 "%~dp0desktop.py" {action} %*',
        ':finish',
        'set "RESULT=%ERRORLEVEL%"',
        'popd',
        'if not defined POLO_BATCH if not "%RESULT%"=="0" pause',
        'exit /b %RESULT%',
    ]
    return ('\r\n'.join(lines) + '\r\n').encode('ascii')


def install_cpython(root, cache, offline):
    package = json.loads((HERE / 'packages.json').read_text('utf-8'))['python']
    if offline and not (cache / package['filename']).is_file():
        raise FileNotFoundError(cache / package['filename'])
    cache.mkdir(exist_ok=True, parents=True)
    archive = build.acquire(cache, package)
    with zipfile.ZipFile(archive) as source:
        python_files = {name for name in source.namelist() if not name.endswith('/')}
    root.mkdir()
    build.unpack(archive, root)
    lock_file = HERE / 'bootstrap-lock.json'
    lock = json.loads(lock_file.read_text('utf-8'))
    packages = json.loads((HERE / 'packages.json').read_text('utf-8'))
    if set(lock) != set(packages) - {'python'}:
        raise ValueError('Component list mismatch')
    for name, item in lock.items():
        if any(item[field] != packages[name][field] for field in ('filename', 'version', 'url', 'sha256')):
            raise ValueError(f'Upstream metadata mismatch: {name}')
    lines = ['python314.zip', '.']
    lines.extend('vendor\\' + name for name in lock if name != 'imageio-ffmpeg')
    (root / 'python314._pth').write_bytes(('\r\n'.join(lines) + '\r\n').encode('ascii'))
    for filename in ('bootstrap.py', 'bootstrap-lock.json', 'PUBLIC-NOTICES.md'):
        shutil.copyfile(HERE / filename, root / filename)
    if not (root / 'LICENSE.txt').is_file():
        raise ValueError('CPython license missing')
    return python_files | {'bootstrap.py', 'bootstrap-lock.json', 'PUBLIC-NOTICES.md'}


def copy_app(source, root):
    names = {'desktop.py', 'prepare.py', 'windows_dialogs.py', 'engine.json',
             'engine/defaults.json', *REQUIRED_DOCS}
    manifest = json.loads((source / 'engine.json').read_text(encoding='utf-8-sig'))
    for name in manifest:
        if Path(name).suffix not in {'.js', '.py', '.html', '.txt', '.css', '.json'}:
            raise ValueError(f'Unexpected application resource: {name}')
        if not (source / 'engine' / name).resolve().is_relative_to(source / 'engine'):
            raise ValueError(f'Unexpected path: {name}')
        names.add('engine/' + name)
    for filename in sorted(names):
        item = source / filename
        if item.resolve(strict=True) != item:
            raise ValueError(f'Unexpected link: {item}')
        destination = root / filename
        destination.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(item, destination)
    for name, action in [('开始使用.cmd', 'start'), ('导入.cmd', 'import'), ('启动.cmd', 'open')]:
        (root / name).write_bytes(first_run_launcher(action))
        names.add(name)
    return names


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=HERE.parent)
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--offline', action='store_true', help='Require cached official CPython ZIP')
    args = parser.parse_args()
    source = args.source.resolve(strict=True)
    cache = args.cache.resolve()
    target = args.output.resolve()
    if target.is_relative_to(source) or target.is_relative_to(cache):
        raise ValueError('Choose an output directory outside source and cache')
    target.mkdir(parents=True, exist_ok=False)
    root = target / 'PoloHUD'
    root.mkdir()
    approved = copy_app(source, root)
    runtime = install_cpython(root / 'runtime', cache, args.offline)
    approved.update('runtime/' + name for name in runtime)
    actual = {item.relative_to(root).as_posix() for item in root.rglob('*') if item.is_file()}
    if actual != approved:
        raise ValueError(f'Unexpected payload: {sorted(actual ^ approved)}')
    build.package(root, target / ZIP_NAME)


if __name__ == '__main__':
    main()
