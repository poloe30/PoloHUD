from pathlib import Path
import mimetypes,os,re,sys,webbrowser,shutil,subprocess,json,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import unquote,urlsplit
A=Path(__file__).resolve().parent
os.chdir(A)
font=Path(os.getenv('LOCALAPPDATA',''))/'Microsoft/Windows/Fonts/Splatfont2.ttf'
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_HEAD(self):self.send_error(405)
 def do_GET(self):
  if self.headers.get('Host')!=host:return self.send_error(403)
  name=unquote(urlsplit(self.path).path).lstrip('/') or 'index.html'
  path=(A/name).resolve()
  if not path.is_relative_to(A)or path.suffix.lower()not in {'.html','.js','.json','.css','.mov','.mp4','.m4a','.wav','.png','.txt','.lrc'}: 
   if name=='font.ttf'and font.is_file():path=font
   else:return self.send_error(404)
  if not path.is_file():return self.send_error(404)
  size=path.stat().st_size
  r=re.fullmatch('bytes=([0-9]+)-([0-9]*)',self.headers.get('Range',''))
  start=int(r.group(1)) if r else 0
  end=min(size-1,int(r.group(2))) if r and r.group(2) else size-1
  if start>end:return self.send_error(416)
  self.send_response(206 if r else 200)
  if r:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
  self.send_header('Content-Type',{'.js':'text/javascript','.m4a':'audio/mp4'}.get(path.suffix,mimetypes.guess_type(str(path))[0]or'application/octet-stream'))
  self.send_header('Accept-Ranges','bytes');self.send_header('Content-Length',str(end-start+1));self.send_header('Cache-Control','no-store');self.end_headers()
  try:
   with path.open('rb')as f:
    f.seek(start);left=end-start+1
    while left:
     data=f.read(min(left,262144));self.wfile.write(data);left-=len(data)
     if not data:break
  except (ConnectionAbortedError,BrokenPipeError,ConnectionResetError):pass

 def do_POST(self):
  if self.headers.get('Host')!=host or self.headers.get('Origin')!='http://'+host or self.headers.get('X-Polo')!='34':
   self.send_error(403);return
  def send(text,status=200):
   body=text.encode('utf8')
   self.send_response(status);self.send_header('Content-Type','text/plain; charset=utf-8');self.send_header('Content-Length',str(len(body)))
   self.end_headers();self.wfile.write(body)
  try:
   import base64,uuid,struct
   n=int(self.headers.get('Content-Length','-1'))
   if n<0 or n>48000000:raise ValueError('请求大小异常')
   content=self.rfile.read(n)
   route=self.path.strip('/').split('/')
   if route==['begin']:
    project=json.loads(content)
    original=json.loads((A/'project.json').read_text('utf8'))
    if project['ticks']!=original['ticks']or len(project['scenes'])>5000:raise ValueError('底片时间表不匹配')
    key=uuid.uuid4().hex[:12]
    folder=A/'export'/key;folder.mkdir(parents=True,exist_ok=False)
    (folder/'project.json').write_bytes(content)
    send(key);return
   op,key=route
   if not re.fullmatch('[a-f0-9]{12}',key):raise ValueError('导出编号错误')
   folder=A/'export'/key
   stream=folder/'hud.seq'
   if op=='batch':
    with stream.open('ab')as fh:
     for row in json.loads(content):
      data=base64.b64decode(row,validate=True)
      if data[:8]!=b'\x89PNG\r\n\x1a\n' or struct.unpack('>II',data[16:24])!=(1280,218):
       raise ValueError('HUD 尺寸不正确')
      fh.write(struct.pack('<I',len(data)));fh.write(data)
    send('ok');return
   if op=='alpha':
    import alpha
    alpha.export(folder/'project.json',stream,folder/'PoloHUD.mov')
    send('已导出　export / '+key+' / PoloHUD.mov');return
   if op=='finish':
    import compose
    video=folder/'layered.mp4'
    compose.compose(folder/'project.json',[stream],video)
    compose.mux(video,folder/'PoloHUD.mp4')
    send('已合成　export / '+key+' / PoloHUD.mp4');return
   if op=='cancel':send('本次进度留在 export');return
   send('未知请求',400)
  except Exception as exc:
   send('导出中断。'+str(exc),400)

if __name__=='__main__':
 server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
 host='127.0.0.1:'+str(server.server_port);print('http://'+host,flush=True)
 if '--no-browser'not in sys.argv:webbrowser.open('http://'+host)
 server.serve_forever()
