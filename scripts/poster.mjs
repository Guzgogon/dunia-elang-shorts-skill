import fs from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';

const W = 2000, H = 3000;
function decodePng(buf) {
  let p = 8, w = 0, h = 0, ct = 0, bd = 8; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; }
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (bd !== 8) throw Error('bit depth');
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : ct === 0 ? 1 : 0;
  if (!bpp) throw Error('color type');
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, out = new Uint8Array(stride * h);
  let prev = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), cur = out.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0, v = line[x];
      let pr = 0;
      if (f === 1) pr = a; else if (f === 2) pr = b; else if (f === 3) pr = (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[x] = (v + pr) & 255;
    }
    prev = cur;
  }
  return { w, h, bpp, data: out };
}
function encodePng(w, h, rgb) {
  const stride = w * 3, raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (stride + 1)] = 0; Buffer.from(rgb.buffer, rgb.byteOffset + y * stride, stride).copy(raw, y * (stride + 1) + 1); }
  const u32 = (n) => { const b = Buffer.alloc(4); b.writeUInt32BE(n >>> 0); return b; };
  const chunk = (name, data) => {
    const payload = Buffer.concat([Buffer.from(name), data]); let crc = -1;
    for (const v of payload) { crc ^= v; for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0); }
    return Buffer.concat([u32(data.length), payload, u32(~crc)]);
  };
  const header = Buffer.concat([u32(w), u32(h), Buffer.from([8, 2, 0, 0, 0])]);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', header), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

const GLYPHS = {
A:'.###./#...#/#...#/#####/#...#/#...#/#...#',B:'####./#...#/#...#/####./#...#/#...#/####.',C:'.###./#...#/#..../#..../#..../#...#/.###.',D:'####./#...#/#...#/#...#/#...#/#...#/####.',
E:'#####/#..../#..../####./#..../#..../#####',F:'#####/#..../#..../####./#..../#..../#....',G:'.###./#...#/#..../#.###/#...#/#...#/.###.',H:'#...#/#...#/#...#/#####/#...#/#...#/#...#',
I:'#####/..#../..#../..#../..#../..#../#####',J:'..###/...#./...#./...#./...#./#..#./.##..',K:'#...#/#..#./#.#../##.../#.#../#..#./#...#',L:'#..../#..../#..../#..../#..../#..../#####',
M:'#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',N:'#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',O:'.###./#...#/#...#/#...#/#...#/#...#/.###.',P:'####./#...#/#...#/####./#..../#..../#....',
Q:'.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',R:'####./#...#/#...#/####./#.#../#..#./#...#',S:'.####/#..../#..../.###./....#/....#/####.',T:'#####/..#../..#../..#../..#../..#../..#..',
U:'#...#/#...#/#...#/#...#/#...#/#...#/.###.',V:'#...#/#...#/#...#/#...#/#...#/.#.#./..#..',W:'#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',X:'#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
Y:'#...#/#...#/.#.#./..#../..#../..#../..#..',Z:'#####/....#/...#./..#../.#.../#..../#####',
0:'.###./#...#/#..##/#.#.#/##..#/#...#/.###.',1:'..#../.##../..#../..#../..#../..#../.###.',2:'.###./#...#/....#/...#./..#../.#.../#####',3:'####./....#/....#/.###./....#/....#/####.',
4:'...#./..##./.#.#./#..#./#####/...#./...#.',5:'#####/#..../####./....#/....#/#...#/.###.',6:'.###./#..../#..../####./#...#/#...#/.###.',7:'#####/....#/...#./..#../.#.../.#.../.#...',
8:'.###./#...#/#...#/.###./#...#/#...#/.###.',9:'.###./#...#/#...#/.####/....#/....#/.###.',
'.':'...../...../...../...../...../.##../.##..','-':'...../...../...../#####/...../...../.....','_':'...../...../...../...../...../...../#####',
'#':'.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.',':':'...../.##../.##../...../.##../.##../.....','/':'....#/....#/...#./..#../.#.../#..../#....',' ':'...../...../...../...../...../...../.....'
};
const GLYPH_ROWS = {};
for (const [ch, pat] of Object.entries(GLYPHS)) GLYPH_ROWS[ch] = pat.split('/');
const RGB = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };

const buf = new Uint8Array(W * H * 3);
function blend(x, y, c, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3;
  buf[o] = buf[o] * (1 - a) + c[0] * a; buf[o + 1] = buf[o + 1] * (1 - a) + c[1] * a; buf[o + 2] = buf[o + 2] * (1 - a) + c[2] * a;
}
function rect(x, y, w, h, hex, a = 1) {
  const c = RGB(hex);
  for (let yy = Math.max(0, y); yy < Math.min(H, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(W, x + w); xx++) blend(xx, yy, c, a);
}
function textWidth(t, s) { return t.length * 6 * s - s; }
function drawText(txt, x, y, s, hex) {
  const c = RGB(hex);
  for (let n = 0; n < txt.length; n++) {
    const g = GLYPH_ROWS[txt[n].toUpperCase()] || GLYPH_ROWS[' '];
    for (let ry = 0; ry < 7; ry++) for (let rx = 0; rx < 5; rx++) if (g[ry][rx] === '#') {
      for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) blend(x + n * 6 * s + rx * s + dx, y + ry * s + dy, c, 1);
    }
  }
}
const centered = (txt, y, s, hex) => drawText(txt, Math.floor((W - textWidth(txt, s)) / 2), y, s, hex);

// Latar malam 1600x2400 -> 2000x3000
const bg = decodePng(fs.readFileSync('dist/assets/latar/atap-kota-malam.png'));
for (let y = 0; y < H; y++) {
  const sy = Math.min(bg.h - 1, Math.floor(y * bg.h / H));
  for (let x = 0; x < W; x++) {
    const sx = Math.min(bg.w - 1, Math.floor(x * bg.w / W)), si = (sy * bg.w + sx) * bg.bpp, di = (y * W + x) * 3;
    buf[di] = bg.data[si]; buf[di + 1] = bg.data[si + 1]; buf[di + 2] = bg.data[si + 2];
  }
}

// Overlay gelap lembut untuk judul dan palet
for (let y = 0; y < 600; y++) { const a = 0.35 * (1 - Math.pow(y / 600, 2)); for (let x = 0; x < W; x++) blend(x, y, [8, 11, 22], a); }
for (let y = 600; y < 1220; y++) { const t = (y - 600) / 620, a = 0.48 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.5); for (let x = 0; x < W; x++) blend(x, y, [8, 11, 22], a); }
for (let y = 2280; y < H; y++) { const a = 0.9; for (let x = 0; x < W; x++) blend(x, y, [8, 11, 22], a); }

centered('KATALOG KARAKTER 3D', 700, 4, '#ffd447');
centered('ENAM KARAKTER', 778, 11, '#f4f2ea');
centered('3D BLOK', 892, 18, '#ffd447');
centered('MODEL GLB BER-RIG - 7 ANIMASI - 6 LATAR', 1064, 3, '#9fb0d0');
rect(920, 1118, 160, 5, '#ffd447');

