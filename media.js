import { pcmToWav } from './gemini.js';

export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('לא הצלחנו לטעון את התמונה'));
    img.src = src;
  });
}

export async function resizeImageToJpeg(file, maxSide = 1024) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    return {
      dataUrl,
      base64: dataUrl.split(',')[1],
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCoverImage(ctx, img, x, y, w, h, radius) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0, sy = 0, sw = img.width, sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#1E1B2E';
  ctx.stroke();
  ctx.restore();
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export async function buildComparisonPoster({ originalUrl, resultUrl, title, emoji, caption }) {
  const [origImg, resImg] = await Promise.all([loadImage(originalUrl), loadImage(resultUrl)]);

  const W = 1200;
  const H = 880;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.direction = 'rtl';

  // Playful warm background
  ctx.fillStyle = '#FFF9EC';
  ctx.fillRect(0, 0, W, H);

  // Decorative corner dots
  ctx.fillStyle = '#FFE08A';
  ctx.beginPath();
  ctx.arc(80, 70, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D9F9F4';
  ctx.beginPath();
  ctx.arc(1120, 810, 65, 0, Math.PI * 2);
  ctx.fill();

  // Header pill
  ctx.fillStyle = '#1E1B2E';
  drawRoundedRect(ctx, 186, 36, 840, 84, 28);
  ctx.fill();
  ctx.fillStyle = '#6C3CE9';
  drawRoundedRect(ctx, 180, 30, 840, 84, 28);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1E1B2E';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 42px Rubik, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${emoji} ${title}`, W / 2, 74);

  // RTL layout: Original on right, Result on left
  const boxW = 520;
  const boxH = 520;
  const boxY = 154;
  const rightX = W - 54 - boxW;
  const leftX = 54;

  // Offset comic shadows behind frames
  ctx.fillStyle = '#1E1B2E';
  drawRoundedRect(ctx, rightX + 8, boxY + 8, boxW, boxH, 28);
  ctx.fill();
  drawRoundedRect(ctx, leftX + 8, boxY + 8, boxW, boxH, 28);
  ctx.fill();

  drawCoverImage(ctx, origImg, rightX, boxY, boxW, boxH, 28);
  drawCoverImage(ctx, resImg, leftX, boxY, boxW, boxH, 28);

  // Badges on each photo
  const drawBadge = (label, x, y, bg) => {
    ctx.fillStyle = bg;
    drawRoundedRect(ctx, x, y, 160, 48, 24);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();
    ctx.fillStyle = '#1E1B2E';
    ctx.font = '800 26px Rubik, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 80, y + 25);
  };

  drawBadge('מקור', rightX + boxW - 180, boxY + 18, '#FFB800');
  drawBadge('תוצאה ✨', leftX + boxW - 180, boxY + 18, '#00E5C3');

  // Fun arrow between photos
  ctx.fillStyle = '#FF5C77';
  ctx.beginPath();
  ctx.arc(W / 2, boxY + boxH / 2, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1E1B2E';
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 34px Arial, sans-serif';
  ctx.fillText('←', W / 2, boxY + boxH / 2 + 2);

  // Caption box
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 54, 706, W - 108, 128, 24);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1E1B2E';
  ctx.stroke();

  ctx.fillStyle = '#1E1B2E';
  ctx.font = '700 30px Rubik, Arial, sans-serif';
  ctx.textAlign = 'center';
  const lines = wrapLines(ctx, caption || '', W - 170);
  const startY = 768 - ((lines.length - 1) * 38) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, startY + idx * 38);
  });

  // Footer brand
  ctx.fillStyle = '#6C3CE9';
  ctx.font = '800 20px Rubik, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('e-mago-me ✨', 64, 860);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export async function buildFunnyFacesCollagePoster({ items, title = 'כל הפרצופים המצחיקים!', emoji = '🎭' }) {
  const validItems = items.filter((item) => item?.imageDataUrl);
  if (validItems.length === 0) {
    throw new Error('אין תמונות זמינות ליצירת קולאז׳');
  }

  const loaded = await Promise.all(
    validItems.map(async (item) => ({
      ...item,
      img: await loadImage(item.imageDataUrl),
    }))
  );

  const cols = 3;
  const rows = Math.ceil(loaded.length / cols);
  const cellW = 350;
  const cellH = 350;
  const gap = 24;
  const padX = 48;
  const headerH = 144;
  const footerH = 56;
  const W = padX * 2 + cols * cellW + (cols - 1) * gap;
  const H = headerH + rows * cellH + (rows - 1) * gap + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.direction = 'rtl';

  ctx.fillStyle = '#FFF9EC';
  ctx.fillRect(0, 0, W, H);

  // Header pill
  ctx.fillStyle = '#1E1B2E';
  drawRoundedRect(ctx, 136, 34, W - 260, 80, 26);
  ctx.fill();
  ctx.fillStyle = '#D63384';
  drawRoundedRect(ctx, 130, 28, W - 260, 80, 26);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#1E1B2E';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px Rubik, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${emoji} ${title}`, W / 2, 70);

  loaded.forEach((entry, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    // RTL visual order: first column on the right
    const x = W - padX - cellW - col * (cellW + gap);
    const y = headerH + row * (cellH + gap);

    ctx.fillStyle = '#1E1B2E';
    drawRoundedRect(ctx, x + 6, y + 6, cellW, cellH, 22);
    ctx.fill();

    drawCoverImage(ctx, entry.img, x, y, cellW, cellH, 22);

    // Label pill at bottom of each cell
    const label = `${entry.face.emoji} ${entry.face.name}`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    drawRoundedRect(ctx, x + 16, y + cellH - 54, cellW - 32, 40, 14);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    ctx.fillStyle = '#1E1B2E';
    ctx.font = '800 21px Rubik, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + cellW / 2, y + cellH - 33);
  });

  ctx.fillStyle = '#6C3CE9';
  ctx.font = '800 20px Rubik, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('e-mago-me ✨', 54, H - 24);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

