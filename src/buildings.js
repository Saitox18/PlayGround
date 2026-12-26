// ASHLINE — construcciones: chozas, torre de radio y piezas edificables
import { THREE, std, glow, addBox, addCyl, addPlate, beam } from './kit.js';

export function makeShack(world, o) {
  const { x, z, w, d, h = 3, rot = 0, wall = 0x7b5e44, wall2 = 0x8c6f4f, roof = 0x744b38, roof2 = 0x5b3c2e,
    trim = 0x3b2c20, doorX = -0.7, windowX = 1.6, sign, signSub, warmLight = false, found = 0x766d5b, px = 512 } = o;
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const mWall = std(wall, { rough: 0.95 }), mWall2 = std(wall2, { rough: 0.95 }), mRoof = std(roof, { rough: 0.82, metal: 0.12 });
  const mRoof2 = std(roof2, { rough: 0.82, metal: 0.12 }), mTrim = std(trim, { rough: 1 }), mFound = std(found, { rough: 1 });
  const mDark = std(0x1e1e19, { rough: 1 }), mDoor = std(0x6d4b32, { rough: 0.95 });
  const mGlow = std(0xffc46a, { emissive: 0xff9a3c, emissiveIntensity: 1.5, rough: 0.45 });
  const yBase = 0.36 + h;
  addBox(g, w + 0.5, 0.36, d + 0.5, mFound, 0, 0.18, 0);
  addBox(g, w, h, d, mWall, 0, 0.36 + h / 2, 0);
  const pw = 0.7;
  for (const sz of [1, -1]) {
    const n = Math.max(2, Math.round(w / pw)), ww = w / n;
    for (let i = 0; i < n; i++) addBox(g, ww - 0.03, h - 0.04, 0.07, i % 2 ? mWall2 : mWall, -w / 2 + (i + 0.5) * ww, 0.36 + h / 2, sz * (d / 2 + 0.035));
  }
  for (const sx of [1, -1]) {
    const n = Math.max(2, Math.round(d / pw)), dd = d / n;
    for (let i = 0; i < n; i++) addBox(g, 0.07, h - 0.04, dd - 0.03, i % 2 ? mWall : mWall2, sx * (w / 2 + 0.035), 0.36 + h / 2, -d / 2 + (i + 0.5) * dd);
  }
  for (const sx of [1, -1]) for (const sz of [1, -1]) addBox(g, 0.22, h + 0.12, 0.22, mTrim, sx * (w / 2 + 0.02), 0.36 + h / 2 + 0.04, sz * (d / 2 + 0.02));
  addBox(g, w + 0.25, 0.14, 0.2, mTrim, 0, yBase - 0.03, d / 2 + 0.07);
  addBox(g, w + 0.25, 0.14, 0.2, mTrim, 0, yBase - 0.03, -d / 2 - 0.07);
  // tejado a dos aguas
  const rise = 1.12, ang = Math.atan2(rise, w / 2), slope = Math.hypot(w / 2, rise) + 0.52;
  for (const side of [1, -1]) {
    addBox(g, slope, 0.14, d + 1.15, side > 0 ? mRoof : mRoof2, side * (w / 4 + 0.06), yBase + rise / 2 + 0.05, 0, 0, 0, -side * ang);
    for (let i = -1; i <= 1; i++) addBox(g, slope * 0.95, 0.04, 0.075, mTrim, side * (w / 4 + 0.06), yBase + rise / 2 + 0.15, i * (d * 0.3), 0, 0, -side * ang);
  }
  addCyl(g, 0.13, 0.13, d + 1.2, 6, mTrim, 0, yBase + rise + 0.12, 0, Math.PI / 2);
  const shape = new THREE.Shape(); shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, rise); shape.closePath();
  const gg = new THREE.ShapeGeometry(shape), gm = std(wall, { rough: 0.95, side: THREE.DoubleSide });
  const gable = new THREE.Mesh(gg, gm); gable.position.set(0, yBase, d / 2 + 0.01); gable.castShadow = true; g.add(gable);
  const gable2 = gable.clone(); gable2.position.z = -d / 2 - 0.01; g.add(gable2);
  const chx = w * 0.27, chy = yBase + rise * (1 - (chx / (w / 2))) + 0.58;
  addCyl(g, 0.15, 0.19, 1.25, 6, std(0x4e4c44, { rough: 0.7, metal: 0.3 }), chx, chy, -d * 0.2);
  addBox(g, 0.4, 0.08, 0.4, mTrim, chx, chy + 0.65, -d * 0.2);
  // puerta
  const dx = doorX, fz = d / 2 + 0.09;
  addBox(g, 0.16, 2.35, 0.14, mTrim, dx - 0.68, 1.54, fz);
  addBox(g, 0.16, 2.35, 0.14, mTrim, dx + 0.68, 1.54, fz);
  addBox(g, 1.54, 0.16, 0.14, mTrim, dx, 2.74, fz);
  addBox(g, 1.12, 2.2, 0.08, mDark, dx, 1.46, fz + 0.01);
  addBox(g, 0.56, 2.08, 0.08, mDoor, dx - 0.55, 1.42, fz + 0.28, 0, -0.9, 0);
  addBox(g, 0.06, 0.06, 0.07, std(0xc9a557, { rough: 0.4, metal: 0.5 }), dx - 0.36, 1.42, fz + 0.52);
  addBox(g, 1.95, 0.16, 0.82, mFound, dx, 0.31, fz + 0.48);
  // ventanas
  const zf = d / 2 + 0.085;
  const addWindow = (wx, wy, ww, wh) => {
    addBox(g, ww + 0.3, wh + 0.3, 0.12, mTrim, wx, wy, zf + 0.03);
    addBox(g, ww, wh, 0.06, mGlow, wx, wy, zf + 0.1, 0, 0, 0, false);
    addBox(g, 0.065, wh, 0.09, mTrim, wx, wy, zf + 0.135);
    addBox(g, ww, 0.065, 0.09, mTrim, wx, wy, zf + 0.135);
    addBox(g, ww + 0.5, 0.09, 0.5, mTrim, wx, wy + wh / 2 + 0.34, zf + 0.24, 0.36, 0, 0);
    addBox(g, ww + 0.55, 0.12, 0.16, mTrim, wx, wy - wh / 2 - 0.15, zf + 0.1);
  };
  if (windowX !== null && windowX !== undefined) addWindow(windowX, 2.05, 1.25, 0.95);
  if (o.window2X !== undefined) addWindow(o.window2X, 2.05, 1.0, 0.9);
  if (sign) addPlate(g, sign, dx, yBase - 0.33, d / 2 + 0.135, { w: Math.min(3.0, w * 0.5), h: 0.54, sub: signSub, bg: '#23231b', fg: '#dfbd72', pxW: px });
  else addBox(g, 1.4, 0.42, 0.1, mTrim, dx, yBase - 0.34, d / 2 + 0.12);
  if (warmLight) {
    const l = new THREE.PointLight(0xffb060, 12, 11, 2); l.position.set(windowX ?? 0, 1.95, d / 2 + 1.1); g.add(l);
  }
  world.addBoxCollider(x, z, w / 2 + 0.16, d / 2 + 0.16, rot);
  world.shootBlockers.push(g);
  return g;
}

