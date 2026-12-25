'use strict';

const W = 1080;
const H = 1440;
const CX = 540;
const GROUND = 1316;
const canvas = document.getElementById('stageCanvas');
const ctx = canvas.getContext('2d');

const PRESETS = {
  hero: {
    label: 'Hero', name: 'Arka', hairStyle: 'shaggy', hairColor: '#c8c7c2',
    skin: '#e6b48d', eyeStyle: 'detailed', expression: 'neutral',
    topStyle: 'heroJacket', topColor: '#d9dad6', accentColor: '#22252b',
    bottomColor: '#23262b', shoeColor: '#f4f4ee', accessory: 'none', scale: 1
  },
  ayah: {
    label: 'Ayah', name: 'Bima', hairStyle: 'quiff', hairColor: '#1d1c21',
    skin: '#e3b089', eyeStyle: 'bead', expression: 'neutral',
    topStyle: 'batik', topColor: '#5a3a20', accentColor: '#d7a538',
    bottomColor: '#232226', shoeColor: '#2b2a2e', accessory: 'mustache', scale: 1.04
  },
  ibu: {
    label: 'Ibu', name: 'Sari', hairStyle: 'long', hairColor: '#241d20',
    skin: '#e8b68f', eyeStyle: 'detailed', expression: 'smile',
    topStyle: 'blouse', topColor: '#6f8bb3', accentColor: '#f1f1ef',
    bottomColor: '#3b3b4a', shoeColor: '#d9d5cc', accessory: 'earrings', scale: 0.97
  },
  sahabat: {
    label: 'Sahabat', name: 'Damar', hairStyle: 'short', hairColor: '#4a2f21',
    skin: '#d49a6d', eyeStyle: 'bead', expression: 'smile',
    topStyle: 'tee', topColor: '#2aa89c', accentColor: '#f4efe1',
    bottomColor: '#34333d', shoeColor: '#f4f0e8', accessory: 'none', scale: 1
  },
  rival: {
    label: 'Rival', name: 'Garda', hairStyle: 'spiky', hairColor: '#1c1b22',
    skin: '#e0a97e', eyeStyle: 'bead', expression: 'angry',
    topStyle: 'hoodie', topColor: '#8b2b38', accentColor: '#f0d9a0',
    bottomColor: '#202126', shoeColor: '#2b2b32', accessory: 'none', scale: 1.02
  },
  anak: {
    label: 'Anak', name: 'Nio', hairStyle: 'short', hairColor: '#2b2325',
    skin: '#e9b38a', eyeStyle: 'detailed', expression: 'smile',
    topStyle: 'tee', topColor: '#f2c53d', accentColor: '#2d2c35',
    bottomColor: '#3a4f68', shoeColor: '#f4f0e8', accessory: 'none', scale: 0.88
  },
  petugas: {
    label: 'Petugas', name: 'Petugas', hairStyle: 'short', hairColor: '#242126',
    skin: '#dba77f', eyeStyle: 'bead', expression: 'neutral',
    topStyle: 'uniform', topColor: '#8b8f92', accentColor: '#efc84a',
    bottomColor: '#33333a', shoeColor: '#25252b', accessory: 'cap', scale: 1.02
  },
  warga: {
    label: 'Warga', name: 'Warga', hairStyle: 'bob', hairColor: '#6d472e',
    skin: '#c98f66', eyeStyle: 'bead', expression: 'smile',
    topStyle: 'tee', topColor: '#7c68c9', accentColor: '#e9dfb3',
    bottomColor: '#44434d', shoeColor: '#efebe1', accessory: 'none', scale: 1
  }
};

const DEFAULTS = { ...PRESETS.hero, preset: 'hero' };
let state = { ...DEFAULTS };
let isPlaying = true;
let rafId = 0;
let clockStart = performance.now();
let chipsBuilt = false;

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

function hexToRgb(hex) {
  if (Array.isArray(hex)) return hex;
  if (typeof hex !== 'string') return [128, 128, 128];
  const value = hex.trim();
  if (value.startsWith('rgb')) {
    const nums = value.match(/-?\d+(\.\d+)?/g) || [];
    return [
      clamp(Number(nums[0]) || 0, 0, 255),
      clamp(Number(nums[1]) || 0, 0, 255),
      clamp(Number(nums[2]) || 0, 0, 255)
    ];
  }
  const h = value.replace('#', '');
  const full = h.length === 3 ? h.split('').map(x => x + x).join('') : h.padEnd(6, '0');
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0
  ];
}

function shade(hex, amount) {
  const [r, g, b] = hexToRgb(hex);
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  const mix = v => Math.round(v + (t - v) * p);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function rrPath(c, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + rad, y);
  c.lineTo(x + w - rad, y);
  c.quadraticCurveTo(x + w, y, x + w, y + rad);
  c.lineTo(x + w, y + h - rad);
  c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  c.lineTo(x + rad, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - rad);
  c.lineTo(x, y + rad);
  c.quadraticCurveTo(x, y, x + rad, y);
  c.closePath();
}

function fillRR(c, x, y, w, h, r, fill, stroke, lw) {
  rrPath(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw == null ? 3 : lw; c.strokeStyle = stroke; c.stroke(); }
}

function block(c, x, y, w, h, r, color, darkStroke) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, shade(color, 0.14));
  g.addColorStop(0.5, color);
  g.addColorStop(1, shade(color, -0.15));
  rrPath(c, x, y, w, h, r);
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 3.5;
  c.strokeStyle = darkStroke || 'rgba(20, 22, 32, 0.42)';
  c.stroke();

  c.save();
  rrPath(c, x, y, w, h, r);
  c.clip();
  c.beginPath();
  c.moveTo(x + Math.min(r, 18), y + 3);
  c.lineTo(x + w - Math.min(r, 18), y + 3);
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(255, 255, 255, 0.17)';
  c.stroke();
  c.beginPath();
  c.moveTo(x + 3, y + Math.min(r, 18));
  c.lineTo(x + 3, y + h - Math.min(r, 18));
  c.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  c.stroke();
  c.restore();
}

function withClip(c, x, y, w, h, r, fn) {
  c.save();
  rrPath(c, x, y, w, h, r);
  c.clip();
  fn();
  c.restore();
}

function line(c, x1, y1, x2, y2, color, width) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

function labelForStyle(v) {
  const labels = {
    shaggy: 'shaggy berlapis', quiff: 'quiff disapu', long: 'panjang',
    bob: 'bob', short: 'pendek', spiky: 'spiky', bun: 'sanggul', bald: 'botak',
    heroJacket: 'jaket panel terbuka', batik: 'kemeja motif', uniform: 'seragam',
    tee: 'kaus', hoodie: 'hoodie', blouse: 'blus kerah', dress: 'gaun'
  };
  return labels[v] || v;
}

/* ---------- HAIR ---------- */

function hairGradient(c, o) {
  const g = c.createLinearGradient(450, 95, 625, 340);
  g.addColorStop(0, shade(o.hairColor, 0.36));
  g.addColorStop(0.42, o.hairColor);
  g.addColorStop(1, shade(o.hairColor, -0.34));
  return g;
}