// --- Animated GIF89a Encoder (pure JS, zero dependencies) ---
function buildGifPalette() {
  // 6x6x6 RGB cube (216 colors) + 40-step grayscale ramp = 256 colors
  const palette = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx++] = Math.round((r * 255) / 5);
        palette[idx++] = Math.round((g * 255) / 5);
        palette[idx++] = Math.round((b * 255) / 5);
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i * 255) / 39);
    palette[idx++] = v;
    palette[idx++] = v;
    palette[idx++] = v;
  }
  return palette;
}

const BAYER_2X2 = [
  [-16, 16],
  [24, -8],
];

function quantizeFrameRgba(rgba, width, height) {
  const indices = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = BAYER_2X2[y & 1];
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      const d = row[x & 1];
      const r = Math.max(0, Math.min(255, rgba[p] + d));
      const g = Math.max(0, Math.min(255, rgba[p + 1] + d));
      const b = Math.max(0, Math.min(255, rgba[p + 2] + d));

      const ri = Math.round((r * 5) / 255);
      const gi = Math.round((g * 5) / 255);
      const bi = Math.round((b * 5) / 255);
      indices[y * width + x] = ri * 36 + gi * 6 + bi;
    }
  }
  return indices;
}

function lzwCompressGif(indices, minCodeSize = 8) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out = [];
  let curByte = 0;
  let curBits = 0;

  const writeBits = (code, bitLen) => {
    curByte |= code << curBits;
    curBits += bitLen;
    while (curBits >= 8) {
      out.push(curByte & 0xff);
      curByte >>= 8;
      curBits -= 8;
    }
  };

  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let table = new Map();

  const resetTable = () => {
    table = new Map();
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };

  writeBits(clearCode, codeSize);
  let prefix = indices[0];

  for (let i = 1; i < indices.length; i++) {
    const k = indices[i];
    const key = (prefix << 8) | k;
    const existing = table.get(key);
    if (existing !== undefined) {
      prefix = existing;
    } else {
      writeBits(prefix, codeSize);
      if (nextCode < 4096) {
        table.set(key, nextCode++);
        if (nextCode - 1 === 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        writeBits(clearCode, codeSize);
        resetTable();
      }
      prefix = k;
    }
  }

  writeBits(prefix, codeSize);
  writeBits(eoiCode, codeSize);
  if (curBits > 0) out.push(curByte & 0xff);

  // Pack into GIF sub-blocks (max 255 bytes each)
  const blocks = [minCodeSize];
  for (let i = 0; i < out.length; i += 255) {
    const chunk = out.slice(i, i + 255);
    blocks.push(chunk.length, ...chunk);
  }
  blocks.push(0x00);
  return blocks;
}

export function encodeGifFromFrames(framesRgba, width, height, { delayCs = 75 } = {}) {
  if (!framesRgba.length) throw new Error('אין פריימים ליצירת GIF');
  const palette = buildGifPalette();
  const bytes = [];
  const pushStr = (s) => {
    for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i));
  };
  const pushU16 = (v) => {
    bytes.push(v & 0xff, (v >> 8) & 0xff);
  };

  // GIF89a Header + Logical Screen Descriptor
  pushStr('GIF89a');
  pushU16(width);
  pushU16(height);
  bytes.push(0xf7, 0x00, 0x00); // Global color table (256 colors)

  // Global Color Table
  for (let i = 0; i < palette.length; i++) bytes.push(palette[i]);

  // NETSCAPE2.0 Infinite Loop Extension
  bytes.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const rgba of framesRgba) {
    // Graphic Control Extension
    bytes.push(0x21, 0xf9, 0x04, 0x04);
    pushU16(delayCs);
    bytes.push(0x00, 0x00);

    // Image Descriptor
    bytes.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    bytes.push(0x00);

    const indexed = quantizeFrameRgba(rgba, width, height);
    const lzw = lzwCompressGif(indexed, 8);
    for (let i = 0; i < lzw.length; i++) bytes.push(lzw[i]);
  }

  bytes.push(0x3b); // Trailer
  return new Uint8Array(bytes);
}

