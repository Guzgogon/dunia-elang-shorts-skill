import fs from 'node:fs';
import { deflateSync } from 'node:zlib';

const W = 1600, H = 2400;
const EYE = 1.35, F = 1750, HZ = H * 0.43, CX = W / 2;
let buf = new Uint8Array(W * H * 3);
let objs = [], glows = [];

const clamp = (v) => v < 0 ? 0 : v > 255 ? 255 : v;
function rgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function shade(hex, f) {
  const c = rgb(hex);
  return '#' + c.map((v) => clamp(Math.round(v * f)).toString(16).padStart(2, '0')).join('');
}
function px(x, y, c, a = 1) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const o = (y * W + x) * 3, r = rgb(c);
  buf[o] = clamp(buf[o] + (r[0] - buf[o]) * a);
  buf[o + 1] = clamp(buf[o + 1] + (r[1] - buf[o + 1]) * a);
  buf[o + 2] = clamp(buf[o + 2] + (r[2] - buf[o + 2]) * a);
}
function fillPoly(pts, c, a = 1) {
  const ys = pts.map((p) => p[1]);
  let y0 = Math.max(0, Math.floor(Math.min(...ys)));
  let y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
  const col = rgb(c);
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if ((p[1] <= yc && q[1] > yc) || (q[1] <= yc && p[1] > yc)) {
        xs.push(p[0] + (yc - p[1]) * (q[0] - p[0]) / (q[1] - p[1]));
      }
    }
    if (xs.length < 2) continue;
    xs.sort((m, n) => m - n);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      let xa = Math.max(0, Math.floor(xs[k])), xb = Math.min(W - 1, Math.ceil(xs[k + 1]));
      if (xb < xa) continue;
      for (let x = xa; x <= xb; x++) {
        const o = (y * W + x) * 3;
        buf[o] = clamp(buf[o] + (col[0] - buf[o]) * a);
        buf[o + 1] = clamp(buf[o + 1] + (col[1] - buf[o + 1]) * a);
        buf[o + 2] = clamp(buf[o + 2] + (col[2] - buf[o + 2]) * a);
      }
    }
  }
}
const rect = (x, y, w, h, c, a = 1) => fillPoly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, a);
function circle(cx, cy, r, c, a = 1) {
  const col = rgb(c);
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
  const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(H - 1, Math.ceil(cy + r));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) px(x, y, c, a);
  }
}
function vGrad(c0, c1, y0 = 0, y1 = H) {
  const a = rgb(c0), b = rgb(c1);
  for (let y = y0; y < y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0 - 1), col = a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const hex = '#' + col.map((v) => v.toString(16).padStart(2, '0')).join('');
    for (let x = 0; x < W; x++) { const o = (y * W + x) * 3; buf[o] = col[0]; buf[o + 1] = col[1]; buf[o + 2] = col[2]; }
  }
}
function glowPx(cx, cy, rx, ry, c, strength) {
  const col = rgb(c);
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(W - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (d >= 1) continue;
    const f = (1 - d) ** 2 * strength;
    const o = (y * W + x) * 3;
    buf[o] = clamp(buf[o] + col[0] * f); buf[o + 1] = clamp(buf[o + 1] + col[1] * f); buf[o + 2] = clamp(buf[o + 2] + col[2] * f);
  }
}
function P(x, y, z) {
  const s = F / Math.max(z, 0.28);
  return [CX + x * s, HZ - (y - EYE) * s];
}
const poly3 = (pts, c, a = 1) => fillPoly(pts.map((p) => P(p[0], p[1], p[2])), c, a);
function box(x0, x1, y0, y1, z0, z1, color, opt = {}) {
  if (x0 > x1) [x0, x1] = [x1, x0];
  if (y0 > y1) [y0, y1] = [y1, y0];
  if (z0 > z1) [z0, z1] = [z1, z0];
  const faces = [];
  if (z0 > 0.3) faces.push({ pts: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], color: shade(color, opt.front ?? 1) });
  if (x1 < 0.02 && z1 > 0.3) faces.push({ pts: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], color: shade(color, opt.side ?? 0.78) });
  if (x0 > -0.02 && z1 > 0.3) faces.push({ pts: [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], color: shade(color, opt.side ?? 0.78) });
  if (y1 < EYE - 0.02 && z1 > 0.3) faces.push({ pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], color: shade(color, opt.top ?? 1.15) });
  if (opt.bottom && y0 > EYE + 0.02) faces.push({ pts: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], color: shade(color, 0.7) });
  if (opt.near !== false && z0 <= 0.3 && z1 > 0.3) faces.push({ pts: [[x0, y0, 0.3], [x1, y0, 0.3], [x1, y1, 0.3], [x0, y1, 0.3]], color: shade(color, opt.front ?? 1) });
  objs.push({ depth: (z0 + z1) / 2, faces });
}
function panel(x0, x1, y0, y1, z, color, a = 1) {
  objs.push({ depth: z - 0.015, faces: [{ pts: [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], color, alpha: a }] });
}
function wallPanelX(x, y0, y1, z0, z1, color, a = 1) {
  objs.push({ depth: (z0 + z1) / 2 - 0.02, faces: [{ pts: [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], color, alpha: a }] });
}
function glow3(x, y, z, rx, ry, color, strength) {
  const s = P(x, y, z);
  glows.push({ sx: s[0], sy: s[1], rx, ry, color, strength });
}
function flush() {
  objs.sort((a, b) => b.depth - a.depth);
  for (const o of objs) for (const f of o.faces) poly3(f.pts, f.color, f.alpha ?? 1);
  for (const g of glows) glowPx(g.sx, g.sy, g.rx, g.ry, g.color, g.strength);
  objs = []; glows = [];
}
function floorPlane(w, d, color, zNear = 0.5) {
  poly3([[-w, 0, zNear], [w, 0, zNear], [w, 0, d], [-w, 0, d]], color);
}
function room(w, h, d, wall, floor, ceil) {
  poly3([[-w, 0, d], [w, 0, d], [w, h, d], [-w, h, d]], wall);
  poly3([[-w, 0, d], [-w, 0, 0.45], [-w, h, 0.45], [-w, h, d]], shade(wall, 0.93));
  poly3([[w, 0, 0.45], [w, 0, d], [w, h, d], [w, h, 0.45]], shade(wall, 0.88));
  poly3([[-w, 0, 0.45], [w, 0, 0.45], [w, 0, d], [-w, 0, d]], floor);
  poly3([[-w, h, 0.45], [-w, h, d], [w, h, d], [w, h, 0.45]], ceil);
}
const floorGrid = (w, d, color, step = 1, a = 0.5) => {
  for (let z = 1; z < d; z += step) poly3([[-w, 0.004, z], [w, 0.004, z], [w, 0.004, z + 0.035], [-w, 0.004, z + 0.035]], color, a);
  for (let x = -Math.floor(w); x <= Math.floor(w); x++) poly3([[x, 0.005, 0.5], [x + 0.03, 0.005, 0.5], [x + 0.03, 0.005, d], [x, 0.005, d]], color, a);
};
function stars(n, seed = 7) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * H * 0.42, r = rnd() * 2 + 0.6;
    circle(x, y, r, rnd() > 0.8 ? '#ffe9a8' : '#d5e8ff', 0.85);
  }
}
function skyline(baseY, d, color, lit = 0.5, seed = 3) {
  let s = seed;
  const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
  let x = -9;
  while (x < 9) {
    const wd = 0.7 + rnd() * 1.1, ht = 1.5 + rnd() * 4.5;
    box(x, x + wd, 0, ht, d + rnd(), d + rnd() + 0.2, color);
    if (lit > 0) {
      const cols = Math.max(1, Math.floor(wd / 0.35)), rows = Math.max(1, Math.floor(ht / 0.5));
      for (let cx = 0; cx < cols; cx++) for (let ry = 0; ry < rows; ry++) {
        if (rnd() < lit) {
          const wx0 = x + 0.12 + cx * (wd - 0.2) / cols, wy0 = 0.4 + ry * (ht - 0.5) / rows;
          panel(wx0, wx0 + 0.14, wy0, wy0 + 0.22, d - 0.05, rnd() > 0.3 ? '#ffe08a' : '#8fe6ff');
        }
      }
    }
    x += wd + 0.05 + rnd() * 0.15;
  }
}
function save(name) {
  const roomBuf = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) {
    roomBuf[y * (W * 3 + 1)] = 0;
    roomBuf.set(Buffer.from(buf.buffer, y * W * 3, W * 3), y * (W * 3 + 1) + 1);
  }
  const crcT = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
  const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, cr]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(roomBuf, { level: 6 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  fs.mkdirSync('dist/assets/latar', { recursive: true });
  fs.writeFileSync(`dist/assets/latar/${name}.png`, png);
  console.log(name, png.length);
}
function reset() { buf = new Uint8Array(W * H * 3); objs = []; glows = []; }

// 1. Lorong sekolah
function lorongSekolah() {
  reset();
  const w = 2.2, h = 2.75, d = 24;
  vGrad('#f7f3e4', '#e7e0cd');
  room(w, h, d, '#f3ead4', '#d8cfb8', '#faf7ec');
  // wainscot
  poly3([[-w + 0.01, 0, d], [-w + 0.01, 0, 0.5], [-w + 0.01, 1.05, 0.5], [-w + 0.01, 1.05, d]], '#2f8580');
  poly3([[w - 0.01, 0, 0.5], [w - 0.01, 0, d], [w - 0.01, 1.05, d], [w - 0.01, 1.05, 0.5]], '#2f8580');
  floorGrid(w, d, '#bfb397', 1, 0.45);
  // end wall
  poly3([[-w, 0, d], [w, 0, d], [w, h, d], [-w, h, d]], '#4a9b93');
  panel(-0.85, 0.85, 0, 2.05, d - 0.03, '#2a6f6b');
  panel(-0.04, 0.04, 0, 2.05, d - 0.05, '#c9f0ea');
  panel(-0.65, 0.65, 1.4, 1.9, d - 0.07, '#bfefff');
  panel(-w + 0.5, -w + 1.8, 1.25, 2.2, d - 0.04, '#bfefff');
  panel(w - 1.8, w - 0.5, 1.25, 2.2, d - 0.04, '#bfefff');
  // windows along right wall
  for (let z = 2.2; z < 21; z += 3.2) {
    wallPanelX(w - 0.03, 1.25, 2.25, z, z + 1.7, '#aee8ff');
    wallPanelX(w - 0.04, 1.2, 1.3, z - 0.05, z + 1.75, '#fff8e7');
    wallPanelX(w - 0.04, 2.2, 2.3, z - 0.05, z + 1.75, '#fff8e7');
    wallPanelX(w - 0.04, 1.2, 2.3, z - 0.05, z, '#fff8e7');
    wallPanelX(w - 0.04, 1.2, 2.3, z + 1.7, z + 1.75, '#fff8e7');
  }
  // lockers left
  const lockerColors = ['#2f8580', '#e9efe0', '#2f8580', '#ffbf14', '#2f8580', '#e9efe0'];
  for (let i = 0; i < 10; i++) {
    const z0 = 1.7 + i * 1.2, color = lockerColors[i % lockerColors.length];
    box(-w + 0.08, -w + 0.72, 0.15, 2.1, z0, z0 + 1.05, color);
    wallPanelX(-w + 0.73, 0.3, 1.95, z0 + 0.12, z0 + 0.93, shade(color, 1.18));
    wallPanelX(-w + 0.74, 1.55, 1.7, z0 + 0.3, z0 + 0.75, '#263247');
    wallPanelX(-w + 0.74, 0.45, 0.55, z0 + 0.3, z0 + 0.75, '#263247');
  }
  // ceiling lamps
  for (let z = 3; z < 21; z += 3.6) {
    box(-0.36, 0.36, 2.6, 2.68, z, z + 0.9, '#fff3b0');
    panel(-0.3, 0.3, 2.595, 2.605, z + 0.45, '#fffbe6');
    glow3(0, 2.55, z + 0.45, 110, 80, '#fff2b0', 0.28);
  }
  // plants & notice board
  box(-w + 0.25, -w + 0.95, 0.0, 0.5, 22.2, 22.9, '#d97a4a');
  box(-w + 0.1, -w + 1.1, 0.5, 1.6, 22.1, 23.0, '#3f9b62');
  box(w - 1.2, w - 0.2, 0.9, 1.9, 21.0, 21.14, '#ffbf14');
  panel(w - 1.1, w - 0.3, 1.0, 1.8, 20.98, '#fff5dd');
  flush();
  save('lorong-sekolah');
}

// 2. Jalan kota siang
function jalanKotaSiang() {
  reset();
  vGrad('#63ccff', '#d9f6ff', 0, H * 0.5);
  glowPx(W * 0.8, H * 0.14, 300, 300, '#fff2b0', 0.65);
  circle(W * 0.8, H * 0.14, 95, '#fff3b8');
  // clouds
  for (const [cx, cy, s] of [[0.2, 0.12, 1], [0.55, 0.08, 0.8], [0.9, 0.2, 0.65], [0.35, 0.24, 0.7]]) {
    const X = cx * W, Y = cy * H, R = 80 * s;
    rect(X - R * 1.6, Y - R * 0.4, R * 3.2, R * 0.9, '#ffffff', 0.95);
    circle(X - R * 0.7, Y - R * 0.35, R * 0.55, '#ffffff', 0.95);
    circle(X + R * 0.15, Y - R * 0.6, R * 0.7, '#ffffff', 0.95);
    circle(X + R * 0.85, Y - R * 0.25, R * 0.45, '#ffffff', 0.95);
  }
  // ground
  poly3([[-10, 0, 0.6], [10, 0, 0.6], [10, 0, 90], [-10, 0, 90]], '#56627b');
  poly3([[-10, 0, 0.6], [-5, 0, 0.6], [-5, 0, 90], [-10, 0, 90]], '#d7dce8');
  poly3([[5, 0, 0.6], [10, 0, 0.6], [10, 0, 90], [5, 0, 90]], '#d7dce8');
  poly3([[-5.05, 0, 0.6], [-4.85, 0, 0.6], [-4.85, 0, 90], [-5.05, 0, 90]], '#aeb7cb');
  poly3([[4.85, 0, 0.6], [5.05, 0, 0.6], [5.05, 0, 90], [4.85, 0, 90]], '#aeb7cb');
  // road markings
  for (let z = 4; z < 70; z += 4.5) poly3([[-0.12, 0.01, z], [0.12, 0.01, z], [0.12, 0.01, z + 2.2], [-0.12, 0.01, z + 2.2]], '#ffd447');
  for (let x = -4.5; x < 4.5; x += 1.05) poly3([[x, 0.012, 4.2], [x + 0.55, 0.012, 4.2], [x + 0.55, 0.012, 6.2], [x, 0.012, 6.2]], '#f5f8ff', 0.9);
  poly3([[-4.9, 0.011, 1.5], [-4.65, 0.011, 1.5], [-4.65, 0.011, 70], [-4.9, 0.011, 70]], '#ffd447', 0.55);
  poly3([[4.65, 0.011, 1.5], [4.9, 0.011, 1.5], [4.9, 0.011, 70], [4.65, 0.011, 70]], '#ffd447', 0.55);
  // distant skyline haze
  for (let i = 0; i < 12; i++) {
    const x = -8 + i * 1.5, ht = 2.2 + ((i * 37) % 30) / 10;
    box(x, x + 1.1, 0, ht, 68 + (i % 3) * 1.5, 69 + (i % 3) * 1.5, i % 2 ? '#8ecbe0' : '#a6d8e8');
  }
  const cols = ['#ffbf14', '#37a6a0', '#ef7f9a', '#7fd3b0', '#f27623', '#9862cd'];
  const segs = [[7, 12.5, 4.2], [13.4, 19.5, 6.2], [20.4, 27.5, 5.0], [28.4, 36.5, 7.0], [37.4, 47.5, 4.8], [48.4, 61, 6.5]];
  for (const side of [-1, 1]) {
    segs.forEach(([z0, z1, ht], i) => {
      const color = cols[(i + (side > 0 ? 2 : 0)) % cols.length];
      const xa = side < 0 ? -9.5 : 5.1, xb = side < 0 ? -5.1 : 9.5;
      box(xa, xb, 0, ht, z0, z1, color);
      // shopfront band
      const faceX = side < 0 ? xb + 0.01 : xa - 0.01;
      wallPanelX(faceX, 0.35, 2.0, z0 + 0.5, z1 - 0.5, shade(color, 0.55), 0.85);
      wallPanelX(faceX, 2.25, 2.85, z0 + 0.35, z1 - 0.35, i % 2 ? '#fff5dd' : '#2f3b58');
      // windows
      for (let wz = z0 + 0.7; wz < z1 - 0.9; wz += 1.45) for (let wy = 3.2; wy < ht - 0.6; wy += 1.15) {
        wallPanelX(faceX, wy + 0.05, wy + 0.75, wz, wz + 0.85, ((Math.round(wz * 10) + Math.round(wy * 10)) % 5 === 0) ? '#ffe08a' : '#bfeaff');
        wallPanelX(faceX, wy + 0.68, wy + 0.78, wz - 0.04, wz + 0.92, shade(color, 0.8));
      }
      // awning
      box(side < 0 ? xb - 0.2 : xa - 0.45, side < 0 ? xb + 0.45 : xa + 0.2, 2.0, 2.2, z0 + 0.4, z1 - 0.4, i % 2 ? '#ffbf14' : '#f27623');
    });
  }
  // streetlamps & trees
  for (const side of [-1, 1]) for (const z of [10, 22, 34, 46]) {
    const x = side * 5.7;
    box(x - 0.08, x + 0.08, 0, 4.1, z - 0.08, z + 0.08, '#39445f');
    box(side < 0 ? x : x - 0.6, side < 0 ? x + 0.6 : x, 4.05, 4.2, z - 0.12, z + 0.12, '#fff1b0');
    glow3(x - side * 0.2, 4.0, z, 70, 60, '#fff1b0', 0.35);
  }
  for (const [side, z] of [[-1, 7.2], [1, 9.4], [-1, 17], [1, 19], [-1, 29], [1, 31]]) {
    const x = side * 6.1;
    box(x - 0.16, x + 0.16, 0, 1.25, z - 0.16, z + 0.16, '#8a5a36');
    box(x - 0.55, x + 0.55, 1.25, 2.0, z - 0.55, z + 0.55, '#3f9b62');
    box(x - 0.38, x + 0.38, 2.0, 2.65, z - 0.38, z + 0.38, '#55b873');
  }
  // traffic light
  box(4.35, 4.5, 0, 2.7, 7.7, 7.85, '#2c3852');
  box(4.2, 4.7, 2.7, 3.65, 7.62, 7.95, '#1b2237');
  panel(4.3, 4.6, 3.4, 3.56, 7.6, '#ff5964');
  panel(4.3, 4.6, 3.16, 3.32, 7.6, '#ffd447');
  panel(4.3, 4.6, 2.92, 3.08, 7.6, '#5ee29a');
  // block car
  box(1.1, 2.9, 0.28, 0.95, 15, 19.4, '#e5484d');
  box(1.35, 2.65, 0.95, 1.55, 15.8, 18.6, '#e5484d');
  panel(1.45, 2.55, 1.05, 1.46, 15.76, '#bfefff');
  panel(1.3, 2.7, 0.42, 0.62, 14.97, '#2c3852');
  for (const wx of [1.35, 2.6]) for (const wz of [15.8, 18.5]) {
    box(wx - 0.2, wx + 0.2, 0, 0.55, wz - 0.38, wz + 0.38, '#222738');
  }
  box(1.15, 1.55, 0.62, 0.78, 14.92, 15.0, '#fff3b8');
  box(2.45, 2.85, 0.62, 0.78, 14.92, 15.0, '#fff3b8');
  // sidewalk benches
  for (const [side, z] of [[-1, 12], [1, 26]]) {
    const x = side * 5.9;
    box(x - 0.45, x + 0.45, 0.42, 0.52, z - 0.3, z + 0.3, '#8a5a36');
    box(x - 0.45, x + 0.45, 0.52, 0.95, z + (side < 0 ? 0.22 : 0.22), z + 0.3, '#8a5a36');
  }
  flush();
  save('jalan-kota-siang');
}

// 3. Ruang keluarga
function ruangKeluarga() {
  reset();
  const w = 3.0, h = 2.75, d = 8.6;
  vGrad('#f7e8cd', '#eed7b5');
  room(w, h, d, '#f2dfc0', '#b07845', '#fbf4e4');
  // floor boards
  for (let z = 1; z < d; z += 0.55) poly3([[-w, 0.004, z], [w, 0.004, z], [w, 0.004, z + 0.035], [-w, 0.004, z + 0.035]], '#93603a', 0.55);
  for (let x = -2.5; x <= 2.5; x += 1.0) poly3([[x, 0.005, 0.5], [x + 0.04, 0.005, 0.5], [x + 0.04, 0.005, d], [x, 0.005, d]], '#93603a', 0.4);
  // wall trim
  poly3([[-w + 0.01, 0, d], [-w + 0.01, 0, 0.5], [-w + 0.01, 0.16, 0.5], [-w + 0.01, 0.16, d]], '#e7d2ae');
  poly3([[w - 0.01, 0, 0.5], [w - 0.01, 0, d], [w - 0.01, 0.16, d], [w - 0.01, 0.16, 0.5]], '#e7d2ae');
  // rug
  poly3([[-1.9, 0.012, 3.2], [1.9, 0.012, 3.2], [1.9, 0.012, 5.9], [-1.9, 0.012, 5.9]], '#e07a6a');
  poly3([[-1.6, 0.013, 3.45], [1.6, 0.013, 3.45], [1.6, 0.013, 5.65], [-1.6, 0.013, 5.65]], '#f5d9b8');
  poly3([[-1.35, 0.014, 3.7], [1.35, 0.014, 3.7], [1.35, 0.014, 5.4], [-1.35, 0.014, 5.4]], '#e07a6a');
  // window on back wall
  panel(-2.0, -0.35, 1.05, 2.3, d - 0.03, '#8fd8f5');
  panel(-1.9, -0.45, 1.15, 2.2, d - 0.04, '#bdeeff');
  panel(-1.95, -0.4, 1.55, 1.63, d - 0.06, '#fff8e7');
  panel(-1.25, -1.17, 1.1, 2.25, d - 0.06, '#fff8e7');
  panel(-2.12, -1.98, 0.95, 2.4, d - 0.05, '#f27623');
  panel(-0.42, -0.28, 0.95, 2.4, d - 0.05, '#f27623');
  // curtains
  for (const x of [-2.25, -2.05, -0.35, -0.15]) panel(x, x + 0.14, 1.0, 2.42, d - 0.08, x < -1 ? '#e8641a' : '#ff8a3c');
  // tv unit
  box(0.5, 2.4, 0, 0.55, 7.8, 8.35, '#8a5a36');
  box(0.65, 1.25, 0.55, 1.0, 8.15, 8.35, '#734a2c');
  box(1.65, 2.25, 0.55, 1.0, 8.15, 8.35, '#734a2c');
  box(0.75, 2.15, 0.7, 1.85, 8.02, 8.17, '#171c2b');
  panel(0.88, 2.02, 0.8, 1.75, 8.0, '#23345c');
  panel(1.0, 1.6, 1.2, 1.55, 7.99, '#5f9fe0', 0.7);
  glow3(1.45, 1.25, 7.98, 120, 100, '#6fb7ff', 0.22);
  // sofa left/back
  box(-2.5, -0.4, 0.18, 0.85, 5.0, 6.5, '#2f8580');
  box(-2.5, -0.4, 0.85, 1.5, 6.25, 6.55, '#2a7672');
  box(-2.55, -2.3, 0.18, 0.95, 5.0, 6.5, '#256b68');
  box(-0.6, -0.35, 0.18, 0.95, 5.0, 6.5, '#256b68');
  panel(-2.2, -1.5, 0.8, 1.35, 6.23, '#3a9b95');
  panel(-1.35, -0.65, 0.8, 1.35, 6.23, '#3a9b95');
  panel(-2.1, -1.4, 0.35, 0.75, 4.98, '#f5e6c8');
  panel(-1.2, -0.5, 0.35, 0.75, 4.98, '#f5e6c8');
  // coffee table
  box(-0.85, 0.85, 0.32, 0.42, 4.0, 5.0, '#8a5a36');
  for (const lx of [-0.72, 0.66]) for (const lz of [4.1, 4.8]) box(lx, lx + 0.1, 0, 0.32, lz, lz + 0.1, '#6c4428');
  box(-0.4, 0.15, 0.42, 0.52, 4.35, 4.7, '#ef7f9a');
  box(0.25, 0.5, 0.42, 0.55, 4.25, 4.5, '#ffbf14');
  // floor lamp right
  box(2.3, 2.42, 0, 1.65, 6.5, 6.62, '#39445f');
  box(2.12, 2.6, 0, 0.1, 6.35, 6.77, '#39445f');
  box(2.0, 2.72, 1.6, 1.95, 6.3, 6.82, '#ffbf14');
  glow3(2.36, 1.8, 6.28, 130, 120, '#ffd447', 0.35);
  // plant right corner
  box(2.35, 2.85, 0, 0.5, 7.2, 7.7, '#d97a4a');
  box(2.3, 2.9, 0.5, 1.3, 7.15, 7.75, '#3f9b62');
  box(2.4, 2.8, 1.3, 1.85, 7.25, 7.65, '#55b873');
  // wall frame right wall
  wallPanelX(w - 0.04, 1.3, 2.0, 2.0, 3.2, '#8a5a36');
  wallPanelX(w - 0.05, 1.4, 1.9, 2.1, 3.1, '#7fd3b0');
  flush();
  save('ruang-keluarga');
}

// 4. Kamar rumah sakit
function kamarRumahSakit() {
  reset();
  const w = 3.0, h = 2.75, d = 8.6;
  vGrad('#f4fffb', '#dff3ee');
  room(w, h, d, '#e7f6f1', '#cfe8e5', '#f8fffd');
  poly3([[-w + 0.01, 0, d], [w - 0.01, 0, d], [w - 0.01, 1.1, d], [-w + 0.01, 1.1, d]], '#bfe7df', 0.8);
  floorGrid(w, d, '#a8d2cd', 1.2, 0.45);
  // window back wall
  panel(-2.2, -0.5, 1.05, 2.35, d - 0.03, '#8ed5f2');
  panel(-2.1, -0.6, 1.15, 2.25, d - 0.04, '#c3efff');
  panel(-2.16, -0.54, 1.6, 1.68, d - 0.06, '#f8fffd');
  panel(-1.4, -1.32, 1.1, 2.3, d - 0.06, '#f8fffd');
  panel(-2.28, -2.12, 0.95, 2.45, d - 0.05, '#8fd9d0');
  panel(-0.56, -0.4, 0.95, 2.45, d - 0.05, '#8fd9d0');
  // wall cabinet on back right
  box(0.65, 2.25, 1.25, 2.05, d - 0.28, d - 0.05, '#f8fffd');
  panel(0.8, 1.4, 1.35, 1.95, d - 0.29, '#d9f1ec');
  panel(1.5, 2.1, 1.35, 1.95, d - 0.29, '#d9f1ec');
  panel(0.78, 0.86, 1.6, 1.7, d - 0.31, '#5fc8c0');
  panel(1.48, 1.56, 1.6, 1.7, d - 0.31, '#5fc8c0');
  // bed
  box(0.1, 1.45, 0.25, 0.5, 3.5, 6.4, '#eef5f5');
  for (const [lx, lz] of [[0.18, 3.6], [1.25, 3.6], [0.18, 6.1], [1.25, 6.1]]) box(lx, lx + 0.12, 0, 0.25, lz, lz + 0.12, '#9fb7c4');
  box(0.15, 1.4, 0.5, 0.72, 3.55, 6.3, '#ffffff');
  box(0.15, 1.4, 0.72, 0.86, 3.6, 5.35, '#5fc8c0');
  box(0.15, 1.4, 0.86, 0.9, 4.75, 5.05, '#9fe6df');
  box(0.35, 1.2, 0.72, 0.88, 5.5, 6.15, '#e7f1ff');
  box(0.1, 1.45, 0.5, 1.4, 6.3, 6.5, '#bfe0e6');
  box(0.1, 1.45, 0.5, 1.0, 3.3, 3.45, '#bfe0e6');
  // bedside table & lamp
  box(1.65, 2.2, 0, 0.65, 5.85, 6.35, '#f4fbf9');
  box(1.78, 2.08, 0.65, 0.72, 6.0, 6.22, '#bfe0e6');
  box(1.82, 2.04, 0.72, 1.02, 6.03, 6.2, '#ffd447');
  glow3(1.93, 0.95, 6.0, 90, 85, '#fff1b0', 0.3);
  // IV stand left of bed
  box(-0.42, -0.32, 0, 2.05, 5.55, 5.65, '#9fb7c4');
  box(-0.6, -0.15, 0, 0.08, 5.35, 5.85, '#9fb7c4');
  box(-0.55, -0.2, 1.45, 1.85, 5.53, 5.67, '#c9efff');
  panel(-0.5, -0.25, 1.5, 1.7, 5.52, '#eaf8ff');
  box(-0.52, -0.22, 2.0, 2.08, 5.55, 5.65, '#9fb7c4');
  // chair left
  box(-2.25, -1.5, 0.35, 0.48, 4.4, 5.0, '#bfe7df');
  box(-2.25, -2.05, 0.48, 1.15, 4.4, 5.0, '#bfe7df');
  for (const [lx, lz] of [[-2.2, 4.45], [-1.6, 4.45], [-2.2, 4.9], [-1.6, 4.9]]) box(lx, lx + 0.1, 0, 0.35, lz, lz + 0.08, '#8fb7b5');
  // curtain back left
  for (let i = 0; i < 5; i++) panel(-2.85 + i * 0.28, -2.72 + i * 0.28, 1.0, 2.55, 7.0 - i * 0.01, i % 2 ? '#a6e3da' : '#8fd9d0');
  // floor mat
  poly3([[-1.2, 0.015, 2.4], [1.4, 0.015, 2.4], [1.4, 0.015, 3.1], [-1.2, 0.015, 3.1]], '#8fd9d0', 0.8);
  flush();
  save('kamar-rumah-sakit');
}

// 5. Pasar malam
function pasarMalam() {
  reset();
  vGrad('#071026', '#1d2c5e', 0, H * 0.5);
  stars(90, 19);
  circle(W * 0.2, H * 0.12, 78, '#fff3b8');
  circle(W * 0.2 + 34, H * 0.12 - 18, 68, '#0a1330');
  glowPx(W * 0.2, H * 0.12, 240, 240, '#dfe8ff', 0.28);
  // skyline
  for (let i = 0; i < 14; i++) {
    const x = -10 + i * 1.55, ht = 1.6 + ((i * 53) % 36) / 10;
    box(x, x + 1.2, 0, ht, 52 + (i % 3) * 2, 53 + (i % 3) * 2, i % 2 ? '#121b3a' : '#172347');
    for (let w2 = 0; w2 < 2; w2++) for (let h2 = 0; h2 < Math.floor(ht / 0.8); h2++) {
      if ((i + w2 + h2) % 3 === 0) panel(x + 0.25 + w2 * 0.45, x + 0.45 + w2 * 0.45, 0.5 + h2 * 0.7, 0.8 + h2 * 0.7, 51.9, '#ffd98a');
    }
  }
  // ground
  poly3([[-10, 0, 0.6], [10, 0, 0.6], [10, 0, 60], [-10, 0, 60]], '#232b4b');
  poly3([[-2.2, 0.01, 0.6], [2.2, 0.01, 0.6], [2.2, 0.01, 60], [-2.2, 0.01, 60]], '#2b355c');
  poly3([[-0.06, 0.012, 1.2], [0.06, 0.012, 1.2], [0.06, 0.012, 50], [-0.06, 0.012, 50]], '#4c5a8a', 0.6);
  const stallColors = [['#ef4444', '#fff5dd'], ['#ffbf14', '#fff5dd'], ['#2fb7a8', '#fff5dd'], ['#f27623', '#fff5dd'], ['#9862cd', '#fff5dd']];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z0 = 4.2 + i * 3.1, z1 = z0 + 2.3;
      const [main, alt] = stallColors[(i + (side > 0 ? 2 : 0)) % stallColors.length];
      const xa = side < 0 ? -4.1 : 2.0, xb = side < 0 ? -2.0 : 4.1;
      box(xa, xb, 0, 1.0, z0, z1, '#8a5a36');
      panel(xa + 0.12, xb - 0.12, 0.15, 0.85, z0 - 0.02, shade(main, 0.55), 0.85);
      // countertop goods crates
      box(xa + 0.15, xb - 0.15, 1.0, 1.08, z0 - 0.05, z1 + 0.05, '#b07845');
      for (let k = 0; k < 3; k++) {
        const gx = xa + 0.3 + k * 0.68, col = [main, '#7fd3b0', '#ffd447'][k % 3];
        box(gx, gx + 0.5, 1.08, 1.35, z0 + 0.5, z0 + 1.15, col);
      }
      // awning stripes
      const acols = [main, alt];
      for (let s = 0; s < 6; s++) {
        const sx0 = xa - 0.25 + s * ((xb - xa + 0.5) / 6), sx1 = sx0 + (xb - xa + 0.5) / 6;
        box(sx0, sx1, 2.25, 2.42, z0 - 0.25, z1 + 0.15, acols[s % 2]);
      }
      // poles
      for (const pz of [z0 - 0.1, z1 - 0.05]) {
        box(side < 0 ? xb - 0.1 : xa + 0.02, side < 0 ? xb : xa + 0.1, 0, 2.25, pz, pz + 0.08, '#4b5677');
      }
      // hanging light under awning
      box(side < 0 ? xb - 0.4 : xa + 0.3, side < 0 ? xb - 0.2 : xa + 0.5, 1.92, 2.06, z0 + 0.9, z0 + 1.1, '#fff3b0');
      glow3(side < 0 ? xb - 0.3 : xa + 0.4, 1.98, z0 + 1.0, 95, 85, '#ffd97a', 0.42);
      glow3(side * 2.2, 0.02, z0 + 1.2, 150, 70, main, 0.18);
    }
  }
  // string lights across street
  for (let z = 4.4; z < 27; z += 3.0) {
    for (let k = 0; k <= 8; k++) {
      const x = -3.4 + k * 0.85, y = 2.95 - 0.45 * Math.cos(x / 3.4 * Math.PI / 2);
      const col = ['#ffd447', '#ff7a59', '#7fe6ff', '#ffd447'][(k + Math.round(z)) % 4];
      box(x - 0.055, x + 0.055, y - 0.055, y + 0.055, z - 0.055, z + 0.055, col, { front: 1.5, side: 1.5, top: 1.5 });
      glow3(x, y, z - 0.1, 55, 55, col, 0.5);
    }
  }
  // lanterns near foreground
  for (const [x, y, z, col] of [[-1.3, 3.0, 3.4, '#ff6b6b'], [1.2, 3.15, 3.7, '#ffd447'], [-0.2, 2.8, 5.0, '#ff9f43']]) {
    box(x - 0.16, x + 0.16, y - 0.24, y + 0.24, z - 0.16, z + 0.16, col, { front: 1.25, side: 1.1, top: 1.2 });
    glow3(x, y, z - 0.2, 120, 120, col, 0.4);
  }
  // barrel & crates foreground
  box(-3.9, -3.3, 0, 0.8, 2.4, 3.0, '#7a4d2d');
  box(3.2, 3.9, 0, 0.65, 2.6, 3.2, '#8a5a36');
  box(3.15, 3.55, 0.65, 1.1, 2.65, 3.05, '#ffbf14');
  flush();
  save('pasar-malam');
}

