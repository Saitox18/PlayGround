// ASHLINE — props reutilizables del yermo
import { THREE, std, glow, addBox, addCyl, addSphere, addRock, beam } from './kit.js';
import { mulberry32 } from './config.js';

export function makeCrate(world, x, z, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = opts.rot ?? 0; world.scene.add(g);
  const wood = std(opts.color ?? 0x7a5c3c, { rough: 0.92 }), rim = std(0x3c392f, { rough: 0.6, metal: 0.3 }), accent = std(0xb5843c, { rough: 0.7, metal: 0.2 });
  addBox(g, 1.0, 0.56, 1.0, wood, 0, 0.3, 0);
  addBox(g, 1.04, 0.1, 1.04, rim, 0, 0.06, 0);
  addBox(g, 1.02, 0.07, 1.02, accent, 0, 0.52, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addBox(g, 0.08, 0.6, 0.08, rim, sx * 0.48, 0.32, sz * 0.48);
  const pivot = new THREE.Group(); pivot.position.set(0, 0.6, -0.5); g.add(pivot);
  addBox(pivot, 1.06, 0.14, 1.04, wood, 0, 0.07, 0.5);
  addBox(pivot, 1.08, 0.05, 1.06, rim, 0, 0.15, 0.5);
  addBox(pivot, 0.26, 0.16, 0.09, accent, 0, 0.12, 1.015);
  addBox(g, 0.22, 0.07, 0.03, glow(0xffc15a), 0, 0.41, 0.511, 0, 0, 0, false);
  const ref = { x, z, group: g, lid: pivot, looted: false, guaranteed: opts.guaranteed || null, label: opts.label || 'Caja de suministros', sector: opts.sector || 'rustwood' };
  world.crates.push(ref);
  if (opts.collider !== false) world.addBoxCollider(x, z, 0.56, 0.56, opts.rot ?? 0);
  return ref;
}

export function makeCampfire(world, x, z, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); world.scene.add(g);
  addCyl(g, 1.05, 0.95, 0.06, 10, std(0x2c2a24, { rough: 1 }), 0, 0.03, 0, 0, 0, 0, false);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    addRock(g, 0.2, std(i % 2 ? 0x77705f : 0x5c574a, { rough: 1 }), Math.cos(a) * 0.86, 0.1, Math.sin(a) * 0.86, i + 1);
  }
  for (let i = 0; i < 3; i++) addCyl(g, 0.1, 0.12, 1.55, 6, std(0x4a3325, { rough: 1 }), 0, 0.19, 0, Math.PI / 2, i * Math.PI / 3, 0);
  addCyl(g, 0.54, 0.6, 0.07, 8, std(0xe0632a, { emissive: 0xff5a1a, emissiveIntensity: 2.2 }), 0, 0.15, 0, 0, 0, 0, false);
  const flames = [];
  const fMat = new THREE.MeshBasicMaterial({ color: 0xffa23c, transparent: true, opacity: 0.86, depthWrite: false, toneMapped: false, fog: false });
  const fMat2 = new THREE.MeshBasicMaterial({ color: 0xffdc7a, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, fog: false });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7, r = i === 0 ? 0 : 0.24;
    const m = new THREE.Mesh(new THREE.ConeGeometry(i === 0 ? 0.34 : 0.22, i === 0 ? 1.25 : 0.85, 5), i % 2 ? fMat2 : fMat);
    m.position.set(Math.cos(a) * r, i === 0 ? 0.82 : 0.66, Math.sin(a) * r); g.add(m);
    flames.push({ mesh: m, base: m.position.y, phase: i * 1.9 });
  }
  const baseIntensity = opts.intensity ?? 38;
  const light = new THREE.PointLight(0xff9448, baseIntensity, 20, 2); light.position.set(0, 1.2, 0); g.add(light);
  const ph = x * 0.7 + z * 0.3;
  world.animated.push((t) => {
    const f = 0.84 + 0.12 * Math.sin(t * 11 + ph) + 0.06 * Math.sin(t * 23 + ph);
    light.intensity = baseIntensity * f;
    for (const fl of flames) { fl.mesh.scale.y = 0.86 + 0.18 * Math.sin(t * 9 + fl.phase); fl.mesh.rotation.y = t * 1.6 + fl.phase; }
  });
  if (opts.collider !== false) world.addCircleCollider(x, z, 0.62);
  return { group: g, light, flames };
}

