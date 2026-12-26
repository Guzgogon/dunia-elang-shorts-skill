'use strict';

import * as THREE from 'three';

export const ENVIRONMENTS = [
  { key: 'studio', label: 'Studio polos' },
  { key: 'sekolah', label: 'Halaman sekolah' },
  { key: 'kelas', label: 'Ruang kelas' },
  { key: 'rumah', label: 'Ruang keluarga' },
  { key: 'kota', label: 'Jalan kota' },
  { key: 'taman', label: 'Taman kota' },
  { key: 'rumahsakit', label: 'Rumah sakit' },
  { key: 'pasar', label: 'Pasar malam' },
  { key: 'pantai', label: 'Pantai' },
  { key: 'gunung', label: 'Pegunungan' },
  { key: 'salju', label: 'Kota salju' },
  { key: 'malam', label: 'Atap malam' },
  { key: 'hutan', label: 'Hutan' },
  { key: 'gurun', label: 'Gurun' },
  { key: 'lab', label: 'Lab futuristik' }
];

function mat(color, o = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: o.roughness == null ? 0.8 : o.roughness,
    metalness: o.metalness == null ? 0.02 : o.metalness,
    emissive: o.emissive == null ? 0x000000 : o.emissive,
    emissiveIntensity: o.emissiveIntensity == null ? 1 : o.emissiveIntensity
  });
}

function add(g, geo, m, x, y, z, ry = 0, rz = 0, rx = 0) {
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}

function box(g, w, h, d, x, y, z, m, ry = 0, rz = 0, rx = 0) {
  return add(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, ry, rz, rx);
}

function cyl(g, rt, rb, h, seg, x, y, z, m) {
  return add(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z);
}

function cone(g, r, h, seg, x, y, z, m) {
  return add(g, new THREE.ConeGeometry(r, h, seg), m, x, y, z);
}

function ball(g, r, seg, x, y, z, m) {
  return add(g, new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7))), m, x, y, z);
}

function disc(g, r, x, y, z, m) {
  return add(g, new THREE.CircleGeometry(r, 40), m, x, y, z, 0, 0, -Math.PI / 2);
}

function windowRow(g, wallMat, litMat, z, y, xs, w = 0.7, h = 0.9) {
  xs.forEach((x) => {
    box(g, w, h, 0.08, x, y, z, litMat);
    box(g, w + 0.14, 0.08, 0.12, x, y + h / 2 + 0.04, z, wallMat);
    box(g, w + 0.14, 0.08, 0.12, x, y - h / 2 - 0.04, z, wallMat);
  });
}

function tree(g, x, z, s, leaf, trunk) {
  cyl(g, 0.16 * s, 0.2 * s, 1.6 * s, 8, x, 0.8 * s, z, trunk);
  ball(g, 0.9 * s, 10, x, 2.1 * s, z, leaf).scale.set(1, 0.82, 1);
  ball(g, 0.62 * s, 10, x - 0.56 * s, 1.72 * s, z + 0.12 * s, leaf);
  ball(g, 0.6 * s, 10, x + 0.5 * s, 1.8 * s, z - 0.18 * s, leaf);
}

function pine(g, x, z, s, leaf, trunk, snowMat) {
  cyl(g, 0.12 * s, 0.16 * s, 0.9 * s, 7, x, 0.45 * s, z, trunk);
  cone(g, 1.0 * s, 1.5 * s, 8, x, 1.25 * s, z, leaf);
  cone(g, 0.76 * s, 1.3 * s, 8, x, 2.1 * s, z, leaf);
  cone(g, 0.5 * s, 1.0 * s, 8, x, 2.9 * s, z, leaf);
  if (snowMat) {
    cone(g, 0.52 * s, 0.42 * s, 8, x, 2.86 * s, z, snowMat);
    cone(g, 0.78 * s, 0.4 * s, 8, x, 2.0 * s, z, snowMat);
  }
}

function ground(g, w, d, y, color, x = 0, z = 0) {
  return box(g, w, 0.1, d, x, y - 0.05, z, mat(color, { roughness: 0.95 }));
}

/* ---------- ENVIRONMENTS ---------- */

function buildStudio() {
  return { sky: null, night: false, group: null };
}

function buildSekolah(g) {
  const grass = mat('#7fb46a', { roughness: 0.95 });
  const paving = mat('#cfc9b8');
  const wall = mat('#f0d9a8');
  const roof = mat('#c9563f');
  const pane = mat('#8fd0ef', { roughness: 0.25, metalness: 0.1 });
  const wood = mat('#8a5a35');
  const white = mat('#f6f6f0');
  const red = mat('#d23c32');

  box(g, 40, 0.1, 40, 0, -0.05, 0, grass);
  box(g, 40, 0.04, 6, 0, 0.0, 4.5, mat('#b9b3a4'));
  box(g, 11, 4.2, 2, 0, 2.1, -5.4, wall);
  box(g, 11.8, 0.5, 3, 0, 4.35, -5.4, roof);
  box(g, 2.6, 0.35, 2.9, 0, 4.75, -5.4, roof);
  box(g, 1.8, 2.3, 0.09, 0, 1.15, -4.38, wood);
  box(g, 0.12, 2.3, 0.14, 0, 1.15, -4.34, white);
  windowRow(g, white, pane, -4.38, 2.7, [-3.8, -2.4, 2.4, 3.8]);
  windowRow(g, white, pane, -4.38, 2.7, [0], 1.4, 1.0);
  box(g, 12, 0.7, 0.1, 0, 0.35, -6.4, mat('#d9c193'));

  cyl(g, 0.05, 0.06, 6.2, 8, -4.6, 3.1, -3.0, white);
  box(g, 0.9, 0.6, 0.05, -4.15, 5.4, -3.0, red);
  box(g, 0.9, 0.6, 0.05, -4.15, 4.8, -3.0, white);

  [3.2, 4.4, 5.6].forEach((z) => {
    box(g, 0.16, 1.2, 0.16, 4.6, 0.6, z, white);
    box(g, 0.16, 1.2, 0.16, 6.2, 0.6, z, white);
    box(g, 1.9, 0.08, 0.1, 5.4, 1.1, z, white);
    box(g, 1.9, 0.08, 0.1, 5.4, 0.62, z, white);
  });

  tree(g, -6.4, -1.6, 1.1, mat('#4f9c48'), wood);
  tree(g, 7.4, -2.6, 1.3, mat('#4f9c48'), wood);
  tree(g, 7.8, 2.4, 0.9, mat('#5aa850'), wood);
  box(g, 3.6, 0.08, 1.0, -6.2, 0.04, 4.6, mat('#b9b3a4'));
  return { sky: '#8fcdf2', night: false, group: g };
}

