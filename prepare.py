"""PoloHUD local footage preparation. Python 3.10+, NumPy, PyAV, FFmpeg on PATH.

Usage: python prepare.py FOOTAGE_DIR NEW_OUTPUT_DIR
Input: one 16:9 MP4, one aligned audio file and optional UTF-8 LRC.
Output: import.json, input/clean.mp4 (native game HUD intact), input/mix.m4a.
"""
from pathlib import Path
from fractions import Fraction
import argparse
import bisect
import json
import math
import os
import re
import shutil
import subprocess
import sys
import uuid

import av
import numpy as np

def ffmpeg_path():
    if os.environ.get('POLO_PORTABLE') == '1':
        return str(Path(__file__).resolve().parent / 'runtime/ffmpeg.exe')
    binary = shutil.which('ffmpeg')
    if not binary:
        raise FileNotFoundError('FFmpeg')
    return str(Path(binary).resolve())


def open_input(source):
    options = {'protocol_whitelist': 'file', 'format_whitelist': 'mov,mp4,m4a,3gp,3g2,mj2,wav,ogg,aac,mp3,flac,aiff'}
    return av.open(str(source), options=options)


RATE = 48000
HOP = 400
AUDIO = {'.wav', '.m4a', '.mp3', '.aac', '.flac', '.ogg', '.opus', '.aif', '.aiff'}


def pick(folder, extensions, optional=False):
    options = sorted(p for p in folder.iterdir() if p.is_file() and p.suffix.lower() in extensions)
    if optional and not options:
        return None
    if len(options) != 1:
        raise ValueError(f'请放一份 {" / ".join(sorted(extensions))}。找到 {len(options)} 份。')
    return options[0]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def encode_picture(source, target):
    with open_input(source) as reader:
        require(reader.streams.video, '源录像缺少视频流。')
        stream = reader.streams.video[0]
        sar = stream.sample_aspect_ratio or Fraction(1)
        require(9 * stream.width * sar == 16 * stream.height, '需要横向 16:9 的游戏录像。')
        # Normalize anamorphic clips to square pixels at their original height.
        width = stream.width if sar == 1 else round(stream.height * 16 / 9)
        height = stream.height
        require(width % 2 == 0 and height % 2 == 0 and width * 9 == height * 16,
                '需要偶数宽高的横向 16:9 录像。')
        require(0 < width <= 3840, '当前支持 4K UHD（3840×2160）以内的 16:9 录像。')
        rate = Fraction(stream.guessed_rate or stream.average_rate or 120)
        source_tb = Fraction(stream.time_base)
        # Preserve each relative timestamp exactly in clean.mp4. The compositing
        # project additionally has its own 48 kHz tick grid.
        scale = source_tb.denominator
        video_tb = Fraction(1, scale)
        stream.thread_type = 'AUTO'
        stream.codec_context.thread_count = 4
        raw_pts = []
        pending = None
        last_duration = None
        options = {'video_track_timescale': str(scale), 'movie_timescale': str(scale), 'movflags': '+faststart'}
        with av.open(str(target), 'w', format='mp4', options=options) as output:
            dest = output.add_stream('libx264', rate=rate)
            dest.width = width
            dest.codec_context.sample_aspect_ratio = Fraction(1, 1)
            dest.height = height
            dest.pix_fmt = 'yuv420p'
            dest.time_base = dest.codec_context.time_base = video_tb
            dest.codec_context.max_b_frames = 0
            dest.gop_size = max(1, min(120, round(rate)))
            dest.options = {'crf': '16', 'preset': 'veryfast', 'bf': '0', 'threads': '4',
                            'rc-lookahead': '4'}

            def submit(packets):
                nonlocal pending
                for packet in packets:
                    if pending is not None:
                        pending.duration = packet.pts - pending.pts
                        require(pending.duration > 0, '编码时间戳重叠。')
                        output.mux(pending)
                    pending = packet

            for i, frame in enumerate(reader.decode(stream)):
                require(frame.pts is not None and not frame.is_corrupt, f'第 {i} 帧缺时间戳或解码失败。')
                require(frame.time_base == source_tb, '解码器中途改变时间基。')
                require(not raw_pts or frame.pts > raw_pts[-1], f'第 {i} 帧时间戳倒退或重复。')
                require(not getattr(frame, 'rotation', 0), '请先校正录像的显示旋转。')
                raw_pts.append(frame.pts)
                last_duration = getattr(frame, 'duration', None)
                require((frame.width, frame.height) == (stream.width, stream.height),
                        '请先将分辨率中途改变的素材剪成单独文件。')
                image = frame.reformat(width=width, height=height, format='yuv420p', interpolation='LANCZOS')
                image.time_base = video_tb
                image.pts = (raw_pts[-1] - raw_pts[0]) * source_tb.numerator
                image.pict_type = av.video.frame.PictureType.NONE
                submit(dest.encode(image))
                if i and i % 3600 == 0:
                    print(f'已处理 {i} 帧', flush=True)
            submit(dest.encode())
            require(len(raw_pts) and pending is not None, '无法解码源录像。')
            if stream.frames:
                require(stream.frames == len(raw_pts), '输入帧数与视频容器声明不符。')
            if stream.duration and stream.duration > raw_pts[-1] - raw_pts[0]:
                end = raw_pts[0] + stream.duration
            elif last_duration and last_duration > 0:
                end = raw_pts[-1] + last_duration
            else:
                raise ValueError('无法确认末帧时长。')
            pending.duration = (end - raw_pts[0]) * source_tb.numerator - pending.pts
            require(pending.duration > 0, '最后一个时间戳无效。')
            output.mux(pending)

        pts = raw_pts + [end]
        ticks = [round((p - pts[0]) * source_tb * RATE) for p in pts]
        require(all(a < b for a, b in zip(ticks, ticks[1:])), '源时间间距过短，当前项目无法保留所有帧。')
        metadata = dict(width=stream.width, height=stream.height, frameCount=len(raw_pts),
                        cleanWidth=width, cleanHeight=height,
                        timeBase=str(source_tb), pts=raw_pts, endPts=end, nominalRate=str(rate),
                        constantIntervals=len(set(np.diff(raw_pts).tolist())) <= 1)
    with av.open(str(target)) as check:
        require(len(check.streams) == 1 and check.streams.video, '底片必须是单路无声视频。')
        video = check.streams.video[0]
        require((video.width, video.height) == (width, height), '底片分辨率不符。')
        require(video.duration * video.time_base == (end - pts[0]) * source_tb, '重编码后视频时长不符。')
        packets = [packet.pts for packet in check.demux(video) if packet.pts is not None]
        require(len(packets) == len(raw_pts), '重编码后视频帧数不符。')
        for i, p in enumerate(packets):
            require(p * video.time_base == (raw_pts[i] - raw_pts[0]) * source_tb, f'输出第 {i} 帧发生偏移。')
    return ticks, metadata