export function makeTent(world, x, z, rot = 0, colors = {}) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const wood = std(0x5a412e, { rough: 0.95 }), c1 = std(colors.a ?? 0xb7a37c, { rough: 0.98 }), c2 = std(colors.b ?? 0x9a5338, { rough: 0.98 }), dark = std(0x2e2d26, { rough: 0.95 });
  const W = 3.4, D = 3.1, hf = 2.2, hb = 1.55;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addBox(g, 0.11, sz > 0 ? hf : hb, 0.11, wood, sx * (W / 2 - 0.08), (sz > 0 ? hf : hb) / 2, sz * (D / 2 - 0.08));
  for (const sx of [-1, 1]) addBox(g, 0.09, 0.09, D, wood, sx * (W / 2 - 0.08), hf, 0);
  const slopeLen = Math.hypot(D, hf - hb);
  for (let i = 0; i < 5; i++) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(W / 5 + 0.02, 0.07, slopeLen), i % 2 ? c1 : c2);
    panel.position.set(-W / 2 + (i + 0.5) * (W / 5), (hf + hb) / 2 + 0.04, 0);
    panel.rotation.x = Math.atan2(hf - hb, D);
    panel.castShadow = true; panel.receiveShadow = true; g.add(panel);
  }
  addBox(g, 1.0, 0.13, 2.0, std(colors.roll ?? 0x4c6e68, { rough: 1 }), 0.55, 0.08, 0.1);
  addBox(g, 0.62, 0.12, 0.34, std(0xcbb88e, { rough: 1 }), 0.55, 0.18, -0.68);
  addBox(g, 0.5, 0.42, 0.42, std(0x6b5a40, { rough: 0.95 }), -1.05, 0.21, 0.35);
  // faroles colgantes
  addBox(g, 0.02, 0.5, 0.02, dark, W / 2 - 0.08, hf - 0.25, D / 2 - 0.1);
  addBox(g, 0.16, 0.24, 0.16, glow(0xffbf5c), W / 2 - 0.08, hf - 0.55, D / 2 - 0.1, 0, 0, 0, false);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Vector3(sx * (W / 2 - 0.08), 0, sz * (D / 2 - 0.08)).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
    world.addCircleCollider(x + p.x, z + p.z, 0.16);
  }
  world.shootBlockers.push(g);
  return g;
}

export function makeCar(world, x, z, rot = 0, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const body = std(opts.color ?? 0x6b5845, { rough: 0.78, metal: 0.28 }), dark = std(0x3f342b, { rough: 0.95 }), glass = std(0x1c2a2c, { rough: 0.25, metal: 0.4 }), tire = std(0x1e1f1c, { rough: 0.95 }), chrome = std(0x8a8578, { rough: 0.45, metal: 0.55 });
  addBox(g, 2.0, 0.5, 4.15, body, 0, 0.7, 0);
  addBox(g, 1.92, 0.18, 1.4, body, 0, 1.02, 1.3);
  addBox(g, 1.86, 0.62, 1.85, body, 0, 1.29, -0.25);
  addBox(g, 1.94, 0.18, 4.2, dark, 0, 0.42, 0);
  addBox(g, 1.7, 0.4, 0.06, glass, 0, 1.35, 0.69);
  addBox(g, 1.7, 0.4, 0.06, glass, 0, 1.35, -1.19);
  for (const sx of [-1, 1]) addBox(g, 0.06, 0.36, 0.86, glass, sx * 0.935, 1.35, -0.25);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addCyl(g, 0.37, 0.37, 0.28, 8, tire, sx * 0.98, 0.38, sz * 1.28, 0, 0, Math.PI / 2);
  addBox(g, 2.05, 0.16, 0.22, chrome, 0, 0.52, 2.12);
  addBox(g, 2.05, 0.16, 0.22, chrome, 0, 0.52, -2.12);
  for (const sx of [-1, 1]) addBox(g, 0.28, 0.18, 0.05, glow(0xd9c48b), sx * 0.66, 0.8, 2.1, 0, 0, 0, false);
  world.addBoxCollider(x, z, 1.14, 2.24, rot);
  world.shootBlockers.push(g);
  return g;
}

export function makeBus(world, x, z, rot = 0, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const body = std(opts.color ?? 0x7d7a5d, { rough: 0.8, metal: 0.22 }), rust = std(0x8a5538, { rough: 0.9 }), glass = std(0x1b292b, { rough: 0.25, metal: 0.4 }), tire = std(0x1d1e1b, { rough: 0.95 }), cream = std(0xc9bb94, { rough: 0.85 });
  addBox(g, 2.5, 2.1, 7.2, body, 0, 1.55, 0);
  addBox(g, 2.56, 0.42, 7.24, rust, 0, 0.62, 0);
  addBox(g, 2.54, 0.16, 7.24, cream, 0, 1.42, 0);
  addBox(g, 2.52, 0.18, 7.26, cream, 0, 2.62, 0);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) addBox(g, 0.06, 0.68, 1.05, glass, sx * 1.255, 2.05, -2.5 + i * 1.25);
  }
  addBox(g, 2.05, 0.8, 0.08, glass, 0, 2.0, 3.61);
  addBox(g, 2.3, 0.5, 0.08, rust, 0, 1.05, 3.61);
  addBox(g, 1.9, 0.5, 0.08, glass, 0, 2.05, -3.61);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addCyl(g, 0.5, 0.5, 0.3, 9, tire, sx * 1.2, 0.5, sz * 2.15, 0, 0, Math.PI / 2);
  addBox(g, 1.4, 0.5, 1.5, rust, 0, 2.95, -0.8); // bultos en el techo
  addBox(g, 0.9, 0.35, 1.1, std(0x566c64, { rough: 0.95 }), 0.2, 3.15, 1.1);
  addBox(g, 2.52, 0.07, 0.4, rust, 0, 2.1, 1.4, 0, 0, 0.2);
  world.addBoxCollider(x, z, 1.36, 3.7, rot);
  world.shootBlockers.push(g);
  return g;
}