function buildKelas(g) {
  const floor = mat('#b07f52');
  const wall = mat('#d9e6d8');
  const lower = mat('#7ea38d');
  const board = mat('#23423a');
  const frame = mat('#f1e9d2');
  const pane = mat('#bfe6f7', { roughness: 0.2 });
  const desk = mat('#c99a64');
  const chair = mat('#48648f');

  box(g, 40, 0.1, 40, 0, -0.05, 0, floor);
  box(g, 14, 5.4, 0.25, 0, 2.7, -4.4, wall);
  box(g, 14, 1.1, 0.3, 0, 0.55, -4.36, lower);
  box(g, 5.2, 2.2, 0.08, 0, 2.55, -4.24, board);
  box(g, 5.5, 0.12, 0.14, 0, 3.72, -4.22, frame);
  box(g, 0.12, 2.3, 0.14, -2.62, 2.55, -4.22, frame);
  box(g, 0.12, 2.3, 0.14, 2.62, 2.55, -4.22, frame);
  box(g, 1.9, 0.12, 0.1, 0, 3.55, -4.16, mat('#f4f0e2'));

  [3.6, 5.1].forEach((x) => {
    box(g, 1.6, 1.7, 0.12, x, 2.85, -4.26, pane);
    box(g, 1.74, 0.1, 0.16, x, 3.74, -4.24, frame);
    box(g, 1.74, 0.1, 0.16, x, 1.96, -4.24, frame);
    box(g, 0.1, 1.8, 0.16, x, 2.85, -4.24, frame);
  });

  box(g, 1.2, 0.9, 0.08, 0, 4.4, -4.2, mat('#f4f0e2'));
  cyl(g, 0.3, 0.3, 0.05, 20, 0, 4.4, -4.14, mat('#2b2f3c'));
  add(g, new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), mat('#e8e2cc'), 0, 4.4, -4.14, 0, 0, Math.PI / 2);

  [[-3.4, 1.6], [3.4, 1.6], [-3.4, 3.4], [3.4, 3.4]].forEach(([x, z]) => {
    box(g, 1.5, 0.1, 0.8, x, 0.85, z, desk);
    box(g, 0.12, 0.82, 0.12, x - 0.62, 0.42, z - 0.28, mat('#9a7447'));
    box(g, 0.12, 0.82, 0.12, x + 0.62, 0.42, z - 0.28, mat('#9a7447'));
    box(g, 0.12, 0.82, 0.12, x - 0.62, 0.42, z + 0.28, mat('#9a7447'));
    box(g, 0.12, 0.82, 0.12, x + 0.62, 0.42, z + 0.28, mat('#9a7447'));
    box(g, 0.6, 0.08, 0.55, x, 0.55, z + 0.85, chair);
    box(g, 0.6, 0.7, 0.09, x, 0.9, z + 1.1, chair);
  });

  box(g, 2.0, 1.0, 0.7, -4.6, 0.5, -3.4, mat('#b28a5c'));
  box(g, 2.2, 0.08, 0.9, -4.6, 1.04, -3.4, mat('#d8b27d'));
  return { sky: '#e7f1f6', night: false, group: g };
}

function buildRumah(g) {
  const floor = mat('#c99a68');
  const wall = mat('#f2e4cc');
  const trim = mat('#e2cba6');
  const sofa = mat('#5c7fa8');
  const cushion = mat('#7898bd');
  const wood = mat('#8b5c37');
  const dark = mat('#33323b');
  const screen = mat('#8fd3f0', { emissive: 0x3f7f99, emissiveIntensity: 0.5 });

  box(g, 40, 0.1, 40, 0, -0.05, 0, floor);
  box(g, 14, 5.2, 0.25, 0, 2.6, -4.4, wall);
  box(g, 14, 0.9, 0.3, 0, 0.45, -4.36, trim);
  box(g, 4.6, 2.4, 0.5, -2.3, 1.2, -3.9, sofa);
  box(g, 4.6, 1.5, 0.35, -2.3, 2.5, -4.12, sofa);
  box(g, 1.9, 0.3, 0.95, -3.25, 1.62, -3.6, cushion);
  box(g, 1.9, 0.3, 0.95, -1.35, 1.62, -3.6, cushion);
  box(g, 0.95, 0.55, 0.95, -4.2, 1.78, -3.85, cushion);

  box(g, 2.2, 0.12, 1.2, 0.6, 0.55, -2.6, wood);
  box(g, 0.14, 0.5, 0.14, -0.4, 0.27, -2.2, wood);
  box(g, 0.14, 0.5, 0.14, 1.6, 0.27, -2.2, wood);
  box(g, 0.14, 0.5, 0.14, -0.4, 0.27, -3.0, wood);
  box(g, 0.14, 0.5, 0.14, 1.6, 0.27, -3.0, wood);
  box(g, 0.6, 0.22, 0.4, 0.25, 0.72, -2.6, mat('#f4f0e4'));
  box(g, 0.4, 0.08, 0.28, 0.95, 0.65, -2.55, mat('#d9c9a8'));

  box(g, 3.6, 0.9, 0.6, 3.6, 0.45, -3.9, dark);
  box(g, 3.2, 1.9, 0.16, 3.6, 1.75, -4.1, dark);
  box(g, 2.9, 1.6, 0.07, 3.6, 1.75, -4.01, screen);

  box(g, 5.2, 0.05, 3.6, 0, 0.02, -1.4, mat('#b47d63'));

  cyl(g, 0.16, 0.26, 0.08, 14, 4.2, 0.04, -1.4, dark);
  cyl(g, 0.05, 0.05, 3.2, 8, 4.2, 1.6, -1.4, dark);
  cone(g, 0.55, 0.7, 16, 4.2, 3.5, -1.4, mat('#f0dcae', { emissive: 0x6f5a2a, emissiveIntensity: 0.55 }));

  box(g, 0.95, 1.2, 0.1, -0.4, 3.1, -4.2, mat('#c8a97f'));
  box(g, 0.8, 1.05, 0.06, -0.4, 3.1, -4.13, mat('#7aa7c9'));
  box(g, 0.95, 1.2, 0.1, 0.85, 3.1, -4.2, mat('#c8a97f'));
  box(g, 0.8, 1.05, 0.06, 0.85, 3.1, -4.13, mat('#d99c7a'));

  box(g, 1.8, 1.7, 0.12, 2.6, 2.6, -4.26, mat('#bfe6f7', { roughness: 0.2 }));
  box(g, 1.94, 0.1, 0.16, 2.6, 3.5, -4.24, mat('#f6f2e6'));
  box(g, 1.94, 0.1, 0.16, 2.6, 1.7, -4.24, mat('#f6f2e6'));
  return { sky: '#f4e7cf', night: false, group: g };
}

