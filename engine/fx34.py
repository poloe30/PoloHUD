"""Three compositing passes in normalized 16:9 coordinates, rendered at plate size.

elapsed_seconds is relative to the confirmed wipe cue. Negative offsets reproduce
the original lead-in. Apply only to an edited event that has been verified.
No audio, OCR, kill detection, camera movement, speed changes or HUD are added.
"""
from pathlib import Path
import math
import os
from functools import lru_cache

import cv2
import numpy as np

# Per-source-frame distances from the original 34 timeline, in 48 kHz units.
# These let an edit of the original clip retain the performance of that edit.
_TIMING = {'pressure': [316, [-9679, -9141, -8611, -8090, -7579, -7076, -6582, -6097, -5621, -5152, -4690, -4234, -3783, -3337, -2895, -2454, -2015, -1613, -1210, -807, -404, 0, 405, 811, 1218, 1625, 2034, 2443, 2853, 3263, 3673, 4083, 4493, 4903, 5312, 5721, 6128, 6535, 6941, 7346, 7750, 8153, 8556, 8959, 9361, 9773, 10185, 10598, 11011, 11424, 11837, 12252, 12667, 13083, 13499, 13917, 14336, 14755, 15176, 15599, 16022, 16447, 16874, 17301, 17731, 18161, 18594, 19028, 19463, 19900, 20338, 20778, 21220, 21663, 22107, 22552, 22999, 23448, 23897, 24347, 24799, 25252, 25705, 26159, 26614, 27070, 27526, 27982, 28439, 28896, 29353, 29810, 30267, 30724, 31180, 31636, 32092, 32547, 33001, 33454, 33907, 34359, 34809, 35258, 35707, 36154, 36599, 37043, 37486, 37928, 38368, 38806, 39243, 39678, 40112, 40545, 40975, 41405, 41832, 42259, 42684, 43107, 43530, 43951, 44370, 44789, 45207, 45623, 46039, 46454, 46869, 47282, 47695, 48108]], 'quad04': [529, [-8064, -7663, -7261, -6860, -6457, -6055, -5651, -5247, -4842, -4437, -4032, -3627, -3222, -2817, -2413, -2009, -1607, -1204, -803, -401, 0, 505, 1019, 1550, 2106, 2693, 3318, 3982, 4688, 5434, 6219, 7038, 7886, 8754, 9637, 10523, 11406, 12274, 13122, 13941, 14726, 15472, 16178, 16842, 17467, 18054, 18610, 19141, 19655, 20160, 20623, 21087, 21554, 22025, 22502, 22985, 23475, 23974, 24483, 25003, 25533, 26075, 26629, 27196, 27775, 28367, 28972, 29588, 30216, 30856, 31506, 32165, 32833, 33509, 34191, 34879, 35570]], 'relief': [244, [-2396, -1996, -1596, -1196, -797, -398, 0, 397, 793, 1188, 1581, 1973, 2363, 2751, 3138, 3522, 3905, 4286, 4665, 5042, 5418, 5792, 6164, 6535, 6904, 7272, 7640, 8006, 8372, 8737, 9102, 9466, 9831, 10196, 10562, 10928, 11296, 11664, 12033, 12404, 12776, 13150, 13526, 13903, 14282, 14663, 15046, 15430, 15817, 16205, 16595, 16987, 17380, 17775, 18171, 18568, 18966, 19365, 19764, 20164, 20564, 20961, 21358, 21755, 22152, 22548, 22944, 23339, 23734, 24128, 24521, 24913, 25304, 25693, 26082, 26470, 26856, 27241, 27624, 28007, 28387, 28767, 29145, 29521, 29896, 30269, 30641, 31012, 31381, 31749, 32115, 32480, 32844, 33206, 33568, 33928, 34288, 34646, 35004, 35360, 35716, 36072, 36427, 36782, 37136, 37490, 37844, 38198, 38552, 38906, 39261, 39616, 39972, 40328, 40684, 41042, 41400, 41760, 42120, 42482, 42844, 43208, 43573, 43939, 44307, 44676, 45047, 45419, 45792, 46167, 46543, 46921, 47301, 47681, 48064, 48447, 48832, 49218, 49606, 49995, 50384, 50775, 51167, 51560, 51954, 52349, 52744, 53140, 53536, 53933, 54330, 54727, 55124, 55506, 55888, 56270, 56651, 57032, 57412, 57792, 58171, 58549, 58927, 59303, 59679, 60053, 60427, 60799, 61170, 61540, 61908, 62276, 62642, 63007, 63371, 63733, 64095, 64455, 64815, 65173, 65531, 65888, 66244, 66600, 66955, 67310, 67664, 68018, 68372, 68726, 69080, 69434, 69789, 70144, 70500, 70856, 71213, 71571, 71929, 72289, 72649, 73011, 73373, 73737, 74102, 74468, 74836, 75204, 75574, 75945, 76317, 76691, 77065, 77441, 77817, 78195, 78573, 78952, 79332, 79712, 80093, 80474, 80856]]}
WINDOWS = {
    "pressure": (_TIMING["pressure"][1][0] / 48000, _TIMING["pressure"][1][-1] / 48000),
    "quad04": (-0.168, 0.734),
    "relief": (_TIMING["relief"][1][0] / 48000, _TIMING["relief"][1][-1] / 48000),
}
def _frame_number(style, elapsed):
    first, table = _TIMING[style]
    return first + int(np.argmin(np.abs(np.asarray(table) - 48000 * elapsed)))