// 6. Atap kota malam
function atapKotaMalam() {
  reset();
  vGrad('#060d22', '#1a2750', 0, H * 0.52);
  stars(120, 41);
  glowPx(W * 0.75, H * 0.16, 360, 360, '#e8f0ff', 0.4);
  circle(W * 0.75, H * 0.16, 105, '#f4f1dc');
  circle(W * 0.75 - 28, H * 0.16 - 20, 92, '#e9e6cf', 0.5);
  glowPx(W * 0.5, H * 0.43, 900, 220, '#3c6ad8', 0.3);
  // distant skyline silhouettes
  for (let i = 0; i < 16; i++) {
    const x = -13 + i * 1.7, ht = 2.2 + ((i * 71) % 55) / 10;
    box(x, x + 1.35, 0, ht, 30 + (i % 3) * 2, 31 + (i % 3) * 2, i % 2 ? '#0e1735' : '#121d40');
    for (let k = 0; k < 3; k++) for (let j = 0; j < Math.floor(ht / 0.75); j++) {
      if ((i * 3 + k + j) % 4 === 0) panel(x + 0.2 + k * 0.38, x + 0.38 + k * 0.38, 0.45 + j * 0.65, 0.72 + j * 0.65, 29.9, (i + k) % 3 ? '#ffdd8a' : '#8fe6ff');
    }
  }
  // rooftop floor
  poly3([[-4.2, 0, 0.6], [4.2, 0, 0.6], [4.2, 0, 15], [-4.2, 0, 15]], '#2b3454');
  for (let z = 1.2; z < 14; z += 1.3) poly3([[-4.2, 0.004, z], [4.2, 0.004, z], [4.2, 0.004, z + 0.04], [-4.2, 0.004, z + 0.04]], '#222a48', 0.7);
  for (let x = -4; x <= 4; x += 1.3) poly3([[x, 0.005, 0.6], [x + 0.04, 0.005, 0.6], [x + 0.04, 0.005, 15], [x, 0.005, 15]], '#222a48', 0.7);
  // parapet walls
  poly3([[-4.2, 0, 9.5], [4.2, 0, 9.5], [4.2, 1.05, 9.5], [-4.2, 1.05, 9.5]], '#3b4870');
  poly3([[-4.2, 1.05, 9.5], [4.2, 1.05, 9.5], [4.2, 1.05, 9.72], [-4.2, 1.05, 9.72]], '#566691');
  poly3([[-4.2, 0, 9.72], [4.2, 0, 9.72], [4.2, 1.05, 9.72], [-4.2, 1.05, 9.72]], '#2d385a', 0.8);
  poly3([[-4.2, 0, 0.6], [-4.2, 0, 9.5], [-4.2, 1.05, 9.5], [-4.2, 1.05, 0.6]], '#334064');
  poly3([[4.2, 0, 0.6], [4.2, 0, 9.5], [4.2, 1.05, 9.5], [4.2, 1.05, 0.6]], '#2b375a');
  // water tower left
  for (const lx of [-3.2, -1.9]) for (const lz of [6.4, 8.0]) box(lx, lx + 0.12, 0, 1.7, lz, lz + 0.12, '#4b5677');
  box(-3.4, -1.7, 1.7, 2.85, 6.3, 8.15, '#b0603c');
  box(-3.45, -1.65, 2.0, 2.12, 6.25, 8.2, '#8a4428');
  box(-3.45, -1.65, 2.5, 2.62, 6.25, 8.2, '#8a4428');
  box(-3.15, -1.95, 2.85, 3.0, 6.55, 7.9, '#7a4d2d');
  // rooftop hut right back
  box(1.9, 3.6, 0, 2.25, 8.4, 9.5, '#3b4a74');
  box(1.75, 3.75, 2.25, 2.45, 8.25, 9.5, '#566691');
  panel(2.35, 3.1, 0.02, 1.95, 8.37, '#283453');
  panel(2.5, 2.55, 1.0, 1.25, 8.35, '#ffd447');
  box(3.35, 3.5, 0.9, 1.02, 8.28, 8.4, '#ffe6a1');
  glow3(3.42, 0.96, 8.25, 110, 100, '#ffd98a', 0.36);
  // AC units right
  box(1.3, 2.55, 0.1, 0.95, 5.6, 6.5, '#c9d2e4');
  box(1.45, 2.4, 0.95, 1.05, 5.7, 6.4, '#aeb9d0');
  for (let i = 0; i < 4; i++) panel(1.45, 2.4, 0.2 + i * 0.17, 0.28 + i * 0.17, 5.58, '#5d6b8c');
  panel(1.34, 1.46, 0.78, 0.88, 5.57, '#6fe1d2');
  glow3(1.4, 0.83, 5.55, 45, 45, '#6fe1d2', 0.5);
  box(1.15, 2.2, 0.1, 0.8, 7.1, 7.8, '#b5c0d8');
  for (let i = 0; i < 3; i++) panel(1.3, 2.05, 0.3 + i * 0.15, 0.37 + i * 0.15, 7.08, '#5d6b8c');
  // antenna
  box(-0.6, -0.48, 0, 4.4, 8.7, 8.82, '#8b97b8');
  box(-1.0, -0.08, 4.0, 4.08, 8.72, 8.8, '#8b97b8');
  box(-0.9, -0.18, 4.35, 4.42, 8.72, 8.8, '#8b97b8');
  box(-0.62, -0.46, 4.4, 4.56, 8.68, 8.84, '#ff5964');
  glow3(-0.54, 4.48, 8.65, 80, 80, '#ff5964', 0.6);
  // crates & plant foreground
  box(-0.9, -0.1, 0, 0.6, 3.1, 3.9, '#8a5a36');
  box(-0.75, 0.35, 0.6, 1.05, 3.25, 3.85, '#a06c44');
  box(1.9, 2.6, 0, 0.52, 2.5, 3.2, '#d97a4a');
  box(1.85, 2.65, 0.52, 1.35, 2.45, 3.25, '#2f7f5c');
  box(2.0, 2.5, 1.35, 1.85, 2.6, 3.1, '#3f9b62');
  // warm lamp on parapet
  box(-0.9, -0.7, 1.05, 1.25, 8.45, 8.8, '#fff1b0');
  glow3(-0.8, 1.18, 8.4, 150, 130, '#ffd98a', 0.4);
  flush();
  save('atap-kota-malam');
}

lorongSekolah();
jalanKotaSiang();
ruangKeluarga();
kamarRumahSakit();
pasarMalam();
atapKotaMalam();