function hairStroke(o) { return rgba(shade(o.hairColor, -0.55), 0.52); }

function drawHairBack(c, o) {
  if (o.hairStyle === 'long') {
    const g = hairGradient(c, o);
    c.beginPath();
    c.moveTo(452, 225);
    c.bezierCurveTo(425, 150, 472, 92, 540, 92);
    c.bezierCurveTo(608, 92, 655, 150, 628, 225);
    c.lineTo(650, 328);
    c.bezierCurveTo(668, 438, 655, 535, 638, 590);
    c.bezierCurveTo(621, 558, 611, 492, 607, 418);
    c.lineTo(602, 318);
    c.lineTo(478, 318);
    c.lineTo(473, 418);
    c.bezierCurveTo(469, 492, 459, 558, 442, 590);
    c.bezierCurveTo(425, 535, 412, 438, 430, 328);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = hairStroke(o);
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const x = 466 + i * 12;
      c.beginPath();
      c.moveTo(x, 250 + i * 18);
      c.bezierCurveTo(x - 12, 370 + i * 24, x - 8, 470 + i * 20, x + 8, 560);
      c.strokeStyle = rgba(shade(o.hairColor, 0.25), 0.22);
      c.lineWidth = 4;
      c.stroke();
    }
    return;
  }
  if (o.hairStyle === 'bob') {
    c.beginPath();
    c.moveTo(450, 225);
    c.bezierCurveTo(424, 146, 472, 94, 540, 94);
    c.bezierCurveTo(608, 94, 656, 146, 630, 225);
    c.lineTo(642, 356);
    c.quadraticCurveTo(630, 390, 606, 356);
    c.lineTo(594, 298);
    c.lineTo(486, 298);
    c.lineTo(474, 356);
    c.quadraticCurveTo(450, 390, 438, 356);
    c.closePath();
    c.fillStyle = hairGradient(c, o);
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = hairStroke(o);
    c.stroke();
    return;
  }
  if (o.hairStyle === 'bald') return;

  c.beginPath();
  c.moveTo(449, 260);
  c.bezierCurveTo(420, 196, 453, 120, 518, 103);
  c.bezierCurveTo(575, 89, 638, 121, 652, 187);
  c.bezierCurveTo(663, 236, 650, 292, 628, 316);
  c.lineTo(605, 249);
  c.lineTo(478, 249);
  c.lineTo(458, 316);
  c.bezierCurveTo(434, 302, 432, 283, 449, 260);
  c.closePath();
  c.fillStyle = hairGradient(c, o);
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = hairStroke(o);
  c.stroke();
}

function drawShaggyFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);

  c.beginPath();
  c.moveTo(512, 111);
  c.bezierCurveTo(474, 114, 446, 145, 446, 187);
  c.bezierCurveTo(472, 151, 501, 136, 536, 142);
  c.bezierCurveTo(571, 136, 604, 150, 630, 187);
  c.bezierCurveTo(630, 143, 596, 111, 560, 111);
  c.bezierCurveTo(545, 111, 526, 109, 512, 111);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(536, 141);
  c.bezierCurveTo(504, 150, 476, 187, 464, 246);
  c.bezierCurveTo(492, 211, 512, 188, 534, 181);
  c.bezierCurveTo(526, 206, 516, 228, 511, 252);
  c.bezierCurveTo(534, 224, 547, 192, 550, 162);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(549, 141);
  c.bezierCurveTo(582, 152, 607, 190, 617, 251);
  c.bezierCurveTo(595, 219, 578, 192, 552, 183);
  c.bezierCurveTo(558, 210, 568, 232, 572, 256);
  c.bezierCurveTo(546, 226, 533, 190, 532, 162);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(461, 174);
  c.bezierCurveTo(438, 207, 433, 270, 442, 314);
  c.bezierCurveTo(462, 278, 477, 235, 480, 194);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(622, 174);
  c.bezierCurveTo(646, 207, 651, 272, 640, 317);
  c.bezierCurveTo(620, 280, 605, 238, 602, 194);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(444, 153);
  c.bezierCurveTo(423, 169, 414, 199, 421, 232);
  c.bezierCurveTo(432, 205, 443, 188, 457, 179);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(637, 153);
  c.bezierCurveTo(658, 169, 667, 199, 660, 232);
  c.bezierCurveTo(649, 205, 638, 188, 624, 179);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(488, 132);
  c.bezierCurveTo(522, 113, 566, 113, 598, 136);
  c.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  c.lineWidth = 5;
  c.stroke();
  c.beginPath();
  c.moveTo(479, 168);
  c.bezierCurveTo(493, 151, 507, 143, 521, 139);
  c.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  c.lineWidth = 4;
  c.stroke();
}

function drawQuiffFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);

  c.beginPath();
  c.moveTo(453, 225);
  c.bezierCurveTo(438, 174, 458, 130, 500, 112);
  c.bezierCurveTo(544, 93, 606, 104, 636, 145);
  c.bezierCurveTo(648, 165, 642, 186, 625, 196);
  c.bezierCurveTo(609, 163, 577, 145, 541, 149);
  c.bezierCurveTo(502, 153, 474, 181, 466, 226);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(464, 193);
  c.bezierCurveTo(450, 238, 453, 285, 468, 316);
  c.bezierCurveTo(481, 279, 489, 236, 487, 189);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(620, 190);
  c.bezierCurveTo(635, 235, 632, 284, 616, 318);
  c.bezierCurveTo(603, 278, 597, 234, 598, 187);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(490, 135);
  c.bezierCurveTo(531, 111, 579, 116, 616, 144);
  c.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  c.lineWidth = 5;
  c.stroke();
}

function drawLongFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);

  c.beginPath();
  c.moveTo(534, 104);
  c.bezierCurveTo(492, 115, 463, 151, 451, 216);
  c.bezierCurveTo(476, 175, 504, 150, 535, 144);
  c.bezierCurveTo(524, 179, 514, 213, 512, 247);
  c.bezierCurveTo(532, 216, 545, 177, 549, 145);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(548, 104);
  c.bezierCurveTo(590, 115, 619, 151, 630, 216);
  c.bezierCurveTo(606, 175, 578, 150, 547, 144);
  c.bezierCurveTo(558, 179, 568, 213, 570, 247);
  c.bezierCurveTo(550, 216, 537, 177, 533, 145);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(452, 207);
  c.bezierCurveTo(438, 247, 441, 298, 449, 332);
  c.bezierCurveTo(465, 300, 474, 254, 475, 211);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();

  c.beginPath();
  c.moveTo(628, 207);
  c.bezierCurveTo(642, 247, 639, 298, 631, 332);
  c.bezierCurveTo(615, 300, 606, 254, 605, 211);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();
}

function drawBobFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);
  const r = 31;
  fillRR(c, 452, 148, 176, 116, r, g, stroke, 4);
  fillRR(c, 450, 156, 36, 196, 18, g, stroke, 4);
  fillRR(c, 594, 156, 36, 196, 18, g, stroke, 4);
  c.beginPath();
  c.moveTo(462, 228);
  c.bezierCurveTo(492, 198, 522, 190, 540, 218);
  c.bezierCurveTo(558, 190, 588, 198, 618, 228);
  c.lineTo(610, 256);
  c.bezierCurveTo(583, 236, 557, 240, 540, 254);
  c.bezierCurveTo(523, 240, 497, 236, 470, 256);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();
}

function drawShortFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);
  c.beginPath();
  c.moveTo(455, 214);
  c.bezierCurveTo(452, 150, 486, 111, 540, 108);
  c.bezierCurveTo(594, 111, 628, 150, 625, 214);
  c.lineTo(608, 213);
  c.bezierCurveTo(604, 178, 594, 160, 580, 151);
  c.bezierCurveTo(561, 167, 530, 174, 500, 169);
  c.bezierCurveTo(486, 181, 477, 198, 472, 216);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();
  fillRR(c, 450, 170, 27, 100, 11, g, stroke, 3.5);
  fillRR(c, 603, 170, 27, 100, 11, g, stroke, 3.5);
}

function drawSpikyFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);
  c.beginPath();
  c.moveTo(451, 228);
  c.bezierCurveTo(438, 171, 465, 126, 509, 112);
  c.lineTo(496, 84);
  c.lineTo(537, 105);
  c.lineTo(552, 72);
  c.lineTo(573, 107);
  c.lineTo(612, 89);
  c.lineTo(614, 128);
  c.bezierCurveTo(637, 147, 646, 181, 632, 224);
  c.bezierCurveTo(612, 188, 582, 163, 547, 159);
  c.bezierCurveTo(507, 157, 476, 182, 464, 232);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();
  c.beginPath();
  c.moveTo(483, 130);
  c.bezierCurveTo(516, 112, 558, 111, 592, 132);
  c.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  c.lineWidth = 4;
  c.stroke();
}

function drawBunFront(c, o) {
  const g = hairGradient(c, o);
  const stroke = hairStroke(o);
  const bun = c.createRadialGradient(528, 101, 4, 540, 112, 44);
  bun.addColorStop(0, shade(o.hairColor, 0.42));
  bun.addColorStop(0.7, o.hairColor);
  bun.addColorStop(1, shade(o.hairColor, -0.36));
  c.beginPath();
  c.arc(540, 112, 42, 0, Math.PI * 2);
  c.fillStyle = bun;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = stroke;
  c.stroke();
  c.beginPath();
  c.arc(532, 106, 22, 0.4, 5.4);
  c.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  c.lineWidth = 3;
  c.stroke();
  c.beginPath();
  c.moveTo(460, 190);
  c.bezierCurveTo(470, 133, 505, 111, 540, 108);
  c.bezierCurveTo(575, 111, 610, 133, 620, 190);
  c.bezierCurveTo(600, 161, 573, 148, 540, 148);
  c.bezierCurveTo(507, 148, 480, 161, 460, 190);
  c.closePath();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = stroke;
  c.stroke();
}

function drawHairFront(c, o) {
  if (o.hairStyle === 'shaggy') drawShaggyFront(c, o);
  else if (o.hairStyle === 'quiff') drawQuiffFront(c, o);
  else if (o.hairStyle === 'long') drawLongFront(c, o);
  else if (o.hairStyle === 'bob') drawBobFront(c, o);
  else if (o.hairStyle === 'short') drawShortFront(c, o);
  else if (o.hairStyle === 'spiky') drawSpikyFront(c, o);
  else if (o.hairStyle === 'bun') drawBunFront(c, o);
}

/* ---------- BODY ---------- */

function drawLegs(c, o) {
  const lx = 426;
  const rx = 548;
  const ly = 636;
  const lh = 578;
  const lw = 106;
  for (const x of [lx, rx]) {
    block(c, x, ly, lw, lh, 20, o.bottomColor);
    line(c, x + lw / 2, ly + 18, x + lw / 2, ly + lh - 20, 'rgba(0, 0, 0, 0.16)', 3);
    line(c, x + 12, ly + 14, x + 12, ly + lh - 25, 'rgba(255, 255, 255, 0.09)', 3);
  }

  const shoes = [
    [406, 1194], [538, 1194]
  ];
  for (const [x, y] of shoes) {
    block(c, x, y, 136, 120, 24, o.shoeColor);
    fillRR(c, x + 8, y + 82, 120, 26, 12, shade(o.shoeColor, -0.26));
    fillRR(c, x + 18, y + 28, 73, 12, 6, 'rgba(255, 255, 255, 0.4)');
    line(c, x + 70, y + 20, x + 70, y + 80, 'rgba(0, 0, 0, 0.12)', 3);
  }
}

function drawSkirt(c, o) {
  if (o.topStyle !== 'dress') return;
  c.beginPath();
  c.moveTo(422, 610);
  c.lineTo(658, 610);
  c.lineTo(698, 878);
  c.quadraticCurveTo(540, 918, 382, 878);
  c.closePath();
  c.fillStyle = o.topColor;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = 'rgba(20, 22, 32, 0.42)';
  c.stroke();
  for (let i = 0; i < 3; i++) {
    line(c, 425 + i * 4, 655 + i * 70, 655 - i * 3, 655 + i * 70, 'rgba(0, 0, 0, 0.15)', 3);
  }
  fillRR(c, 420, 606, 240, 28, 10, shade(o.topColor, -0.25));
}

function drawArm(c, o, right) {
  const x = right ? 662 : 326;
  block(c, x, 398, 92, 318, 22, o.skin);
  const shortSleeve = o.topStyle === 'tee' || o.topStyle === 'dress';
  const sleeveEnd = shortSleeve ? 526 : 640;
  block(c, x - 2, 398, 96, sleeveEnd - 398, 22, o.topColor);
  if (o.topStyle === 'batik') {
    withClip(c, x - 2, 398, 96, sleeveEnd - 398, 22, () => patternBatik(c, x - 2, 390, 100, sleeveEnd - 382, o.accentColor));
  }
  if (o.topStyle === 'uniform') {
    fillRR(c, x + 6, 414, 28, 16, 6, shade(o.topColor, -0.3));
  }
  if (o.topStyle === 'heroJacket') {
    fillRR(c, x - 2, sleeveEnd - 24, 96, 24, 8, o.accentColor);
    fillRR(c, x + 10, 590, 9, 30, 4, shade(o.topColor, -0.3));
  }
  line(c, x + 12, 410, x + 12, sleeveEnd - 22, 'rgba(255, 255, 255, 0.16)', 3);
  line(c, x + 8, 640, x + 84, 640, 'rgba(0, 0, 0, 0.14)', 3);
  line(c, x + 24, 686, x + 66, 686, 'rgba(80, 48, 28, 0.3)', 4);
}