def _validate(frame):
    if (frame.ndim != 3 or frame.shape[2] != 3 or frame.dtype != np.uint8
            or frame.shape[0]*16 != frame.shape[1]*9):
        raise ValueError("Expected 16:9 uint8 BGR.")


# Extracted from full32/impact/lift32.py. This standalone branch does not
# require the scene-specific k7 motion tracker or its separate RIFE inputs.
def sm(t):
 t=min(1.,max(0.,t));return t*t*(3-2*t)
def step(t,x):
 a=np.clip(t/x,0.,1.)
 return a*a*(3.-2.*a)
def win(t,a,b,c,d):return sm((t-a)/(b-a))*sm((d-t)/(d-c))
def lerp(a,b,alpha):
 m=np.clip(alpha,0.,1.)
 if m.ndim==2:m=m[:,:,None]
 return np.uint8(np.clip(a+(b.astype('float32')-a)*m,0,255))
def up(x,sz=(1920,1080)):
 return cv2.resize(x,sz,interpolation=cv2.INTER_LINEAR)
def load(t,xy):return float(np.interp(t,xy[::2],xy[1::2]))
@lru_cache(maxsize=32)
def kernel(r):
 y,x=np.mgrid[-r:r+1,-r:r+1].astype('float32')/r
 rho=x*x+y*y
 alpha=step(1.-rho,.16)
 z=np.sqrt(np.clip(1.-rho,0,1))
 gloss=np.exp(-((x+.27)**2+(y+.55)**2)*49)+.69*np.exp(-((x+.50)**2+(y+.40)**2)*151)
 rim=(1.-z)**2
 shade=.72+.24*z-.35*y-.15*x
 bounce=np.exp(-((y-.61)**2)*26)*step(.88-rho,.25)
 return alpha,gloss,rim,shade,bounce
@lru_cache(maxsize=1)
def init():
 global gx,gy,safe,safe6,rip,rim0,speck,off,highlight
 gy,gx=np.mgrid[:540,:960].astype('float32')
 safe=step(gy-118.,68.)*step(540.-gy,78.)*step(np.minimum(gx,960.-gx),96.)
 # True prompts beneath the charger and the chat cross do not travel.
 safe*=1.-step(gy-351.,49.)*step(168.-np.abs(gx-480),49.)
 safe*=1.-step(gy-367.,76.)*step(127.-gx,54.)
 safe6=safe*(1.-step(241.-np.abs(gx-480),58.)*step(302.-gy,56.))
 rng=np.random.default_rng(66323)
 rip=up(rng.uniform(-1.,1.,(20,33)).astype('float32'),(960,540))
 rim0=up(rng.uniform(-1.,1.,(50,84)).astype('float32'),(960,540))
 speck=[]
 for i in range(99):
  theta=rng.random()*2*math.pi
  # Spray follows the spent ink outward, fastest at the edge. No symmetric radial particles.
  depth=rng.uniform(.07,.97)
  vel=rng.uniform(360,790)
  dx=math.cos(theta)*vel;dy=math.sin(theta)*vel*.64-46
  seed=(rng.uniform(-93,131),rng.uniform(-55,73))
  speck.append((depth,seed,dx,dy,rng.uniform(.14,1.),rng.integers(0,13),i%5))
 speck.sort()
 off=(gx-504.,gy-286.)
 highlight=1.-step(gy-345.,120.)
 return True

