/**
 * Generate application icons for electron-builder.
 * Creates icon.png (1024×1024), icon.icns (macOS), icon.ico (Windows).
 *
 * Usage: node scripts/generate-icons.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const resourcesDir = path.join(__dirname, '..', 'resources');

// ─── PNG encoder ───────────────────────────────────────
function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeB = Buffer.from(type);
  const crcB = Buffer.alloc(4);
  crcB.writeUInt32BE(crc32(Buffer.concat([typeB, data])));
  return Buffer.concat([len, typeB, data, crcB]);
}

function encodePNG(width, height, rgba) {
  // Add filter byte (0) at start of each row
  const filtered = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    filtered[y * (1 + width * 4)] = 0;
    rgba.copy(filtered, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(filtered, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ─── Icon design ───────────────────────────────────────
function renderIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const center = size / 2;
  const radius = size * 0.42;
  const innerRadius = size * 0.36;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const off = (y * size + x) * 4;
      const dx = x - center;
      const dy = y - center;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Rounded square background
      const nx = Math.abs(dx) / radius;
      const ny = Math.abs(dy) / radius;
      const superEllipse = Math.pow(nx, 4) + Math.pow(ny, 4);

      if (superEllipse > 1.0) {
        // Outside — transparent
        buf[off] = 0;
        buf[off + 1] = 0;
        buf[off + 2] = 0;
        buf[off + 3] = 0;
        continue;
      }

      // Gradient background: teal (#0d9488) → indigo (#4338ca)
      const t = y / size;
      let r = Math.round(13 + (67 - 13) * t);
      let g = Math.round(148 + (56 - 148) * t);
      let b = Math.round(136 + (202 - 136) * t);
      let a = 255;

      // Dollar sign in white
      const fx = (x - center) / (size * 0.22);
      const fy = (y - center) / (size * 0.22);

      let isDollar = false;

      // Vertical bar
      if (Math.abs(fx) < 0.1 && fy > -1.1 && fy < 1.1) isDollar = true;

      // Top arc of S
      const topCY = -0.38;
      const topR = Math.sqrt(fx * fx + (fy - topCY) * (fy - topCY));
      if (topR > 0.3 && topR < 0.52 && fy > topCY - 0.48 && fy < topCY + 0.22) {
        if (fy < topCY || fx < 0.05) isDollar = true;
      }
      // Top bar
      if (fy > -0.85 && fy < -0.65 && fx > -0.05 && fx < 0.55) isDollar = true;

      // Bottom arc of S
      const botCY = 0.38;
      const botR = Math.sqrt(fx * fx + (fy - botCY) * (fy - botCY));
      if (botR > 0.3 && botR < 0.52 && fy < botCY + 0.48 && fy > botCY - 0.22) {
        if (fy > botCY || fx > -0.05) isDollar = true;
      }
      // Bottom bar
      if (fy > 0.65 && fy < 0.85 && fx > -0.55 && fx < 0.05) isDollar = true;

      if (isDollar && superEllipse < 0.85) {
        r = 255;
        g = 255;
        b = 255;
        a = 255;
      }

      buf[off] = r;
      buf[off + 1] = g;
      buf[off + 2] = b;
      buf[off + 3] = a;
    }
  }

  return buf;
}

// ─── Generate icons ────────────────────────────────────
console.log('Generating icon.png (1024×1024)...');
const icon1024 = renderIcon(1024);
const pngData = encodePNG(1024, 1024, icon1024);
fs.writeFileSync(path.join(resourcesDir, 'icon.png'), pngData);
console.log(`  → icon.png (${pngData.length} bytes)`);

// ─── macOS .icns via iconutil ──────────────────────────
console.log('Generating icon.icns (macOS)...');
const iconsetDir = path.join(resourcesDir, 'icon.iconset');
fs.mkdirSync(iconsetDir, { recursive: true });

const icnsSizes = [16, 32, 64, 128, 256, 512, 1024];
for (const s of icnsSizes) {
  const rgba = renderIcon(s);
  const png = encodePNG(s, s, rgba);

  if (s <= 512) {
    fs.writeFileSync(path.join(iconsetDir, `icon_${s}x${s}.png`), png);
  }
  // @2x variant (512@2x = 1024, 256@2x = 512, etc.)
  const half = s / 2;
  if (half >= 16 && half <= 512) {
    fs.writeFileSync(path.join(iconsetDir, `icon_${half}x${half}@2x.png`), png);
  }
}

try {
  execSync(`iconutil -c icns -o "${path.join(resourcesDir, 'icon.icns')}" "${iconsetDir}"`, {
    stdio: 'pipe',
  });
  console.log('  → icon.icns');
} catch (e) {
  console.warn('  ⚠ iconutil not available — skipping .icns (macOS only tool)');
}

// Clean up iconset
fs.rmSync(iconsetDir, { recursive: true, force: true });

// ─── Windows .ico ──────────────────────────────────────
console.log('Generating icon.ico (Windows)...');

function createICO(sizes) {
  const images = sizes.map((s) => {
    const rgba = renderIcon(s);
    return encodePNG(s, s, rgba);
  });

  // ICO header: 6 bytes
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: ICO
  header.writeUInt16LE(images.length, 4);

  // Directory entries: 16 bytes each
  const dirSize = 16 * images.length;
  let dataOffset = 6 + dirSize;

  const entries = [];
  for (let i = 0; i < images.length; i++) {
    const entry = Buffer.alloc(16);
    const s = sizes[i];
    entry[0] = s >= 256 ? 0 : s; // width (0 = 256)
    entry[1] = s >= 256 ? 0 : s; // height
    entry[2] = 0; // color palette
    entry[3] = 0; // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(images[i].length, 8); // data size
    entry.writeUInt32LE(dataOffset, 12); // data offset
    dataOffset += images[i].length;
    entries.push(entry);
  }

  return Buffer.concat([header, ...entries, ...images]);
}

const icoData = createICO([256, 128, 64, 48, 32, 16]);
fs.writeFileSync(path.join(resourcesDir, 'icon.ico'), icoData);
console.log(`  → icon.ico (${icoData.length} bytes)`);

console.log('\nDone! All icons generated in resources/');