function patternBatik(c, x, y, w, h, accent) {
  c.lineWidth = 4;
  c.strokeStyle = rgba(accent, 0.8);
  const step = 42;
  for (let yy = y + 16; yy < y + h + 40; yy += step) {
    for (let xx = x + 10; xx < x + w + 40; xx += step) {
      c.beginPath();
      c.moveTo(xx, yy - 12);
      c.lineTo(xx + 12, yy);
      c.lineTo(xx, yy + 12);
      c.lineTo(xx - 12, yy);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.arc(xx + 21, yy + 21, 4, 0, Math.PI * 2);
      c.fillStyle = rgba(accent, 0.6);
      c.fill();
    }
  }
}

function drawTorso(c, o) {
  const x = 420;
  const y = 386;
  const w = 240;
  const h = 280;
  const r = 14;

  if (o.topStyle === 'dress') drawSkirt(c, o);
  block(c, x, y, w, h, r, o.topColor);

  if (o.topStyle === 'heroJacket') {
    withClip(c, x, y, w, h, r, () => {
      fillRR(c, 492, y, 96, h, 4, o.accentColor);
      line(c, 470, y, 470, y + h, 'rgba(0, 0, 0, 0.18)', 3);
      line(c, 610, y, 610, y + h, 'rgba(0, 0, 0, 0.18)', 3);
      fillRR(c, 436, 552, 46, 48, 8, shade(o.topColor, 0.04), 'rgba(25, 27, 36, 0.25)', 2.5);
      fillRR(c, 598, 552, 46, 48, 8, shade(o.topColor, 0.04), 'rgba(25, 27, 36, 0.25)', 2.5);
      line(c, 617, 394, 466, 652, o.accentColor, 17);
      fillRR(c, 504, 530, 32, 22, 5, shade(o.accentColor, 0.35));
      fillRR(c, x, 630, w, 36, 4, o.accentColor);
      c.beginPath();
      c.arc(470, 472, 15, 0, Math.PI * 2);
      c.fillStyle = shade(o.topColor, 0.32);
      c.fill();
      c.strokeStyle = 'rgba(30, 32, 40, 0.32)';
      c.lineWidth = 3;
      c.stroke();
      line(c, 540, 390, 540, 630, 'rgba(20, 22, 32, 0.14)', 3);
    });
    c.beginPath();
    c.moveTo(470, 386);
    c.lineTo(514, 386);
    c.lineTo(505, 438);
    c.lineTo(463, 416);
    c.closePath();
    c.fillStyle = '#f2f2ed';
    c.fill();
    c.strokeStyle = 'rgba(25, 27, 36, 0.32)';
    c.lineWidth = 3;
    c.stroke();
    c.beginPath();
    c.moveTo(610, 386);
    c.lineTo(566, 386);
    c.lineTo(575, 438);
    c.lineTo(617, 416);
    c.closePath();
    c.fillStyle = '#f2f2ed';
    c.fill();
    c.stroke();
  } else if (o.topStyle === 'batik') {
    withClip(c, x, y, w, h, r, () => {
      patternBatik(c, x, y, w, h, o.accentColor);
      fillRR(c, 492, 386, 96, 42, 4, 'rgba(0, 0, 0, 0.1)');
      line(c, 540, 426, 540, 648, rgba(o.accentColor, 0.7), 3);
    });
    c.beginPath();
    c.moveTo(470, 386);
    c.lineTo(512, 386);
    c.lineTo(518, 420);
    c.lineTo(472, 420);
    c.closePath();
    c.fillStyle = shade(o.topColor, -0.28);
    c.fill();
    c.beginPath();
    c.moveTo(610, 386);
    c.lineTo(568, 386);
    c.lineTo(562, 420);
    c.lineTo(608, 420);
    c.closePath();
    c.fillStyle = shade(o.topColor, -0.28);
    c.fill();
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(540, 450 + i * 48, 4.5, 0, Math.PI * 2);
      c.fillStyle = shade(o.accentColor, 0.15);
      c.fill();
    }
  } else if (o.topStyle === 'uniform') {
    withClip(c, x, y, w, h, r, () => {
      fillRR(c, 486, 386, 108, 44, 2, shade(o.topColor, -0.28));
      fillRR(c, 434, 486, 56, 18, 6, shade(o.topColor, -0.18));
      fillRR(c, 590, 486, 56, 18, 6, shade(o.topColor, -0.18));
      c.beginPath();
      c.arc(470, 446, 20, 0, Math.PI * 2);
      c.fillStyle = o.accentColor;
      c.fill();
      c.strokeStyle = 'rgba(60, 44, 8, 0.5)';
      c.lineWidth = 3;
      c.stroke();
      drawStar(c, 470, 446, 10, 4.5, 5, shade(o.accentColor, -0.45));
      line(c, 540, 430, 540, 632, 'rgba(255, 255, 255, 0.2)', 3);
      fillRR(c, x, 620, w, 46, 4, o.accentColor);
      fillRR(c, 522, 626, 36, 30, 5, shade(o.accentColor, 0.28));
      line(c, 522, 640, 558, 640, 'rgba(70, 50, 10, 0.4)', 3);
    });
    c.beginPath();
    c.moveTo(470, 386);
    c.lineTo(516, 386);
    c.lineTo(538, 430);
    c.lineTo(506, 438);
    c.closePath();
    c.fillStyle = shade(o.topColor, 0.16);
    c.fill();
    c.strokeStyle = 'rgba(20, 22, 32, 0.35)';
    c.stroke();
    c.beginPath();
    c.moveTo(610, 386);
    c.lineTo(564, 386);
    c.lineTo(542, 430);
    c.lineTo(574, 438);
    c.closePath();
    c.fillStyle = shade(o.topColor, 0.16);
    c.fill();
    c.stroke();
  } else if (o.topStyle === 'tee') {
    withClip(c, x, y, w, h, r, () => {
      c.beginPath();
      c.arc(540, 388, 54, 0.1, Math.PI - 0.1);
      c.strokeStyle = shade(o.topColor, -0.3);
      c.lineWidth = 16;
      c.stroke();
      fillRR(c, 486, 474, 108, 88, 14, rgba(o.accentColor, 0.9));
      c.beginPath();
      c.arc(540, 518, 24, 0, Math.PI * 2);
      c.fillStyle = o.topColor;
      c.fill();
      fillRR(c, x, 636, w, 30, 3, shade(o.topColor, -0.2));
    });
  } else if (o.topStyle === 'hoodie') {
    withClip(c, x, y, w, h, r, () => {
      fillRR(c, 492, 386, 96, 56, 10, shade(o.topColor, -0.3));
      fillRR(c, 452, 512, 176, 96, 18, shade(o.topColor, -0.2));
      line(c, 540, 512, 540, 606, 'rgba(20, 22, 32, 0.25)', 4);
      line(c, 512, 410, 504, 518, o.accentColor, 6);
      line(c, 568, 410, 576, 518, o.accentColor, 6);
      fillRR(c, x, 638, w, 28, 3, shade(o.topColor, -0.24));
    });
    c.beginPath();
    c.moveTo(464, 396);
    c.bezierCurveTo(480, 352, 600, 352, 616, 396);
    c.bezierCurveTo(590, 380, 490, 380, 464, 396);
    c.closePath();
    c.fillStyle = shade(o.topColor, -0.18);
    c.fill();
    c.strokeStyle = 'rgba(20, 22, 32, 0.4)';
    c.lineWidth = 3.5;
    c.stroke();
  } else if (o.topStyle === 'blouse') {
    withClip(c, x, y, w, h, r, () => {
      c.beginPath();
      c.moveTo(506, y);
      c.lineTo(540, 438);
      c.lineTo(574, y);
      c.closePath();
      c.fillStyle = o.skin;
      c.fill();
      c.beginPath();
      c.moveTo(496, y);
      c.lineTo(506, y);
      c.lineTo(540, 442);
      c.lineTo(520, 450);
      c.closePath();
      c.fillStyle = o.accentColor;
      c.fill();
      c.beginPath();
      c.moveTo(584, y);
      c.lineTo(574, y);
      c.lineTo(540, 442);
      c.lineTo(560, 450);
      c.closePath();
      c.fillStyle = o.accentColor;
      c.fill();
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(540, 468 + i * 42, 5, 0, Math.PI * 2);
        c.fillStyle = shade(o.accentColor, -0.3);
        c.fill();
      }
      fillRR(c, x, 630, w, 36, 3, shade(o.topColor, -0.2));
    });
  } else if (o.topStyle === 'dress') {
    withClip(c, x, y, w, h, r, () => {
      fillRR(c, 486, 386, 108, 40, 4, shade(o.topColor, -0.16));
      c.beginPath();
      c.moveTo(500, y);
      c.lineTo(540, 430);
      c.lineTo(580, y);
      c.closePath();
      c.fillStyle = o.skin;
      c.fill();
      fillRR(c, x, 604, w, 34, 3, shade(o.topColor, -0.28));
      drawStar(c, 540, 520, 28, 12, 5, rgba(o.accentColor, 0.85));
      line(c, 438, 470, 438, 610, 'rgba(0, 0, 0, 0.14)', 3);
      line(c, 642, 470, 642, 610, 'rgba(0, 0, 0, 0.14)', 3);
    });
  }
}

