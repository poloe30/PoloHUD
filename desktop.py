"""First run creates a new local session. Reopening never rewrites the video."""
from pathlib import Path
from datetime import datetime
import argparse
import base64
import io
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
ENGINE = ROOT / 'engine'
SESSIONS = ROOT / 'sessions'


if sys.flags.isolated:
    sys.path.insert(0, str(ROOT))


def choose():
    from windows_dialogs import choose_files
    return choose_files()


def open_inputs(names):
    import prepare
    if not names:
        names = choose()
    files = []
    for name in names:
        if not name or name == '-':
            continue
        path = Path(name)
        if path.drive.startswith("\\\\") or ":" in str(path)[len(path.drive):]:
            raise ValueError("Choose a file on a local disk.")
        path = path.resolve(strict=True)
        if path.drive.startswith("\\\\"):
            raise ValueError("Choose a file on a local disk.")
        files.append(path)
    videos = [p for p in files if p.suffix.lower() == '.mp4']
    music = [p for p in files if p.suffix.lower() in prepare.AUDIO]
    lyrics = [p for p in files if p.suffix.lower() == '.lrc']
    if len(videos)!=1 or len(music)>1 or len(lyrics)>1 or len(files)!=1+len(music)+len(lyrics) or not all(p.is_file() for p in files):
        raise ValueError('选择一段 16∶9 MP4。可再附一首歌曲和一份 LRC。')
    return videos[0], next(iter(music), None), next(iter(lyrics), None)


def make_project(imported):
    from PIL import Image
    d = json.loads((ENGINE/'defaults.json').read_text('utf8'))
    d.update(imported)
    n = d['source']['frameCount']
    d['scenes'] = [dict(
        k=301, t=0, end=d['length'], out=0, src=0, stop=n, sourceId=0,
        mode='turf', bg='', color=['#724aff','#f6e332'],
        players=[dict(status='up',photo=True,octo=False,clams=0,badge='',w='native') for _ in range(8)],
        me=1, score=[100,100], pen=[0,0], held=[0,0], z1=0,z2=0,zones=1,auto=False,leader=0,
        position=0, gate=0,gates='28,63,91',passed=[False,False],carrier=-1,basket=0,pts=0,
        clock=180,clockMode='native',scoreVisible=False,overtime=False,extra=False,
        centers=[370,430,490,550,730,790,850,910],available=[True]*8,liveEnds=False,
        actionScale=1,gun='splat',mainId='Shooter_Normal_00',turn=1,special='SpUltraShot',sub='Bomb_Suction',
        dialStyle='native',charge=0,dialPhoto=True,spending=False,sweeps=[],isQuad=False
    )]
    empty = io.BytesIO()
    Image.new('RGBA', (1, 1)).save(empty, 'PNG')
    placeholder = dict(frames=[dict(src=base64.b64encode(empty.getvalue()).decode(), y=0, end=1000)])
    d['vinyl'] = dict(active=True, needle=True, land=0.8, spin=33.333, swap=7.5,
                      changes=[0], covers=[placeholder]*6)
    return d


def store(path, data):
    with path.open('x',encoding='utf8') as f:
        json.dump(data, f, ensure_ascii=False, allow_nan=False, separators=(',',':'))


def ingest(names):
    import prepare
    video, song, lrc = open_inputs(names)
    tag = datetime.now().strftime('%Y%m%d-%H%M%S-%f')
    if SESSIONS.resolve() != SESSIONS:
        raise ValueError('Invalid sessions directory')
    s = SESSIONS/tag
    s.mkdir(parents=True, exist_ok=False)
    print('新工程', s, flush=True)
    prepare.convert(video, song, lrc, s)
    meta = json.loads((s/'import.json').read_text('utf8'))
    project = make_project(meta)
    project['sessionId'] = tag
    store(s/'config.json', {'name':'我的录像   /   '+tag[:15], 'before':True, 'result':False})
    store(s/'project.json', project)
    pointer = SESSIONS/'current.txt'
    if pointer.resolve() != pointer:
        raise ValueError('Invalid project pointer')
    with pointer.open('w', encoding='utf8') as output:
        output.write(tag)
    print('导入完成 / Import complete', flush=True)
    print('请按实际对局选择模式。默认保留原生界面。')
    return tag


def launch(session, hidden):
    if not session:
        if not (SESSIONS/'current.txt').exists():
            print('还没有工程。请先双击「导入.cmd」。')
            return 1
        session = (SESSIONS/'current.txt').read_text('utf8').strip()
    if not re.fullmatch('[0-9]{8}-[0-9]{6}-[0-9]{6}', session):
        raise ValueError('工程编号无效。')
    s = (SESSIONS / session).resolve()
    if s != SESSIONS/session or not (s/'project.json').is_file():
        raise ValueError('没有找到完整工程。')
    print('PoloHUD 36    |    Keep this window open.    Ctrl+C to stop.',flush=True)
    command = [sys.executable, '-B', '-X', 'utf8', str(ENGINE/'server.py'), session]
    if hidden:
        command.append('--no-browser')
    return subprocess.call(command, cwd=ROOT)


def main():
    p = argparse.ArgumentParser()
    p.add_argument('action', choices=['open','import','start'])
    p.add_argument('inputs',nargs='*')
    p.add_argument('--no-browser',action='store_true')
    args = p.parse_args()
    if sys.version_info < (3,10):
        raise SystemExit('请安装 Python 3.10 或更高版本。')
    binary = ROOT/'runtime/ffmpeg.exe' if os.environ.get('POLO_PORTABLE') == '1' else shutil.which('ffmpeg')
    if not binary or not Path(binary).is_file():
        raise SystemExit('没有找到 FFmpeg，请把包含 ffmpeg.exe 的 bin 文件夹加入 PATH 后重新打开。')
    try:
        import av, cv2, numpy, PIL
    except ImportError as e:
        raise SystemExit(f'缺少依赖 {e}。请运行 python -m pip install -r requirements.txt。')
    if args.action == 'start':
        action = 'import'
        if not args.inputs and (SESSIONS/'current.txt').is_file():
            from windows_dialogs import ask
            action = ask()
        tag = ingest(args.inputs) if action == 'import' else None
        return launch(tag, args.no_browser)
    if args.action == 'import':
        ingest(args.inputs)
        return 0
    return launch(args.inputs[0] if args.inputs else None, args.no_browser)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (OSError, ValueError, StopIteration, subprocess.SubprocessError) as e:
        raise SystemExit(f'操作未完成。{e}')
    except KeyboardInterrupt:
        pass
