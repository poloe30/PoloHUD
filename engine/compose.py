from pathlib import Path
from fractions import Fraction
from functools import lru_cache
import numpy as np,av,cv2,math,struct,json,bisect,subprocess as sp,os,sys,time
from PIL import Image,ImageFont,ImageDraw
from collections import deque
from concurrent.futures import ThreadPoolExecutor
import fx34
from geometry import output_size, overlay_height
cv2.setNumThreads(1)
A=Path.cwd().resolve()
T=Fraction(1,48000)
def read(p):return p.read_text('utf-8-sig')
def clamp(x):return min(1.,max(0.,x))
def sm(x):
 x=clamp(x);return x*x*(3-2*x)
def env(f,a,b,c,d):return sm((f-a)/(b-a))*sm((d-f)/(d-c))
def mix(a,b,v):
 if np.ndim(v)==0:return cv2.addWeighted(a,1-float(v),b,float(v),0)
 if len(v.shape)==2:v=v[:,:,None]
 return np.uint8(np.clip(a+(b.astype('float32')-a)*v,0,255))
def scale(im,w,h):return cv2.resize(im,(int(w),int(h)),interpolation=3 if w<im.shape[1]else 2)
def blend(im,sprite,x,y,v=1):
 x=round(x-sprite.shape[1]*.5);y=round(y-sprite.shape[0]*.5)
 l=max(0,x);r=min(im.shape[1],x+sprite.shape[1]);a=max(y,0);b=min(im.shape[0],y+sprite.shape[0])
 if a>=b or l>=r:return
 ov=sprite[a-y:b-y,l-x:r-x];m=ov[:,:,3:4].astype('float32')*(v/255)
 im[a:b,l:r]=mix(im[a:b,l:r],ov[:,:,:3],m)
@lru_cache(maxsize=64)
def font(size,name):
 for candidate in (name,'msyhbd.ttc','msyh.ttc','simsun.ttc','arialbd.ttf'):
  try:return ImageFont.truetype(str(Path(os.environ['WINDIR'])/'Fonts'/candidate),size)
  except OSError:pass
 raise ValueError('请安装可用的 Windows 字体。')
@lru_cache(maxsize=960)
def inkword(word,size,color,face='arialbi.ttf',stroke=3,edge=(33,15,41)):
 ft=font(size,face);a,b,c,d=ft.getbbox(word);pad=stroke+6
 im=Image.new('RGBA',(c-a+pad*2,d-b+pad*2+6))
 brush=ImageDraw.Draw(im)
 brush.text((pad-a+2,pad-b+4),word,font=ft,fill=(15,10,30,222),stroke_width=stroke+1,stroke_fill=(16,10,24,205))
 brush.text((pad-a,pad-b),word,font=ft,fill=color,stroke_width=stroke,stroke_fill=edge)
 return cv2.cvtColor(np.asarray(im),cv2.COLOR_RGBA2BGRA)
def place(im,s,x,y,v=1,zoom=1,angle=0):
 if zoom!=1:s=scale(s,max(1,round(s.shape[1]*zoom)),max(1,round(s.shape[0]*zoom)))
 if abs(angle)>.06:
  h,w=s.shape[:2];mat=cv2.getRotationMatrix2D((w/2,h/2),angle,1);mat[:,2]+=[10,w*.25]
  s=cv2.warpAffine(s,mat,(w+20,h+int(w*.5)),flags=1)
 blend(im,s,x,y,v)

