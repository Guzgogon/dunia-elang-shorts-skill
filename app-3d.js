'use strict';

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { ENVIRONMENTS, buildEnvironment } from './environments.js';

const viewer = document.getElementById('viewer');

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
let avatar = null;
let rig = null;
let faceTexture = null;
let faceCanvas = null;
let blinkState = false;
let isPlaying = true;
let currentPose = 'idle';
let environmentKey = 'studio';
let environmentGroup = null;

/* ---------- RENDERER ---------- */

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(30, 0.75, 0.1, 100);
const target = new THREE.Vector3(0, 2.12, 0);
let yaw = 0.16;
let pitch = 0.03;
let distance = 8.9;

function updateCamera() {
  const cos = Math.cos(pitch);
  camera.position.set(
    target.x + Math.sin(yaw) * cos * distance,
    target.y + Math.sin(pitch) * distance,
    target.z + Math.cos(yaw) * cos * distance
  );
  camera.lookAt(target);
}

/* ---------- LIGHTS + FLOOR ---------- */

const hemi = new THREE.HemisphereLight(0xedf6ff, 0x5d4a35, 1.85);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff4dd, 2.5);
key.position.set(4.5, 8.5, 5.5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.camera.near = 1;
key.shadow.camera.far = 22;
key.shadow.camera.left = -4;
key.shadow.camera.right = 4;
key.shadow.camera.top = 7;
key.shadow.camera.bottom = -1;
key.shadow.bias = -0.0015;
scene.add(key);

const fill = new THREE.DirectionalLight(0x9ed8ff, 0.9);
fill.position.set(-5, 4, 3);
scene.add(fill);

const rim = new THREE.DirectionalLight(0xffd27a, 0.85);
rim.position.set(-1, 5, -6);
scene.add(rim);

const platform = new THREE.Mesh(
  new THREE.CylinderGeometry(1.72, 1.78, 0.1, 64),
  new THREE.MeshStandardMaterial({ color: 0x7d8798, roughness: 0.82, metalness: 0.02, transparent: true, opacity: 0.42 })
);
platform.position.y = -0.06;
platform.receiveShadow = true;
scene.add(platform);

const contact = new THREE.Mesh(
  new THREE.PlaneGeometry(7, 7),
  new THREE.ShadowMaterial({ color: 0x131a28, opacity: 0.32 })
);
contact.rotation.x = -Math.PI / 2;
contact.position.y = 0.002;
contact.receiveShadow = true;
scene.add(contact);

/* ---------- HELPERS ---------- */

function makeMaterial(color, options) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness: options && options.roughness != null ? options.roughness : 0.62,
    metalness: options && options.metalness != null ? options.metalness : 0.02
  });
}

function roundedGeo(w, h, d, r) {
  return new RoundedBoxGeometry(w, h, d, 3, r == null ? 0.055 : Math.min(r, w / 2, h / 2, d / 2));
}