def droplet(im,x,y,diam,hue,k,ph,squash):
 height,width = im.shape[:2]
 scale = width/1920
 x, y = x*scale, y*scale
 r = max(1,round(min(52,max(3,int(diam)))*scale))
 alpha,sun,rim,shade,under=kernel(r)
 # Inherited local ink colour; bright underside from transmitted environment.
 dye=np.float32(hue)[None,None,:]*shade[:,:,None]
 dye+=np.float32([238.,243.,255.])*(sun+.69*rim)[:,:,None]
 dye+=np.float32([51.,133.,166.]if hue[2]>hue[0]else [128.,67.,31.])*under[:,:,None]
 d=2*r+1;h=round(d*squash)
 if h!=d:
  dye=up(dye,(d,h));alpha=up(alpha,(d,h))
 l=round(x)-r;t=round(y)-h//2
 if l<0 or l+d>width or t<238*scale or t+h>=height:return
 tile=im[t:t+h,l:l+d]
 dye+=np.float32(tile[::-1,::-1])*.06
 tile[:]=lerp(tile,dye,alpha*k)
def wipe(im,f):
 if f<316 or f>=449:return im
 vx,vy=off
 # A pressure wave born at the last splat runs into the actual contour of the orange/blue ink.
 phase=sm((f-317)/66.)
 rx=np.sqrt((vx*.87)**2+(vy*1.4)**2)
 tiny=up(im,(960,540)).astype('float32')
 blue,green,red=cv2.split(tiny)
 ink=step(np.maximum(red-blue,blue-red)-48.,120.)
 age=win(f,316,331,364,415)
 front=rx+37*rip+13*rim0-486.*phase-67.
 wave=np.exp(-np.square(front/66.))*safe6*age
 # Perspective and the ground's foaming crest. Refract only tinted ink; the lettering stays registered.
 strength=(.16+.76*ink)*(.28+.72*step(128.-green,69.))
 slope=wave*strength
 h=cv2.GaussianBlur(slope,(15,15),4.)
 nx=cv2.Sobel(h,cv2.CV_32F,1,0)*.63;ny=cv2.Sobel(h,cv2.CV_32F,0,1)*.63
 d0=np.clip(nx*35.-vx*.11*slope,-69,69)
 d1=np.clip(ny*38.-vy*.17*slope,-66,66)
 k=load(f,[316,0,325,-.026,334,.075,344,-.024,360,.007,383,0])
 height,width = im.shape[:2]
 # Evaluate the wave on its original 960×540 field. Sample the actual frame
 # directly so protected pixels and areas outside the wave stay registered.
 coords = up(np.dstack((d0+vx*k*safe6,d1+vy*k*safe6)), (width,height))
 coords *= width/960.
 coords[:,:,0] += np.arange(width,dtype=np.float32)
 coords[:,:,1] += np.arange(height,dtype=np.float32)[:,None]
 out=cv2.remap(im,coords,None,1,borderMode=2)
 if age>0.001:
  # Specular ink skin and shadow under the moving crest.
  hl=np.clip(-ny*4.2-nx*.85,0.,1.)*strength*safe6
  low=np.clip(ny*3.6+nx*1.23,0.,.72)*strength*safe6
  lift=np.float32([132.,139.,148.])*hl[:,:,None]
  recess=low[:,:,None]*tiny*.34
  shine=up(np.clip(128+lift-recess,0,255).astype('uint8'), (width,height))
  out=cv2.addWeighted(out,1.,shine,1.,-128)
 # A short weightless pause at the point of impact. Free-falling drops are rendered as wet volumes.
 for z,(ox,oy),dx,dy,s,b,q in speck:
  u=(f-320-b)/111.
  if not 0<u<1:continue
  # Drag brings the crown almost to rest as WIPEOUT forms, then gravity takes it away.
  flight=(1.-math.exp(-6.7*u))
  depth=1.+z*flight*1.35
  px=963+ox+dx*flight*depth*.72
  py=594+oy+dy*flight*depth*.78+u*u*(714+200*z)
  if py>997 or py<280 or px<40 or px>1880:continue
  # Clear the native message strip and team-reaction ribbon.
  keep=1.-sm((560-abs(px-957))/152.)*sm((608-py)/95.)
  keep*=1.-sm((440-abs(px-961))/116.)*sm((py-634)/99.)
  keep*=sm((py-271)/99.)*sm((997-py)/106.)
  keep*=sm(min(px,1920-px)/132.)*win(u,0.,.10,.51,.93)
  if keep<.012:continue
  tint=(17,91,236) if q<3 else (235,61,25)
  droplet(out,px,py,(3+z**2*29)*s*depth*.92,tint,keep*.95,u,1.+.38*math.sin(u*6))
 return out