function drawStar(c, cx, cy, outer, inner, points, fill) {
  c.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) c.moveTo(px, py);
    else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

/* ---------- FACE ---------- */

function drawFace(c, o, blink) {
  const eyeY = 278;
  const eyes = [504, 576];
  const closed = blink || o.expression === 'crying';

  for (let i = 0; i < 2; i++) {
    const ex = eyes[i];
    if (closed) {
      c.beginPath();
      c.moveTo(ex - 17, eyeY);
      c.quadraticCurveTo(ex, eyeY + (o.expression === 'crying' ? 9 : 7), ex + 17, eyeY);
      c.strokeStyle = '#26262e';
      c.lineWidth = 6;
      c.lineCap = 'round';
      c.stroke();
      continue;
    }

    let w = 38;
    let h = 30;
    if (o.expression === 'shocked') { w = 44; h = 40; }
    if (o.expression === 'angry') h = 22;
    if (o.expression === 'sad') h = 25;

    if (o.eyeStyle === 'detailed') {
      const g = c.createLinearGradient(ex - 16, eyeY - 14, ex + 16, eyeY + 14);
      g.addColorStop(0, '#353b4a');
      g.addColorStop(1, '#171920');
      fillRR(c, ex - w / 2, eyeY - h / 2, w, h, 12, g, 'rgba(20, 20, 26, 0.8)', 3);
      c.beginPath();
      c.arc(ex, eyeY + 1, h * 0.28, 0, Math.PI * 2);
      c.fillStyle = 'rgba(140, 166, 200, 0.55)';
      c.fill();
      c.beginPath();
      c.arc(ex - 5, eyeY - 5, 5, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255, 255, 255, 0.95)';
      c.fill();
      c.beginPath();
      c.arc(ex + 7, eyeY + 7, 2.5, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255, 255, 255, 0.55)';
      c.fill();
    } else {
      fillRR(c, ex - 10, eyeY - h / 2, 20, h, 9, '#25262d', 'rgba(20, 20, 26, 0.5)', 2.5);
      c.beginPath();
      c.arc(ex - 3, eyeY - 4, 3.6, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255, 255, 255, 0.92)';
      c.fill();
    }
  }

  const browColor = shade(o.hairColor, -0.25);
  const raise = o.expression === 'shocked' ? 10 : o.expression === 'smile' ? 2 : 0;
  let leftInner = [516, 247 - raise];
  let leftOuter = [484, 248 - raise];
  let rightInner = [564, 247 - raise];
  let rightOuter = [596, 248 - raise];

  if (o.expression === 'sad' || o.expression === 'crying') {
    leftInner = [516, 239];
    leftOuter = [484, 253];
    rightInner = [564, 239];
    rightOuter = [596, 253];
  }
  if (o.expression === 'angry') {
    leftInner = [516, 256];
    leftOuter = [484, 241];
    rightInner = [564, 256];
    rightOuter = [596, 241];
  }
  if (o.expression === 'determined') {
    leftInner = [516, 252];
    leftOuter = [484, 245];
    rightInner = [564, 252];
    rightOuter = [596, 245];
  }

  line(c, leftOuter[0], leftOuter[1], leftInner[0], leftInner[1], browColor, 7);
  line(c, rightInner[0], rightInner[1], rightOuter[0], rightOuter[1], browColor, 7);

  c.beginPath();
  c.ellipse(540, 302, 10, 6, 0, 0, Math.PI * 2);
  c.fillStyle = rgba(shade(o.skin, -0.32), 0.48);
  c.fill();

  const mouthY = 327;
  c.strokeStyle = '#3b2b2b';
  c.lineWidth = 5;
  c.lineCap = 'round';
  if (o.expression === 'shocked') {
    c.beginPath();
    c.ellipse(540, mouthY + 3, 14, 18, 0, 0, Math.PI * 2);
    c.fillStyle = '#3a2427';
    c.fill();
    c.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    c.lineWidth = 2;
    c.stroke();
  } else if (o.expression === 'smile') {
    c.beginPath();
    c.moveTo(520, mouthY - 2);
    c.quadraticCurveTo(540, mouthY + 13, 560, mouthY - 2);
    c.stroke();
  } else if (o.expression === 'sad' || o.expression === 'crying') {
    c.beginPath();
    c.moveTo(522, mouthY + 7);
    c.quadraticCurveTo(540, mouthY - 5, 558, mouthY + 7);
    c.stroke();
  } else if (o.expression === 'angry') {
    c.beginPath();
    c.moveTo(522, mouthY + 6);
    c.quadraticCurveTo(540, mouthY - 4, 558, mouthY + 6);
    c.stroke();
    c.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(528, mouthY + 2);
    c.lineTo(552, mouthY + 2);
    c.stroke();
  } else if (o.expression === 'determined') {
    c.beginPath();
    c.moveTo(521, mouthY + 1);
    c.quadraticCurveTo(538, mouthY + 5, 559, mouthY - 2);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(524, mouthY);
    c.lineTo(556, mouthY);
    c.stroke();
  }

  if (o.expression === 'crying') {
    for (const ex of eyes) {
      const tear = c.createLinearGradient(ex, 292, ex + 3, 355);
      tear.addColorStop(0, 'rgba(136, 204, 236, 0.9)');
      tear.addColorStop(1, 'rgba(136, 204, 236, 0)');
      c.beginPath();
      c.moveTo(ex - 4, 292);
      c.bezierCurveTo(ex - 12, 318, ex - 8, 338, ex + 1, 352);
      c.strokeStyle = tear;
      c.lineWidth = 7;
      c.stroke();
    }
  }
}