function addBox(parent, w, h, d, x, y, z, material, radius) {
  const mesh = new THREE.Mesh(roundedGeo(w, h, d, radius == null ? 0.045 : radius), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addFlat(parent, w, h, x, y, z, material, radius, rotationZ) {
  const mesh = addBox(parent, w, h, 0.035, x, y, z, material, radius == null ? 0.018 : radius);
  if (rotationZ) mesh.rotation.z = rotationZ;
  return mesh;
}

function clumpGeometry(width, length, depth) {
  const w = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-w, 0);
  shape.quadraticCurveTo(-w * 1.12, -length * 0.42, -w * 0.55, -length * 0.72);
  shape.quadraticCurveTo(-w * 0.26, -length * 0.9, 0, -length);
  shape.quadraticCurveTo(w * 0.26, -length * 0.9, w * 0.55, -length * 0.72);
  shape.quadraticCurveTo(w * 1.12, -length * 0.42, w, 0);
  shape.quadraticCurveTo(0, -length * 0.07, -w, 0);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.022,
    bevelThickness: 0.022,
    curveSegments: 5
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function addClump(parent, width, length, depth, x, y, z, material, rz, rx, ry) {
  const mesh = new THREE.Mesh(clumpGeometry(width, length, depth), material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx || 0, ry || 0, rz || 0);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

/* ---------- CLOTHING TEXTURE ---------- */

function makePatternTexture(base, accent) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = accent;
  g.fillStyle = accent;
  g.lineWidth = 4;
  for (let y = 0; y < 320; y += 42) {
    for (let x = 0; x < 320; x += 42) {
      g.beginPath();
      g.moveTo(x, y - 12);
      g.lineTo(x + 12, y);
      g.lineTo(x, y + 12);
      g.lineTo(x - 12, y);
      g.closePath();
      g.globalAlpha = 0.72;
      g.stroke();
      g.beginPath();
      g.arc(x + 21, y + 21, 3.4, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------- FACE TEXTURE ---------- */

function makeFaceCanvas() {
  faceCanvas = document.createElement('canvas');
  faceCanvas.width = 512;
  faceCanvas.height = 512;
  faceTexture = new THREE.CanvasTexture(faceCanvas);
  faceTexture.colorSpace = THREE.SRGBColorSpace;
  faceTexture.anisotropy = 4;
  faceTexture.needsUpdate = true;
}

function roundRect(g, x, y, w, h, r) {
  const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.lineTo(x + w - rad, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rad);
  g.lineTo(x + w, y + h - rad);
  g.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  g.lineTo(x + rad, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rad);
  g.lineTo(x, y + rad);
  g.quadraticCurveTo(x, y, x + rad, y);
  g.closePath();
}

function drawFace() {
  if (!faceCanvas || !faceTexture) return;
  const g = faceCanvas.getContext('2d');
  const o = state;
  g.clearRect(0, 0, 512, 512);

  const eyeY = 208;
  const eyes = [176, 336];
  const closed = blinkState || o.expression === 'crying';
  const browColor = darkenHex(o.hairColor, 0.28);

  eyes.forEach((ex) => {
    if (closed) {
      g.beginPath();
      g.moveTo(ex - 30, eyeY);
      g.quadraticCurveTo(ex, eyeY + 15, ex + 30, eyeY);
      g.strokeStyle = '#25252c';
      g.lineWidth = 11;
      g.lineCap = 'round';
      g.stroke();
      return;
    }

    let w = 66;
    let h = 50;
    if (o.expression === 'shocked') { w = 74; h = 64; }
    if (o.expression === 'angry') h = 38;
    if (o.expression === 'sad') h = 42;

    if (o.eyeStyle === 'detailed') {
      const grad = g.createLinearGradient(ex - 28, eyeY - 24, ex + 28, eyeY + 24);
      grad.addColorStop(0, '#39404f');
      grad.addColorStop(1, '#15171e');
      roundRect(g, ex - w / 2, eyeY - h / 2, w, h, 20);
      g.fillStyle = grad;
      g.fill();
      g.strokeStyle = 'rgba(28, 28, 36, 0.8)';
      g.lineWidth = 5;
      g.stroke();

      g.beginPath();
      g.arc(ex, eyeY + 2, h * 0.28, 0, Math.PI * 2);
      g.fillStyle = 'rgba(139, 167, 202, 0.55)';
      g.fill();

      g.beginPath();
      g.arc(ex - 9, eyeY - 9, 9, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 255, 255, 0.96)';
      g.fill();

      g.beginPath();
      g.arc(ex + 12, eyeY + 12, 4, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 255, 255, 0.5)';
      g.fill();
    } else {
      roundRect(g, ex - 17, eyeY - h / 2, 34, h, 15);
      g.fillStyle = '#25262d';
      g.fill();
      g.strokeStyle = 'rgba(18, 18, 24, 0.45)';
      g.lineWidth = 3;
      g.stroke();
      g.beginPath();
      g.arc(ex - 5, eyeY - 6, 6, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 255, 255, 0.92)';
      g.fill();
    }
  });

  const raise = o.expression === 'shocked' ? 16 : o.expression === 'smile' ? 3 : 0;
  let leftInner = [232, 156 - raise];
  let leftOuter = [134, 160 - raise];
  let rightInner = [280, 156 - raise];
  let rightOuter = [378, 160 - raise];

  if (o.expression === 'sad' || o.expression === 'crying') {
    leftInner = [232, 147];
    leftOuter = [134, 169];
    rightInner = [280, 147];
    rightOuter = [378, 169];
  }
  if (o.expression === 'angry') {
    leftInner = [232, 173];
    leftOuter = [134, 151];
    rightInner = [280, 173];
    rightOuter = [378, 151];
  }
  if (o.expression === 'determined') {
    leftInner = [232, 167];
    leftOuter = [134, 155];
    rightInner = [280, 167];
    rightOuter = [378, 155];
  }

  g.strokeStyle = browColor;
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(leftOuter[0], leftOuter[1]);
  g.lineTo(leftInner[0], leftInner[1]);
  g.stroke();
  g.beginPath();
  g.moveTo(rightInner[0], rightInner[1]);
  g.lineTo(rightOuter[0], rightOuter[1]);
  g.stroke();

  g.beginPath();
  g.ellipse(256, 275, 12, 7, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(110, 63, 40, 0.36)';
  g.fill();

  const my = 330;
  g.strokeStyle = '#382a2a';
  g.lineWidth = 9;
  g.lineCap = 'round';
  if (o.expression === 'shocked') {
    g.beginPath();
    g.ellipse(256, my + 4, 23, 30, 0, 0, Math.PI * 2);
    g.fillStyle = '#3a2427';
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    g.lineWidth = 4;
    g.stroke();
  } else if (o.expression === 'smile') {
    g.beginPath();
    g.moveTo(222, my - 2);
    g.quadraticCurveTo(256, my + 22, 290, my - 2);
    g.stroke();
  } else if (o.expression === 'sad' || o.expression === 'crying') {
    g.beginPath();
    g.moveTo(224, my + 12);
    g.quadraticCurveTo(256, my - 8, 288, my + 12);
    g.stroke();
  } else if (o.expression === 'angry') {
    g.beginPath();
    g.moveTo(224, my + 10);
    g.quadraticCurveTo(256, my - 6, 288, my + 10);
    g.stroke();
  } else if (o.expression === 'determined') {
    g.beginPath();
    g.moveTo(222, my + 1);
    g.quadraticCurveTo(256, my + 11, 292, my - 3);
    g.stroke();
  } else {
    g.beginPath();
    g.moveTo(228, my);
    g.lineTo(284, my);
    g.stroke();
  }

  if (o.expression === 'crying') {
    eyes.forEach((ex) => {
      const tear = g.createLinearGradient(ex, 250, ex + 4, 380);
      tear.addColorStop(0, 'rgba(136, 204, 236, 0.9)');
      tear.addColorStop(1, 'rgba(136, 204, 236, 0)');
      g.beginPath();
      g.moveTo(ex - 6, 252);
      g.bezierCurveTo(ex - 20, 300, ex - 12, 342, ex + 2, 372);
      g.strokeStyle = tear;
      g.lineWidth = 12;
      g.stroke();
    });
  }

  faceTexture.needsUpdate = true;
}

function darkenHex(hex, amount) {
  const color = new THREE.Color(hex);
  return '#' + color.clone().multiplyScalar(Math.max(0, 1 - amount)).getHexString();
}

/* ---------- AVATAR ---------- */

function disposeAvatar(group) {
  if (!group) return;
  group.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((mat) => {
        if (mat.map && mat.map !== faceTexture) mat.map.dispose();
        mat.dispose();
      });
    }
  });
}

function createAvatar(o) {
  const root = new THREE.Group();
  root.name = 'DuniaBlockAvatar';
  root.scale.setScalar(o.scale);

  const skinMat = makeMaterial(o.skin, { roughness: 0.72 });
  const hairMat = makeMaterial(o.hairColor, { roughness: 0.58 });
  const hairLightMat = makeMaterial(lightenHex(o.hairColor, 0.22), { roughness: 0.52 });
  const topMat = makeMaterial(o.topColor);
  const accentMat = makeMaterial(o.accentColor);
  const bottomMat = makeMaterial(o.bottomColor);
  const shoeMat = makeMaterial(o.shoeColor, { roughness: 0.48 });
  const soleMat = makeMaterial(darkenHex(o.shoeColor, 0.45), { roughness: 0.7 });
  const detailMat = makeMaterial('#f4f2ea', { roughness: 0.55 });
  const goldMat = makeMaterial('#e9c65c', { roughness: 0.4, metalness: 0.25 });

  const legL = new THREE.Group();
  legL.position.set(-0.265, 1.56, 0);
  const legR = new THREE.Group();
  legR.position.set(0.265, 1.56, 0);
  root.add(legL, legR);

  [legL, legR].forEach((leg) => {
    const pants = addBox(leg, 0.47, 1.31, 0.5, 0, -0.655, 0, bottomMat, 0.05);
    pants.castShadow = true;
    const shoe = addBox(leg, 0.55, 0.24, 0.78, 0, -1.44, 0.11, shoeMat, 0.07);
    shoe.castShadow = true;
    addBox(leg, 0.57, 0.075, 0.8, 0, -1.545, 0.11, soleMat, 0.03);
    addBox(leg, 0.2, 0.035, 0.4, -0.11, -1.31, 0.3, detailMat, 0.015).material.opacity = 0.35;
  });

  const torso = new THREE.Group();
  torso.position.set(0, 1.56, 0);
  root.add(torso);

  addBox(torso, 1.06, 1.2, 0.52, 0, 0.6, 0, topMat, 0.075);
  addBox(torso, 0.34, 0.19, 0.34, 0, 1.29, 0, skinMat, 0.04);

  buildOutfit(torso, o, { topMat, accentMat, detailMat, goldMat, bottomMat });

  const head = new THREE.Group();
  head.position.set(0, 1.36, 0);
  torso.add(head);

  const headMesh = addBox(head, 0.98, 0.94, 0.9, 0, 0.48, 0, skinMat, 0.115);
  headMesh.castShadow = true;

  makeFaceCanvas();
  drawFace();
  const faceMaterial = new THREE.MeshBasicMaterial({
    map: faceTexture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), faceMaterial);
  facePlane.position.set(0, 0.48, 0.452);
  facePlane.renderOrder = 3;
  head.add(facePlane);

  buildHair(head, o, hairMat, hairLightMat);
  buildAccessory(head, o, { accentMat, goldMat, detailMat });

  const armL = buildArm(torso, o, -1, { skinMat, topMat, accentMat, detailMat });
  const armR = buildArm(torso, o, 1, { skinMat, topMat, accentMat, detailMat });

  root.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });

  return { root, torso, head, armL, armR, legL, legR, faceMaterial };
}

function lightenHex(hex, amount) {
  const color = new THREE.Color(hex);
  const rgb = color.toArray().map(v => v + (1 - v) * amount);
  return '#' + new THREE.Color(rgb[0], rgb[1], rgb[2]).getHexString();
}

function buildOutfit(torso, o, mats) {
  const { topMat, accentMat, detailMat, goldMat } = mats;

  if (o.topStyle === 'heroJacket') {
    addBox(torso, 0.44, 1.02, 0.06, 0, 0.62, 0.275, accentMat, 0.02);
    addFlat(torso, 0.2, 0.6, -0.22, 0.88, 0.3, detailMat, 0.02, -0.22);
    addFlat(torso, 0.2, 0.6, 0.22, 0.88, 0.3, detailMat, 0.02, 0.22);
    addBox(torso, 0.22, 0.22, 0.06, -0.35, 0.35, 0.29, topMat, 0.03);
    addBox(torso, 0.22, 0.22, 0.06, 0.35, 0.35, 0.29, topMat, 0.03);
    addFlat(torso, 0.1, 1.1, 0.03, 0.68, 0.32, accentMat, 0.02, 0.53);
    addBox(torso, 1.1, 0.14, 0.56, 0, 0.06, 0, accentMat, 0.03);
    addBox(torso, 0.09, 0.06, 0.02, 0, 0.61, 0.32, goldMat, 0.02);
    const collarL = addFlat(torso, 0.2, 0.3, -0.14, 1.12, 0.3, detailMat, 0.02, -0.32);
    const collarR = addFlat(torso, 0.2, 0.3, 0.14, 1.12, 0.3, detailMat, 0.02, 0.32);
    collarL.castShadow = collarR.castShadow = false;
  } else if (o.topStyle === 'batik') {
    const pattern = makePatternTexture(o.topColor, o.accentColor);
    const batikMat = new THREE.MeshStandardMaterial({ map: pattern, roughness: 0.62 });
    torso.children[0].material = batikMat;
    addFlat(torso, 0.22, 0.26, -0.18, 1.12, 0.29, mats.topMat, 0.02, -0.28);
    addFlat(torso, 0.22, 0.26, 0.18, 1.12, 0.29, mats.topMat, 0.02, 0.28);
    for (let i = 0; i < 4; i++) {
      addBox(torso, 0.045, 0.045, 0.02, 0, 0.82 - i * 0.2, 0.3, goldMat, 0.02);
    }
    addFlat(torso, 0.035, 0.9, 0, 0.65, 0.3, accentMat, 0.01);
  } else if (o.topStyle === 'uniform') {
    addBox(torso, 0.46, 0.18, 0.3, 0, 1.17, 0.02, accentMat, 0.04);
    addFlat(torso, 0.32, 0.3, -0.18, 1.06, 0.3, mats.topMat, 0.02, -0.35);
    addFlat(torso, 0.32, 0.3, 0.18, 1.06, 0.3, mats.topMat, 0.02, 0.35);
    for (let i = 0; i < 4; i++) {
      addBox(torso, 0.055, 0.055, 0.02, 0, 0.9 - i * 0.21, 0.3, goldMat, 0.02);
    }
    addBox(torso, 0.22, 0.22, 0.03, -0.3, 0.79, 0.29, goldMat, 0.03);
    addBox(torso, 1.1, 0.14, 0.55, 0, 0.07, 0, accentMat, 0.035);
    addBox(torso, 0.18, 0.12, 0.03, 0, 0.07, 0.292, goldMat, 0.02);
    addBox(torso, 0.07, 0.23, 0.02, 0.17, 0.22, 0.28, detailMat, 0.015);
  } else if (o.topStyle === 'tee') {
    addBox(torso, 0.06, 1.1, 0.03, 0, 0.6, 0.272, darkenMaterialMat(o.topColor));
    addBox(torso, 0.32, 0.3, 0.03, 0, 0.72, 0.28, accentMat, 0.04);
    addBox(torso, 0.12, 0.12, 0.035, 0, 0.72, 0.3, topMat, 0.04);
    addBox(torso, 1.07, 0.09, 0.53, 0, 0.08, 0, darkenMaterialMat(o.topColor), 0.03);
  } else if (o.topStyle === 'hoodie') {
    addBox(torso, 0.7, 0.3, 0.5, 0, 1.17, -0.06, accentMat, 0.06);
    addBox(torso, 0.52, 0.34, 0.52, 0, 1.2, 0, topMat, 0.08);
    addBox(torso, 0.55, 0.33, 0.08, 0, 0.38, 0.3, topMat, 0.06);
    addFlat(torso, 0.05, 0.55, -0.16, 0.92, 0.31, detailMat, 0.01);
    addFlat(torso, 0.05, 0.55, 0.16, 0.92, 0.31, detailMat, 0.01);
    addBox(torso, 0.08, 0.08, 0.03, -0.16, 0.63, 0.31, accentMat, 0.02);
    addBox(torso, 0.08, 0.08, 0.03, 0.16, 0.63, 0.31, accentMat, 0.02);
  } else if (o.topStyle === 'blouse') {
    addBox(torso, 0.34, 0.4, 0.08, 0, 1.03, 0.26, skinMatFallback(topMat));
    addFlat(torso, 0.18, 0.34, -0.2, 1.06, 0.3, detailMat, 0.02, -0.4);
    addFlat(torso, 0.18, 0.34, 0.2, 1.06, 0.3, detailMat, 0.02, 0.4);
    for (let i = 0; i < 4; i++) {
      addBox(torso, 0.055, 0.055, 0.02, 0, 0.9 - i * 0.2, 0.3, accentMat, 0.02);
    }
    addBox(torso, 1.07, 0.09, 0.53, 0, 0.08, 0, accentMat, 0.03);
  } else if (o.topStyle === 'dress') {
    addBox(torso, 0.35, 0.38, 0.08, 0, 1.02, 0.27, skinMatFallback(topMat));
    addBox(torso, 1.08, 0.14, 0.54, 0, 0.1, 0, accentMat, 0.03);
    const skirtGeo = new THREE.CylinderGeometry(0.56, 0.86, 0.72, 4, 1, false);
    const skirt = new THREE.Mesh(skirtGeo, topMat);
    skirt.position.set(0, -0.28, 0);
    skirt.rotation.y = Math.PI / 4;
    skirt.scale.z = 0.76;
    skirt.castShadow = true;
    torso.add(skirt);
    const skirtBand = new THREE.Mesh(roundedGeo(1.0, 0.12, 0.5, 0.03), accentMat);
    skirtBand.position.set(0, 0.1, 0);
    torso.add(skirtBand);
    addBox(torso, 0.24, 0.24, 0.03, 0, 0.62, 0.29, goldMat, 0.03);
  }
}

function skinMatFallback(mat) {
  const skin = makeMaterial(state.skin, { roughness: 0.72 });
  return skin;
}

function darkenMaterialMat(hex) {
  return makeMaterial(darkenHex(hex, 0.14));
}

function buildArm(torso, o, side, mats) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.71, 1.1, 0);
  torso.add(shoulder);

  addBox(shoulder, 0.38, 0.9, 0.4, 0, -0.45, 0, mats.skinMat, 0.05);
  const longSleeve = o.topStyle !== 'tee' && o.topStyle !== 'dress';
  if (longSleeve) {
    addBox(shoulder, 0.42, 0.88, 0.44, 0, -0.44, 0, mats.topMat, 0.055);
    if (o.topStyle === 'batik') {
      const pattern = makePatternTexture(o.topColor, o.accentColor);
      shoulder.children[1].material = new THREE.MeshStandardMaterial({ map: pattern, roughness: 0.62 });
    }
  } else {
    addBox(shoulder, 0.42, 0.46, 0.44, 0, -0.27, 0, mats.topMat, 0.055);
    addBox(shoulder, 0.43, 0.08, 0.45, 0, -0.48, 0, darkenMaterialMat(o.topColor), 0.03);
  }
  if (o.topStyle === 'heroJacket') {
    addBox(shoulder, 0.44, 0.08, 0.46, 0, -0.82, 0, mats.accentMat, 0.03);
  }
  if (o.topStyle === 'uniform') {
    addBox(shoulder, 0.3, 0.1, 0.42, 0, -0.2, 0, mats.accentMat, 0.03);
  }

  const elbow = new THREE.Group();
  elbow.position.set(0, -0.9, 0);
  shoulder.add(elbow);
  addBox(elbow, 0.36, 0.7, 0.38, 0, -0.34, 0, mats.skinMat, 0.05);
  if (longSleeve) {
    addBox(elbow, 0.4, 0.48, 0.42, 0, -0.24, 0, mats.topMat, 0.05);
    if (o.topStyle === 'heroJacket') {
      addBox(elbow, 0.41, 0.1, 0.43, 0, -0.5, 0, mats.accentMat, 0.03);
    }
  }
  addBox(elbow, 0.4, 0.4, 0.4, 0, -0.76, 0, mats.skinMat, 0.075);

  return { shoulder, elbow };
}