def _relief(im, f):
    """solo28/lenses.wipe, shot 20 only. The top, bottom and bright type stay live."""
    if not 244 <= f < 466:
        return im
    gain = win(f, 244, 258, 330, 466)
    frame = im.copy()
    scale = frame.shape[1] / 1920
    middle = frame[round(300*scale):round(886*scale)]
    gray = cv2.cvtColor(middle, cv2.COLOR_BGR2GRAY)
    protect = np.clip((gray.astype(np.float32) - 108) / 105, 0, 1)
    y, x = np.ogrid[:middle.shape[0], :middle.shape[1]]
    y, x = y.astype(np.float32)/scale, x.astype(np.float32)/scale
    sweep = np.clip(8 * (.09 + (f - 244) / 186 - x / 1970), 0, 1)
    grad = cv2.Sobel(gray, cv2.CV_32F, 1, 0) + cv2.Sobel(gray, cv2.CV_32F, 0, 1)
    metal = cv2.applyColorMap(np.uint8(np.clip(110 + .48 * grad, 0, 255)), cv2.COLORMAP_OCEAN)
    alpha = sweep * gain * (1 - protect) * np.sin(np.pi * y / 585) * .89
    middle[:] = lerp(middle, metal, alpha)
    return frame


def _aperture_time(elapsed):
    age = 4.28 + elapsed
    return age + .169 * sm((age - 4.12) / .31) * (1 - sm((age - 4.48) / .51))


@lru_cache(maxsize=1)
def _digits():
    """Original source font is loaded from the workstation, never bundled."""
    mask = np.zeros((1080, 1920), dtype=np.uint8)
    try:
        from PIL import Image, ImageDraw, ImageFont
        face = Path(os.environ["WINDIR"]) / "Fonts" / "impact.ttf"
        font = ImageFont.truetype(str(face), 762)
        for glyph, x, w in (("0",254,646),("4",970,677)):
            img = Image.new("L", (1640,1170))
            ImageDraw.Draw(img).text((80,0),glyph,font=font,fill=255)
            tile = np.asarray(img.crop(img.getbbox()))
            interp = cv2.INTER_AREA if w < tile.shape[1] else cv2.INTER_CUBIC
            mask[164:889, x:x+w] = cv2.resize(tile, (w,725), interpolation=interp)
    except (OSError, ImportError):
        for glyph, x, w in (("0",254,646),("4",970,677)):
            tile = np.zeros((320,320),dtype=np.uint8)
            cv2.putText(tile,glyph,(20,260),cv2.FONT_HERSHEY_DUPLEX,10,255,42,cv2.LINE_AA)
            bx, by, bw, bh = cv2.boundingRect(tile)
            mask[164:889, x:x+w] = cv2.resize(tile[by:by+bh,bx:bx+bw], (w,725))
    return (cv2.distanceTransform(255-mask, cv2.DIST_L2,5)
            - cv2.distanceTransform(mask, cv2.DIST_L2,5))