export function makeDeadTree(world, x, z, scale = 1, seed = 1) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = seed * 1.7; world.scene.add(g);
  const rng = mulberry32(seed * 997 + 13), bark = std(seed % 3 ? 0x514333 : 0x463a30, { rough: 1 });
  const h = (4.3 + rng() * 2.2) * scale;
  addCyl(g, 0.16 * scale, 0.36 * scale, h * 0.66, 6, bark, 0, h * 0.33, 0, 0.04, 0, 0.03);
  const top = new THREE.Vector3(0, h * 0.62, 0), rnd = mulberry32(seed * 77 + 5);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.65 + rnd() * 0.7, len = (1.2 + rnd() * 1.5) * scale, tilt = 0.55 + rnd() * 0.55;
    const start = top.clone().add(new THREE.Vector3(0, -i * 0.2 * scale, 0));
    const end = start.clone().add(new THREE.Vector3(Math.cos(a) * Math.sin(tilt) * len, Math.cos(tilt) * len, Math.sin(a) * Math.sin(tilt) * len));
    beam(g, start, end, 0.09 * scale, bark, 5);
    if (i < 2) {
      const e2 = end.clone().add(new THREE.Vector3(Math.cos(a + 0.8) * len * 0.45, len * 0.28, Math.sin(a + 0.8) * len * 0.45));
      beam(g, end, e2, 0.05 * scale, bark, 5);
    }
  }
  world.addCircleCollider(x, z, 0.3 * scale);
  return g;
}

export function makeRock(world, x, z, r = 1, seed = 1, color = 0x817867) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z) + r * 0.22, z); world.scene.add(g);
  addRock(g, r, std(color, { rough: 1 }), 0, 0, 0, seed);
  if (r > 0.7) world.addCircleCollider(x, z, r * 0.72);
  return g;
}

export function makeBarrel(world, x, z, opts = {}) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); world.scene.add(g);
  const mat = std(opts.color ?? 0x8a5b35, { rough: 0.72, metal: 0.25 }), rim = std(0x47443b, { rough: 0.6, metal: 0.35 });
  if (opts.tilt) g.rotation.z = opts.tilt;
  addCyl(g, 0.34, 0.36, 0.95, 9, mat, 0, 0.48, 0);
  for (const y of [0.13, 0.48, 0.83]) addCyl(g, 0.375, 0.375, 0.055, 9, rim, 0, y, 0);
  addCyl(g, 0.3, 0.3, 0.02, 9, opts.toxic ? glow(0x9be45d) : std(0x3a3831, { rough: 0.7, metal: 0.3 }), 0, 0.96, 0, 0, 0, 0, false);
  if (opts.toxic) {
    addBox(g, 0.18, 0.28, 0.02, glow(0xffd35a), 0, 0.5, 0.35, 0, 0, 0, false);
    const l = new THREE.PointLight(0x9be45d, 8, 8, 2); l.position.set(0, 1.1, 0); g.add(l);
  }
  world.addCircleCollider(x, z, 0.4);
  return g;
}