function buildHair(head, o, hairMat, hairLightMat) {
  const style = o.hairStyle;
  if (style === 'bald') return;

  if (style === 'long') {
    addClump(head, 0.36, 1.25, 0.2, -0.4, 0.66, -0.25, hairMat, -0.08);
    addClump(head, 0.36, 1.3, 0.2, 0.4, 0.66, -0.25, hairMat, 0.08);
    addClump(head, 0.5, 1.4, 0.2, 0, 0.7, -0.44, hairMat, 0);
    addClump(head, 0.3, 1.0, 0.16, -0.35, 0.58, 0.2, hairMat, -0.15);
    addClump(head, 0.3, 1.0, 0.16, 0.35, 0.58, 0.2, hairMat, 0.15);
  } else if (style === 'bob') {
    addClump(head, 0.4, 0.68, 0.22, -0.42, 0.7, 0.1, hairMat, -0.1);
    addClump(head, 0.4, 0.68, 0.22, 0.42, 0.7, 0.1, hairMat, 0.1);
    addClump(head, 0.46, 0.7, 0.18, 0, 0.76, -0.4, hairMat, 0);
  } else if (style === 'shaggy') {
    addClump(head, 0.34, 0.62, 0.2, -0.47, 0.7, 0.06, hairMat, -0.12);
    addClump(head, 0.34, 0.62, 0.2, 0.47, 0.7, 0.06, hairMat, 0.12);
    addClump(head, 0.44, 0.62, 0.19, -0.25, 0.84, 0.36, hairMat, -0.32);
    addClump(head, 0.44, 0.62, 0.19, 0.25, 0.84, 0.36, hairMat, 0.32);
    addClump(head, 0.36, 0.4, 0.18, -0.28, 0.94, 0.2, hairLightMat, -0.45);
    addClump(head, 0.36, 0.4, 0.18, 0.28, 0.94, 0.2, hairLightMat, 0.45);
    addClump(head, 0.4, 0.68, 0.2, 0, 0.83, -0.38, hairMat, 0);
  } else if (style === 'quiff') {
    addClump(head, 0.36, 0.58, 0.2, -0.38, 0.82, 0.18, hairMat, -0.42, -0.25);
    addClump(head, 0.36, 0.58, 0.2, 0.38, 0.82, 0.18, hairMat, 0.42, -0.25);
    addClump(head, 0.5, 0.5, 0.2, 0, 1.0, 0.22, hairLightMat, 0, -0.55);
    addClump(head, 0.35, 0.4, 0.18, 0.18, 0.99, 0.14, hairMat, 0.48, -0.4);
    addClump(head, 0.42, 0.7, 0.2, 0, 0.82, -0.38, hairMat, 0);
  } else if (style === 'short') {
    addClump(head, 0.42, 0.32, 0.2, -0.3, 0.95, 0.36, hairMat, -0.35);
    addClump(head, 0.42, 0.32, 0.2, 0.3, 0.95, 0.36, hairMat, 0.35);
    addClump(head, 0.32, 0.42, 0.18, 0, 0.94, 0.42, hairLightMat, 0);
    addClump(head, 0.38, 0.46, 0.18, -0.43, 0.8, 0.02, hairMat, -0.08);
    addClump(head, 0.38, 0.46, 0.18, 0.43, 0.8, 0.02, hairMat, 0.08);
  } else if (style === 'spiky') {
    const spikes = [-0.34, -0.17, 0, 0.17, 0.34];
    spikes.forEach((x, i) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52 - Math.abs(i - 2) * 0.06, 4), hairMat);
      cone.position.set(x, 1.04 + (i % 2) * 0.04, 0.02);
      cone.rotation.z = x * -0.7;
      cone.castShadow = true;
      head.add(cone);
    });
    addClump(head, 0.4, 0.4, 0.18, -0.42, 0.88, 0.26, hairMat, -0.4);
    addClump(head, 0.4, 0.4, 0.18, 0.42, 0.88, 0.26, hairMat, 0.4);
  } else if (style === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), hairMat);
    bun.position.set(0, 1.12, -0.12);
    bun.castShadow = true;
    head.add(bun);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 6, 12), hairLightMat);
    band.rotation.x = Math.PI / 2.6;
    band.position.set(0, 1.0, -0.08);
    head.add(band);
    addClump(head, 0.34, 0.48, 0.2, -0.42, 0.92, 0.16, hairMat, -0.3);
    addClump(head, 0.34, 0.48, 0.2, 0.42, 0.92, 0.16, hairMat, 0.3);
    addClump(head, 0.44, 0.3, 0.2, 0, 0.98, 0.4, hairMat, 0);
  }

  if (style !== 'spiky' && style !== 'bald') {
    addBox(head, 1.02, 0.28, 0.98, 0, 0.88, -0.02, hairMat, 0.12);
  }
}