def _smooth(lo, hi, v):
    u = np.clip((v-lo)/(hi-lo),0,1)
    return u*u*(3-2*u)


def _quad04(frame, elapsed):
    """CPU version of the mode 1 pass from solo29/aperture.frag."""
    t = _aperture_time(elapsed)
    opacity = win(t,4.112,4.242,4.67,5.014)
    if opacity <= 0:
        return frame
    phase = min(1.,max(0.,(t-4.112)/1.08))
    yaw = -.38+.69*phase
    retract = sm((phase-.14)/.37)
    size = .89+.18*(1-phase)**3-.54*retract
    # Crop to the active pixels. The right side is untouched after retraction.
    scale = frame.shape[1] / 1920
    width = frame.shape[1] if retract < 1.0 else round(972*scale)
    top, bottom = round(86*scale), round(972*scale)
    output = frame.copy()
    # Bound scratch memory on 4K frames. A one-pixel halo supplies Sobel
    # neighbors, so introducing row bands produces no seams in the wire floor.
    for start in range(top, bottom, 256):
        stop = min(start + 256, bottom)
        row0, row1 = max(top,start-1), min(bottom,stop+1)
        band = _aperture_band(frame, row0, row1, width, phase, yaw, retract, size, opacity)
        output[start:stop,:width] = band[start-row0:stop-row0]
    return output