function buildKota(g) {
  const asphalt = mat('#4d505c', { roughness: 0.9 });
  const walk = mat('#b6b3ab');
  const wallA = mat('#d9b28c');
  const wallB = mat('#8ea7b8');
  const wallC = mat('#c9a9a2');
  const pane = mat('#ffe39a', { emissive: 0x6a4d18, emissiveIntensity: 0.55 });
  const pole = mat('#2f3340');

  box(g, 40, 0.1, 40, 0, -0.05, 0, asphalt);
  box(g, 40, 0.14, 4, 0, 0.02, -5.5, walk);
  box(g, 40, 0.14, 3, 0, 0.02, 5.4, walk);
  for (let i = 0; i < 6; i++) {
    box(g, 1.4, 0.02, 0.24, 0, 0.02, 0.4 + i * 0.7, mat('#f0eee6'));
  }
  box(g, 0.24, 0.02, 20, 0, 0.02, 0, mat('#e8d98a'));

  box(g, 4.4, 8.5, 3, -5.2, 4.25, -7.4, wallA);
  windowRow(g, wallA, pane, -5.88, 2.2, [-6.6, -5.2, -3.8], 0.6, 0.8);
  windowRow(g, wallA, pane, -5.88, 4.2, [-6.6, -5.2, -3.8], 0.6, 0.8);
  windowRow(g, wallA, pane, -5.88, 6.2, [-6.6, -5.2, -3.8], 0.6, 0.8);

  box(g, 4.8, 11, 3, 0, 5.5, -8.2, wallB);
  windowRow(g, wallB, pane, -6.68, 2.4, [-1.4, 0, 1.4], 0.62, 0.8);
  windowRow(g, wallB, pane, -6.68, 4.6, [-1.4, 0, 1.4], 0.62, 0.8);
  windowRow(g, wallB, pane, -6.68, 6.8, [-1.4, 0, 1.4], 0.62, 0.8);
  windowRow(g, wallB, pane, -6.68, 9.0, [-1.4, 0, 1.4], 0.62, 0.8);

  box(g, 4.2, 7, 3, 5.4, 3.5, -7.2, wallC);
  windowRow(g, wallC, pane, -5.68, 2.2, [4.2, 5.4, 6.6], 0.55, 0.75);
  windowRow(g, wallC, pane, -5.68, 4.2, [4.2, 5.4, 6.6], 0.55, 0.75);

  [-3, 3.2].forEach((x) => {
    cyl(g, 0.07, 0.09, 3.6, 8, x, 1.8, -3.6, pole);
    box(g, 0.9, 0.12, 0.16, x, 3.62, -3.4, pole);
    box(g, 0.42, 0.1, 0.3, x, 3.52, -3.18, mat('#ffeaa8', { emissive: 0xffd466, emissiveIntensity: 1.2 }));
  });

  box(g, 0.3, 2.4, 0.3, 2.0, 1.2, 3.0, pole);
  box(g, 0.34, 0.9, 0.34, 2.0, 2.7, 3.0, mat('#1e2028'));
  box(g, 0.24, 0.22, 0.36, 2.0, 3.0, 3.0, mat('#ff5d4d', { emissive: 0xff3b2b, emissiveIntensity: 0.9 }));
  box(g, 0.24, 0.22, 0.36, 2.0, 2.72, 3.0, mat('#ffd24d', { emissive: 0xffb81f, emissiveIntensity: 0.8 }));

  const car = mat('#d9534f');
  box(g, 1.9, 0.5, 3.4, -2.4, 0.45, 2.4, car);
  box(g, 1.6, 0.5, 1.7, -2.4, 0.92, 2.3, mat('#3f495c'));
  box(g, 1.5, 0.36, 0.08, -2.4, 0.98, 1.48, mat('#bfe6f7'));
  [[-3.05, 3.5], [-1.75, 3.5], [-3.05, 1.3], [-1.75, 1.3]].forEach(([x, z]) => {
    add(g, new THREE.CylinderGeometry(0.3, 0.3, 0.24, 12), mat('#22242b'), x, 0.3, z, 0, 0, Math.PI / 2);
  });
  return { sky: '#ffb97d', night: false, group: g };
}