function buildAccessory(head, o, mats) {
  if (o.accessory === 'glasses') {
    const frame = new THREE.MeshStandardMaterial({ color: 0x252934, roughness: 0.4, metalness: 0.15 });
    [-1, 1].forEach((side) => {
      const cx = side * 0.17;
      addBox(head, 0.3, 0.035, 0.035, cx, 0.57, 0.47, frame, 0.01);
      addBox(head, 0.3, 0.035, 0.035, cx, 0.38, 0.47, frame, 0.01);
      addBox(head, 0.035, 0.2, 0.035, cx - 0.135, 0.475, 0.47, frame, 0.01);
      addBox(head, 0.035, 0.2, 0.035, cx + 0.135, 0.475, 0.47, frame, 0.01);
    });
    addBox(head, 0.12, 0.035, 0.035, 0, 0.475, 0.47, frame, 0.01);
  }
  if (o.accessory === 'mustache') {
    const mat = makeMaterial(darkenHex(o.hairColor, 0.1), { roughness: 0.7 });
    const l = addBox(head, 0.19, 0.07, 0.04, -0.11, 0.28, 0.46, mat, 0.02);
    l.rotation.z = 0.18;
    const r = addBox(head, 0.19, 0.07, 0.04, 0.11, 0.28, 0.46, mat, 0.02);
    r.rotation.z = -0.18;
  }
  if (o.accessory === 'earrings') {
    [-1, 1].forEach((side) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mats.goldMat);
      e.position.set(side * 0.51, 0.36, 0.02);
      head.add(e);
    });
  }
  if (o.accessory === 'headband') {
    const band = new THREE.MeshStandardMaterial({ color: 0xd34b52, roughness: 0.55 });
    addBox(head, 1.08, 0.13, 1.0, 0, 0.69, 0, band, 0.04);
    const tail = addBox(head, 0.08, 0.42, 0.06, 0.5, 0.46, -0.35, band, 0.02);
    tail.rotation.z = 0.3;
  }
  if (o.accessory === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({ color: 0x25232c, roughness: 0.6 });
    addBox(head, 1.04, 0.32, 1.0, 0, 1.0, 0, capMat, 0.14);
    addBox(head, 1.12, 0.08, 0.4, 0, 0.86, 0.48, capMat, 0.04);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 12), mats.goldMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 1.0, 0.51);
    head.add(badge);
  }
}