function drawAccessories(c, o) {
  if (o.accessory === 'glasses') {
    c.strokeStyle = 'rgba(28, 31, 42, 0.8)';
    c.lineWidth = 5;
    fillRR(c, 482, 258, 46, 40, 11, 'rgba(220, 240, 250, 0.08)', c.strokeStyle, 5);
    fillRR(c, 552, 258, 46, 40, 11, 'rgba(220, 240, 250, 0.08)', c.strokeStyle, 5);
    line(c, 528, 274, 552, 274, c.strokeStyle, 4);
    line(c, 482, 272, 466, 266, c.strokeStyle, 3);
    line(c, 598, 272, 614, 266, c.strokeStyle, 3);
  }
  if (o.accessory === 'mustache') {
    c.beginPath();
    c.moveTo(540, 308);
    c.bezierCurveTo(526, 300, 510, 304, 506, 314);
    c.bezierCurveTo(522, 316, 532, 313, 540, 308);
    c.bezierCurveTo(548, 313, 558, 316, 574, 314);
    c.bezierCurveTo(570, 304, 554, 300, 540, 308);
    c.closePath();
    c.fillStyle = shade(o.hairColor, 0.1);
    c.fill();
    c.strokeStyle = rgba(shade(o.hairColor, -0.45), 0.5);
    c.lineWidth = 2;
    c.stroke();
  }
  if (o.accessory === 'earrings') {
    for (const x of [445, 635]) {
      c.beginPath();
      c.arc(x, 316, 6, 0, Math.PI * 2);
      c.fillStyle = '#e9c65c';
      c.fill();
      c.strokeStyle = 'rgba(120, 88, 20, 0.5)';
      c.lineWidth = 2;
      c.stroke();
    }
  }
  if (o.accessory === 'headband') {
    fillRR(c, 448, 205, 184, 28, 10, '#d34b52');
    c.beginPath();
    c.moveTo(620, 216);
    c.lineTo(654, 236);
    c.lineTo(640, 252);
    c.lineTo(616, 230);
    c.closePath();
    c.fillStyle = '#b33e46';
    c.fill();
    line(c, 458, 212, 620, 212, 'rgba(255, 255, 255, 0.3)', 3);
  }
  if (o.accessory === 'cap') {
    block(c, 455, 150, 170, 83, 22, '#25232c');
    fillRR(c, 428, 214, 210, 28, 13, '#17161d');
    c.beginPath();
    c.arc(540, 192, 20, 0, Math.PI * 2);
    c.fillStyle = '#e2b73c';
    c.fill();
    drawStar(c, 540, 192, 11, 5, 5, '#6f5111');
    fillRR(c, 475, 159, 70, 9, 4, 'rgba(255, 255, 255, 0.3)');
  }
}

function drawHead(c, o, blink) {
  block(c, 455, 190, 170, 178, 31, o.skin);
  c.save();
  rrPath(c, 455, 190, 170, 178, 31);
  c.clip();
  const jaw = c.createLinearGradient(455, 280, 625, 368);
  jaw.addColorStop(0, 'rgba(70, 40, 24, 0)');
  jaw.addColorStop(1, 'rgba(70, 40, 24, 0.16)');
  c.fillStyle = jaw;
  c.fillRect(455, 280, 170, 90);
  c.restore();

  drawFace(c, o, blink);
  drawHairFront(c, o);
  drawAccessories(c, o);
}

function drawNeck(c, o) {
  block(c, 508, 346, 64, 52, 12, shade(o.skin, -0.08));
}

function drawCharacter(c, o, anim) {
  c.clearRect(0, 0, W, H);
  c.save();
  if (anim) {
    c.translate(CX, GROUND);
    c.rotate(anim.sway || 0);
    c.translate(-CX, -GROUND + (anim.bob || 0));
  }
  c.save();
  c.translate(CX, GROUND);
  c.scale(o.scale, o.scale);
  c.translate(-CX, -GROUND);

  drawHairBack(c, o);
  drawLegs(c, o);
  drawArm(c, o, false);
  drawArm(c, o, true);
  drawTorso(c, o);
  drawNeck(c, o);
  drawHead(c, o, anim ? anim.blink : false);

  c.restore();
  c.restore();
}

/* ---------- STATE + UI ---------- */

function readControls() {
  state.name = document.getElementById('nameInput').value.trim() || 'Karakter';
  state.hairStyle = document.getElementById('hairStyle').value;
  state.eyeStyle = document.getElementById('eyeStyle').value;
  state.hairColor = document.getElementById('hairColor').value;
  state.skin = document.getElementById('skin').value;
  state.expression = document.getElementById('expression').value;
  state.accessory = document.getElementById('accessory').value;
  state.topStyle = document.getElementById('topStyle').value;
  state.topColor = document.getElementById('topColor').value;
  state.accentColor = document.getElementById('accentColor').value;
  state.bottomColor = document.getElementById('bottomColor').value;
  state.shoeColor = document.getElementById('shoeColor').value;
  state.scale = Number(document.getElementById('scale').value);
  document.getElementById('scaleOut').value = state.scale.toFixed(2);
  updateChips();
  updatePrompt();
}

function applyState(next) {
  state = { ...state, ...next };
  document.getElementById('nameInput').value = state.name;
  document.getElementById('hairStyle').value = state.hairStyle;
  document.getElementById('eyeStyle').value = state.eyeStyle;
  document.getElementById('hairColor').value = state.hairColor;
  document.getElementById('skin').value = state.skin;
  document.getElementById('expression').value = state.expression;
  document.getElementById('accessory').value = state.accessory;
  document.getElementById('topStyle').value = state.topStyle;
  document.getElementById('topColor').value = state.topColor;
  document.getElementById('accentColor').value = state.accentColor;
  document.getElementById('bottomColor').value = state.bottomColor;
  document.getElementById('shoeColor').value = state.shoeColor;
  document.getElementById('scale').value = state.scale;
  document.getElementById('scaleOut').value = state.scale.toFixed(2);
  document.getElementById('presetLabel').textContent = PRESETS[state.preset] ? PRESETS[state.preset].label : 'Kustom';
  updateChips();
  updatePrompt();
  if (!isPlaying) drawStatic();
}

function updateChips() {
  document.querySelectorAll('.chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.preset === state.preset);
  });
}

function updatePrompt() {
  const p = document.getElementById('promptOutput');
  if (!p) return;
  p.value = buildPrompt(state);
}