def label(im,scene,t,d,place=place):
 if not d['layers']['words']['on']:return
 factor = im.shape[1] / 1920
 layer=d['layers']['words']
 x=960+1.5*layer['x'];y=241+1.5*layer['y']
 if scene['mode']=='turf':y-=59
 if scene.get('isQuad'):y+=19
 scale=layer['z']*d['scale']
 track=next((a for a in reversed(d.get('tracks',[]))if a['t']<=t<a['t']+a['len']),None)
 if track:
  r=t-track['t'];op=sm(r/.13)*sm((track['len']-r)/.18)
  for s,dx,col in [(track['title'],-168,(255,254,240)),(track['artist'],168,(255,236,119))]:
   if s:
    spr=inkword(s,max(1,round(42*factor)),col,'msyhbd.ttc',max(1,round(3*factor)))
    place(im,spr,(x+dx)*factor,y*factor,op,scale*min(1,292*factor/spr.shape[1]),0)
  return
 l=next((v for v in reversed(d['lyrics'])if v['t']<=t<v['t']+v['len']),None)
 if l is None:return
 age=t-l['t'];rest=l['len']-age
 units=l['units']
 hits=[h for h in l['responses'] if h<=t];when=hits[-1] if hits else -5
 focus=max((i for i,(a,_) in enumerate(units) if l['t']+a<=when),default=-1)
 current=max((i for i,(a,_) in enumerate(units) if a<=age),default=-1)
 fx=l.get('motion','drop')
 fontname='msyhbd.ttc';size=43 if len(units)<10 else 37
 if scene.get('isQuad'):size=49
 size=max(1,round(size*factor))
 widths=[font(size,fontname).getlength(w)/factor+4 for _,w in units]
 length=sum(widths);ratio=min(1.,815/max(length,1))*scale
 edge=x-length*ratio/2
 for j,(delay,s)in enumerate(units):
  if delay>age+1e-8:break
  dt=age-delay
  beat=math.exp(-6*(t-when)) if focus==j else 0.
  color=(255,249,241)
  if j==current or j==focus:color=(255,214,61) if scene['mode']!='clam'else(115,255,230)
  if beat>.26:color=(255,105,62)
  snap=1-sm(dt/.119)
  if fx=='flick':dx,dy,rot,z=20*snap,-6*snap,.8*snap,1+.22*beat
  elif fx=='stamp':dx,dy,rot,z=0,10*snap,-1.2*snap,1+.32*beat+.18*snap
  elif fx=='wave':dx,dy,rot,z=0,14*math.sin(min(dt*13,math.pi)),0,1+.31*beat
  else:dx,dy,rot,z=0,-14*snap,0,1+.27*beat
  if scene.get('isQuad'):dy=23*math.sin(min(dt*13,math.pi));z=1+.38*beat+.1*snap
  w=widths[j]*ratio
  place(im,inkword(s,size,color,fontname,max(1,round(3*factor))),(edge+w/2+dx)*factor,(y+dy)*factor,sm(rest/.082),ratio*z,rot)
  edge+=w
def composite(picture,rgba):
 alpha=cv2.merge([rgba[:,:,3]]*3)
 return cv2.add(cv2.multiply(picture,255-alpha,scale=1/255),cv2.multiply(rgba[:,:,:3],alpha,scale=1/255))
def signature_box(width, height):
    return (round(width*77/1920), round(height*964/1080),
            max(1,round(width*46/1920)), max(1,round(height*21/1080)))


def signature_color(scene, t, width):
    ink = np.array(list(bytes.fromhex(scene['color'][0][1:]))[::-1])
    wave = (.5+.5*np.sin(np.linspace(0,45,width)*.09-t*3))[None,:,None]
    return (.75+.18*wave)*255 + (.25-.18*wave)*ink


def has_signature_bar(img):
    x, y, width, height = signature_box(img.shape[1], img.shape[0])
    return (img[y:y+height, x:x+width].max(2)<118).mean() > .61


def put_signature(img, d, scene, t):
    if not d.get('signature') or not (A/'input/sign.png').is_file():
        return
    if not has_signature_bar(img):
        return
    x, y, width, height = signature_box(img.shape[1], img.shape[0])
    roi = img[y:y+height, x:x+width]
    mask = signature(img.shape[1], img.shape[0])
    roi[:] = np.minimum(255, roi*(1-mask)+signature_color(scene,t,width)*mask)


@lru_cache(maxsize=1)
def signature(width, height):
    mask = cv2.imdecode(np.fromfile(A/'input/sign.png',np.uint8), -1)
    if mask is None:
        raise ValueError('无法读取签名图像。')
    if mask.ndim == 3:
        mask = mask[:,:,3] if mask.shape[2] == 4 else mask.min(2)
    shape = signature_box(width,height)[2:]
    return cv2.resize(mask,shape)[:,:,None].astype(np.float32)/255


def panels(paths):
 for f in paths:
  with f.open('rb')as fp:
   while header:=fp.read(4):
    n=struct.unpack('<I',header)[0];block=fp.read(n)
    assert len(block)==n
    yield block
