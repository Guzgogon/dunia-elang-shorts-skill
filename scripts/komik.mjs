import fs from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';

const W = 1600, H = 2400;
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
'#':'.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.',':':'...../.##../.##../...../.##../.##../.....','/':'....#/....#/...#./..#../.#.../#..../#....',' ':'...../...../...../...../...../...../.....',
'!':'..#../..#../..#../..#../..#../...../..#..','?':'.###./#...#/....#/...#./..#../...../..#..'
};
const GLYPH_ROWS = {};
for (const [ch, pat] of Object.entries(GLYPHS)) GLYPH_ROWS[ch] = pat.split('/');
const RGB = (h) => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };

function put(img, x, y, c, a = 1) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return false;
  const o = (y * img.w + x) * 3;
  img.data[o] = img.data[o] * (1 - a) + c[0] * a;
  img.data[o + 1] = img.data[o + 1] * (1 - a) + c[1] * a;
  img.data[o + 2] = img.data[o + 2] * (1 - a) + c[2] * a;
  return true;
}
function rect(img, x, y, w, h, hex, a = 1) {
  const c = RGB(hex);
  for (let yy = Math.max(0, y); yy < Math.min(img.h, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(img.w, x + w); xx++) put(img, xx, yy, c, a);
}
function textWidth(t, s) { return t.length * 6 * s - s; }
function drawText(img, txt, x, y, s, hex) {
  const c = RGB(hex); let n = 0;
  for (let i = 0; i < txt.length; i++) {
    const g = GLYPH_ROWS[txt[i].toUpperCase()] || GLYPH_ROWS[' '];
    for (let ry = 0; ry < 7; ry++) for (let rx = 0; rx < 5; rx++) if (g[ry][rx] === '#') {
      for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) if (put(img, x + i * 6 * s + rx * s + dx, y + ry * s + dy, c, 1)) n++;
    }
  }
  return n;
}
function fillEllipse(img, cx, cy, rx, ry, hex, minAlpha = 0.5) {
  const c = RGB(hex); let n = 0;
  for (let y = Math.max(0, Math.floor(cy - ry - 1)); y <= Math.min(img.h - 1, Math.ceil(cy + ry + 1)); y++)
    for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(img.w - 1, Math.ceil(cx + rx + 1)); x++) {
      const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (d <= 1 + 0.5 / Math.min(rx, ry)) {
        const a = Math.max(0, Math.min(1, (1 - d) * Math.min(rx, ry) + 0.5));
        if (a > 0) put(img, x, y, c, a);
        if (a >= minAlpha) n++;
      }
    }
  return n;
}
function fillTriangle(img, p1, p2, p3, hex) {
  const c = RGB(hex);
  const minx = Math.max(0, Math.floor(Math.min(p1[0], p2[0], p3[0]))), maxx = Math.min(img.w - 1, Math.ceil(Math.max(p1[0], p2[0], p3[0])));
  const miny = Math.max(0, Math.floor(Math.min(p1[1], p2[1], p3[1]))), maxy = Math.min(img.h - 1, Math.ceil(Math.max(p1[1], p2[1], p3[1])));
  const sign = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]);
  let n = 0;
  for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
    const p = [x + 0.5, y + 0.5];
    const d1 = sign(p, p1, p2), d2 = sign(p, p2, p3), d3 = sign(p, p3, p1);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    if (!(neg && pos)) { put(img, x, y, c, 1); n++; }
  }
  return n;
}