function buildPrompt(o) {
  const hairCount = {
    shaggy: '6–8 gumpalan berlapis, poni belah tengah, sisi menjuntai ke pipi',
    quiff: '5–7 gumpalan disapu ke belakang, volume tinggi di depan',
    long: '7–10 gumpalan panjang, poni terbelah, massa rambut sampai bahu',
    bob: '5–7 gumpalan, panjang sebatas rahang, ujung membulat',
    short: '4–6 gumpalan pendek, garis dahi bersih',
    spiky: '6–8 gumpalan runcing membulat, siluet berduri terkendali',
    bun: '4–5 gumpalan + sanggul bulat di atas kepala',
    bald: 'tanpa rambut, kepala blok polos'
  }[o.hairStyle];
  const outfit = {
    heroJacket: 'jaket terbuka dengan panel tebal, kerah putih, kaus dalam gelap, saku persegi, hem gelap',
    batik: 'kemeja blok bermotif geometris sederhana, kerah tebal, kancing tengah',
    uniform: 'seragam blok berkerah, lencana dada, sabuk dan gesper',
    tee: 'kaus blok berlengan pendek, kerah bundar, satu emblem dada sederhana',
    hoodie: 'hoodie blok dengan tudung tebal, saku kanguru, tali serut',
    blouse: 'blus blok berkerah, kancing tengah, lengan panjang',
    dress: 'gaun blok dengan potongan pinggang dan rok lebar sederhana'
  }[o.topStyle];
  return [
    `Gunakan gambar karakter ini sebagai referensi identitas tetap untuk ${o.name}.`,
    'STYLE LOCK: stylized blocky game avatar, kepala hampir kubus ±1/4 tinggi badan, proporsi 4–4,5 kepala, bahu persegi, lengan dan kaki blok tersegmentasi lurus, tangan blok tanpa jari terpisah, sepatu blok lebar, wajah decal datar dengan dua mata oval gelap berkilau, alis tipis, mulut kecil, pakaian berlapis tebal, material plastik semi-matte, tepi bersih, ambient occlusion lembut, animasi 3D produksi.',
    `Rambut: ${hairCount}, warna ${o.hairColor}; pertahankan jumlah dan arah gumpalan.`,
    `Kulit: ${o.skin}; bentuk mata: ${o.eyeStyle === 'detailed' ? 'oval besar gelap berkilau' : 'titik gelap bulat'}; ekspresi bawaan: ${labelForStyle(o.expression)}.`,
    `Pakaian: ${outfit}; atasan ${o.topColor}, aksen ${o.accentColor}, bawahan ${o.bottomColor}, sepatu ${o.shoeColor}.`,
    `Aksesori: ${o.accessory === 'none' ? 'tidak ada' : o.accessory}.`,
    'Pertahankan proporsi, tinggi 4–4,5 kepala, tangan blok, sambungan kaku, dan wajah datar di setiap shot. Jangan mengubah menjadi manusia realistis, anime 2D, atau proporsi 7–8 kepala.',
    'Animasi: pose-to-pose, overshoot kecil, idle dengan napas dan kedip, gerak sendi blok, bukan motion-capture manusia.'
  ].join('\n');
}

/* ---------- ANIMATION ---------- */

function drawStatic() {
  drawCharacter(ctx, state, null);
}

function frame(ts) {
  if (!isPlaying) return;
  const t = (ts - clockStart) / 1000;
  drawCharacter(ctx, state, {
    bob: Math.sin(t * 1.8) * 2.4,
    sway: Math.sin(t * 0.85) * 0.006,
    blink: (t % 4.4) > 4.24
  });
  rafId = requestAnimationFrame(frame);
}

function setPlaying(next) {
  isPlaying = next;
  document.getElementById('statusPill').textContent = isPlaying ? 'IDLE AKTIF' : 'IDLE DIJEDA';
  document.getElementById('idleBtn').textContent = isPlaying ? 'Jeda gerak' : 'Putar idle';
  if (isPlaying) {
    cancelAnimationFrame(rafId);
    clockStart = performance.now();
    rafId = requestAnimationFrame(frame);
  } else {
    cancelAnimationFrame(rafId);
    drawStatic();
  }
}

/* ---------- EXPORT ---------- */

function makeFigure(o) {
  const fig = document.createElement('canvas');
  fig.width = W;
  fig.height = H;
  drawCharacter(fig.getContext('2d'), o, null);
  return fig;
}

function downloadCanvas(target, filename) {
  target.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');
}

function downloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function slugify(text) {
  return (text || 'karakter').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function exportPng() {
  const fig = makeFigure(state);
  downloadCanvas(fig, `${slugify(state.name)}-karakter-transparan.png`);
}

function drawPanel(c, x, y, w, h, fill, radius) {
  fillRR(c, x, y, w, h, radius || 26, fill, 'rgba(28, 32, 44, 0.12)', 2);
}

function exportSheet() {
  const sheet = document.createElement('canvas');
  sheet.width = 2000;
  sheet.height = 1480;
  const c = sheet.getContext('2d');
  const bg = c.createLinearGradient(0, 0, 2000, 1480);
  bg.addColorStop(0, '#f6f2e7');
  bg.addColorStop(1, '#e8e1d2');
  c.fillStyle = bg;
  c.fillRect(0, 0, 2000, 1480);

  c.fillStyle = '#141826';
  c.font = '800 46px sans-serif';
  c.fillText('LEMBAR REFERENSI KARAKTER', 70, 86);
  c.fillStyle = '#7a6f55';
  c.font = '600 20px sans-serif';
  c.fillText(`${state.name.toUpperCase()}  •  DUNIA BLOK  •  MODEL BAKU`, 72, 124);

  drawPanel(c, 60, 158, 720, 1220, 'rgba(255, 255, 255, 0.62)');
  const fig = makeFigure(state);
  c.save();
  rrPath(c, 68, 166, 704, 1204, 22);
  c.clip();
  c.drawImage(fig, 80, 188, 680, 680 * (H / W));
  c.restore();
  c.fillStyle = '#2b2f3f';
  c.font = '800 21px sans-serif';
  c.fillText('TAMPILAN PENUH', 90, 1326);
  c.fillStyle = '#7a6f55';
  c.font = '500 15px sans-serif';
  c.fillText('Kepala ±1/4 tinggi • tangan blok • rambut berlapis', 90, 1352);

  const expressions = [
    ['neutral', 'TENANG'], ['smile', 'SENYUM'],
    ['sad', 'SEDIH'], ['shocked', 'SYOK']
  ];
  const panels = [
    [820, 158], [1370, 158], [820, 768], [1370, 768]
  ];
  const colors = ['#d8e9e5', '#f4e9c3', '#d9e0ef', '#efd9d2'];
  expressions.forEach((item, i) => {
    const [x, y] = panels[i];
    drawPanel(c, x, y, 530, 570, colors[i]);
    c.save();
    rrPath(c, x + 6, y + 6, 518, 558, 22);
    c.clip();
    c.translate(x + 265, y + 278);
    c.scale(1.42, 1.42);
    const head = document.createElement('canvas');
    head.width = W;
    head.height = H;
    drawCharacter(head.getContext('2d'), { ...state, expression: item[0] }, null);
    c.drawImage(head, -CX, -270);
    c.restore();
    c.fillStyle = '#222636';
    c.font = '800 18px sans-serif';
    c.fillText(item[1], x + 24, y + 536);
  });

  c.fillStyle = '#5e5747';
  c.font = '600 17px sans-serif';
  c.fillText('PAKAI BERSAMA PNG TRANSPARAN DAN PROMPT IDENTITAS', 72, 1424);
  c.textAlign = 'right';
  c.fillStyle = '#a58c48';
  c.fillText('dunia-elang-shorts-skill', 1928, 1424);
  c.textAlign = 'left';

  downloadCanvas(sheet, `${slugify(state.name)}-lembar-referensi.png`);
}

function exportJson() {
  const payload = {
    schema: 'dunia-elang-character/1.0',
    name: state.name,
    preset: state.preset,
    options: {
      hairStyle: state.hairStyle,
      eyeStyle: state.eyeStyle,
      hairColor: state.hairColor,
      skin: state.skin,
      expression: state.expression,
      accessory: state.accessory,
      topStyle: state.topStyle,
      topColor: state.topColor,
      accentColor: state.accentColor,
      bottomColor: state.bottomColor,
      shoeColor: state.shoeColor,
      scale: state.scale
    },
    geometry: {
      totalHeightHeads: 4.25,
      headShape: 'near-cubic rounded block',
      bodySegments: ['head', 'neck', 'torso', 'left arm', 'right arm', 'left leg', 'right leg'],
      hand: 'mitten block, no separate fingers',
      hair: '4–10 layered tapered clumps'
    },
    prompt: buildPrompt(state)
  };
  downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `${slugify(state.name)}-blueprint.json`);
}

