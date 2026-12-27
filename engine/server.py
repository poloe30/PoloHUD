"""Per-launch loopback UI. Only trusted application code is imported."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit
import argparse
import base64
import json
import mimetypes
import os
import re
import secrets
import struct
import sys
import threading
import webbrowser

ENGINE = Path(__file__).resolve().parent
ROOT = ENGINE.parent
if sys.flags.isolated:
    sys.path.insert(0, str(ENGINE))
from geometry import output_size, overlay_height, strip_limit

SESSION = re.compile(r'\d{8}-\d{6}-\d{6}')
ASSETS = {'index.html', 'studio.css', 'agent.txt'}
ASSETS.update(p.relative_to(ENGINE).as_posix() for p in ENGINE.rglob('*.js'))
DATA = {'project.json', 'config.json', 'input/clean.mp4', 'input/mix.m4a'}
FONT = Path(os.environ.get('LOCALAPPDATA', '')) / 'Microsoft/Windows/Fonts/Splatfont2.ttf'


def trusted_path(root, name):
    path = root / name
    if path.resolve() != path or not path.is_relative_to(root):
        raise ValueError('Invalid project path')
    return path


def validate_project(data, original):
    for key in ('sessionId', 'source', 'length', 'ticks'):
        if data.get(key) != original[key]:
            raise ValueError('原始时间表不匹配，请重新打开工程。')
    scenes = data['scenes']
    if not 1 <= len(scenes) <= min(5000, len(original['ticks'])-1):
        raise ValueError('Invalid number of shots')
    if len(data['events']) > 200000 or len(data['wipes']) > len(scenes):
        raise ValueError('Too many events')
    for line in data['lyrics']:
        if len(line['units']) > 512 or any(len(unit[1]) > 256 for unit in line['units']):
            raise ValueError('Lyric line is too long')
    if any(max(len(track['title']), len(track['artist'])) > 128 for track in data['tracks']):
        raise ValueError('Title is too long')
    if not 0.5 <= data['scale'] <= 1.4 or not .35 <= data['layers']['words']['z'] <= 1.8:
        raise ValueError('Invalid scale')
    for wipe in data['wipes']:
        if wipe['style'] == 'quad04':
            scene = next(s for s in scenes if s['t'] <= wipe['t'] < s['end'])
            prior = scene.get('carry', 0)
            if type(prior) is not int or not 0 <= prior <= 3:
                raise ValueError('Invalid opening count')
            entries = sorted((e['t'], e['count']) for e in data['events']
                             if e['kind']=='action' and e.get('count') and e.get('k') == scene['k']
                             and scene['t'] <= e['t'] <= wipe['t'])
            if [n for _, n in entries[:4-prior]] != list(range(prior+1,5)) or len({t for t, _ in entries[:4-prior]}) != 4-prior:
                raise ValueError('04 需要本镜四次个人击倒。')

class LocalUI(ThreadingHTTPServer):
    def __init__(self, session):
        super().__init__(('127.0.0.1', 0), Handler)
        self.project = session
        self.host = '127.0.0.1:' + str(self.server_port)
        self.prefix = '/' + secrets.token_urlsafe(24) + '/'
        self.origin = 'http://' + self.host
        self.paths = {name: trusted_path(ENGINE, name) for name in ASSETS}
        self.paths.update({name: trusted_path(session, name) for name in DATA})
        if FONT.is_file():
            self.paths['font.ttf'] = FONT
        self.jobs = {}
        self.mutex = threading.Lock()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        # Log neither the private URL nor any user filenames.
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('Content-Security-Policy',
                         "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                         "connect-src 'self'; media-src 'self' blob:; img-src 'self' data: blob:; "
                         "font-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        super().end_headers()

    def route(self):
        path = urlsplit(self.path).path
        if self.headers.get('Host') != self.server.host or not path.startswith(self.server.prefix):
            return None
        return path[len(self.server.prefix):]

    def do_GET(self):
        name = self.route()
        if name is None:
            return self.send_error(403)
        name = name or 'index.html'
        try:
            path = self.server.paths.get(name)
            if path is None or path.resolve() != path or not path.is_file():
                return self.send_error(404)
            size = path.stat().st_size
            segment = re.fullmatch(r'bytes=(\d{1,19})-(\d{0,19})', self.headers.get('Range', ''))
            start = int(segment[1]) if segment else 0
            end = min(size-1, int(segment[2])) if segment and segment[2] else size-1
            if start > end:
                return self.send_error(416)
            self.send_response(206 if segment else 200)
            if segment:
                self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            mime = {'.js':'text/javascript', '.css':'text/css', '.m4a':'audio/mp4', '.mp4':'video/mp4'}
            self.send_header('Content-Type', mime.get(path.suffix, mimetypes.guess_type(name)[0] or 'application/octet-stream'))
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Content-Length', str(end-start+1))
            self.end_headers()
            with path.open('rb') as fh:
                fh.seek(start)
                left = end - start + 1
                while left:
                    piece = fh.read(min(left, 262144))
                    if not piece:
                        break
                    self.wfile.write(piece)
                    left -= len(piece)
        except (BrokenPipeError, ConnectionError):
            return
        except ValueError:
            self.send_error(400)

    def reply(self, message, status=200):
        body = message.encode('utf8')
        self.send_response(status)
        self.send_header('Content-Type','text/plain; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        route = self.route()
        if not route or self.headers.get('Origin') != self.server.origin or self.headers.get('X-Polo') != '34':
            return self.send_error(403)
        try:
            n = int(self.headers.get('Content-Length','-1'))
            if not 0 <= n <= 48000000:
                return self.send_error(413)
            data = self.rfile.read(n)
            with self.server.mutex:
                message = self.perform(route, data)
            self.reply(message)
        except (ValueError, KeyError, TypeError, IndexError, StopIteration) as error:
            self.reply('导出中断。' + str(error)[:180], 400)
        except (ConnectionError, BrokenPipeError):
            return
        except Exception as error:
            print(type(error).__name__, str(error)[:200], flush=True)
            self.reply('导出中断。请检查可用空间和工程文件。', 500)

    def perform(self, route, data):
        root = self.server.project
        jobs = self.server.jobs
        if route == 'begin':
            original = json.loads(trusted_path(root,'project.json').read_text('utf8'))
            validate_project(json.loads(data), original)
            width, _ = output_size(original)
            key = secrets.token_hex(6)
            folder = trusted_path(root,'export/'+key)
            folder.mkdir(parents=True, exist_ok=False)
            with (folder/'project.json').open('xb') as fh:
                fh.write(data)
            jobs[key] = {'folder': folder, 'left': len(original['ticks'])-1, 'width': width}
            return key
        action, key = route.split('/')
        if key not in jobs:
            raise ValueError('Unknown export')
        job = jobs[key]
        folder = job['folder']
        project = trusted_path(folder,'project.json')
        seq = trusted_path(folder,'hud.seq')
        if action == 'cancel':
            jobs.pop(key)
            return '本次进度留在 export'
        if action == 'batch':
            rows = json.loads(data)
            if not 1 <= len(rows) <= min(10, job['left']):
                raise ValueError('Invalid frame count')
            width = job['width']
            dimensions = struct.pack('>II', width, overlay_height(width))
            limit = strip_limit(width)
            blocks = []
            for row in rows:
                frame = base64.b64decode(row,validate=True)
                if len(frame) > limit or frame[:8]!=b'\x89PNG\r\n\x1a\n' or frame[16:24]!=dimensions:
                    raise ValueError('HUD 尺寸不正确')
                blocks.append(struct.pack('<I',len(frame))+frame)
            with seq.open('ab') as fh:
                fh.writelines(blocks)
            job['left'] -= len(rows)
            return 'ok'
        if job['left'] != 0:
            raise ValueError('Missing frames')
        if action == 'alpha':
            import alpha
            alpha.export(project, seq, trusted_path(folder,'PoloHUD.mov'))
            name = 'PoloHUD.mov'
        elif action == 'finish':
            import compose
            video = trusted_path(folder,'layered.mp4')
            compose.compose(project, [seq], video)
            compose.mux(video, trusted_path(folder,'PoloHUD.mp4'))
            name = 'PoloHUD.mp4'
            self.server.paths['export/'+key+'/'+name] = folder/name
        else:
            raise ValueError('Unknown operation')
        jobs.pop(key)
        return '已导出　export / '+key+' / '+name


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('session')
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    if not SESSION.fullmatch(args.session):
        raise ValueError('Unknown session')
    project = trusted_path(ROOT, 'sessions/'+args.session)
    os.chdir(project)
    with LocalUI(project) as app:
        url = app.origin + app.prefix
        print(url, flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        app.serve_forever()


if __name__ == '__main__':
    main()
