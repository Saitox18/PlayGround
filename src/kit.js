// ASHLINE — kit de construcción low-poly
import * as THREE from '../vendor/three.module.js';
export { THREE };
import { clamp } from './config.js';

const matCache = new Map();
export function std(color, opts = {}) {
  const key = color + '|' + (opts.rough ?? 0.88) + '|' + (opts.metal ?? 0.04) + '|' + (opts.emissive ?? 0) + '|' + (opts.emissiveIntensity ?? 1) + '|' + (opts.transparent ? opts.opacity : 'o') + '|' + (opts.side ?? 0);
  if (!opts.unique && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({
    color, roughness: opts.rough ?? 0.88, metalness: opts.metal ?? 0.04, flatShading: opts.flat ?? true,
    emissive: opts.emissive ?? 0x000000, emissiveIntensity: opts.emissiveIntensity ?? 1,
    transparent: !!opts.transparent, opacity: opts.opacity ?? 1, side: opts.side ?? THREE.FrontSide,
    depthWrite: opts.depthWrite ?? true
  });
  if (!opts.unique) matCache.set(key, m);
  return m;
}
export function glow(color, intensity = 1.4) {
  return new THREE.MeshBasicMaterial({ color, toneMapped: false, fog: false });
}

export function addBox(parent, w, h, d, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function addCyl(parent, rTop, rBot, h, seg, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, cast = true) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = cast; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function addSphere(parent, r, seg, material, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(4, Math.floor(seg * 0.7))), material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function addRock(parent, r, material, x = 0, y = 0, z = 0, seed = 1) {
  const geo = new THREE.IcosahedronGeometry(r, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = 0.78 + 0.4 * Math.abs(Math.sin(i * 12.9898 + seed * 78.233));
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * k * 0.72, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.set(x, y, z); mesh.rotation.set(seed * 0.7, seed * 2.1, seed * 0.3);
  mesh.castShadow = true; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const UP = new THREE.Vector3(0, 1, 0);
export function beam(parent, a, b, radius, material, seg = 6) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, seg), material);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, dir.normalize());
  mesh.castShadow = true; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function makePlate(text, opts = {}) {
  const w = opts.pxW ?? 512, h = opts.pxH ?? 128;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = opts.bg ?? '#26251d'; g.fillRect(0, 0, w, h);
  g.strokeStyle = opts.fg ?? '#dcb86a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.lineWidth = 2; g.strokeRect(18, 18, w - 36, h - 36);
  g.fillStyle = opts.fg ?? '#dcb86a';
  g.font = `900 ${opts.size ?? 58}px "Arial Narrow", "Arial Black", Impact, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
  if (opts.sub) {
    g.font = '700 18px Arial, sans-serif'; g.fillStyle = opts.fg2 ?? '#9f9a7c';
    g.fillText(opts.sub, w / 2, h - 28);
  }
  // remaches
  g.fillStyle = opts.bg ?? '#26251d';
  for (const [x, y] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(opts.w ?? 2.4, opts.h ?? 0.6), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, metalness: 0.15, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 }));
  mesh.userData.isPlate = true;
  return mesh;
}
export function addPlate(parent, text, x, y, z, opts = {}) {
  const p = makePlate(text, opts);
  p.position.set(x, y, z);
  if (opts.ry) p.rotation.y = opts.ry;
  parent.add(p);
  return p;
}
export function randDir(rng, min = 0, max = 1) {
  const a = rng() * Math.PI * 2, r = min + (max - min) * rng();
  return [Math.cos(a) * r, Math.sin(a) * r];
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function clampAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
export { clamp };