export function makeRadioTower(world, x = 26, z = -46) {
  const pad = new THREE.Group(); pad.position.set(x, world.heightAt(x, z), z); world.scene.add(pad);
  const concrete = std(0x8a816e, { rough: 1 }), red = std(0xa94a36, { rough: 0.7, metal: 0.22 }), cream = std(0xd7cabb, { rough: 0.75, metal: 0.1 });
  const steel = std(0x4d504b, { rough: 0.6, metal: 0.4 }), dark = std(0x2e322e, { rough: 0.55, metal: 0.35 });
  addCyl(pad, 5.0, 5.15, 0.28, 12, concrete, 0, 0.14, 0);
  const tx = -1.2, tz = -1.0, H = 24, baseHalf = 2.05, topHalf = 0.42, y0 = 0.3, levels = 6;
  const corner = (i, lvl) => {
    const t = lvl / levels, half = baseHalf + (topHalf - baseHalf) * t;
    const sx = (i === 0 || i === 3) ? -1 : 1, sz = i < 2 ? -1 : 1;
    return new THREE.Vector3(tx + sx * half, y0 + H * t, tz + sz * half);
  };
  for (let i = 0; i < 4; i++) for (let l = 0; l < levels; l++) beam(pad, corner(i, l), corner(i, l + 1), 0.095, l % 2 ? cream : red, 6);
  for (let l = 1; l <= levels; l++) for (let i = 0; i < 4; i++) beam(pad, corner(i, l), corner((i + 1) % 4, l), 0.045, steel, 5);
  for (let l = 0; l < levels; l++) for (let i = 0; i < 4; i++) if ((i + l) % 2 === 0) beam(pad, corner(i, l), corner((i + 1) % 4, l + 1), 0.032, steel, 4);
  addBox(pad, 1.5, 0.18, 1.5, steel, tx, y0 + H + 0.08, tz);
  addBox(pad, 0.5, 0.7, 0.5, red, tx, y0 + H + 0.5, tz);
  addCyl(pad, 0.06, 0.09, 4.2, 6, steel, tx, y0 + H + 2.7, tz);
  addCyl(pad, 0.75, 1.0, 0.32, 8, std(0xd4ccb8, { rough: 0.65, metal: 0.2 }), tx + 0.95, y0 + H * 0.62, tz + 0.45, 1.0, 0.6, 0);
  addCyl(pad, 0.55, 0.75, 0.26, 8, std(0xc4bcaa, { rough: 1, metal: 0.18 }), tx - 0.8, y0 + H * 0.45, tz - 0.35, -0.8, 0.5, 1.0);
  for (let k = 0; k < 9; k++) addBox(pad, 0.6, 0.045, 0.06, steel, tx + 0.9, 0.9 + k * 0.45, tz + baseHalf - 0.05 - k * 0.03);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff5a3c, toneMapped: false, fog: false });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), beaconMat); beacon.position.set(tx, y0 + H + 4.95, tz); pad.add(beacon);
  const light = new THREE.PointLight(0xff6a45, 18, 28, 2); light.position.copy(beacon.position); pad.add(light);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd48a, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false });
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 72, 8, 1, true), beamMat); beamMesh.position.set(tx, 38, tz); beamMesh.visible = false; pad.add(beamMesh);
  // consola
  const cx = -0.1, cz = 3.0;
  const cg = new THREE.Group(); cg.position.set(cx, 0.28, cz); pad.add(cg);
  addBox(cg, 0.95, 0.86, 0.58, dark, 0, 0.43, 0);
  addBox(cg, 1.05, 0.12, 0.68, steel, 0, 0.9, 0.02);
  addBox(cg, 0.86, 0.1, 0.62, steel, 0, 1.02, 0.06, -0.55, 0, 0);
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x6cc57e, toneMapped: false });
  addBox(cg, 0.68, 0.02, 0.44, screenMat, 0, 1.083, 0.08, -0.55, 0, 0, false);
  for (const kx of [-0.28, -0.1, 0.08, 0.26]) addBox(cg, 0.13, 0.05, 0.1, std(kx > 0 ? 0xa94a36 : 0xb99a58, { rough: 0.6 }), kx, 0.985, 0.4);
  addBox(cg, 0.04, 0.7, 0.04, steel, 0.38, 1.45, -0.18);
  const cGlow = new THREE.PointLight(0x7fe08e, 5, 7, 2); cGlow.position.set(0, 1.4, 0.5); cg.add(cGlow);
  world.addCircleCollider(x + cx, z + cz, 0.52);
  world.addBoxCollider(x + tx, z + tz, 1.95, 1.95, 0);
  const tower = { x, z, pad, tx, tz, beaconMat, light, beam: beamMesh, active: false, screenMat, cGlow,
    consolePos: { x: x + cx, z: z + cz }, topPos: new THREE.Vector3(x + tx, y0 + H + 4.95, z + tz) };
  world.animated.push((t) => {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    if (tower.active) {
      beaconMat.color.setHex(0xffe29a); beacon.scale.setScalar(1.22 + 0.15 * Math.sin(t * 5));
      light.color.setHex(0xffc66a); light.intensity = 44 + 12 * Math.sin(t * 5);
      beamMesh.visible = true; beamMat.opacity = 0.11 + 0.05 * Math.sin(t * 2.2);
      screenMat.color.setHex(0xffd27a); cGlow.color.setHex(0xffbb66); cGlow.intensity = 10;
    } else { beacon.scale.setScalar(0.8 + pulse * 0.55); light.intensity = 6 + pulse * 18; }
  });
  world.tower = tower;
  return tower;
}

