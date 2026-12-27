"""PoloHUD 34 透明输出。时间和音轨分开，字形与成片使用同一套排版。"""
from bisect import bisect_right
from contextlib import ExitStack
from fractions import Fraction
import json
from pathlib import Path
import struct

import av
import cv2
import numpy as np

import compose
from geometry import output_size, overlay_height, strip_limit
PNG_START = b'\x89PNG\r\n\x1a\n'
APP = Path.cwd().resolve()


def _timing(project):
    """Use the exact input time base when present, and the project's 48k clock otherwise."""
    ticks = project['ticks']
    if len(ticks) < 2 or ticks[0] != 0 or any(
            not isinstance(t, int) or t < 0 for t in ticks):
        raise ValueError('工程时间表无效。')
    if any(a >= b for a, b in zip(ticks, ticks[1:])):
        raise ValueError('工程帧时间重复或倒退。')
    source = project.get('source') or {}
    tb = Fraction(1, 48000)
    stamps = ticks
    if source.get('pts') and source.get('timeBase') and 'endPts' in source:
        base = Fraction(source['timeBase'])
        raw = source['pts'] + [source['endPts']]
        if len(raw) != len(ticks) or base <= 0:
            raise ValueError('原片时间表和工程不匹配。')
        if any(round((p-raw[0])*base*48000) != t for p,t in zip(raw,ticks)):
            raise ValueError('原片时基和工程的取帧记录不一致。')
        # A MOV time base is an integer timescale. Fold the numerator into each timestamp.
        tb = Fraction(1,base.denominator)
        stamps = [(t-raw[0])*base.numerator for t in raw]
    rate = Fraction(str(source.get('nominalRate') or project.get('fps') or 120))
    return tb, stamps, rate


def _over(dst, premult, origin_x, origin_y):
    """Source-over on a small BGRA region. Store straight color for the MOV."""
    x0 = round(origin_x - premult.shape[1] / 2)
    y0 = round(origin_y - premult.shape[0] / 2)
    left, top = max(0,x0), max(0,y0)
    height, width = dst.shape[:2]
    right = min(width, x0 + premult.shape[1])
    bottom = min(height, y0 + premult.shape[0])
    if left >= right or top >= bottom:
        return
    foreground = premult[top-y0:bottom-y0,left-x0:right-x0]
    target = dst[top:bottom,left:right]
    alpha = foreground[:,:,3:4]
    backdrop = target[:,:,3:4].astype(np.float32) * ((1 - alpha) / 255)
    total = alpha + backdrop
    rgb = (foreground[:,:,:3] + target[:,:,:3]*backdrop) / np.maximum(total, 1.e-7)
    target[:,:,:3] = np.clip(rgb + .5,0,255).astype(np.uint8)
    target[:,:,3] = np.clip(total[:,:,0]*255+.5,0,255).astype(np.uint8)


def _place(canvas, sprite, x, y, v=1, zoom=1, angle=0):
    if v <= 0 or zoom <= 0:
        return
    # Do resampling in premultiplied space so translucent letter edges have no black fringe.
    pic = sprite.astype(np.float32)
    pic[:,:,3] *= min(1.,v)/255
    pic[:,:,:3] *= pic[:,:,3:4]
    if zoom != 1:
        pic = compose.scale(pic,max(1,round(pic.shape[1]*zoom)),max(1,round(pic.shape[0]*zoom)))
    if abs(angle) > .06:
        h,w = pic.shape[:2]
        matrix = cv2.getRotationMatrix2D((w/2,h/2),angle,1)
        matrix[:,2] += [10,w*.25]
        pic = cv2.warpAffine(pic,matrix,(w+20,h+int(w*.5)),flags=cv2.INTER_LINEAR)
    pic[:,:,3] = np.clip(pic[:,:,3],0,1)
    _over(canvas,pic,x,y)


def _signature(mask, canvas, scene, t):
    left, top, width, height = compose.signature_box(canvas.shape[1], canvas.shape[0])
    stamp = np.empty((height, width, 4), dtype=np.float32)
    stamp[:, :, :3] = compose.signature_color(scene, t, width) * mask
    stamp[:, :, 3:4] = mask
    _over(canvas, stamp, left + width / 2, top + height / 2)