/* ---------- SCENE UPDATE ---------- */

function disposeCurrent() {
  if (avatar) {
    scene.remove(avatar);
    disposeAvatar(avatar);
  }
  avatar = null;
  rig = null;
}

/* ---------- ENVIRONMENT ---------- */

const BASE_LIGHT = { hemi: 1.85, key: 2.5, fill: 0.9, rim: 0.85 };

function disposeEnvironment() {
  if (!environmentGroup) return;
  scene.remove(environmentGroup);
  environmentGroup.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) {
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.forEach((m) => m.dispose());
    }
  });
  environmentGroup = null;
}

function setEnvironment(envKey) {
  environmentKey = envKey;
  disposeEnvironment();
  const built = buildEnvironment(envKey);
  let group = built.group;
  if (built.extra) {
    if (!group) group = new THREE.Group();
    group.add(built.extra);
  }
  if (group && group.children.length) {
    environmentGroup = group;
    scene.add(environmentGroup);
  }
  scene.background = built.sky ? new THREE.Color(built.sky) : null;
  const night = !!built.night;
  hemi.intensity = night ? 1.05 : BASE_LIGHT.hemi;
  key.intensity = night ? 1.55 : BASE_LIGHT.key;
  fill.intensity = night ? 0.65 : BASE_LIGHT.fill;
  rim.intensity = night ? 1.1 : BASE_LIGHT.rim;
  const solo = envKey === 'studio';
  platform.visible = solo;
  contact.visible = solo;
  const select = document.getElementById('environment');
  if (select) select.value = envKey;
}