export function makeFenceRun(world, pts, opts = {}) {
  const cols = opts.colors ?? [0x7f5f45, 0x8d6d4d, 0x6d6250, 0x997856];
  const mats = cols.map(c => std(c, { rough: 0.82, metal: 0.18 })), post = std(0x463323, { rough: 1 });
  const rng = mulberry32(opts.seed ?? 51);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[i + 1], dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    const n = Math.max(1, Math.ceil(len / 2.3)), ry = Math.atan2(-dz, dx), ux = dx / len, uz = dz / len;
    for (let k = 0; k < n; k++) {
      if (opts.gaps && rng() < opts.gaps) continue;
      const t = (k + 0.5) / n, cx = x1 + dx * t, cz = z1 + dz * t, pw = len / n - 0.08, ph = 1.55 + rng() * 0.55;
      const y = world.heightAt(cx, cz);
      const g = new THREE.Group(); g.position.set(cx, y, cz); g.rotation.y = ry; world.scene.add(g);
      const panel = addBox(g, pw, ph, 0.07, mats[Math.floor(rng() * mats.length)], 0, 0.35 + ph / 2, 0, 0.03 * (rng() - 0.5), 0, 0.025 * (rng() - 0.5));
      addBox(g, 0.09, ph + 1.05, 0.11, post, -pw / 2, 0.35 + (ph + 1.05) / 2, 0);
      addBox(g, 0.06, 0.08, 0.1, post, pw * 0.28, 1.05 + ph * 0.2, 0.055);
      panel.userData.junk = true;
      world.addBoxCollider(cx, cz, pw / 2, 0.14, ry);
      if (k === n - 1 || k === 0) { const px = cx + ux * (pw / 2), pz = cz + uz * (pw / 2); }
      world.shootBlockers.push(g);
    }
  }
}

export function makeWindmill(world, x, z, scale = 1) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.scale.setScalar(scale); world.scene.add(g);
  const wood = std(0x514131, { rough: 1 }), metal = std(0x7f7a66, { rough: 0.55, metal: 0.4 }), cloth = std(0xc0aa80, { rough: 1 }), accent = std(0x9a5338, { rough: 0.95 });
  addCyl(g, 0.09, 0.2, 7.2, 6, wood, 0, 3.6, 0);
  for (const a of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) beam(g, new THREE.Vector3(Math.cos(a) * 1.1, 0.05, Math.sin(a) * 1.1), new THREE.Vector3(0, 2.4, 0), 0.045, wood, 5);
  addBox(g, 2.0, 0.09, 0.12, wood, 0, 6.85, 0);
  const hub = new THREE.Group(); hub.position.set(0, 7.05, 0.2); g.add(hub);
  addCyl(hub, 0.24, 0.24, 0.5, 8, metal, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2 + 0.3; hub.add(arm);
    addBox(arm, 0.075, 2.45, 0.06, wood, 0, 1.22, 0);
    addBox(arm, 0.6, 1.35, 0.035, i % 2 ? cloth : accent, 0.25, 1.62, 0);
  }
  world.animated.push((t) => { hub.rotation.z = t * 0.55; });
  world.addCircleCollider(x, z, 0.3 * scale);
  return g;
}

export function makeFlag(world, x, z, color = 0x3f6f68) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); world.scene.add(g);
  addCyl(g, 0.055, 0.085, 5.0, 6, std(0x4a3a2c, { rough: 1 }), 0, 2.5, 0);
  const cloth = new THREE.Group(); cloth.position.set(0.05, 4.35, 0); g.add(cloth);
  const m1 = std(color, { rough: 0.98, side: THREE.DoubleSide }), m2 = std(0xc9b78c, { rough: 0.98, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) addBox(cloth, 0.72, 0.34, 0.025, i % 2 ? m2 : m1, 0.36 + i * 0.72, 0.35 - i * 0.04, 0, 0, 0.1, -0.04 - i * 0.03);
  world.animated.push((t) => { cloth.rotation.y = Math.sin(t * 2.3) * 0.28; cloth.rotation.x = Math.sin(t * 3.1) * 0.08; });
  world.addCircleCollider(x, z, 0.16);
  return g;
}

export function makePowerPole(world, x, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = ry; world.scene.add(g);
  const wood = std(0x4c3b2d, { rough: 1 }), dark = std(0x2e2c27, { rough: 0.7, metal: 0.2 });
  addCyl(g, 0.1, 0.17, 7.8, 6, wood, 0, 3.9, 0);
  addBox(g, 2.3, 0.13, 0.13, wood, 0, 7.0, 0);
  addBox(g, 1.1, 0.1, 0.1, wood, 0, 6.35, 0);
  for (const sx of [-1, 1]) addCyl(g, 0.06, 0.08, 0.22, 6, std(0x7b7a6b, { rough: 0.4 }), sx * 1.0, 7.17, 0);
  addBox(g, 0.22, 0.28, 0.16, dark, 0, 5.7, 0.14);
  world.addCircleCollider(x, z, 0.22);
  return g;
}

export function makeWire(world, a, b, sag = 0.9) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pts.push(new THREE.Vector3(
      a.x + (b.x - a.x) * t,
      a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * sag,
      a.z + (b.z - a.z) * t
    ));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x2e2b24, transparent: true, opacity: 0.8 }));
  world.scene.add(line); return line;
}

export function makeDirtPatch(world, x, z, r, color = 0x776d56) {
  const geo = new THREE.CircleGeometry(r, 18); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  m.position.set(x, world.heightAt(x, z) + 0.035, z); m.receiveShadow = true; world.scene.add(m); return m;
}