def audio_and_bands(source, target, length):
    # Decode to one aligned stereo signal. Spectral rows always advance by
    # 400 samples, regardless of the source's picture rate or local ramps.
    decode = [ffmpeg_path(), '-v', 'error', '-nostdin', '-xerror', '-i', str(source), '-map', '0:a:0',
              '-af', f'aresample={RATE},atrim=end_sample={length}', '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-']
    encode = [ffmpeg_path(), '-v', 'error', '-nostdin', '-n', '-f', 'f32le', '-ac', '2', '-ar', str(RATE),
              '-i', '-', '-c:a', 'aac', '-b:a', '256k', '-movie_timescale', str(RATE),
              '-movflags', '+faststart', str(target)]
    if source is None:
        decode[decode.index('-i'):decode.index('-map')] = ['-f','lavfi','-i','anullsrc=r=48000:cl=stereo']
    elif Path(source).suffix.lower() == '.mp4':
        # Preserve the original audio/video start offset even when one stream starts late.
        with open_input(source) as check:
            v, a = check.streams.video[0], check.streams.audio[0]
            gap = round(((a.start_time or 0)*a.time_base - (v.start_time or 0)*v.time_base)*RATE)
        adjust = f'adelay={gap}S:all=1,' if gap>=0 else f'atrim=start_sample={-gap},'
        decode[decode.index('-af')+1] = f'aresample={RATE},'+adjust+f'apad,atrim=end_sample={length}'
    if source is not None:
        index = decode.index('-i')
        decode[index:index] = ['-protocol_whitelist', 'file', '-format_whitelist', 'mov,mp4,m4a,3gp,3g2,mj2,wav,ogg,aac,mp3,flac,aiff']
    rows = math.ceil(length / HOP)
    banks = [(3072, np.geomspace(46, 14300, 33)), (2400, [35, 118]),
             (1152, [185, 2700]), (768, [3900, 14600])]
    windows = [(n, np.hanning(n), np.rint(np.asarray(edges) * n / RATE).astype(int)) for n, edges in banks]
    values = np.zeros((rows, 35), dtype=np.float32)
    pad = 1536
    carry = np.zeros(pad, dtype=np.float32)
    received = 0
    with subprocess.Popen(decode, stdout=subprocess.PIPE) as dec, subprocess.Popen(encode, stdin=subprocess.PIPE) as enc:
        try:
            for first in range(0, rows, 192):
                count = min(rows - first, 192)
                need = count * HOP + 2 * pad - len(carry)
                samples = min(need, length - received)
                raw = dec.stdout.read(samples * 8)
                if len(raw) < samples * 8:
                    missing = samples - len(raw) // 8
                    require(received + samples == length and missing <= 1 and len(raw) > 0,
                            f'输入音频只覆盖到 {(received + len(raw) // 8) / RATE:.3f} 秒。请提供覆盖整个录像的同起点音轨。')
                    raw += bytes(samples * 8 - len(raw))
                received += samples
                if raw:
                    enc.stdin.write(raw)
                mono = np.frombuffer(raw, '<f4').reshape(-1, 2).mean(axis=1)
                require(np.isfinite(mono).all(), '音频含异常样本。')
                chunk = np.concatenate((carry, mono, np.zeros(need - samples, dtype=np.float32)))
                carry = chunk[count * HOP:].copy()
                col = 0
                for n, taper, edges in windows:
                    left = pad - n // 2
                    view = np.lib.stride_tricks.sliding_window_view(chunk[left:], n)[::HOP][:count]
                    power = abs(np.fft.rfft(view * taper)) ** 2
                    for low, high in zip(edges, edges[1:]):
                        values[first:first + count, col] = np.sqrt(power[:, low:max(low + 1, high)].mean(axis=1))
                        col += 1
        finally:
            dec.stdout.close()
            enc.stdin.close()
        require(dec.wait() == 0 and enc.wait() == 0, 'FFmpeg 音频处理失败。')
    require(received == length, '音频样本数量不符。')
    with av.open(str(target)) as audio:
        stream = audio.streams.audio[0]
        require(stream.sample_rate == RATE and stream.duration * stream.time_base * RATE == length,
                '封装后音频时长或采样率不符。')
    return values

