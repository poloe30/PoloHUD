const $=id=>document.getElementById(id);
const media = Object.create(null);
let analysis = null;
function drawSheet() { return false; }
const sprites = new Map();

function mediaFrame(asset, seconds) {
  if (asset.image) return asset.image;
  const position = Math.max(0, seconds) % asset.duration;
  return (asset.frames.find(frame => frame.until > position) ?? asset.frames[0]).frame;
}

function overlay(key, x, y, width, height) {
  if (!media[key]) return false;
  const frame = mediaFrame(media[key], tm);
  const scale = Math.min(width / frame.width, height / frame.height);
  C.drawImage(frame, x - frame.width * scale / 2, y - frame.height * scale / 2,
              frame.width * scale, frame.height * scale);
  return true;
}

function releaseMedia(key) {
  const asset = media[key];
  if (!asset) return;
  asset.image?.close();
  for (const item of asset.frames ?? []) item.frame.close();
  delete media[key];
}

const sizeMessage = '图片过大，请缩小后再试。';
const imageMessage = '无法读取图片，请更换文件。';
const animationMessage = 'GIF 需要支持动画解码的 Chrome 或 Edge。';
function checkImageSize(width, height, count = 1) {
  if (!width || !height || !count) throw Error(imageMessage);
  if (width > 8192 || height > 8192 || width * height > 16777216 ||
      count > 360 || width * height * count > 128000000) {
    throw Error(sizeMessage);
  }
}

function smallBitmap(source, width, height) {
  const scale = Math.min(1, 144 / Math.max(width, height));
  if (scale === 1) return createImageBitmap(source);
  return createImageBitmap(source, {
    resizeWidth: Math.max(1, Math.round(width * scale)),
    resizeHeight: Math.max(1, Math.round(height * scale)),
    resizeQuality: 'high'
  });
}

async function loadGif(data) {
  if (!window.ImageDecoder || !await ImageDecoder.isTypeSupported('image/gif')) {
    throw Error(animationMessage);
  }
  const header = new DataView(data);
  const width = header.getUint16(6, true);
  const height = header.getUint16(8, true);
  checkImageSize(width, height);
  const decoder = new ImageDecoder({ type: 'image/gif', data });
  const frames = [];
  let duration = 0;
  try {
    await decoder.tracks.ready;
    const count = decoder.tracks.selectedTrack.frameCount;
    checkImageSize(width, height, count);
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      try {
        checkImageSize(image.displayWidth, image.displayHeight, count);
        duration += (image.duration || 80000) / 1e6;
        const frame = await smallBitmap(image, image.displayWidth, image.displayHeight);
        frames.push({ until: duration, frame });
      } finally {
        image.close();
      }
    }
    return { frames, duration };
  } catch (error) {
    for (const { frame } of frames) frame.close();
    throw error;
  } finally {
    decoder.close();
  }
}

// Check the file signature and dimensions before asking the browser for pixels.
// Ignore the extension and MIME type provided by the file picker.
function imageHeader(data) {
  const bytes = new DataView(data);
  const ascii = (offset, length) => String.fromCharCode(...new Uint8Array(data, offset, length));
  if (['GIF87a','GIF89a'].includes(ascii(0, 6))) return 'gif';
  if (bytes.getUint32(0) === 0x89504e47 && ascii(12,4) === 'IHDR') {
    checkImageSize(bytes.getUint32(16), bytes.getUint32(20));
    return 'png';
  }
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') {
    const type = ascii(12, 4);
    if (type === 'VP8 ') {
      checkImageSize(bytes.getUint16(26, true) & 16383, bytes.getUint16(28, true) & 16383);
    } else if (type === 'VP8L') {
      const dimensions = bytes.getUint32(21, true);
      checkImageSize((dimensions & 16383) + 1, ((dimensions >>> 14) & 16383) + 1);
    } else if (type === 'VP8X') {
      // Animated WebP is not a still image. Avoid silently exporting only its first frame.
      if (bytes.getUint8(20) & 2) throw Error(imageMessage);
      const size = offset => bytes.getUint16(offset, true) + bytes.getUint8(offset + 2) * 65536 + 1;
      checkImageSize(size(24), size(27));
    } else throw Error(imageMessage);
    return 'webp';
  }
  if (bytes.getUint16(0) === 0xffd8) {
    let offset = 2;
    while (offset + 9 < data.byteLength && bytes.getUint8(offset) === 255) {
      const marker = bytes.getUint8(offset + 1);
      if (marker === 255) { offset++; continue; }
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        checkImageSize(bytes.getUint16(offset + 7), bytes.getUint16(offset + 5));
        return 'jpeg';
      }
      const size = bytes.getUint16(offset + 2);
      if (size < 2 || marker === 0xda) break;
      offset += size + 2;
    }
  }
  throw Error(imageMessage);
}

async function attach(key, file) {
  if (file.size > 16 * 1024 * 1024) throw Error(sizeMessage);
  try {
    const data = await file.arrayBuffer();
    const format = imageHeader(data);
    let replacement;
    if (format === 'gif') {
      replacement = await loadGif(data);
    } else {
      const bitmap = await createImageBitmap(new Blob([data], { type: 'image/' + format }));
      try {
        checkImageSize(bitmap.width, bitmap.height);
        replacement = { image: await smallBitmap(bitmap, bitmap.width, bitmap.height) };
      } finally {
        bitmap.close();
      }
    }
    releaseMedia(key);
    media[key] = replacement;
  } catch (error) {
    if (error.message === animationMessage || error.message === sizeMessage) throw error;
    throw Error(imageMessage);
  }
}

async function use(project){
 P=project;rebuildCoverCues();audioMap=P.spectral;window.onlyTime=false;
 await Promise.all([readHandIcons(),preloadDisc(),document.fonts.ready]);
}
const hud=document.getElementById('canvas');
hud.getContext('2d',{willReadFrequently:true});
$('display')?.getContext('2d',{willReadFrequently:true});
async function boot(){
 const project = await (await fetch('project.json')).json();
 const width = project.source?.cleanWidth ?? 1280;
 const height = project.source?.cleanHeight ?? 720;
 if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 ||
     width > 3840 || height % 2 || width * 9 !== height * 16) {
   throw Error('工程底片的分辨率无效。');
 }
 hud.width = width;
 hud.height = Math.round(width * 280 / 1280);
 await use(project);
 window.isReady=true;
}
function paint(i){
 const t=P.ticks[i]/48000;
 render(hud,t);
 return hud.toDataURL('image/png').split(',')[1]
}