def _source_for_signature(stack, project, count):
    if not project.get('signature') or not (APP/'input/sign.png').is_file():
        return None, None
    file = APP/'input/clean.mp4'
    if not file.is_file():
        raise FileNotFoundError('启用签名时需要 input/clean.mp4 核对十字键是否显示。')
    clip = stack.enter_context(av.open(str(file)))
    stream = clip.streams.video[0]
    if (stream.width, stream.height) != output_size(project):
        raise ValueError('底片尺寸与工程不符。')
    if stream.frames and stream.frames != count:
        raise ValueError('核对签名用的底片帧数与工程不匹配。')
    stream.thread_type = 'AUTO'
    stream.codec_context.thread_count = 3
    compose.signature.cache_clear()
    return compose.signature(*output_size(project)), clip.decode(stream)


def _has_bar(iterator, timestamp):
    frame = next(iterator,None)
    if frame is None or frame.is_corrupt or round(frame.pts*frame.time_base*48000) != timestamp:
        raise ValueError('核对签名时，底片和工程未对齐。')
    bgr = frame.to_ndarray(format='bgr24')
    return compose.has_signature_bar(bgr)


def _next_strip(stream, index, width):
    height = overlay_height(width)
    header = stream.read(4)
    if len(header) != 4:
        raise ValueError(f'第 {index} 帧缺少图层长度。')
    size = struct.unpack('<I',header)[0]
    if not 33 <= size <= strip_limit(width):
        raise ValueError(f'第 {index} 帧图层大小异常。')
    encoded = stream.read(size)
    if (len(encoded) != size or not encoded.startswith(PNG_START)
            or struct.unpack('>II',encoded[16:24]) != (width,height)):
        raise ValueError(f'第 {index} 帧应为 {width}×{height} 的 PNG。')
    strip = cv2.imdecode(np.frombuffer(encoded,np.uint8),cv2.IMREAD_UNCHANGED)
    if strip is None or strip.shape != (height,width,4) or strip.dtype != np.uint8:
        raise ValueError(f'第 {index} 帧缺少有效的 8 位透明通道。')
    return strip


def export(project_path, seq_path, output_mov):
    """Export the complete sequence with its source PTS. Existing files are never replaced."""
    project = json.loads(Path(project_path).read_text(encoding='utf-8-sig'))
    target = Path(output_mov)
    if target.suffix.lower() != '.mov':
        raise ValueError('透明输出需要 .mov 后缀。')
    tb, stamps, rate = _timing(project)
    width, height = output_size(project)
    strip_height = overlay_height(width)
    count = len(stamps)-1
    starts = [s['t'] for s in project['scenes']]
    if not starts or starts[0] > 1.e-8 or starts != sorted(starts):
        raise ValueError('请检查第一局的开始时间和场次顺序。')
    options = {'video_track_timescale':str(tb.denominator), 'movie_timescale':str(tb.denominator)}
    with ExitStack() as stack:
        mask, source = _source_for_signature(stack,project,count)
        stream = stack.enter_context(Path(seq_path).open('rb'))
        file = stack.enter_context(target.open('xb'))
        movie = stack.enter_context(av.open(file,mode='w',format='mov',options=options))
        video = movie.add_stream('prores_ks', rate=rate)
        video.width,video.height = width,height
        video.codec_context.sample_aspect_ratio = Fraction(1, 1)
        video.pix_fmt = 'yuva444p10le'
        video.codec_context.time_base = video.time_base = tb
        video.options = {'profile':'4','alpha_bits':'16','vendor':'apl0','threads':'5'}
        emitted = 0

        def push(packet):
            nonlocal emitted
            if emitted >= count or packet.pts != stamps[emitted] or packet.dts != packet.pts:
                raise ValueError('ProRes 编码后的帧时间与原片不一致。')
            packet.duration = stamps[emitted+1] - stamps[emitted]
            movie.mux(packet)
            emitted += 1

        canvas = np.zeros((height,width,4),np.uint8)
        for index,tick in enumerate(project['ticks'][:-1]):
            t = tick / 48000
            scene = project['scenes'][bisect_right(starts,t+1.e-8)-1]
            canvas.fill(0)
            canvas[:strip_height] = _next_strip(stream,index,width)
            if mask is not None and _has_bar(source,tick):
                _signature(mask,canvas,scene,t)
            compose.label(canvas,scene,t,project,place=_place)
            frame = av.VideoFrame.from_ndarray(canvas,format='bgra')
            frame.pts,frame.time_base = stamps[index],tb
            for packet in video.encode(frame):
                push(packet)
        if stream.read(1):
            raise ValueError('图层序列比工程长，请重新导出。')
        for packet in video.encode():
            push(packet)
        if emitted != count:
            raise ValueError('导出帧数不符。')
    return target