// Crea una pieza edificable en el origen local. Devuelve geometría + datos de colisión.
export function createBuilt(type) {
  const g = new THREE.Group();
  const wood = std(0x6f5037, { rough: 0.95 }), woodDark = std(0x443225, { rough: 1 }), metal = std(0x55544b, { rough: 0.6, metal: 0.35 });
  const rust = std(0x8d5c3f, { rough: 0.8, metal: 0.15 }), rust2 = std(0xa0714c, { rough: 0.8, metal: 0.15 }), cream = std(0xc4b18a, { rough: 0.95 });
  const lampMat = std(0xffc15e, { emissive: 0xffa03e, emissiveIntensity: 1.8, rough: 0.4 });
  const info = { collider: null, radius: 0.5, blockers: true };
  if (type === 'wall') {
    addBox(g, 2.7, 0.18, 0.42, std(0x77705e, { rough: 1 }), 0, 0.09, 0);
    for (let i = 0; i < 6; i++) addBox(g, 0.41, 1.84 + (i % 3) * 0.06, 0.085, i % 2 ? rust : rust2, -1.25 + i * 0.5, 1.08 + (i % 3) * 0.03, 0, 0, 0, (i % 2 ? 1 : -1) * 0.012);
    addBox(g, 0.15, 2.32, 0.17, woodDark, -1.32, 1.16, 0); addBox(g, 0.15, 2.32, 0.17, woodDark, 1.32, 1.16, 0);
    addBox(g, 2.72, 0.13, 0.16, woodDark, 0, 2.26, 0);
    addBox(g, 0.08, 2.3, 0.08, metal, 0.45, 1.15, 0.08, 0, 0, 0.48);
    addBox(g, 0.3, 0.3, 0.06, std(0xb5843c, { rough: 0.7, metal: 0.2 }), 0, 1.32, 0.07);
    info.collider = { type: 'box', hw: 1.34, hd: 0.2, rot: 0 };
  } else if (type === 'bed') {
    addBox(g, 1.16, 0.16, 2.16, wood, 0, 0.28, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) addBox(g, 0.12, 0.26, 0.12, woodDark, sx * 0.48, 0.13, sz * 0.92);
    addBox(g, 1.14, 0.34, 0.1, wood, 0, 0.53, -1.04); addBox(g, 1.14, 0.24, 0.1, wood, 0, 0.48, 1.04);
    addBox(g, 1.04, 0.17, 1.95, std(0xb9ab8a, { rough: 1 }), 0, 0.45, 0);
    addBox(g, 1.06, 0.09, 1.25, std(0x9a5338, { rough: 1 }), 0, 0.56, 0.35);
    addBox(g, 0.66, 0.13, 0.38, std(0xded2b2, { rough: 1 }), 0, 0.57, -0.74);
    info.collider = { type: 'box', hw: 0.64, hd: 1.12, rot: 0 };
  } else if (type === 'lamp') {
    addCyl(g, 0.22, 0.3, 0.12, 8, metal, 0, 0.06, 0);
    addCyl(g, 0.045, 0.065, 1.8, 6, metal, 0, 0.96, 0);
    addBox(g, 0.44, 0.06, 0.12, metal, 0.14, 1.83, 0);
    addBox(g, 0.025, 0.28, 0.025, metal, 0.32, 1.7, 0);
    addBox(g, 0.26, 0.08, 0.26, metal, 0.32, 1.5, 0);
    addBox(g, 0.21, 0.34, 0.21, lampMat, 0.32, 1.7, 0, 0, 0, 0, false);
    addBox(g, 0.28, 0.06, 0.28, metal, 0.32, 1.91, 0);
    addCyl(g, 0.04, 0.18, 0.12, 4, metal, 0.32, 2.0, 0);
    const l = new THREE.PointLight(0xffb35c, 52, 17, 2); l.position.set(0.32, 1.75, 0); g.add(l);
    info.collider = { type: 'circle', r: 0.28 };
  } else if (type === 'purifier') {
    addBox(g, 1.15, 0.15, 1.15, wood, 0, 0.075, 0);
    addCyl(g, 0.56, 0.56, 1.2, 10, std(0x5f7b80, { rough: 0.55, metal: 0.35 }), 0, 0.82, -0.08);
    for (const y of [0.36, 1.02, 1.4]) addCyl(g, 0.59, 0.59, 0.07, 10, metal, 0, y, -0.08);
    addCyl(g, 0.12, 0.57, 0.3, 10, metal, 0, 1.58, -0.08);
    addCyl(g, 0.06, 0.06, 0.72, 6, metal, 0.42, 1.4, 0.12, Math.PI / 2, 0.5, 0);
    addCyl(g, 0.055, 0.055, 0.55, 6, metal, 0.54, 1.15, 0.44);
    addBox(g, 0.1, 0.1, 0.24, std(0xb5843c, { rough: 0.6, metal: 0.3 }), 0.54, 0.88, 0.52);
    addCyl(g, 0.22, 0.17, 0.28, 8, wood, 0.58, 0.28, 0.56);
    addCyl(g, 0.18, 0.18, 0.02, 8, glow(0x6cb8c9), 0.58, 0.4, 0.56, 0, 0, 0, false);
    addBox(g, 0.13, 0.13, 0.04, glow(0x8fe28c), -0.28, 1.05, 0.49, 0, 0, 0, false);
    const l = new THREE.PointLight(0x7dc6d4, 6, 7, 2); l.position.set(0.5, 0.8, 0.7); g.add(l);
    info.collider = { type: 'circle', r: 0.74 };
  } else if (type === 'watch') {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) beam(g, new THREE.Vector3(sx * 0.92, 0, sz * 0.92), new THREE.Vector3(sx * 0.68, 3.1, sz * 0.68), 0.075, wood, 6);
    for (const [a, b] of [[-1, -1], [-1, 0.35], [-1, 1], [1, 0.35], [0.35, -1], [1, -1]]) {
      addBox(g, 2.0, 0.07, 0.07, wood, 0, 1.55, a * 0.82, 0, 0, 0);
      addBox(g, 0.07, 0.07, 2.0, wood, a * 0.82, b === 0.35 ? 2.5 : 1.85, 0);
    }
    addBox(g, 2.15, 0.18, 2.15, wood, 0, 3.18, 0);
    addBox(g, 2.05, 0.06, 2.05, std(0x6a5a45, { rough: 1 }), 0, 3.3, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) addBox(g, 0.09, 2.2, 0.09, woodDark, sx * 0.95, 4.32, sz * 0.95);
    for (const sx of [-1, 1]) { addBox(g, 0.07, 0.95, 0.07, woodDark, sx * 0.98, 3.78, -0.98); addBox(g, 0.07, 0.95, 0.07, woodDark, sx * 0.98, 3.78, 0.98); addBox(g, 2.05, 0.07, 0.07, woodDark, 0, 4.24, sx * 0.98); addBox(g, 0.07, 0.07, 2.05, woodDark, sx * 0.98, 4.24, 0); }
    for (let i = 0; i < 4; i++) addBox(g, 2.55, 0.035, 0.58, i % 2 ? rust : rust2, 0, 5.5 + (i % 2) * 0.025, -0.83 + i * 0.56, 0.08, 0, 0.06);
    addBox(g, 2.6, 0.1, 0.1, woodDark, 0, 5.42, -1.05); addBox(g, 2.6, 0.1, 0.1, woodDark, 0, 5.42, 1.05);
    for (const sx of [-1, 1]) addBox(g, 0.11, 2.15, 0.11, woodDark, sx * 0.7, 4.38, 0);
    addBox(g, 0.025, 0.34, 0.025, woodDark, 0.55, 5.12, 0.24); addBox(g, 0.17, 0.26, 0.17, lampMat, 0.55, 4.89, 0.24, 0, 0, 0, false);
    const l = new THREE.PointLight(0xffb35c, 36, 15, 2); l.position.set(0.55, 4.8, 0.24); g.add(l);
    for (const sx of [-0.25, 0.25]) beam(g, new THREE.Vector3(sx, 0, 1.32), new THREE.Vector3(sx, 3.35, 1.16), 0.045, woodDark, 5);
    for (let i = 1; i <= 7; i++) { const t = i / 8; addBox(g, 0.52, 0.055, 0.06, wood, 0, 3.35 * t, 1.32 - 0.16 * t); }
    info.collider = { type: 'box', hw: 1.05, hd: 1.05, rot: 0 };
  }
  return { group: g, info };
}