def cook(source,overlay,d,idx,s,t,fx=None):
 im=source.to_ndarray(format='bgr24')
 effect=next((w for w in d['wipes']if s['t']<=w['t']<s['end']),None)
 style=effect['style']if effect else ''
 if style in ['pressure','quad04','relief']:
  if style=='quad04' and not any(v['kind']=='action' and v.get('count')==4 and v['k']==s['k'] for v in d['events']):raise ValueError('04 必须与四条个人通知对应')
  im=fx34.apply(im,style,t-effect["t"])
 rgba=cv2.imdecode(np.frombuffer(overlay,'u1'),-1)
 width = im.shape[1]
 if rgba is None or rgba.shape != (overlay_height(width),width,4):
  raise ValueError('图层尺寸与底片不一致。')
 im[:len(rgba)] = composite(im[:len(rgba)],rgba)
 put_signature(im,d,s,t)
 label(im,s,t,d)
 return cv2.cvtColor(im,cv2.COLOR_BGR2YUV_I420)
def compose(project,paths,movie,studio=False):
 from alpha import _timing
 d=json.loads(read(project));ticks=d['ticks'];count=len(ticks)-1
 base,pts,rate=_timing(d)
 cover=panels(paths);starts=[q['t']for q in d['scenes']]
 width,height=output_size(d)
 workers=max(1,min(4,8294400//(width*height)))
 assert not movie.exists(),movie
 with av.open(str(A/'input/clean.mp4'))as src,av.open(str(movie),'w',options={'video_track_timescale':str(base.denominator),'movie_timescale':str(base.denominator)})as dst,ThreadPoolExecutor(workers)as team:
  stream=src.streams.video[0]
  if (stream.width, stream.height)!=(width,height):
   raise ValueError('底片尺寸与工程不符。')
  v=dst.add_stream('libx264',rate=rate);v.width=width;v.height=height;v.pix_fmt='yuv420p';v.gop_size=120
  v.codec_context.sample_aspect_ratio=Fraction(1,1)
  v.time_base=v.codec_context.time_base=base;v.options={'bf':'0','preset':'veryfast','crf':'16','threads':'6','rc-lookahead':'4'}
  pending=None;waiting=deque()
  def submit(pkt):
   nonlocal pending
   if pending is not None:pending.duration=pkt.pts-pending.pts;dst.mux(pending)
   pending=pkt
  def emit(idx,pix):
   frame=av.VideoFrame.from_ndarray(pix,format='yuv420p');frame.time_base=base;frame.pts=pts[idx]
   for packet in v.encode(frame):submit(packet)
  def step():
   idx,job=waiting.popleft();emit(idx,job.result())
  src.streams.video[0].thread_type='AUTO';src.streams.video[0].codec_context.thread_count=4
  for index,frame in enumerate(src.decode(video=0)):
   assert frame.pts*frame.time_base==pts[index]*base,index
   t=ticks[index]/48000;s=d['scenes'][bisect.bisect_right(starts,t+1e-8)-1]
   args=(frame,next(cover),d,index,s,t)
   waiting.append((index,team.submit(cook,*args)))
   if len(waiting)>=workers+1:step()
   if index%600==0:print('video',index,flush=True)
  while waiting:step()
  assert index==count-1 and next(cover,None)is None
  for packet in v.encode(None):submit(packet)
  pending.duration=pts[-1]-pending.pts;dst.mux(pending)
def mux(movie,out):
 with av.open(str(movie)) as v:
  scale=str(v.streams.video[0].time_base.denominator)

 import shutil
 binary = Path(__file__).resolve().parents[1]/'runtime/ffmpeg.exe' if os.environ.get('POLO_PORTABLE') == '1' else shutil.which('ffmpeg')
 if not binary:raise FileNotFoundError('FFmpeg')
 cmd=[str(binary),'-n','-v','error','-nostdin','-i',str(movie),'-i',str(A/'input/mix.m4a'),'-map','0:v','-map','1:a','-c','copy','-video_track_timescale',scale,'-movie_timescale','48000','-movflags','+faststart',str(out)]
 sp.run(cmd,check=True)