def smooth(values, sigma):
    radius = round(4 * sigma)
    x = np.arange(-radius, radius + 1)
    kernel = np.exp(-0.5 * (x / sigma) ** 2)
    kernel /= kernel.sum()
    padded = np.pad(values, ((radius, radius), (0, 0)), mode='symmetric')
    return np.stack([np.convolve(col, kernel, mode='valid') for col in padded.T], axis=1)


def analyse(values):
    db = 20 * np.log10(values[:, :32] + 1e-5)
    level = np.percentile(db, 97, axis=0)
    q = np.clip((db - level + 24) / 25, 0, 1)
    q[:, values[:, :32].max(axis=0) < 1e-7] = 0
    q[values[:, :32] < 1e-7] = 0
    roll = np.maximum(smooth(q, 1.38), 0.8 * smooth(q, 4.8))
    group = values[:, 32:]
    attack = np.zeros_like(group)
    attack[3:] = np.maximum(0, group[3:] - group[:-3])
    attack = np.minimum(attack / (np.percentile(attack, 98, axis=0) + 1e-8), 1)
    power = group / (np.percentile(group, 99, axis=0) + 1e-8)
    env = np.clip(0.55 * power + 0.65 * attack, 0, 1)
    for i in range(1, len(env)):
        env[i] = np.maximum(env[i], env[i - 1] * 0.864)
    spec = np.column_stack((roll, smooth(env, 0.85)))
    # A local prominence gate replaces the optional SciPy peak finder.
    signal = spec[:, 32] * 0.58 + spec[:, 34] * 0.42
    peaks = np.flatnonzero((signal[1:-1] > signal[:-2]) & (signal[1:-1] >= signal[2:])) + 1
    result = []
    blocked = np.zeros(len(signal), dtype=bool)
    for i in sorted(peaks, key=lambda p: -signal[p]):
        if blocked[i]:
            continue
        valley = max(signal[max(0, i - 24):i].min(), signal[i + 1:i + 25].min())
        if signal[i] - valley >= 0.31:
            result.append(int(i) / 120)
            blocked[max(0, i - 23):i + 24] = True
    return np.rint(255 * np.clip(spec, 0, 1)).astype('u1').tolist(), sorted(result)


LINE = re.compile(r'\[(\d+):([0-5]?\d)(?:[.:](\d{1,3}))?\]')
WORD = re.compile(r'<(\d+):([0-5]?\d)(?:[.:](\d{1,3}))?>')
OFFSET = re.compile(r'\[offset:\s*([+-]?\d+)\s*\]', re.I)