export async function buildFunnyFacesGif({ items, size = 480, delayCs = 75 } = {}) {
  const validItems = items.filter((item) => item?.imageDataUrl);
  if (validItems.length === 0) {
    throw new Error('אין תמונות זמינות ליצירת GIF');
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.direction = 'rtl';

  const framesRgba = [];
  for (const entry of validItems) {
    const img = await loadImage(entry.imageDataUrl);
    ctx.fillStyle = '#FFF9EC';
    ctx.fillRect(0, 0, size, size);
    drawCoverImage(ctx, img, 0, 0, size, size, 0);

    // Bottom label pill
    const label = `${entry.face.emoji} ${entry.face.name}`;
    const pillW = Math.min(size - 40, 320);
    const pillX = (size - pillW) / 2;
    const pillY = size - 68;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    drawRoundedRect(ctx, pillX, pillY, pillW, 48, 22);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#1E1B2E';
    ctx.stroke();

    ctx.fillStyle = '#1E1B2E';
    ctx.font = '800 24px Rubik, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, size / 2, pillY + 25);

    // Top-left watermark
    ctx.fillStyle = 'rgba(108, 60, 233, 0.88)';
    ctx.font = '800 16px Rubik, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('e-mago-me ✨', 14, 24);

    framesRgba.push(ctx.getImageData(0, 0, size, size).data);
  }

  const gifBytes = encodeGifFromFrames(framesRgba, size, size, { delayCs });
  return new Blob([gifBytes], { type: 'image/gif' });
}

export function encodeFloat32MonoToWav(samples, sampleRate = 24000) {
  const pcm = new Uint8Array(samples.length * 2);
  const view = new DataView(pcm.buffer);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  return pcmToWav(pcm, sampleRate, 1, 16);
}

function resampleMono(audioBuffer, targetRate) {
  const src = audioBuffer.getChannelData(0);
  if (audioBuffer.sampleRate === targetRate) return src;
  const ratio = audioBuffer.sampleRate / targetRate;
  const outLen = Math.max(1, Math.round(src.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = src[idx] || 0;
    const b = src[Math.min(idx + 1, src.length - 1)] || 0;
    out[i] = a + (b - a) * frac;
  }
  return out;
}

export function stitchFloatSamples(origSamples, resultSamples, sampleRate = 24000) {
  // 0.18s silence + 0.16s cheerful ding + 0.18s silence between original and result
  const pad = Math.round(sampleRate * 0.18);
  const chimeLen = Math.round(sampleRate * 0.16);
  const total = origSamples.length + pad + chimeLen + pad + resultSamples.length;
  const out = new Float32Array(total);

  let offset = 0;
  out.set(origSamples, offset);
  offset += origSamples.length + pad;

  for (let i = 0; i < chimeLen; i++) {
    const t = i / sampleRate;
    const env = Math.sin((Math.PI * i) / chimeLen) * 0.25;
    out[offset + i] = Math.sin(2 * Math.PI * 880 * t) * env;
  }
  offset += chimeLen + pad;
  out.set(resultSamples, offset);
  return out;
}

export async function stitchOriginalAndResultAudio(originalBlob, resultWavBlob) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return resultWavBlob;

  const ctx = new AudioCtx();
  try {
    const [origBuf, resBuf] = await Promise.all([
      originalBlob.arrayBuffer().then((b) => ctx.decodeAudioData(b)),
      resultWavBlob.arrayBuffer().then((b) => ctx.decodeAudioData(b)),
    ]);
    const targetRate = 24000;
    const combined = stitchFloatSamples(
      resampleMono(origBuf, targetRate),
      resampleMono(resBuf, targetRate),
      targetRate
    );
    const wavBytes = encodeFloat32MonoToWav(combined, targetRate);
    return new Blob([wavBytes], { type: 'audio/wav' });
  } catch {
    // Fallback gracefully to the translated clip if browser cannot decode its own MediaRecorder format
    return resultWavBlob;
  } finally {
    ctx.close().catch(() => {});
  }
}

let sfxCtx = null;
function playTone(freq, durationSec = 0.06, type = 'triangle', gainPeak = 0.14) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sfxCtx) sfxCtx = new AudioCtx();
    if (sfxCtx.state === 'suspended') sfxCtx.resume();
    const osc = sfxCtx.createOscillator();
    const gain = sfxCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainPeak, sfxCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, sfxCtx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(sfxCtx.destination);
    osc.start();
    osc.stop(sfxCtx.currentTime + durationSec);
  } catch {
    // Ignore audio errors when autoplay is restricted
  }
}

export function playRouletteTick(step = 0) {
  playTone(360 + (step % 6) * 55, 0.045, 'triangle', 0.1);
}

export function playWinFanfare() {
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.14, 'sine', 0.14), i * 75);
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function shareFileOrDownload({ blob, filename, title, text }) {
  const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title, text });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled';
    }
  }
  downloadBlob(blob, filename);
  return 'downloaded';
}