const baseDir = fs.existsSync('dist/assets/latar') ? 'dist/assets' : 'enam-karakter-3d/assets';
const bgCache = new Map();
function getBg(name) {
  if (!bgCache.has(name)) {
    const p = `${baseDir}/latar/${name}.png`;
    if (!fs.existsSync(p)) throw Error(`latar tidak ada: ${p}`);
    const bg = decodePng(fs.readFileSync(p));
    if (bg.w !== 1600 || bg.h !== 2400 || bg.bpp < 3) throw Error(`latar tidak sesuai: ${name}`);
    bgCache.set(name, bg);
  }
  return bgCache.get(name);
}
function drawCover(img, px, py, pw, ph, bg) {
  const sc = Math.max(pw / bg.w, ph / bg.h), sw = pw / sc, sh = ph / sc, sx0 = (bg.w - sw) / 2, sy0 = (bg.h - sh) * 0.46;
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
    const sx = sx0 + (x + 0.5) / sc, sy = sy0 + (y + 0.5) / sc;
    const xa = Math.max(0, Math.min(bg.w - 1, Math.floor(sx))), ya = Math.max(0, Math.min(bg.h - 1, Math.floor(sy))), o = (ya * bg.w + xa) * bg.bpp, d = ((py + y) * img.w + px + x) * 3;
    img.data[d] = bg.data[o]; img.data[d + 1] = bg.data[o + 1]; img.data[d + 2] = bg.data[o + 2];
  }
}
function loadCutout(path) {
  if (!fs.existsSync(path)) throw Error(`cutout tidak ada: ${path}`);
  const d = decodePng(fs.readFileSync(path));
  if (d.bpp !== 4) throw Error(`cutout bukan RGBA: ${path}`);
  let x0 = d.w, y0 = d.h, x1 = -1, y1 = -1;
  for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) if (d.data[(y * d.w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) throw Error(`cutout kosong: ${path}`);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  return {
    w: d.w, h: d.h, data: d.data,
    full: { x0, y0, x1, y1 },
    head: { x0: Math.round(x0 + cw * 0.16), x1: Math.round(x1 - cw * 0.16), y0, y1: Math.round(y0 + ch * 0.48) }
  };
}
function drawSprite(img, cut, box, dx, dy, dw, dh, flip) {
  let drawn = 0;
  const dx0 = Math.max(0, Math.floor(dx)), dx1 = Math.min(img.w - 1, Math.ceil(dx + dw));
  const dy0 = Math.max(0, Math.floor(dy)), dy1 = Math.min(img.h - 1, Math.ceil(dy + dh));
  for (let y = dy0; y <= dy1; y++) for (let x = dx0; x <= dx1; x++) {
    let u = (x + 0.5 - dx) / dw; if (u < 0 || u > 1) continue; if (flip) u = 1 - u;
    const v = (y + 0.5 - dy) / dh; if (v < 0 || v > 1) continue;
    const sx = box.x0 + u * (box.x1 - box.x0), sy = box.y0 + v * (box.y1 - box.y0);
    const xa = Math.floor(sx), ya = Math.floor(sy);
    if (xa < 0 || ya < 0 || xa >= cut.w - 1 || ya >= cut.h - 1) continue;
    const ax = sx - xa, ay = sy - ya;
    const o = (yy, xx) => (yy * cut.w + xx) * 4;
    const i00 = o(ya, xa), i10 = o(ya, xa + 1), i01 = o(ya + 1, xa), i11 = o(ya + 1, xa + 1);
    const a00 = cut.data[i00 + 3], a10 = cut.data[i10 + 3], a01 = cut.data[i01 + 3], a11 = cut.data[i11 + 3];
    const a = (a00 * (1 - ax) + a10 * ax) * (1 - ay) + (a01 * (1 - ax) + a11 * ax) * ay;
    if (a < 8) continue;
    const w00 = a00 * (1 - ax) * (1 - ay), w10 = a10 * ax * (1 - ay), w01 = a01 * (1 - ax) * ay, w11 = a11 * ax * ay;
    const ws = w00 + w10 + w01 + w11 || 1;
    const rr = cut.data[i00] * w00 + cut.data[i10] * w10 + cut.data[i01] * w01 + cut.data[i11] * w11;
    const gg = cut.data[i00 + 1] * w00 + cut.data[i10 + 1] * w10 + cut.data[i01 + 1] * w01 + cut.data[i11 + 1] * w11;
    const bb = cut.data[i00 + 2] * w00 + cut.data[i10 + 2] * w10 + cut.data[i01 + 2] * w01 + cut.data[i11 + 2] * w11;
    const alpha = a / 255, idx = (y * img.w + x) * 3;
    img.data[idx] = img.data[idx] * (1 - alpha) + Math.min(255, rr / ws) * alpha;
    img.data[idx + 1] = img.data[idx + 1] * (1 - alpha) + Math.min(255, gg / ws) * alpha;
    img.data[idx + 2] = img.data[idx + 2] * (1 - alpha) + Math.min(255, bb / ws) * alpha;
    drawn++;
  }
  return drawn;
}
function placeChar(img, cut, box, rx, ry, rw, rh, flip, align = 'bottom') {
  const sw = box.x1 - box.x0, sh = box.y1 - box.y0, sc = Math.min(rw / sw, rh / sh);
  const dw = sw * sc, dh = sh * sc, dx = rx + (rw - dw) / 2, dy = align === 'bottom' ? ry + rh - dh : ry + (rh - dh) / 2;
  const drawn = drawSprite(img, cut, box, dx, dy, dw, dh, flip);
  return { drawn, x: dx, y: dy, w: dw, h: dh };
}
function drawBubble(img, cx, cy, rx, ry, targetX, targetY, symbol) {
  const DARK = '#1b2440', WHITE = '#fbfaf4';
  let dx = targetX - cx, dy = targetY - cy, len = Math.hypot(dx, dy);
  if (len < 1) { dx = 0; dy = 1; len = 1; }
  const ux = dx / len, uy = dy / len, px = -uy, py = ux;
  const k = 1 / Math.sqrt((ux / rx) ** 2 + (uy / ry) ** 2);
  const tipDist = Math.min(len, k + 230);
  const tip = [cx + ux * tipDist, cy + uy * tipDist];
  const border = 7;
  const baseOx = cx + ux * (k - 4), baseOy = cy + uy * (k - 4);
  fillTriangle(img, [baseOx + px * 48, baseOy + py * 48], [baseOx - px * 48, baseOy - py * 48], tip, DARK);
  fillEllipse(img, cx, cy, rx + border, ry + border, DARK);
  const whitePx = fillEllipse(img, cx, cy, rx, ry, WHITE);
  const baseIx = cx + ux * (k - 22), baseIy = cy + uy * (k - 22);
  const tip2d = Math.max(k - 12, tipDist - 13);
  fillTriangle(img, [baseIx + px * 34, baseIy + py * 34], [baseIx - px * 34, baseIy - py * 34], [cx + ux * tip2d, cy + uy * tip2d], WHITE);
  let symbolPx = 0;
  if (symbol === '...') {
    for (const off of [-38, 0, 38]) symbolPx += fillEllipse(img, cx + off, cy + 6, 10, 10, DARK);
  } else if (symbol) {
    const sc = 6;
    symbolPx = drawText(img, symbol, Math.floor(cx - textWidth(symbol, sc) / 2), Math.floor(cy - 7 * sc / 2), sc, DARK);
  }
  return { whitePx, symbolPx };
}

const CHARS = ['Raka', 'Dimas', 'Bayu', 'Nara', 'Sari', 'Mira'];
const BGS = ['lorong-sekolah', 'jalan-kota-siang', 'ruang-keluarga', 'kamar-rumah-sakit', 'pasar-malam', 'atap-kota-malam'];
const SYMBOLS = [null, '...', '!', '?'];
const pw = 754, ph = 1097, gx = 20, gy = 20, x0 = 36, y0 = 150;
const report = [];
for (let ci = 0; ci < CHARS.length; ci++) {
  const name = CHARS[ci];
  const cut = loadCutout(`${baseDir}/${name}/cutout.png`);
  const img = { w: W, h: H, data: new Uint8Array(W * H * 3) };
  rect(img, 0, 0, W, H, '#101425');
  rect(img, 0, 0, W, 8, '#ffd447');
  drawText(img, name.toUpperCase(), 48, 40, 7, '#f4f2ea');
  drawText(img, 'KOMIK MINI 4 PANEL', 50, 100, 2, '#8fe6ff');
  const tr1 = 'ENAM KARAKTER 3D', tr2 = 'TANPA TEKS DIALOG';
  drawText(img, tr1, W - 48 - textWidth(tr1, 2), 54, 2, '#9fb0d0');
  drawText(img, tr2, W - 48 - textWidth(tr2, 2), 86, 2, '#ffd447');
  const panelCounts = [], panelBgs = [], panelSym = [];
  for (let n = 0; n < 4; n++) {
    const px = x0 + (n % 2) * (pw + gx), py = y0 + Math.floor(n / 2) * (ph + gy);
    const bgName = BGS[(ci + n) % BGS.length];
    const bg = getBg(bgName);
    drawCover(img, px, py, pw, ph, bg);
    let res, bubble;
    if (n === 0 || n === 2) {
      res = placeChar(img, cut, cut.full, px + 90, py + 140, pw - 180, ph - 175, n === 2, 'bottom');
      const bx = n === 0 ? px + 175 : px + pw - 175;
      const targetX = res.x + res.w * (n === 0 ? 0.38 : 0.62);
      const targetY = res.y + res.h * 0.16;
      bubble = drawBubble(img, bx, py + 165, 135, 92, targetX, targetY, SYMBOLS[n]);
    } else {
      res = placeChar(img, cut, cut.head, px + 70, py + 265, pw - 140, ph - 335, n === 3, 'center');
      const bx = n === 1 ? px + pw - 175 : px + 175;
      const targetX = res.x + res.w * (n === 1 ? 0.68 : 0.32);
      const targetY = res.y + res.h * 0.20;
      bubble = drawBubble(img, bx, py + 165, 135, 92, targetX, targetY, SYMBOLS[n]);
    }
    if (res.drawn < 6000) throw Error(`${name} panel ${n + 1} karakter hanya ${res.drawn} px`);
    if (bubble.whitePx < 3000) throw Error(`${name} panel ${n + 1} balon hanya ${bubble.whitePx} px`);
    if (SYMBOLS[n] && bubble.symbolPx < 60) throw Error(`${name} panel ${n + 1} simbol ${SYMBOLS[n]} hanya ${bubble.symbolPx} px`);
    const border = '#55688f';
    rect(img, px, py, pw, 4, border); rect(img, px, py + ph - 4, pw, 4, border);
    rect(img, px, py, 4, ph, border); rect(img, px + pw - 4, py, 4, ph, border);
    rect(img, px + 12, py + 12, 58, 46, '#ffd447');
    drawText(img, String(n + 1), px + 30, py + 20, 4, '#141a2d');
    panelCounts.push(res.drawn);
    panelBgs.push(bgName);
    panelSym.push(SYMBOLS[n] || 'kosong');
  }
  if (new Set(panelBgs).size !== 4) throw Error(`${name} latar panel tidak unik`);
  const foot = 'KOMIK MINI 4 PANEL - TANPA DIALOG';
  drawText(img, foot, Math.floor((W - textWidth(foot, 2)) / 2), 2374, 2, '#65748a');
  const png = encodePng(W, H, img.data);
  const chk = decodePng(png);
  if (chk.w !== W || chk.h !== H || chk.bpp !== 3) throw Error(`${name} komik ukuran salah`);
  const outDir = `${baseDir}/${name}`;
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(`${outDir}/komik.png`, png);
  report.push(`${name}: komik.png 1600x2400 ${(png.length / 1024).toFixed(0)} KB | latar ${panelBgs.join(', ')} | karakter px ${panelCounts.join(', ')} | balon ${panelSym.join(', ')} | bingkai 4/4, nomor 1-4 | cocok dengan model dan latar`);
  console.log(name, 'OK', png.length, panelCounts);
}
const reportPath = baseDir === 'dist/assets' ? 'dist/komik-report.txt' : 'enam-karakter-3d/komik-report.txt';
fs.writeFileSync(reportPath, report.join('\n') + '\n');
console.log('komik selesai', report.length);