def _aperture_band(frame, top, bottom, width, phase, yaw, retract, size, opacity):
    roi = frame[top:bottom,:width]
    h,w = roi.shape[:2]
    full_height,full_width = frame.shape[:2]
    u = (np.arange(w,dtype='f4')[None,:]+.5)/full_width
    v = (np.arange(top,bottom,dtype='f4')[:,None]+.5)/full_height
    px = (u-.5)*1.77778
    py = v-.5
    angle = .048*(1-2*phase)
    c,s = math.cos(angle),math.sin(angle)
    x = px+.525*retract
    qx = (x*c+py*s)/math.cos(yaw)
    qy = -x*s+py*c
    perspective = (1+.57*qx*math.sin(yaw))*size
    qx/=perspective
    qy/=perspective
    sx,sy = .031*math.sin(yaw*3), -.038+.031*phase
    mx = np.clip(qx/1.7778+.5,.001,.999)*1920-.5
    my = np.clip(qy+.5,.001,.999)*1080-.5
    sdf = _digits()
    def dist(x,y):
        return cv2.remap(sdf,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    d = dist(mx,my)
    edge = 1-_smooth(-1,1,d)
    # Only evaluate the twenty-four inner-wall depth samples in the
    # silhouette band that can actually see a wall.
    wall_y,wall_x = np.nonzero((d<1)&(d>-math.hypot(sx*1920,sy*1080)-5))
    result = np.zeros((h,w,3),dtype='f4')
    stage = .67*v+.22*np.sin(qx*5+phase*6)
    result[:] = (.028,.01,.015)
    result += stage[:,:,None]*np.float32([.122,.047,.102])
    # Receding wire floor from the shader. GLSL fwidth is reconstructed
    # from neighboring screen pixels rather than a derivative intrinsic.
    floor_y=np.maximum(.04,qy+.05)
    gx0=qx/floor_y
    gy0=1/floor_y
    def footprint(g,scale,bias):
        dx = cv2.Sobel(g,cv2.CV_32F,1,0,ksize=1)*.5
        dy = cv2.Sobel(g,cv2.CV_32F,0,1,ksize=1)*.5
        return np.abs((g*scale+bias)%1-.5)/np.maximum(np.abs(dx)+np.abs(dy),.001)
    wire=(1-_smooth(0,.98,np.minimum(footprint(gx0,1.7,0),footprint(gy0,.72,phase))))*_smooth(.08,.28,qy)
    result+=wire[:,:,None]*np.float32([.34,.08,.17])
    shot=roi.astype('f4')*(1.28/255)+np.float32([.19,.059,.13])
    if wall_y.size:
        xx=mx[wall_y,wall_x][:,None]
        yy=my[wall_y,wall_x][:,None]
        # Flattening to a 1D remap can exceed OpenCV's 32767-pixel limit.
        pad=(-len(xx))%384
        xx=np.pad(xx.ravel(),(0,pad)).reshape(-1,384)
        yy=np.pad(yy.ravel(),(0,pad)).reshape(-1,384)
        hi=dist(xx,yy)
        depth=np.zeros_like(hi)
        for j in range(1,25):
            step=j/24.
            back=dist(xx-1920*sx*step,yy-1080*sy*step)
            depth[back>hi]=step
            hi=np.maximum(hi,back)
        nx=dist(xx+1.92,yy)-dist(xx-1.92,yy)+.0001
        ny=dist(xx,yy+1.08)-dist(xx,yy-1.08)+.0001
        rim=(.5+.5*np.sin(6*(nx*.53+ny*.87)/np.sqrt(nx*nx+ny*ny)+phase*6+depth*3))**2
        inner=np.float32([.58,.17,.42])+rim.reshape(-1,1)[:len(wall_y)]*np.float32([.42,.65,.47])
        m=_smooth(-1,.8,hi).reshape(-1,1)[:len(wall_y)]*.77
        region=shot[wall_y,wall_x]
        shot[wall_y,wall_x]=region+(inner-region)*m
    result+=(shot-result)*edge[:,:,None]
    result+=np.exp(-np.abs(d)*.55)[:,:,None]*np.float32([.40,.86,.92])*.86
    for i in range(4):
        a=i+phase*1.64
        x=px-((-.73 if i%2==0 else .73)+.087*math.sin(i+5*phase))
        y=py-(.57-((phase*.81+i*.47)%1)*1.13)
        vx,vy=math.cos(a)*x+math.sin(a)*y,-math.sin(a)*x+math.cos(a)*y
        ring=np.maximum(np.abs(vx)*.88,np.abs(vy))-.083
        iy,ix=np.nonzero(ring<0)
        if not iy.size:continue
        sign=np.sign(vx[iy,ix]+vy[iy,ix])
        tx=np.clip(ix+sign*.014*full_width,0,full_width-1).astype('f4')[:,None]
        ty=np.clip(iy+top+sign*.022*full_height,0,full_height-1).astype('f4')[:,None]
        block=(-len(tx))%384
        tx=np.pad(tx.ravel(),(0,block)).reshape(-1,384)
        ty=np.pad(ty.ravel(),(0,block)).reshape(-1,384)
        src=cv2.remap(frame,tx,ty,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).reshape(-1,3)[:len(iy)]
        facets=src[:,[1,2,0]]*(.75/255)+np.float32([.19,.06,.15])
        spec=.46*np.exp(-np.abs(ring[iy,ix])*530)+.16*np.exp(-np.abs(vx[iy,ix]-vy[iy,ix])*100)
        result[iy,ix]=result[iy,ix]*.49+facets*.51+spec[:,None]
    bright=np.min(roi,axis=2).astype('f4')/255
    lettering=(1-_smooth(.18,.33,np.abs(px)))*(1-_smooth(.035,.087,np.abs(py+.08)))*_smooth(.55,.83,bright)
    protect=1-_smooth(.286,.41,np.abs(v-.49))
    keep=1-_smooth(.30,.52,np.sqrt(((px+.525)*.92)**2+((py-.026)*1.49)**2))
    mask=opacity*protect*(1-lettering)*(1+(keep-1)*retract)
    return lerp(roi,result*255,mask)


def apply(frame, style, elapsed_seconds):
    """Return the rendered BGR frame without modifying the supplied frame.

    Style is pressure, quad04 (a verified personal quad only), or relief.
    Zero means the original wipe sweep. Call with the true elapsed time,
    including the confirmed lead-in if the sequence has been reviewed.
    """
    _validate(frame)
    if style not in WINDOWS:
        raise ValueError("Expected pressure, quad04, or relief")
    t=float(elapsed_seconds)
    if not math.isfinite(t):
        raise ValueError("Missing cue time")
    lo,hi=WINDOWS[style]
    if not lo<=t<hi:return frame
    if style=='quad04':return _quad04(frame,t)
    f=_frame_number(style,t)
    if style=='relief':return _relief(frame,f)
    init()
    return wipe(frame,f)
