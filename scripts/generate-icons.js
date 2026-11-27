import fs from 'node:fs';
import zlib from 'node:zlib';

function createCRC32Table() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  return table;
}

const crcTable = createCRC32Table();
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = data.length;
  const chunk = Buffer.alloc(4 + 4 + len + 4);
  chunk.writeUInt32BE(len, 0);
  chunk.write(type, 4);
  data.copy(chunk, 8);
  const typeAndData = chunk.subarray(4, 8 + len);
  chunk.writeUInt32BE(crc32(typeAndData), 8 + len);
  return chunk;
}

function generateCatPng(size) {
  // RGBA buffer: size x size
  // Scanlines with filter byte 0 (None)
  const rowStride = 1 + size * 4;
  const rawData = Buffer.alloc(rowStride * size);

  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.46;

  for (let y = 0; y < size; y++) {
    const rowOffset = y * rowStride;
    rawData[rowOffset] = 0; // Filter 0

    for (let x = 0; x < size; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Default background transparent or soft pink circle
      if (dist <= radius) {
        // Soft pink background circle
        let r = 255, g = 209, b = 220, a = 255;

        // Head ellipse: cx, cy + size * 0.05, rx = size * 0.28, ry = size * 0.25
        const hdx = x - cx;
        const hdy = y - (cy + size * 0.05);
        const headDist = (hdx * hdx) / Math.pow(size * 0.28, 2) + (hdy * hdy) / Math.pow(size * 0.25, 2);

        // Ears (two triangles)
        const inLeftEar = (x >= cx - size * 0.3 && x <= cx - size * 0.08 && y >= cy - size * 0.35 && y <= cy - size * 0.05 && (y - (cy - size * 0.35)) > Math.abs(x - (cx - size * 0.2)) * 1.6);
        const inRightEar = (x <= cx + size * 0.3 && x >= cx + size * 0.08 && y >= cy - size * 0.35 && y <= cy - size * 0.05 && (y - (cy - size * 0.35)) > Math.abs(x - (cx + size * 0.2)) * 1.6);

        if (inLeftEar || inRightEar) {
          r = 255; g = 140; b = 105; // Orange cat ear
        }

        if (headDist <= 1.0) {
          r = 255; g = 160; b = 122; // Cat fur orange

          // Cheeks (pink)
          const leftCheek = Math.hypot(x - (cx - size * 0.16), y - (cy + size * 0.1));
          const rightCheek = Math.hypot(x - (cx + size * 0.16), y - (cy + size * 0.1));
          if (leftCheek < size * 0.07 || rightCheek < size * 0.07) {
            r = 255; g = 182; b = 193;
          }

          // Eyes
          const leftEyeDist = Math.hypot(x - (cx - size * 0.11), y - (cy - size * 0.02));
          const rightEyeDist = Math.hypot(x - (cx + size * 0.11), y - (cy - size * 0.02));

          if (leftEyeDist < size * 0.05 || rightEyeDist < size * 0.05) {
            // White sclera
            r = 255; g = 255; b = 255;
            if (leftEyeDist < size * 0.035 || rightEyeDist < size * 0.035) {
              // Dark pupil
              r = 40; g = 60; b = 60;
              // Sparkle
              const leftSparkle = Math.hypot(x - (cx - size * 0.10), y - (cy - size * 0.03));
              const rightSparkle = Math.hypot(x - (cx + size * 0.12), y - (cy - size * 0.03));
              if (leftSparkle < size * 0.012 || rightSparkle < size * 0.012) {
                r = 255; g = 255; b = 255;
              }
            }
          }

          // Nose (small pink triangle)
          const noseDist = Math.hypot(x - cx, y - (cy + size * 0.06));
          if (noseDist < size * 0.025) {
            r = 255; g = 105; b = 180;
          }
        }

        rawData[pxOffset] = r;
        rawData[pxOffset + 1] = g;
        rawData[pxOffset + 2] = b;
        rawData[pxOffset + 3] = a;
      } else {
        // Transparent outside circle
        rawData[pxOffset] = 0;
        rawData[pxOffset + 1] = 0;
        rawData[pxOffset + 2] = 0;
        rawData[pxOffset + 3] = 0;
      }
    }
  }

  // PNG Header
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);
  ihdrData.writeUInt32BE(size, 4);
  ihdrData[8] = 8; // Bit depth: 8
  ihdrData[9] = 6; // Color type: 6 (RGBA)
  ihdrData[10] = 0; // Compression: 0
  ihdrData[11] = 0; // Filter: 0
  ihdrData[12] = 0; // Interlace: 0
  const ihdrChunk = makeChunk('IHDR', ihdrData);

  // IDAT chunk
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = makeChunk('IDAT', compressed);

  // IEND chunk
  const iendChunk = makeChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

if (!fs.existsSync('public')) {
  fs.mkdirSync('public', { recursive: true });
}

fs.writeFileSync('public/pwa-192x192.png', generateCatPng(192));
fs.writeFileSync('public/pwa-512x512.png', generateCatPng(512));
fs.writeFileSync('public/apple-touch-icon.png', generateCatPng(180));
console.log('Successfully generated pwa-192x192.png, pwa-512x512.png, apple-touch-icon.png');
