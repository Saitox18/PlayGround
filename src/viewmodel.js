// ASHLINE — vistas en primera persona de las armas y fogonazo
import * as THREE from '../vendor/three.module.js';
import { std, glow } from './kit.js';

let flashTex = null;
export function getFlashTexture() {
  if (flashTex) return flashTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 2, 64, 64, 60);
  grd.addColorStop(0, 'rgba(255,248,220,1)'); grd.addColorStop(0.22, 'rgba(255,200,104,.95)');
  grd.addColorStop(0.55, 'rgba(255,128,46,.5)'); grd.addColorStop(1, 'rgba(255,90,20,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,230,166,.95)';
  for (let i = 0; i < 4; i++) {
    g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 4 + (i % 2 ? 0.2 : 0));
    const L = i % 2 === 0 ? 58 : 36;
    g.beginPath(); g.moveTo(0, -L); g.lineTo(5, 0); g.lineTo(0, L); g.lineTo(-5, 0); g.closePath(); g.fill(); g.restore();
  }
  flashTex = new THREE.CanvasTexture(c); flashTex.colorSpace = THREE.SRGBColorSpace;
  return flashTex;
}

export function disposeGun(group) {
  if (!group) return;
  group.traverse(o => { if (o.isMesh) o.geometry?.dispose(); });
}