function buildTaman(g) {
  const grass = mat('#74b262', { roughness: 0.95 });
  const path = mat('#d9cfae');
  const wood = mat('#8a5b36');
  const leaf = mat('#4c9a4a');
  const leaf2 = mat('#63b05a');
  const water = mat('#6fc3e8', { roughness: 0.25, metalness: 0.08 });

  box(g, 40, 0.1, 40, 0, -0.05, 0, grass);
  box(g, 2.2, 0.05, 16, 0, 0.02, 3, path);
  box(g, 8, 0.05, 1.6, 0, 0.025, -2.4, path);

  tree(g, -4.8, -2.2, 1.25, leaf, wood);
  tree(g, 4.6, -3.2, 1.1, leaf2, wood);
  tree(g, -6.2, 2.8, 1.0, leaf2, wood);
  tree(g, 6.4, 2.2, 1.3, leaf, wood);
  tree(g, 1.9, -5.8, 1.4, leaf, wood);

  box(g, 2.6, 0.16, 0.7, -3.0, 0.62, 1.9, wood);
  box(g, 0.16, 0.55, 0.7, -4.2, 0.3, 1.9, wood);
  box(g, 0.16, 0.55, 0.7, -1.8, 0.3, 1.9, wood);
  box(g, 2.6, 0.6, 0.14, -3.0, 0.92, 2.22, wood);

  cyl(g, 0.9, 1.0, 0.42, 16, 3.2, 0.21, -1.2, mat('#cfc9bb'));
  cyl(g, 0.78, 0.78, 0.08, 16, 3.2, 0.44, -1.2, water);
  cyl(g, 0.1, 0.14, 1.1, 10, 3.2, 1.0, -1.2, mat('#cfc9bb'));
  cyl(g, 0.5, 0.62, 0.16, 16, 3.2, 1.62, -1.2, mat('#cfc9bb'));
  cyl(g, 0.42, 0.42, 0.06, 16, 3.2, 1.7, -1.2, water);

  [[-2.0, 3.6, '#e85d75'], [0.4, 4.2, '#f2c53d'], [2.4, 3.8, '#f08a4b'], [-4.2, 4.4, '#c57bd6'], [4.4, 4.6, '#e85d75']].forEach(([x, z, c]) => {
    cyl(g, 0.04, 0.04, 0.34, 6, x, 0.17, z, mat('#4f8f4a'));
    ball(g, 0.14, 8, x, 0.42, z, mat(c));
  });

  [[-1.4, -1.6], [1.3, 1.6], [-1.8, 0.8]].forEach(([x, z]) => {
    ball(g, 0.55, 10, x, 0.6, z, leaf2).scale.set(1.3, 0.9, 1.1);
  });
  return { sky: '#9fd8f5', night: false, group: g };
}


function buildRumahSakit(g) {
  const floor = mat('#dfe9ec', { roughness: 0.55 });
  const wall = mat('#f4fbfc');
  const stripe = mat('#7fc2c9');
  const pane = mat('#bfe9f7', { roughness: 0.2 });
  const metal = mat('#c9d2d8', { roughness: 0.4, metalness: 0.35 });
  const bed = mat('#f7f7f4');
  const blanket = mat('#8fb7d6');

  box(g, 40, 0.1, 40, 0, -0.05, 0, floor);
  box(g, 14, 5.2, 0.25, 0, 2.6, -4.4, wall);
  box(g, 14, 0.7, 0.3, 0, 1.5, -4.36, stripe);
  box(g, 14, 0.35, 0.3, 0, 0.2, -4.36, mat('#cddce0'));
  for (let i = 0; i < 8; i++) {
    box(g, 0.5, 0.5, 0.04, -3.5 + i * 1.0, 1.5, -4.2, mat('#eaf6f7'));
  }

  [[-2.6, 0.9], [-2.6, 3.2]].forEach(([x, z]) => {
    box(g, 1.1, 0.12, 2.1, x, 0.62, z, metal);
    box(g, 1.1, 0.62, 0.12, x, 0.9, z - 1.0, metal);
    box(g, 1.02, 0.2, 2.0, x, 0.78, z, bed);
    box(g, 1.02, 0.14, 1.2, x, 0.86, z + 0.32, blanket);
    box(g, 0.7, 0.16, 0.34, x, 0.92, z - 0.74, mat('#ffffff'));
    box(g, 0.08, 0.6, 0.08, x - 0.5, 0.3, z - 1.0, metal);
    box(g, 0.08, 0.6, 0.08, x + 0.5, 0.3, z - 1.0, metal);
  });

  box(g, 1.5, 2.4, 0.16, 1.8, 1.2, -4.16, mat('#9fd0c4'));
  box(g, 0.08, 2.4, 0.2, 1.8, 1.2, -4.14, mat('#ffffff'));
  box(g, 1.5, 2.4, 0.16, 4.2, 1.2, -4.16, mat('#b9dcef'));
  box(g, 0.08, 2.4, 0.2, 4.2, 1.2, -4.14, mat('#ffffff'));

  box(g, 1.4, 0.7, 0.6, 3.0, 0.35, -3.4, mat('#e8eef1'));
  box(g, 1.5, 0.1, 0.7, 3.0, 0.74, -3.4, mat('#cfd8de'));
  box(g, 0.55, 0.34, 0.16, 3.0, 0.95, -3.4, mat('#3a4a58'));
  box(g, 0.36, 0.26, 0.06, 3.0, 0.96, -3.3, mat('#8be2d2', { emissive: 0x2b6f63, emissiveIntensity: 0.7 }));

  box(g, 1.9, 1.7, 0.12, 4.9, 3.1, -4.26, pane);
  box(g, 2.04, 0.1, 0.16, 4.9, 4.0, -4.24, mat('#e2ecee'));
  box(g, 2.04, 0.1, 0.16, 4.9, 2.2, -4.24, mat('#e2ecee'));
  box(g, 0.76, 0.76, 0.06, 0, 4.1, -4.2, mat('#e2483f'));
  box(g, 0.24, 0.7, 0.06, 0, 4.1, -4.16, mat('#ffffff'));
  box(g, 0.7, 0.24, 0.06, 0, 4.1, -4.17, mat('#ffffff'));
  return { sky: '#e9f6f8', night: false, group: g };
}