def stamp(match):
    m, s, q = match.groups()
    return int(m) * 60 + int(s) + int((q or '').ljust(3, '0')) / 1000


def lyrics(file, length):
    if file is None:
        return []
    require(file.stat().st_size <= 4 * 1024 * 1024, 'LRC exceeds 4 MB')
    raw = file.read_text('utf-8-sig')
    offsets = OFFSET.findall(raw)
    shift = -int(offsets[-1]) / 1000 if offsets else 0
    cues = {}
    for line in raw.splitlines():
        starts = [stamp(match) for match in LINE.finditer(line)]
        if not starts:
            continue
        body = LINE.sub('', line).strip()
        words = list(WORD.finditer(body))
        require(len(starts) <= 256 and len(body) <= 4096 and len(words) <= 512, 'LRC line too long')
        units = []
        if words:
            first_text = body[:words[0].start()].strip()
            if first_text:
                units.append([0, first_text])
            for i, word in enumerate(words):
                end = words[i + 1].start() if i + 1 < len(words) else len(body)
                text = body[word.end():end].strip()
                if text:
                    units.append([max(0, stamp(word) - starts[0]), text])
            units.sort()
        elif body:
            units.append([0, body])
        for start in starts:
            time = round(start + shift, 6)
            if 0 <= time < length:
                cues[time] = units
    if not cues:
        print('提示：LRC 没有落在本片时长内的时间点。', file=sys.stderr)
    rows = []
    ordered = sorted(cues)
    for i, t in enumerate(ordered):
        end = ordered[i + 1] if i + 1 < len(ordered) else length
        parts = [[round(dt, 6), text] for dt, text in cues[t] if dt < end - t]
        if parts:
            rows.append(dict(n=len(rows), t=t, len=end - t, text=''.join(x[1] for x in parts),
                             units=parts, responses=[], motion='flick'))
    return rows


def main(folder, output):
    folder = folder.resolve(strict=True)
    output = output.resolve()
    require(folder.is_dir(), '请提供素材目录。')
    require(folder != output, '请为导入工程选择独立的输出目录。')
    require(shutil.which('ffmpeg'), '请先将 FFmpeg 加入 PATH。')
    video = pick(folder, {'.mp4'})
    audio = pick(folder, AUDIO)
    words = pick(folder, {'.lrc'}, optional=True)
    convert(video, audio, words, output)


def convert(video, audio, words, output):
    media = output / 'input'
    require(not media.is_symlink() and media.resolve().parent == output, '输出目录含外部路径。')
    outputs = [media / 'clean.mp4', media / 'mix.m4a', output / 'import.json']
    require(not any(p.exists() for p in outputs), '此处已有导入结果，请改用新目录。')
    media.mkdir(parents=True, exist_ok=True)
    token = uuid.uuid4().hex
    working = [f.with_name(f'{f.stem}.{token}.partial{f.suffix}') for f in outputs]
    ticks, metadata = encode_picture(video, working[0])
    length = ticks[-1] / RATE
    if audio is None:
        with av.open(str(video)) as probe:
            if len(probe.streams.audio):
                audio = video
                print('未选择外部音乐，沿用录像的第一条音轨。')
            else:
                print('录像无声，导出静音。')
    spec, impacts = analyse(audio_and_bands(audio, working[1], ticks[-1]))
    lines = lyrics(words, length)
    raw_rate = Fraction(metadata['nominalRate'])
    config = dict(timebase=RATE, ticks=ticks, length=length, mainEnd=length, fps=float(raw_rate),
                  audio='mix.m4a', musicIn=0, spectral=spec, strikes=impacts, lyrics=lines, source=metadata)
    with working[2].open('x', encoding='utf8') as file:
        json.dump(config, file, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
    # No replace allowed. Metadata is linked last so a partial import cannot look complete.
    for temporary, target in zip(working, outputs):
        require(temporary.resolve().parent == target.parent == target.parent.resolve(), '输出目录已变化。')
        require(not target.exists(), f'目标已存在：{target}')
        temporary.rename(target)
    print(f'完成：{len(ticks)-1} 帧，{length:.6f} 秒，{len(spec)} 行声谱，{len(lines)} 行歌词。')
    print(outputs[2])


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='PoloHUD 实机底片、配乐和可选歌词导入')
    parser.add_argument('footage', type=Path, help='一个 MP4、一条音轨和可选 LRC 所在的目录')
    parser.add_argument('output', type=Path, help='新输出目录')
    args = parser.parse_args()
    try:
        main(args.footage, args.output)
    except (OSError, ValueError, StopIteration) as exc:
        parser.exit(1, f'导入失败：{exc}\n')