export function buildGun(weaponId, mods) {
  const g = new THREE.Group();
  const wood = std(0x7b5433, { rough: 0.86 }), woodDark = std(0x4a3321, { rough: 0.9 });
  const metal = std(0x3a3e3a, { rough: 0.45, metal: 0.6 }), metalL = std(0x6c6f66, { rough: 0.4, metal: 0.65 });
  const dark = std(0x1e211d, { rough: 0.7, metal: 0.3 }), rust = std(0x8d5536, { rough: 0.8, metal: 0.2 });
  const brass = std(0xc59a4c, { rough: 0.4, metal: 0.55 });
  const glove = std(0x6a5441, { rough: 0.92 }), sleeve = std(0x55463a, { rough: 0.96 });
  const box = (w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  };
  const cyl = (rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  };

  let basePos, adsPos, rotZ = 0, muzzleZ = -0.8, muzzleY = 0.02;

  if (weaponId === 'rifle') {
    basePos = new THREE.Vector3(0.265, -0.245, -0.52);
    adsPos = new THREE.Vector3(0, -0.152, -0.4);
    box(0.066, 0.09, 0.4, metal, 0, 0, -0.02);
    box(0.06, 0.085, 0.3, wood, 0, -0.04, 0.26, 0.1);
    box(0.068, 0.115, 0.025, dark, 0, -0.075, 0.41);
    if (mods.has('stock')) box(0.064, 0.034, 0.2, woodDark, 0, 0.022, 0.24);
    box(0.056, 0.062, 0.3, wood, 0, -0.012, -0.34);
    box(0.03, 0.022, 0.26, dark, 0, 0.046, -0.32);
    box(0.036, 0.018, 0.26, dark, 0, 0.06, -0.06);
    const bLen = 0.44 + (mods.has('barrel') ? 0.16 : 0);
    cyl(0.015, 0.018, bLen, 8, metal, 0, 0.018, -0.46 - bLen / 2, Math.PI / 2);
    box(0.012, 0.036, 0.02, dark, 0, 0.048, -0.46 - bLen + 0.05);
    muzzleZ = -0.46 - bLen - 0.01; muzzleY = 0.018;
    if (mods.has('barrel')) cyl(0.024, 0.024, 0.06, 8, dark, 0, 0.018, muzzleZ + 0.03, Math.PI / 2);
    if (mods.has('sight')) {
      box(0.052, 0.016, 0.05, dark, 0, 0.074, -0.1);
      box(0.01, 0.05, 0.012, dark, -0.024, 0.098, -0.1);
      box(0.01, 0.05, 0.012, dark, 0.024, 0.098, -0.1);
      box(0.058, 0.01, 0.012, dark, 0, 0.126, -0.1);
      box(0.009, 0.009, 0.012, glow(0xff6a3c, 1.6), 0, 0.1, -0.1);
    }
    const magL = 0.17 + (mods.has('mag') ? 0.085 : 0);
    box(0.042, magL, 0.08, metal, 0, -0.045 - magL / 2 + 0.02, -0.12, 0.24);
    box(0.046, 0.022, 0.086, rust, 0, -0.045 - magL + 0.06, -0.12 + (magL - 0.1) * 0.24 + 0.02, 0.24);
    box(0.05, 0.14, 0.066, woodDark, 0, -0.115, 0.1, -0.32);
    box(0.034, 0.012, 0.07, dark, 0, -0.066, 0.0);
    // manos y brazos
    box(0.082, 0.08, 0.1, glove, 0.005, -0.12, 0.1, -0.3);
    box(0.095, 0.095, 0.4, sleeve, 0.085, -0.215, 0.34, 0.55, 0.3, 0);
    box(0.08, 0.062, 0.14, glove, -0.008, -0.066, -0.34, -0.15);
    box(0.09, 0.09, 0.4, sleeve, -0.175, -0.195, -0.1, 0.42, -0.62, 0);
  } else if (weaponId === 'pistol') {
    basePos = new THREE.Vector3(0.24, -0.2, -0.44);
    adsPos = new THREE.Vector3(0, -0.127, -0.34);
    box(0.048, 0.07, 0.2, metal, 0, 0.02, -0.1);
    const bLen = 0.26 + (mods.has('barrel') ? 0.1 : 0);
    cyl(0.021, 0.021, bLen, 8, metalL, 0, 0.036, -0.2 - bLen / 2, Math.PI / 2);
    box(0.02, 0.014, bLen * 0.8, dark, 0, 0.062, -0.2 - bLen * 0.4);
    muzzleZ = -0.2 - bLen - 0.01; muzzleY = 0.036;
    const drumR = 0.052 + (mods.has('mag') ? 0.008 : 0), drumL = 0.085 + (mods.has('mag') ? 0.03 : 0);
    cyl(drumR, drumR, drumL, 10, rust, 0, 0.018, -0.07, Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      cyl(0.011, 0.011, drumL + 0.006, 6, dark, Math.cos(a) * drumR * 0.86, 0.018 + Math.sin(a) * drumR * 0.86, -0.07, Math.PI / 2);
    }
    box(0.018, 0.045, 0.026, dark, 0, 0.07, 0.035, -0.3);
    box(0.05, 0.145, 0.07, wood, 0, -0.085, 0.045, -0.32);
    if (mods.has('stock')) box(0.058, 0.12, 0.078, dark, 0, -0.08, 0.05, -0.32);
    box(0.03, 0.01, 0.055, dark, 0, -0.028, -0.02);
    box(0.01, 0.03, 0.012, dark, 0, -0.015, -0.025, 0.3);
    if (mods.has('sight')) {
      box(0.03, 0.022, 0.06, dark, 0, 0.003, -0.24);
      box(0.012, 0.012, 0.014, glow(0xff4a38, 1.8), 0, 0.003, -0.272);
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xff4a38, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const bm = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.36), beamMat); bm.position.set(0, 0.003, -0.46); g.add(bm);
    }
    box(0.078, 0.082, 0.1, glove, 0.004, -0.09, 0.06, -0.3);
    box(0.095, 0.095, 0.4, sleeve, 0.08, -0.2, 0.31, 0.5, 0.3, 0);
    box(0.072, 0.08, 0.1, glove, -0.032, -0.088, 0.0, -0.3);
    box(0.09, 0.09, 0.4, sleeve, -0.17, -0.2, 0.21, 0.5, -0.5, 0);
  } else {
    basePos = new THREE.Vector3(0.29, -0.25, -0.5);
    adsPos = new THREE.Vector3(0, -0.166, -0.4);
    box(0.088, 0.075, 0.24, metal, 0, 0, -0.04);
    const bLen = 0.6 + (mods.has('barrel') ? 0.12 : 0);
    for (const sx of [-0.026, 0.026]) cyl(0.022, 0.022, bLen, 8, metal, sx, 0.022, -0.16 - bLen / 2, Math.PI / 2);
    box(0.012, 0.016, bLen * 0.9, dark, 0, 0.05, -0.16 - bLen * 0.45);
    muzzleZ = -0.16 - bLen - 0.01; muzzleY = 0.022;
    box(0.086, 0.06, 0.2, woodDark, 0, -0.052, -0.36);
    box(0.06, 0.09, 0.34, wood, 0, -0.05, 0.25, 0.1);
    box(0.068, 0.12, 0.025, dark, 0, -0.085, 0.42);
    if (mods.has('mag')) {
      for (const sx of [-0.3, 0.3]) for (const off of [-0.02, 0.02]) cyl(0.013, 0.013, 0.075, 6, brass, 0.036 * sx, -0.058, 0.04 + off, 0.4);
    }
    if (mods.has('sight')) {
      box(0.022, 0.028, 0.04, dark, 0, 0.07, 0.01);
      box(0.01, 0.01, 0.012, glow(0xff7a3c, 1.5), 0, 0.083, -0.01);
    }
    box(0.078, 0.086, 0.1, glove, 0.004, -0.1, 0.08, -0.3);
    box(0.095, 0.095, 0.4, sleeve, 0.08, -0.21, 0.33, 0.52, 0.3, 0);
    box(0.078, 0.07, 0.15, glove, -0.008, -0.078, -0.36, -0.12);
    box(0.09, 0.09, 0.4, sleeve, -0.175, -0.2, -0.11, 0.42, -0.62, 0);
  }

  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  return { group: g, basePos, adsPos, baseRot: new THREE.Euler(0.03, -0.06, rotZ), muzzleZ, muzzleY };
}