function buildPasar(g) {
  const night2 = mat('#1a1f2e');
  const asphalt = mat('#3f4250', { roughness: 0.9 });
  const wood = mat('#8a5a35');
  const canvasA = mat('#e0533f');
  const canvasB = mat('#f0c13d');
  const canvasC = mat('#4fa2c9');
  const glow = mat('#ffe9a8', { emissive: 0xffbe3d, emissiveIntensity: 1.3 });

  box(g, 40, 0.1, 40, 0, -0.05, 0, asphalt);

  const stalls = [
    [-5.2, -3.0, canvasA], [0, -4.0, canvasB], [5.2, -3.0, canvasC]
  ];
  stalls.forEach(([x, z, c]) => {
    box(g, 1.14, 0.94, 0.14, x - 1.2, 0.47, z, wood);
    box(g, 1.14, 0.94, 0.14, x + 1.2, 0.47, z, wood);
    box(g, 2.6, 0.16, 1.5, x, 0.94, z, wood);
    box(g, 2.7, 0.08, 1.6, x, 1.78, z, c);
    box(g, 2.7, 0.5, 0.08, x, 1.6, z + 0.78, c);
    for (let i = 0; i < 5; i++) {
      box(g, 0.26, 0.2, 0.26, x - 0.9 + i * 0.44, 1.12, z - 0.1, mat(['#d9534f', '#f2c53d', '#63b05a', '#e88a4b', '#8f6bd6'][i]));
    }
    box(g, 0.16, 0.16, 0.16, x, 2.24, z, glow);
    cyl(g, 0.05, 0.05, 0.6, 6, x, 1.94, z, night2);
  });

  box(g, 1.0, 2.6, 2.4, -7.6, 1.3, -1.4, mat('#c9b79a'));
  box(g, 1.0, 2.6, 2.4, 7.6, 1.3, -1.4, mat('#b9c9a0'));

  [[-4, 2.4], [4, 2.4], [0, 2.8]].forEach(([x, z]) => {
    cyl(g, 0.06, 0.08, 3.4, 8, x, 1.7, z, night2);
    box(g, 0.6, 0.12, 0.6, x, 3.44, z, night2);
    ball(g, 0.3, 10, x, 3.6, z, glow);
  });

  [[-2.6, 1.2, '#7a3f2c'], [2.6, 1.4, '#3f5a7a'], [0.2, 2.2, '#5a3f7a']].forEach(([x, z, c]) => {
    cyl(g, 0.36, 0.36, 1.0, 10, x, 0.5, z, mat(c));
    box(g, 0.5, 0.6, 0.5, x, 1.3, z, mat(c));
  });

  const flag = mat('#f2c53d');
  for (let i = 0; i < 5; i++) {
    box(g, 0.3, 0.4, 0.04, -4.0 + i * 2.0, 4.0, -5.0, flag);
  }
  box(g, 0.06, 0.06, 12, 0, 4.3, -5.0, night2);
  return { sky: '#1a2033', night: true, group: g };
}

function buildPantai(g) {
  const sand = mat('#efd9a3', { roughness: 0.95 });
  const sea = mat('#3fa6cc', { roughness: 0.25, metalness: 0.1 });
  const foam = mat('#e8f7fb');
  const trunk = mat('#9a6a3f');
  const leaf = mat('#4fa653');

  box(g, 60, 0.1, 30, 0, -0.05, 4, sand);
  box(g, 60, 0.08, 26, 0, -0.04, -13, sea);
  for (let i = 0; i < 3; i++) {
    box(g, 60, 0.05, 0.5, 0, 0.03, -1.2 - i * 0.9, foam);
  }
  box(g, 60, 0.06, 66, 0, -0.02, 0, sand);

  [[-5.4, -0.4, 1.1], [5.2, 0.6, 1.25], [2.0, -0.2, 0.9]].forEach(([x, z, s]) => {
    const t = cyl(g, 0.2 * s, 0.3 * s, 3.2 * s, 8, x, 1.6 * s, z, trunk);
    t.rotation.z = x > 0 ? -0.12 : 0.12;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = box(g, 2.1 * s, 0.09, 0.5 * s, x + Math.cos(a) * 0.9 * s, 3.3 * s, z + Math.sin(a) * 0.9 * s, leaf);
      frond.rotation.set(0, -a, -0.5);
    }
    ball(g, 0.2 * s, 8, x - 0.16 * s, 3.15 * s, z + 0.1 * s, mat('#8a5a35'));
    ball(g, 0.2 * s, 8, x + 0.18 * s, 3.1 * s, z - 0.08 * s, mat('#8a5a35'));
  });

  cyl(g, 0.06, 0.07, 2.6, 8, -1.6, 1.3, -0.8, trunk);
  cone(g, 2.0, 0.9, 12, -1.6, 2.8, -0.8, mat('#e0654f'));
  cone(g, 1.2, 0.5, 12, -1.6, 3.2, -0.8, mat('#f2c53d'));

  box(g, 1.1, 0.16, 2.1, 2.6, 0.32, 1.2, mat('#f4f0e2'), 0.4);
  box(g, 0.9, 0.5, 0.6, 1.6, 0.3, 1.9, mat('#8fb7d6'));

  const boat = mat('#e6e2d6');
  box(g, 1.5, 0.5, 3.2, 4.2, 0.35, -5.6, boat);
  box(g, 0.14, 2.0, 0.14, 4.2, 1.5, -5.6, trunk);
  box(g, 1.8, 0.06, 1.6, 4.2, 2.2, -5.6, mat('#e8d7a8'));

  ball(g, 1.4, 14, -14, 12, -30, mat('#fff3c8', { emissive: 0xffe08a, emissiveIntensity: 1.4 }));
  return { sky: '#8fd4f2', night: false, group: g };
}