function rebuild() {
  disposeCurrent();
  const built = createAvatar(state);
  avatar = built.root;
  rig = built;
  scene.add(avatar);
  document.getElementById('presetLabel').textContent = PRESETS[state.preset] ? PRESETS[state.preset].label : 'Kustom';
  updateChips();
  updatePrompt();
  document.getElementById('scaleOut').value = state.scale.toFixed(2);
}

/* ---------- ANIMATION ---------- */

let lastTime = performance.now();
let blinkClock = 0;

function animate(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.06);
  lastTime = time;

  if (isPlaying && rig) {
    const t = time / 1000;
    const idleBob = Math.sin(t * 1.8) * 0.012;
    rig.torso.position.y = 1.56 + idleBob;
    rig.head.rotation.y = Math.sin(t * 0.7) * 0.05;
    rig.head.rotation.z = Math.sin(t * 0.5) * 0.012;

    if (currentPose === 'wave') {
      rig.armR.shoulder.rotation.z = 2.1 + Math.sin(t * 4.2) * 0.12;
      rig.armR.elbow.rotation.z = -0.65 + Math.sin(t * 4.2 + 1.2) * 0.22;
      rig.armL.shoulder.rotation.z = -0.08;
    } else {
      rig.armR.shoulder.rotation.z = Math.sin(t * 1.4) * 0.035;
      rig.armR.elbow.rotation.z = -0.04;
      rig.armL.shoulder.rotation.z = -Math.sin(t * 1.4) * 0.035;
      rig.armL.elbow.rotation.z = 0.04;
    }

    rig.armL.shoulder.rotation.x = Math.sin(t * 1.1 + 1) * 0.03;
    rig.armR.shoulder.rotation.x = Math.sin(t * 1.1) * 0.03;
    rig.legL.rotation.z = Math.sin(t * 0.9) * 0.006;
    rig.legR.rotation.z = -Math.sin(t * 0.9) * 0.006;

    blinkClock += dt;
    const nextBlink = (blinkClock % 4.3) > 4.16;
    if (nextBlink !== blinkState) {
      blinkState = nextBlink;
      drawFace();
    }
  }

  updateCamera();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

/* ---------- UI ---------- */

function readControls() {
  state.name = document.getElementById('nameInput').value.trim() || 'Karakter';
  const map = ['hairStyle', 'eyeStyle', 'hairColor', 'skin', 'expression',
    'accessory', 'topStyle', 'topColor', 'accentColor', 'bottomColor', 'shoeColor'];
  map.forEach((key) => { state[key] = document.getElementById(key).value; });
  state.scale = Number(document.getElementById('scale').value);
  document.getElementById('scaleOut').value = state.scale.toFixed(2);
  rebuild();
}

function applyState(next) {
  state = { ...state, ...next };
  document.getElementById('nameInput').value = state.name;
  ['hairStyle', 'eyeStyle', 'hairColor', 'skin', 'expression', 'accessory',
    'topStyle', 'topColor', 'accentColor', 'bottomColor', 'shoeColor'].forEach((key) => {
    const el = document.getElementById(key);
    if (el) el.value = state[key];
  });
  document.getElementById('scale').value = state.scale;
  rebuild();
}

function updateChips() {
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.preset === state.preset);
  });
}

function buildPrompt(o) {
  const hairDesc = {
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
  const expressions = {
    neutral: 'tenang', smile: 'senyum', determined: 'yakin', sad: 'sedih',
    angry: 'marah', shocked: 'syok', crying: 'menangis'
  };
  return [
    `Gunakan model 3D/referensi multi-sudut ini sebagai identitas tetap untuk ${o.name}.`,
    'STYLE LOCK: stylized blocky game avatar, kepala hampir kubus ±1/4 tinggi badan, proporsi 4–4,5 kepala, bahu persegi, lengan dan kaki blok tersegmentasi lurus, tangan blok tanpa jari terpisah, sepatu blok lebar, wajah decal datar dengan dua mata oval gelap berkilau, alis tipis, mulut kecil, pakaian berlapis tebal, material plastik semi-matte, tepi bersih, ambient occlusion lembut, animasi 3D produksi.',
    `Rambut: ${hairDesc}, warna ${o.hairColor}; pertahankan jumlah, arah, dan volume gumpalan.`,
    `Kulit: ${o.skin}; bentuk mata: ${o.eyeStyle === 'detailed' ? 'oval besar gelap berkilau' : 'titik gelap bulat'}; ekspresi bawaan: ${expressions[o.expression] || o.expression}.`,
    `Pakaian: ${outfit}; atasan ${o.topColor}, aksen ${o.accentColor}, bawahan ${o.bottomColor}, sepatu ${o.shoeColor}.`,
    `Aksesori: ${o.accessory === 'none' ? 'tidak ada' : o.accessory}.`,
    'Pertahankan proporsi, tinggi 4–4,5 kepala, tangan blok, sambungan kaku, dan wajah datar di setiap shot. Jangan mengubah menjadi manusia realistis, anime 2D, atau proporsi 7–8 kepala.',
    'Animasi: pose-to-pose, overshoot kecil, idle dengan napas dan kedip, gerak sendi blok, bukan motion-capture manusia.'
  ].join('\n');
}

function updatePrompt() {
  const el = document.getElementById('promptOutput');
  if (el) el.value = buildPrompt(state);
}

/* ---------- EXPORT ---------- */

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

function renderAt(width, height, viewYaw) {
  const prevYaw = yaw;
  const prevAspect = camera.aspect;
  const prevPR = renderer.getPixelRatio();
  const prevBg = scene.background;
  const envWasVisible = environmentGroup ? environmentGroup.visible : false;
  platform.visible = false;
  contact.visible = false;
  if (environmentGroup) environmentGroup.visible = false;
  scene.background = null;
  yaw = viewYaw;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  updateCamera();
  renderer.setClearColor(0x000000, 0);
  renderer.render(scene, camera);

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  out.getContext('2d').drawImage(renderer.domElement, 0, 0);

  if (environmentGroup) environmentGroup.visible = envWasVisible;
  scene.background = prevBg;
  const solo = environmentKey === 'studio';
  platform.visible = solo;
  contact.visible = solo;
  yaw = prevYaw;
  camera.aspect = prevAspect;
  renderer.setPixelRatio(prevPR);
  resizeViewer();
  return out;
}

function exportPng() {
  const out = renderAt(1080, 1440, yaw);
  out.toBlob((blob) => {
    if (blob) downloadBlob(blob, `${slugify(state.name)}-3d-transparan.png`);
  }, 'image/png');
}

function exportSheet() {
  const sheet = document.createElement('canvas');
  sheet.width = 2000;
  sheet.height = 1280;
  const g = sheet.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 2000, 1280);
  bg.addColorStop(0, '#f6f2e7');
  bg.addColorStop(1, '#e4ddcc');
  g.fillStyle = bg;
  g.fillRect(0, 0, 2000, 1280);

  g.fillStyle = '#141826';
  g.font = '800 44px sans-serif';
  g.fillText('LEMBAR MULTI-SUDUT — MODEL 3D', 64, 82);
  g.fillStyle = '#7a6f55';
  g.font = '600 20px sans-serif';
  g.fillText(`${state.name.toUpperCase()}  •  DUNIA BLOK  •  RIG DASAR  •  GLB`, 66, 118);

  const views = [
    { yaw: 0, label: 'DEPAN', color: '#d8e9e5' },
    { yaw: 0.72, label: 'TIGA PEREMPAT', color: '#f4e9c3' },
    { yaw: Math.PI / 2, label: 'SAMPING', color: '#d9e0ef' },
    { yaw: Math.PI, label: 'BELAKANG', color: '#efd9d2' }
  ];
  const cellW = 440;
  const gap = 24;
  const startX = 64;

  views.forEach((view, i) => {
    const x = startX + i * (cellW + gap);
    const y = 158;
    g.fillStyle = view.color;
    roundRect(g, x, y, cellW, 940, 22);
    g.fill();
    const hair = renderAt(640, 900, view.yaw);
    g.drawImage(hair, x + 14, y + 18, cellW - 28, 900);
    g.fillStyle = '#242838';
    g.font = '800 18px sans-serif';
    g.fillText(view.label, x + 22, y + 962);
  });

  g.fillStyle = '#5e5747';
  g.font = '600 17px sans-serif';
  g.fillText('Gunakan bersama GLB dan prompt identitas. Bentuk, proporsi, dan rambut terkunci.', 66, 1160);
  g.textAlign = 'right';
  g.fillStyle = '#a58c48';
  g.fillText('dunia-elang-shorts-skill', 1936, 1160);
  g.textAlign = 'left';

  sheet.toBlob((blob) => {
    if (blob) downloadBlob(blob, `${slugify(state.name)}-multi-sudut.png`);
  }, 'image/png');
}