// Bayangan lantai di bawah kaki
function ellipse(cx, cy, rx, ry, hex, a) {
  const c = RGB(hex);
  for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, Math.ceil(cy + ry)); y++)
    for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(W - 1, Math.ceil(cx + rx)); x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) blend(x, y, c, a * (1 - d) ** 0.7);
    }
}
const CHARS = ['Raka', 'Dimas', 'Bayu', 'Nara', 'Sari', 'Mira'];
const COLORS = ['#126057', '#f27623', '#376389', '#b82441', '#9862cd', '#d99a06'];
const cutouts = CHARS.map((name) => decodePng(fs.readFileSync(`dist/assets/${name}/cutout.png`)));
const boxes = cutouts.map((png) => {
  let x0 = png.w, y0 = png.h, x1 = -1, y1 = -1;
  for (let y = 0; y < png.h; y++) for (let x = 0; x < png.w; x++) if (png.data[(y * png.w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0 || y1 < y0) throw Error('cutout kosong');
  return { x0, y0, x1, y1, cw: x1 - x0 + 1, ch: y1 - y0 + 1, r: (x1 - x0 + 1) / (y1 - y0 + 1) };
});
const HCHAR = Math.min(1160, Math.floor(470 / Math.max(boxes[0].r, boxes[5].r)));
const MARGIN = 60;
const spacing = Math.min(310, (1000 - MARGIN - boxes[0].r * HCHAR / 2) / 2.5, (1000 - MARGIN - boxes[5].r * HCHAR / 2) / 2.5);
if (spacing < 200) throw Error(`spasi karakter terlalu rapat: ${spacing}`);
const FEET_Y = 2250;
for (let i = 0; i < 6; i++) ellipse(Math.round(1000 + (i - 2.5) * spacing), 2268, 140, 30, '#050812', 0.55);

const drawn = [];
function drawCutoutPng(png, box, targetH, cx, feetY) {
  const sc = targetH / box.ch, destW = Math.round(box.cw * sc), destH = targetH, dx = Math.round(cx - destW / 2), dy = Math.round(feetY - destH);
  let count = 0;
  for (let oy = 0; oy < destH; oy++) for (let ox = 0; ox < destW; ox++) {
    const px = dx + ox, py = dy + oy;
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    const sx = Math.min(box.x1, Math.max(box.x0, Math.round(box.x0 + ox / sc))), sy = Math.min(box.y1, Math.max(box.y0, Math.round(box.y0 + oy / sc)));
    const si = (sy * png.w + sx) * 4, a = png.data[si + 3] / 255;
    if (a <= 0.02) continue;
    const di = (py * W + px) * 3;
    buf[di] = buf[di] * (1 - a) + png.data[si] * a;
    buf[di + 1] = buf[di + 1] * (1 - a) + png.data[si + 1] * a;
    buf[di + 2] = buf[di + 2] * (1 - a) + png.data[si + 2] * a;
    count++;
  }
  return count;
}
const charBoxes = [];
for (let i = 0; i < 6; i++) {
  const cx = Math.round(1000 + (i - 2.5) * spacing);
  const w = Math.round(boxes[i].cw * HCHAR / boxes[i].ch);
  charBoxes.push({ cx, w });
  drawn.push(drawCutoutPng(cutouts[i], boxes[i], HCHAR, cx, FEET_Y));
}

// Pita palet dan enam kotak warna
centered('PALET WARNA', 2340, 4, '#ffd447');
for (let i = 0; i < 6; i++) {
  const x = 300 + i * 240, y = 2435;
  rect(x - 5, y - 5, 210, 210, '#f4f2ea', 0.95);
  rect(x, y, 200, 200, COLORS[i], 1);
  const col = RGB(COLORS[i]);
  let hits = 0;
  for (let yy = y; yy < y + 200; yy++) for (let xx = x; xx < x + 200; xx++) {
    const o = (yy * W + xx) * 3;
    if (Math.abs(buf[o] - col[0]) + Math.abs(buf[o + 1] - col[1]) + Math.abs(buf[o + 2] - col[2]) < 15) hits++;
  }
  if (hits < 30000) throw Error(`Swatch ${CHARS[i]} hanya ${hits} px`);
  const name = CHARS[i].toUpperCase(), hex = COLORS[i].toUpperCase();
  drawText(name, Math.floor(x + 100 - textWidth(name, 3) / 2), 2660, 3, '#f4f2ea');
  drawText(hex, Math.floor(x + 100 - textWidth(hex, 2) / 2), 2692, 2, '#9fb0d0');
}
centered('ENAM KARAKTER 3D - KATALOG', 2890, 2, '#65748a');

for (let i = 0; i < 6; i++) if (drawn[i] < 30000) throw Error(`Karakter ${CHARS[i]} hanya ${drawn[i]} px`);
const out = encodePng(W, H, buf);
const chk = decodePng(out);
if (chk.w !== 2000 || chk.h !== 3000 || chk.bpp !== 3) throw Error('ukuran poster salah');
fs.mkdirSync('dist/assets', { recursive: true });
fs.writeFileSync('dist/assets/poster-enam-karakter.png', out);
const boxInfo = charBoxes.map((b, i) => `${CHARS[i]} x${b.cx} w${b.w} px${drawn[i]}`).join('; ');
fs.writeFileSync('dist/poster-report.txt', `poster-enam-karakter.png 2000x3000 ${(out.length / 1024).toFixed(0)} KB\nkarakter tinggi ${HCHAR} spasi ${spacing.toFixed(1)}\n${boxInfo}\n`);
console.log('poster OK', out.length, drawn);