function buildGunung(g) {
  const grass = mat('#6ea35c', { roughness: 0.95 });
  const rock = mat('#8d8b86');
  const rock2 = mat('#6f7078');
  const snow = mat('#f2f7fb');
  const trunk = mat('#7a5334');

  box(g, 60, 0.1, 60, 0, -0.05, 0, grass);
  for (let i = 0; i < 5; i++) {
    const x = -14 + i * 7.4;
    const h = 6 + (i % 3) * 2.2;
    cone(g, 5.4, h, 7, x, h / 2, -16 - (i % 2) * 4, rock);
    cone(g, 2.4, h * 0.42, 7, x, h * 0.86, -16 - (i % 2) * 4, snow);
  }
  [[-7.4, -6.0, 4.2], [-2.0, -8.4, 5.4], [4.4, -6.6, 4.6], [9.0, -9.0, 3.4]].forEach(([x, z, s]) => {
    cone(g, 1.5 * s, 1.9 * s, 7, x, 0.95 * s, z, rock2);
    cone(g, 0.72 * s, 0.6 * s, 7, x, 1.74 * s, z, snow);
  });

  [[-4.6, 0.6, 1.0], [4.2, 1.2, 1.2], [-1.2, -3.4, 1.4], [7.0, -1.4, 1.1]].forEach(([x, z, s]) => {
    pine(g, x, z, s, mat('#3f7a48'), trunk);
  });

  box(g, 1.6, 0.3, 1.6, 1.0, 0.15, 1.8, rock);
  for (let i = 0; i < 6; i++) {
    ball(g, 0.5, 8, 1.0 + (i % 2) * 0.5, 0.42, 1.8 + i * 0.6 - 1.2, rock2).scale.set(1.2, 0.8, 1);
  }

  box(g, 2.6, 0.14, 0.7, -3.0, 0.62, 2.4, mat('#7a5334'));
  box(g, 0.16, 0.55, 0.7, -4.2, 0.3, 2.4, mat('#7a5334'));
  box(g, 0.16, 0.55, 0.7, -1.8, 0.3, 2.4, mat('#7a5334'));

  return { sky: '#a6d4ee', night: false, group: g };
}

function buildSalju(g) {
  const snow = mat('#eef4fa', { roughness: 0.95 });
  const snowDim = mat('#d5e2ee');
  const trunk = mat('#6f523a');
  const wall = mat('#b8c6d4');
  const wall2 = mat('#98aabb');
  const pane = mat('#ffe9a8', { emissive: 0xffc861, emissiveIntensity: 0.85 });
  const roof = mat('#f7fbff');

  box(g, 60, 0.1, 60, 0, -0.05, 0, snow);
  box(g, 12, 0.1, 4, 0, 0.02, 3.0, snowDim);

  box(g, 4.4, 6.0, 3.4, -5.2, 3.0, -6.6, wall);
  cone(g, 3.8, 2.4, 4, -5.2, 7.2, -6.6, roof).rotation.y = Math.PI / 4;
  windowRow(g, wall, pane, -4.88, 3.0, [-6.2, -5.2, -4.2], 0.62, 0.86);
  windowRow(g, wall, pane, -4.88, 5.0, [-6.2, -5.2, -4.2], 0.62, 0.86);

  box(g, 3.6, 4.6, 3.0, 0.6, 2.3, -7.4, wall2);
  cone(g, 3.2, 2.0, 4, 0.6, 5.6, -7.4, roof).rotation.y = Math.PI / 4;
  windowRow(g, wall2, pane, -5.88, 2.4, [0.6], 0.8, 0.9);

  box(g, 4.0, 5.2, 3.2, 5.8, 2.6, -6.8, wall);
  cone(g, 3.5, 2.2, 4, 5.8, 6.3, -6.8, roof).rotation.y = Math.PI / 4;
  windowRow(g, wall, pane, -5.18, 2.6, [4.8, 6.0, 6.8], 0.55, 0.8);

  [[-3.4, -1.6, 1.25], [3.2, -2.2, 1.4], [-7.0, 0.4, 0.95], [7.6, 0.8, 1.1], [0.2, -3.2, 1.0]].forEach(([x, z, s]) => {
    pine(g, x, z, s, mat('#2f6a44'), trunk, snow);
  });

  const man = mat('#f4f9ff');
  ball(g, 0.7, 12, -1.2, 0.7, 1.4, man);
  ball(g, 0.5, 12, -1.2, 1.6, 1.4, man);
  ball(g, 0.36, 12, -1.2, 2.24, 1.4, man);
  cone(g, 0.1, 0.34, 6, -1.2, 2.24, 1.76, mat('#f08a3d')).rotation.x = Math.PI / 2;
  box(g, 1.1, 0.1, 0.1, -1.2, 1.65, 1.4, mat('#7a5334'));
  box(g, 0.12, 1.5, 0.12, -1.2, 1.05, 1.4, mat('#7a5334'));

  const sled = mat('#d9534f');
  box(g, 1.4, 0.12, 2.0, 2.8, 0.18, 2.0, sled);
  box(g, 1.4, 0.1, 0.14, 2.8, 0.4, 1.1, sled);

  return { sky: '#cfe2f2', night: false, group: g };
}