function exportGlb() {
  const exporter = new GLTFExporter();
  exporter.parse(avatar, (result) => {
    if (result instanceof ArrayBuffer) {
      downloadBlob(new Blob([result], { type: 'model/gltf-binary' }), `${slugify(state.name)}-3d.glb`);
    } else {
      downloadBlob(new Blob([JSON.stringify(result, null, 2)], { type: 'model/gltf+json' }), `${slugify(state.name)}-3d.gltf`);
    }
  }, (error) => {
    console.error(error);
    alert('GLB gagal diekspor. Coba kurangi tekstur atau muat ulang halaman.');
  }, { binary: true, onlyVisible: true });
}

function exportJson() {
  const payload = {
    schema: 'dunia-elang-character/2.0',
    name: state.name,
    preset: state.preset,
    environment: environmentKey,
    options: {
      hairStyle: state.hairStyle, eyeStyle: state.eyeStyle, hairColor: state.hairColor,
      skin: state.skin, expression: state.expression, accessory: state.accessory,
      topStyle: state.topStyle, topColor: state.topColor, accentColor: state.accentColor,
      bottomColor: state.bottomColor, shoeColor: state.shoeColor, scale: state.scale
    },
    geometry: {
      totalHeightHeads: 4.25,
      head: 'near-cubic rounded block, 0.98 × 0.94 × 0.90 units',
      torso: '1.06 × 1.20 × 0.52 units',
      hand: 'mitten block, no separate fingers',
      rig: ['hips', 'torso', 'head', 'shoulder L/R', 'elbow L/R', 'hip L/R']
    },
    prompt: buildPrompt(state)
  };
  downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `${slugify(state.name)}-blueprint.json`);
}

function importJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      const opts = data.options || data;
      const merged = { ...DEFAULTS, ...opts, preset: 'custom' };
      delete merged.prompt;
      delete merged.geometry;
      delete merged.schema;
      delete merged.options;
      merged.scale = Math.max(0.84, Math.min(1.12, Number(merged.scale) || 1));
      if (data.environment && ENVIRONMENTS.some((env) => env.key === data.environment)) {
        setEnvironment(data.environment);
      }
      applyState(merged);
    } catch (err) {
      alert('Blueprint tidak valid.');
    }
  };
  reader.readAsText(file);
}

/* ---------- SHARE LINK ---------- */

function encodeState() {
  const payload = {
    name: state.name, hairStyle: state.hairStyle, eyeStyle: state.eyeStyle,
    hairColor: state.hairColor, skin: state.skin, expression: state.expression,
    accessory: state.accessory, topStyle: state.topStyle, topColor: state.topColor,
    accentColor: state.accentColor, bottomColor: state.bottomColor,
    shoeColor: state.shoeColor, scale: state.scale, environment: environmentKey
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary);
}

function loadSharedState() {
  if (!window.location.hash.startsWith('#c=')) return false;
  try {
    const binary = atob(window.location.hash.slice(3));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const decoded = JSON.parse(new TextDecoder().decode(bytes));
    state = { ...DEFAULTS, ...decoded, preset: 'custom' };
    state.scale = Math.max(0.84, Math.min(1.12, Number(state.scale) || 1));
    if (decoded.environment && ENVIRONMENTS.some((env) => env.key === decoded.environment)) {
      environmentKey = decoded.environment;
    }
    return true;
  } catch (err) {
    return false;
  }
}

function copyShareLink() {
  const url = window.location.origin + window.location.pathname + '#c=' + encodeState();
  navigator.clipboard.writeText(url).then(() => {
    const btn = document.getElementById('copyLink');
    btn.textContent = 'Tautan tersalin';
    setTimeout(() => { btn.textContent = 'Salin tautan preset'; }, 1600);
  }).catch(() => {
    window.location.hash = '#c=' + encodeState();
  });
}

/* ---------- CAMERA INTERACTION ---------- */

const pointers = new Map();
let lastPinch = 0;
let dragging = false;

viewer.addEventListener('pointerdown', (event) => {
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  dragging = true;
  viewer.setPointerCapture && viewer.setPointerCapture(event.pointerId);
});