async function copyPrompt() {
  const text = document.getElementById('promptOutput').value;
  const btn = document.getElementById('copyPrompt');
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Tersalin';
  } catch (err) {
    const area = document.getElementById('promptOutput');
    area.focus();
    area.select();
    try { document.execCommand('copy'); btn.textContent = 'Tersalin'; }
    catch (e) { btn.textContent = 'Salin manual'; }
  }
  setTimeout(() => { btn.textContent = 'Salin'; }, 1400);
}

/* ---------- SHARE LINK ---------- */

function serializeState() {
  const payload = {
    name: state.name,
    hairStyle: state.hairStyle,
    eyeStyle: state.eyeStyle,
    hairColor: state.hairColor,
    skin: state.skin,
    expression: state.expression,
    accessory: state.accessory,
    topStyle: state.topStyle,
    topColor: state.topColor,
    accentColor: state.accentColor,
    bottomColor: state.bottomColor,
    shoeColor: state.shoeColor,
    scale: state.scale
  };
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
}

function loadSharedState() {
  const hash = window.location.hash;
  if (!hash.startsWith('#c=')) return false;
  try {
    const decoded = JSON.parse(decodeURIComponent(escape(atob(hash.slice(3)))));
    const next = { ...DEFAULTS, ...decoded, preset: 'custom' };
    if (typeof next.name !== 'string') next.name = 'Karakter';
    if (!Number.isFinite(Number(next.scale))) next.scale = 1;
    next.scale = clamp(Number(next.scale), 0.84, 1.12);
    state = next;
    return true;
  } catch (err) {
    return false;
  }
}

async function copyShareLink() {
  const url = window.location.origin + window.location.pathname + '#c=' + serializeState();
  const btn = document.getElementById('copyLink');
  try {
    await navigator.clipboard.writeText(url);
    btn.textContent = 'Tautan tersalin';
  } catch (err) {
    window.location.hash = '#c=' + serializeState();
    btn.textContent = 'Salin dari address bar';
  }
  setTimeout(() => { btn.textContent = 'Salin tautan preset'; }, 1600);
}

/* ---------- INIT ---------- */

function init() {
  loadSharedState();
  const chips = document.getElementById('presetChips');
  Object.entries(PRESETS).forEach(([key, preset]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.dataset.preset = key;
    b.textContent = preset.label;
    b.addEventListener('click', () => {
      const next = { ...preset, preset: key };
      applyState(next);
    });
    chips.appendChild(b);
  });
  chipsBuilt = true;

  ['nameInput', 'hairStyle', 'eyeStyle', 'hairColor', 'skin', 'expression',
    'accessory', 'topStyle', 'topColor', 'accentColor', 'bottomColor',
    'shoeColor', 'scale'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => {
      state.preset = 'custom';
      readControls();
      if (!isPlaying) drawStatic();
    });
  });

  document.getElementById('idleBtn').addEventListener('click', () => setPlaying(!isPlaying));
  document.getElementById('resetBtn').addEventListener('click', () => applyState({ ...PRESETS.hero, preset: 'hero' }));
  document.getElementById('randomBtn').addEventListener('click', randomize);
  document.getElementById('downloadPng').addEventListener('click', exportPng);
  document.getElementById('downloadSheet').addEventListener('click', exportSheet);
  document.getElementById('downloadJson').addEventListener('click', exportJson);
  document.getElementById('copyPrompt').addEventListener('click', copyPrompt);
  document.getElementById('copyLink').addEventListener('click', copyShareLink);

  applyState(state);
  drawStatic();
  rafId = requestAnimationFrame(frame);
}

function randomize() {
  const hairStyles = ['shaggy', 'quiff', 'long', 'bob', 'short', 'spiky', 'bun'];
  const expressions = ['neutral', 'smile', 'determined', 'sad', 'angry', 'shocked'];
  const tops = ['heroJacket', 'batik', 'uniform', 'tee', 'hoodie', 'blouse', 'dress'];
  const accessories = ['none', 'none', 'glasses', 'headband', 'earrings'];
  const palettes = ['#d9dad6', '#2aa89c', '#f2c53d', '#8b2b38', '#6f8bb3', '#7c68c9', '#d97e4a'];
  const skins = ['#e6b48d', '#d49a6d', '#c98f66', '#efc3a0', '#b97b52', '#e3b089'];
  const hairs = ['#c8c7c2', '#1d1c21', '#241d20', '#4a2f21', '#6d472e', '#8b6b4a', '#d9b96f'];
  applyState({
    preset: 'custom',
    name: document.getElementById('nameInput').value.trim() || 'Karakter',
    hairStyle: hairStyles[Math.floor(Math.random() * hairStyles.length)],
    hairColor: hairs[Math.floor(Math.random() * hairs.length)],
    skin: skins[Math.floor(Math.random() * skins.length)],
    expression: expressions[Math.floor(Math.random() * expressions.length)],
    topStyle: tops[Math.floor(Math.random() * tops.length)],
    topColor: palettes[Math.floor(Math.random() * palettes.length)],
    accessory: accessories[Math.floor(Math.random() * accessories.length)],
    scale: 0.9 + Math.random() * 0.18
  });
}

init();