function buildMalam(g) {
  const asphalt = mat('#2b2f3c');
  const roofDeck = mat('#6a7184');
  const metal = mat('#454b5c', { roughness: 0.5, metalness: 0.4 });
  const glow = mat('#ffe9a8', { emissive: 0xffc147, emissiveIntensity: 1.5 });
  const redGlow = mat('#ff6a5a', { emissive: 0xff3b2b, emissiveIntensity: 1.3 });

  box(g, 40, 0.1, 40, 0, -0.05, 0, roofDeck);
  box(g, 40, 0.9, 0.4, 0, 0.45, -6.0, metal);
  box(g, 40, 0.9, 0.4, 0, 0.45, 6.4, metal);
  box(g, 0.4, 0.9, 13, -12, 0.45, 0.2, metal);
  box(g, 0.4, 0.9, 13, 12, 0.45, 0.2, metal);

  for (let i = 0; i < 9; i++) {
    const x = -11 + i * 2.8;
    const h = 4 + ((i * 7) % 5) * 2.2;
    box(g, 2.2, h, 2.2, x, h / 2 + 0.2, -11 - (i % 3) * 2.2, asphalt);
    for (let j = 0; j < Math.floor(h / 2.2); j++) {
      box(g, 1.0, 0.7, 0.06, x, 1.9 + j * 2.0, -9.86 - (i % 3) * 2.2, mat('#ffd98f', { emissive: 0xffb84d, emissiveIntensity: 0.9 }));
    }
  }
  for (let i = 0; i < 6; i++) {
    box(g, 0.6, 0.6, 0.06, -7 + i * 1.4, 2.0 + (i % 3) * 1.4, 6.3, mat('#ffd98f', { emissive: 0xffb84d, emissiveIntensity: 0.9 }));
  }

  const tank = cyl(g, 1.0, 1.0, 1.6, 14, 5.4, 1.0, -3.4, mat('#7d8596'));
  tank.castShadow = true;
  box(g, 2.4, 0.2, 2.4, 5.4, 0.1, -3.4, metal);
  cyl(g, 0.16, 0.16, 2.6, 8, -6.2, 1.3, -2.8, mat('#5f6678'));
  box(g, 1.6, 0.2, 1.6, -6.2, 2.7, -2.8, mat('#5f6678'));
  box(g, 0.3, 0.5, 0.3, -6.2, 3.0, -2.8, mat('#7d8596'));
  cyl(g, 0.08, 0.08, 2.2, 8, 8.6, 1.1, 1.4, metal);
  box(g, 0.8, 0.1, 0.12, 8.1, 2.2, 1.4, metal);
  box(g, 0.34, 0.3, 0.34, 7.7, 2.06, 1.4, glow);
  box(g, 0.24, 0.5, 0.24, 0, 2.5, -5.4, redGlow);

  box(g, 1.6, 0.1, 1.0, 2.4, 0.5, 2.0, mat('#8a909e'));
  box(g, 0.12, 0.5, 0.12, 1.7, 0.25, 1.6, metal);
  box(g, 0.12, 0.5, 0.12, 3.1, 0.25, 1.6, metal);
  box(g, 0.12, 0.5, 0.12, 1.7, 0.25, 2.4, metal);
  box(g, 0.12, 0.5, 0.12, 3.1, 0.25, 2.4, metal);

  const stars = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const a = (i * 137.5) * Math.PI / 180;
    const rad = 26 + (i % 7) * 1.6;
    const s = ball(stars, 0.12 + (i % 3) * 0.04, 6, Math.cos(a) * rad, 12 + ((i * 13) % 12), Math.sin(a) * rad, mat('#fff8d8', { emissive: 0xfff1b0, emissiveIntensity: 2 }));
    s.castShadow = false;
    s.receiveShadow = false;
  }
  return { sky: '#101528', night: true, group: g, extra: stars };
}

function buildHutan(g) {
  const ground2 = mat('#4f7f45', { roughness: 0.95 });
  const trunk = mat('#6b4a2e');
  const leafA = mat('#2f7a3f');
  const leafB = mat('#3f8f48');
  const leafC = mat('#276138');
  const rock = mat('#8a8579');

  box(g, 60, 0.1, 60, 0, -0.05, 0, ground2);
  [[-6.6, -4.2, 1.6, leafA], [-3.0, -6.2, 1.9, leafB], [1.4, -5.2, 1.7, leafC], [5.4, -4.6, 1.5, leafA],
   [8.2, -0.6, 1.3, leafB], [-8.4, -0.4, 1.4, leafB], [-4.8, 3.2, 1.2, leafC], [4.6, 3.6, 1.3, leafA],
   [0.6, 4.4, 1.1, leafB]].forEach(([x, z, s, l]) => {
    tree(g, x, z, s, l, trunk);
  });

  [[-1.8, 0.8], [2.4, 1.2], [-0.4, 2.6]].forEach(([x, z]) => {
    const r = ball(g, 0.55, 9, x, 0.28, z, rock);
    r.scale.set(1.3, 0.65, 1.1);
  });

  for (let i = 0; i < 7; i++) {
    cyl(g, 0.05, 0.06, 0.5, 6, -5.2 + i * 1.7, 0.25, -2.6 - (i % 2) * 0.6, mat('#d9c9a8'));
  }

  const beam = mat('#7a5334');
  box(g, 4.2, 0.36, 0.5, 0, 0.18, -1.4, beam);
  box(g, 0.5, 0.36, 0.5, -2.0, 0.18, 1.2, beam);
  box(g, 0.5, 0.36, 0.5, 2.0, 0.18, 1.2, beam);
  for (let i = 0; i < 8; i++) {
    cyl(g, 0.16, 0.16, 0.1, 10, -2.0 + i * 0.58, 0.36, 1.2 - (i % 2) * 0.1, mat('#8a6438'));
  }

  return { sky: '#7fbcd9', night: false, group: g };
}