viewer.addEventListener('pointermove', (event) => {
  if (!pointers.has(event.pointerId)) return;
  const prev = pointers.get(event.pointerId);
  const dx = event.clientX - prev.x;
  const dy = event.clientY - prev.y;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

  if (pointers.size === 1 && dragging) {
    yaw -= dx * 0.008;
    pitch = Math.max(-0.28, Math.min(0.52, pitch + dy * 0.005));
  } else if (pointers.size === 2) {
    const [a, b] = Array.from(pointers.values());
    const dist = Math.hypot(a.x - b.x, a.y - b.y);
    if (lastPinch) distance = Math.max(5.4, Math.min(13, distance + (lastPinch - dist) * 0.02));
    lastPinch = dist;
  }
});

function endPointer(event) {
  pointers.delete(event.pointerId);
  if (pointers.size < 2) lastPinch = 0;
  if (!pointers.size) dragging = false;
}
viewer.addEventListener('pointerup', endPointer);
viewer.addEventListener('pointercancel', endPointer);
viewer.addEventListener('pointerleave', (event) => {
  if (event.buttons === 0) endPointer(event);
});

viewer.addEventListener('wheel', (event) => {
  event.preventDefault();
  distance = Math.max(5.4, Math.min(13, distance + event.deltaY * 0.006));
}, { passive: false });

/* ---------- RESIZE ---------- */

function resizeViewer() {
  const width = viewer.clientWidth || 360;
  const height = viewer.clientHeight || 480;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

/* ---------- INIT ---------- */

function randomize() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  applyState({
    preset: 'custom',
    name: document.getElementById('nameInput').value.trim() || 'Karakter',
    hairStyle: pick(['shaggy', 'quiff', 'long', 'bob', 'short', 'spiky', 'bun']),
    hairColor: pick(['#c8c7c2', '#1d1c21', '#241d20', '#4a2f21', '#6d472e', '#8b6b4a', '#d9b96f']),
    skin: pick(['#e6b48d', '#d49a6d', '#c98f66', '#efc3a0', '#b97b52', '#e3b089']),
    expression: pick(['neutral', 'smile', 'determined', 'sad', 'angry', 'shocked']),
    topStyle: pick(['heroJacket', 'batik', 'uniform', 'tee', 'hoodie', 'blouse', 'dress']),
    topColor: pick(['#d9dad6', '#2aa89c', '#f2c53d', '#8b2b38', '#6f8bb3', '#7c68c9', '#d97e4a']),
    accessory: pick(['none', 'none', 'glasses', 'headband', 'earrings']),
    scale: 0.9 + Math.random() * 0.18
  });
  const env = pick(ENVIRONMENTS);
  setEnvironment(env.key);
}

function init() {
  loadSharedState();
  viewer.appendChild(renderer.domElement);
  resizeViewer();
  new ResizeObserver(resizeViewer).observe(viewer);

  const chips = document.getElementById('presetChips');
  Object.entries(PRESETS).forEach(([key, preset]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chip';
    button.dataset.preset = key;
    button.textContent = preset.label;
    button.addEventListener('click', () => applyState({ ...preset, preset: key }));
    chips.appendChild(button);
  });

  ['nameInput', 'hairStyle', 'eyeStyle', 'hairColor', 'skin', 'expression',
    'accessory', 'topStyle', 'topColor', 'accentColor', 'bottomColor', 'shoeColor', 'scale'].forEach((id) => {
    document.getElementById(id).addEventListener('input', () => {
      state.preset = 'custom';
      readControls();
    });
  });

  const envSelect = document.getElementById('environment');
  ENVIRONMENTS.forEach((env) => {
    const option = document.createElement('option');
    option.value = env.key;
    option.textContent = env.label;
    envSelect.appendChild(option);
  });
  envSelect.value = environmentKey;
  envSelect.addEventListener('change', () => {
    environmentKey = envSelect.value;
    setEnvironment(envSelect.value);
  });

  document.getElementById('idleBtn').addEventListener('click', () => {
    isPlaying = !isPlaying;
    if (!isPlaying) {
      if (rig) {
        rig.armR.shoulder.rotation.z = 0.04;
        rig.armL.shoulder.rotation.z = -0.04;
        rig.armR.elbow.rotation.z = 0;
        rig.armL.elbow.rotation.z = 0;
        rig.torso.position.y = 1.56;
        rig.head.rotation.set(0, 0, 0);
      }
      document.getElementById('statusPill').textContent = '3D DIJEDA';
      document.getElementById('idleBtn').textContent = 'Putar idle';
    } else {
      document.getElementById('statusPill').textContent = '3D IDLE';
      document.getElementById('idleBtn').textContent = 'Jeda idle';
    }
  });

  document.getElementById('poseBtn').addEventListener('click', () => {
    currentPose = currentPose === 'wave' ? 'idle' : 'wave';
    document.getElementById('poseBtn').textContent = currentPose === 'wave' ? 'Pose santai' : 'Pose melambaikan';
    if (!isPlaying) {
      isPlaying = true;
      document.getElementById('idleBtn').textContent = 'Jeda idle';
      document.getElementById('statusPill').textContent = '3D IDLE';
    }
  });

  document.getElementById('viewBtn').addEventListener('click', () => { yaw += Math.PI / 4; });
  document.getElementById('resetBtn').addEventListener('click', () => applyState({ ...PRESETS.hero, preset: 'hero' }));
  document.getElementById('randomBtn').addEventListener('click', randomize);
  document.getElementById('downloadGlb').addEventListener('click', exportGlb);
  document.getElementById('downloadPng').addEventListener('click', exportPng);
  document.getElementById('downloadSheet').addEventListener('click', exportSheet);
  document.getElementById('downloadJson').addEventListener('click', exportJson);
  document.getElementById('copyLink').addEventListener('click', copyShareLink);
  document.getElementById('copyPrompt').addEventListener('click', async () => {
    const btn = document.getElementById('copyPrompt');
    try {
      await navigator.clipboard.writeText(document.getElementById('promptOutput').value);
      btn.textContent = 'Tersalin';
    } catch (err) {
      const area = document.getElementById('promptOutput');
      area.focus();
      area.select();
      document.execCommand('copy');
      btn.textContent = 'Tersalin';
    }
    setTimeout(() => { btn.textContent = 'Salin'; }, 1400);
  });
  document.getElementById('importJson').addEventListener('change', (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) importJson(file);
  });

  applyState(state);
  setEnvironment(environmentKey);
  setPlaying(true);
  requestAnimationFrame(animate);
}

function setPlaying(next) {
  isPlaying = next;
}

init();