function buildGurun(g) {
  const sand = mat('#e2c07f', { roughness: 0.95 });
  const sandDim = mat('#cfa968');
  const rock = mat('#b08c5c');
  const cactus = mat('#4f8f5a');
  const sun = mat('#fff0b8', { emissive: 0xffd76a, emissiveIntensity: 1.6 });

  box(g, 60, 0.1, 60, 0, -0.05, 0, sand);
  for (let i = 0; i < 4; i++) {
    cone(g, 9 - i * 1.4, 2.2 + i * 0.3, 12, -22 + i * 11, 0.6, -22 + i * 2, sandDim);
  }
  ball(g, 3.0, 14, 0.4, 0.6, -3.6, sandDim).scale.set(1.6, 0.32, 1.1);
  ball(g, 2.4, 14, -5.4, 0.4, 1.4, sandDim).scale.set(1.5, 0.3, 1.0);

  [[-3.6, -1.6, 1.3, 1.2], [3.4, -2.4, 1.0, 0.9], [6.2, 1.6, 1.4, 1.1], [-6.6, 2.6, 1.1, 0.8]].forEach(([x, z, s, k]) => {
    cyl(g, 0.24 * s, 0.28 * s, 2.4 * s, 10, x, 1.2 * s, z, cactus);
    ball(g, 0.24 * s, 10, x, 2.42 * s, z, cactus);
    const armL = cyl(g, 0.14 * s, 0.16 * s, 0.9 * k * s, 8, x - 0.5 * s, 1.5 * s, z, cactus);
    armL.rotation.z = 0.5;
    cyl(g, 0.14 * s, 0.14 * s, 0.8 * s, 8, x - 0.82 * s, 1.9 * s, z, cactus);
    const armR = cyl(g, 0.14 * s, 0.16 * s, 0.8 * k * s, 8, x + 0.46 * s, 1.2 * s, z, cactus);
    armR.rotation.z = -0.5;
  });

  [[-1.4, 1.6], [1.8, 2.2], [0.2, -1.0], [-3.4, 3.6]].forEach(([x, z]) => {
    const r = box(g, 1.5, 0.7, 1.2, x, 0.34, z, rock);
    r.rotation.y = x * 0.6;
    r.rotation.z = 0.1;
  });

  box(g, 3.2, 0.1, 0.6, 0, 0.28, 2.0, mat('#8a6438'));
  box(g, 0.12, 0.6, 0.5, 2.4, 0.18, 2.0, mat('#8a6438'));
  box(g, 0.12, 0.6, 0.5, -2.4, 0.18, 2.0, mat('#8a6438'));

  ball(g, 3.0, 16, -20, 13, -34, sun);
  return { sky: '#f2d79a', night: false, group: g };
}

function buildLab(g) {
  const floor = mat('#1e2a3a', { roughness: 0.4, metalness: 0.35 });
  const wall = mat('#27374b');
  const panel = mat('#3b5a7a');
  const cyan = mat('#4fd6e8', { emissive: 0x1e8fa8, emissiveIntensity: 1.4 });
  const magenta = mat('#e85ac4', { emissive: 0xa01e82, emissiveIntensity: 1.2 });
  const glass = mat('#8fe3f2', { roughness: 0.15, metalness: 0.3 });

  box(g, 40, 0.1, 40, 0, -0.05, 0, floor);
  box(g, 14, 5.4, 0.25, 0, 2.7, -4.4, wall);
  for (let i = 0; i < 6; i++) {
    box(g, 1.6, 1.9, 0.08, -5.0 + i * 2.0, 2.7, -4.24, panel);
    box(g, 1.2, 0.1, 0.1, -5.0 + i * 2.0, 3.6, -4.18, i % 2 === 0 ? cyan : magenta);
  }
  for (let i = 0; i < 3; i++) {
    box(g, 14, 0.07, 0.1, 0, 0.9 + i * 0.9, -4.2, mat('#4a6a8a'));
  }

  [[-3.2, -2.0], [3.2, -2.0]].forEach(([x, z]) => {
    cyl(g, 0.6, 0.7, 0.2, 16, x, 0.1, z, panel);
    cyl(g, 0.5, 0.5, 1.7, 16, x, 1.05, z, glass);
    cyl(g, 0.56, 0.56, 0.14, 16, x, 1.9, z, panel);
    cyl(g, 0.32, 0.3, 0.9, 14, x, 1.2, z, x < 0 ? cyan : magenta);
  });

  box(g, 2.6, 1.0, 0.8, 0, 0.5, -3.2, panel);
  box(g, 2.7, 0.1, 0.9, 0, 1.05, -3.2, mat('#557a9a'));
  box(g, 1.1, 0.34, 0.14, 0, 1.4, -3.0, mat('#22303f'));
  box(g, 0.8, 0.26, 0.06, 0, 1.4, -2.9, cyan);
  for (let i = 0; i < 4; i++) {
    ball(g, 0.08, 8, -0.8 + i * 0.55, 1.16, -3.0, i % 2 ? magenta : cyan);
  }

  for (let i = 0; i < 4; i++) {
    box(g, 0.16, 2.2, 0.16, -6.0 + i * 4.0, 1.1, 2.4, panel);
  }
  box(g, 12, 0.1, 0.16, 0, 2.2, 2.4, cyan);
  box(g, 12, 0.08, 0.16, 0, 0.1, -1.0, cyan);

  return { sky: '#121b2b', night: true, group: g };
}

const BUILDERS = {
  studio: buildStudio,
  sekolah: buildSekolah,
  kelas: buildKelas,
  rumah: buildRumah,
  kota: buildKota,
  taman: buildTaman,
  rumahsakit: buildRumahSakit,
  pasar: buildPasar,
  pantai: buildPantai,
  gunung: buildGunung,
  salju: buildSalju,
  malam: buildMalam,
  hutan: buildHutan,
  gurun: buildGurun,
  lab: buildLab
};

export function buildEnvironment(key) {
  const builder = BUILDERS[key] || BUILDERS.studio;
  const group = new THREE.Group();
  group.name = 'Environment_' + key;
  const info = builder(group) || { sky: null, night: false, group };
  return info;
}
