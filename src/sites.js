// ASHLINE — campamentos, estación de servicio, ruinas y cráter
import { THREE, std, glow, addBox, addCyl, addPlate, addRock, beam } from './kit.js';
import { mulberry32 } from './config.js';
import { makeShack } from './buildings.js';
import { makeCrate, makeCampfire, makeTent, makeFenceRun, makeCar, makeBarrel, makeDirtPatch, makeDeadTree, makeRock } from './props.js';

export function makeBanner(world, x, z, rot = 0, color = 0x8e2f27) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const wood = std(0x453529, { rough: 1 }), cloth = std(color, { rough: 0.98, side: THREE.DoubleSide }), dark = std(0x2b2420, { rough: 0.95, side: THREE.DoubleSide }), bone = std(0xcfc2a2, { rough: 0.95 });
  addCyl(g, 0.055, 0.08, 4.2, 6, wood, 0, 2.1, 0);
  addBox(g, 1.25, 0.09, 0.09, wood, 0.58, 3.95, 0);
  const clothG = new THREE.Group(); clothG.position.set(0.06, 3.9, 0); g.add(clothG);
  addBox(clothG, 1.05, 0.5, 0.035, cloth, 0.56, -0.28, 0);
  addBox(clothG, 0.92, 0.52, 0.035, dark, 0.56, -0.8, 0);
  addBox(clothG, 0.78, 0.36, 0.035, cloth, 0.56, -1.24, 0);
  addBox(clothG, 0.08, 0.4, 0.045, bone, 0.56, -0.72, 0.005, 0, 0, 0.7);
  addBox(clothG, 0.08, 0.4, 0.045, bone, 0.56, -0.72, 0.005, 0, 0, -0.7);
  addBox(clothG, 0.3, 0.22, 0.05, bone, 0.56, -1.02, 0.005);
  world.animated.push((t) => { clothG.rotation.y = Math.sin(t * 2.4 + x) * 0.2; clothG.rotation.x = Math.sin(t * 3.3 + z) * 0.06; });
  world.addCircleCollider(x, z, 0.17);
  return g;
}

export function buildCamp(world) {
  const X = -44, Z = 34;
  makeDirtPatch(world, X, Z, 14.5, 0x766a56);
  makeDirtPatch(world, X + 0.5, Z, 4.6, 0x625b4d);
  makeCampfire(world, X + 0.5, Z, { intensity: 46 });
  makeTent(world, X - 5.2, Z + 1.8, 0.55, { a: 0x6f5546, b: 0x833a2e, roll: 0x4f3c31 });
  makeTent(world, X + 5.0, Z + 4.4, -0.75, { a: 0x727059, b: 0x555844, roll: 0x6f4c38 });
  makeCar(world, X + 6.2, Z - 3.6, 1.95, { color: 0x5f5b49 });
  makeFenceRun(world, [[X - 9.0, Z - 4.2], [X - 8.4, Z - 9.6]], { gaps: 0.35, seed: 41, colors: [0x6e5845, 0x7d6046, 0x5e5144] });
  makeFenceRun(world, [[X + 7.9, Z + 1.2], [X + 8.6, Z + 5.8], [X + 7.2, Z + 9.0]], { gaps: 0.4, seed: 43, colors: [0x6e5845, 0x7d6046, 0x5e5144] });
  makeBanner(world, X - 1.8, Z + 5.4, 0.3, 0x8e2f27);
  makeBanner(world, X + 8.8, Z - 0.5, -0.6, 0x8e2f27);
  makeCrate(world, X - 2.6, Z - 2.6, { rot: 0.2, label: 'Alijo de los Cuervos', sector: 'camp', color: 0x6c5038 });
  makeCrate(world, X + 4.2, Z + 1.2, { rot: -0.3, label: 'Alijo de los Cuervos', sector: 'camp', color: 0x72553a });
  makeBarrel(world, X + 2.2, Z - 2.4, { color: 0x7a4f36 }); makeBarrel(world, X + 2.95, Z - 2.7, { color: 0x5e5a47 });
  makeBarrel(world, X - 7.7, Z + 5.2, { color: 0x7a4f36, tilt: 0.12 });
  makeDeadTree(world, X - 8.8, Z + 7.5, 1.05, 21); makeDeadTree(world, X + 8.2, Z - 7.6, 0.95, 22); makeDeadTree(world, X - 2.0, Z + 9.6, 1.15, 23);
  makeRock(world, X - 10.2, Z - 0.5, 0.9, 31, 0x736b5c); makeRock(world, X + 10.6, Z + 2.4, 0.7, 32, 0x7c7363);
  world.enemySpawns.push({ x: X - 2.6, z: Z + 0.4, homeYaw: 0.4, kind: 'raider', camp: 'camp', hp: 58 });
  world.enemySpawns.push({ x: X + 3.4, z: Z + 2.9, homeYaw: -0.7, kind: 'raider', camp: 'camp', hp: 58 });
  world.enemySpawns.push({ x: X + 1.2, z: Z - 5.0, homeYaw: 0.1, kind: 'raider', camp: 'camp', hp: 66 });
}

export function buildGasStation(world) {
  const X = 40.5, Z = 39.0;
  makeDirtPatch(world, X + 1.0, Z + 0.4, 14.6, 0x77705f);
  const g = new THREE.Group(); g.position.set(X, world.heightAt(X, Z), Z); world.scene.add(g);
  const concrete = std(0xa39a83, { rough: 1 }), concreteD = std(0x857d6b, { rough: 1 }), steel = std(0x555850, { rough: 0.55, metal: 0.4 });
  const cream = std(0xc0b291, { rough: 0.85 }), red = std(0x9a4836, { rough: 0.82, metal: 0.08 }), dark = std(0x252823, { rough: 0.75, metal: 0.2 });
  const glass = std(0x1d2e30, { rough: 0.25, metal: 0.35 }), glowY = std(0xffc15e, { emissive: 0xff9c3e, emissiveIntensity: 1.5, rough: 0.4 });
  addBox(g, 17.0, 0.12, 12.0, concrete, 1.5, 0.05, 0.2, 0, 0, 0, false);
  // marquesina
  for (const sx of [-4.5, 4.5]) for (const sz of [-2.4, 2.4]) {
    addBox(g, 0.38, 4.5, 0.38, cream, sx, 2.35, sz);
    addBox(g, 0.5, 0.5, 0.5, concreteD, sx, 0.3, sz);
    addBox(g, 0.46, 0.3, 0.46, red, sx, 4.25, sz);
    world.addBoxCollider(X + sx, Z + sz, 0.28, 0.28, 0);
  }
  addBox(g, 12.2, 0.34, 7.0, concreteD, 0, 4.72, 0);
  addBox(g, 12.3, 0.52, 0.3, red, 0, 4.74, 3.42);
  addBox(g, 12.3, 0.52, 0.3, red, 0, 4.74, -3.42);
  for (const sx of [-1, 1]) addBox(g, 0.3, 0.52, 6.9, cream, sx * 6.05, 4.74, 0);
  addPlate(g, 'ESTACIÓN SECA', 0, 4.76, 3.6, { w: 4.9, h: 0.56, bg: '#8c3e2d', fg: '#f1dcae', pxW: 768, pxH: 128, size: 64 });
  addBox(g, 10.8, 0.06, 0.16, glowY, 0, 4.53, 2.9, 0, 0, 0, false);
  addBox(g, 10.8, 0.06, 0.16, glowY, 0, 4.53, -2.9, 0, 0, 0, false);
  const l = new THREE.PointLight(0xffcf8a, 28, 16, 2); l.position.set(0, 4.2, 0); g.add(l);
  // surtidores
  for (const px of [-2.7, 1.5]) {
    addBox(g, 1.25, 0.16, 3.2, concreteD, px + 0.5, 0.2, 0.1);
    const pgroup = new THREE.Group(); pgroup.position.set(px, 0.28, 0.1); g.add(pgroup);
    addBox(pgroup, 0.86, 1.7, 0.56, cream, 0, 0.9, 0);
    addBox(pgroup, 0.9, 0.36, 0.6, red, 0, 1.66, 0);
    addBox(pgroup, 0.62, 0.38, 0.06, glass, 0, 1.18, 0.285);
    addBox(pgroup, 0.8, 0.12, 0.64, steel, 0, 0.1, 0);
    addBox(pgroup, 0.07, 0.06, 0.34, steel, 0.62, 1.05, 0.22, 0.25, 0, 0);
    addBox(pgroup, 0.12, 0.36, 0.12, dark, 0.72, 0.82, 0.38, 0, 0, 0.2);
    addCyl(pgroup, 0.035, 0.035, 0.8, 6, dark, -0.56, 1.0, 0.15, 0.3, 0, 0.12);
    addBox(pgroup, 0.3, 0.14, 0.04, std(0xffd37a, { emissive: 0xffab3d, emissiveIntensity: 1.1 }), 0, 1.18, 0.292, 0, 0, 0, false);
    world.addBoxCollider(X + px + 0.5, Z + 0.22, 0.68, 1.6, 0);
  }
  world.shootBlockers.push(g);
  // kiosco
  makeShack(world, {
    x: 48.6, z: 42.5, w: 4.9, d: 3.8, h: 2.75, rot: -0.38, wall: 0xa99d82, wall2: 0x918873,
    roof: 0x7c4b36, roof2: 0x5e3d2f, trim: 0x3d3026, doorX: -1.15, windowX: 0.85, sign: 'KIOSCO', warmLight: false, px: 384
  });
  // cartel luminoso
  const sg = new THREE.Group(); sg.position.set(X - 4.2, world.heightAt(X - 4.2, Z + 5.4), Z + 5.4); sg.rotation.y = 0.18; world.scene.add(sg);
  addCyl(sg, 0.12, 0.17, 6.2, 6, steel, 0, 3.1, 0);
  addBox(sg, 2.7, 1.05, 0.18, dark, 0, 6.0, 0.08);
  addPlate(sg, 'GAS', 0, 6.12, 0.185, { w: 2.5, h: 0.82, bg: '#28251d', fg: '#f0c56d', pxW: 512, pxH: 160, size: 116 });
  for (const sx of [-0.9, 0.9]) addBox(sg, 0.14, 0.16, 0.16, std(0xffc15e, { emissive: 0xff9c3e, emissiveIntensity: 1.7 }), sx, 5.52, 0.15, 0, 0, 0, false);
  world.addCircleCollider(X - 4.2, Z + 5.4, 0.2);
  makeCar(world, X + 5.9, Z - 5.1, 1.34, { color: 0x6a4c3c });
  makeBanner(world, X + 5.2, Z + 2.3, -0.2, 0x8e2f27);
  makeCrate(world, 46.1, 40.3, { rot: 0.25, label: 'Caja de la estación', sector: 'gas', color: 0x75573b });
  makeCrate(world, 37.8, 42.9, { rot: -0.2, label: 'Caja de la estación', sector: 'gas', color: 0x6d533a });
  makeBarrel(world, 35.1, 35.7, { color: 0x7d4c34 }); makeBarrel(world, 35.9, 35.4, { color: 0x59584b });
  makeBarrel(world, 46.6, 37.4, { color: 0x7d4c34 });
  makeDeadTree(world, 33.2, 43.5, 1.0, 52); makeDeadTree(world, 50.2, 32.4, 1.1, 53);
  makeRock(world, 34.0, 31.5, 0.8, 54, 0x7b7362);
  world.enemySpawns.push({ x: X - 1.7, z: Z - 1.0, homeYaw: 0.3, kind: 'raider', camp: 'gas', hp: 62 });
  world.enemySpawns.push({ x: X + 3.2, z: Z + 1.4, homeYaw: -0.5, kind: 'raider', camp: 'gas', hp: 58 });
  world.enemySpawns.push({ x: X - 4.2, z: Z - 4.4, homeYaw: 0.9, kind: 'raider', camp: 'gas', hp: 70 });
}

function makeRuin(world, o) {
  const { x, z, w, d, h = 3.6, rot = 0.08, color = 0x99917e, color2 = 0x898170, second = false } = o;
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const c1 = std(color, { rough: 1 }), c2 = std(color2, { rough: 1 }), dark = std(0x3e3a32, { rough: 1, metal: 0.15 }), rebar = std(0x5a4638, { rough: 0.8, metal: 0.25 });
  const rng = mulberry32(Math.floor(x * 13 + z * 7 + 900));
  const toWorld = (lx, lz) => [x + lx * Math.cos(rot) + lz * Math.sin(rot), z - lx * Math.sin(rot) + lz * Math.cos(rot)];
  addBox(g, w + 0.7, 0.14, d + 0.7, dark, 0, 0.07, 0);
  const piece = (lx, lz, len, ph, alongX, mat, topRubble = true) => {
    addBox(g, alongX ? len : 0.3, ph, alongX ? 0.3 : len, mat, lx, 0.14 + ph / 2, lz);
    // ladrillos superiores irregulares
    if (topRubble) {
      const n = Math.max(1, Math.floor(len / 1.0));
      for (let i = 0; i < n; i++) {
        if (rng() < 0.28) continue;
        const off = -len / 2 + (i + 0.5) * (len / n), bh = 0.2 + rng() * 0.42;
        addBox(g, alongX ? len / n * 0.8 : 0.3, bh, alongX ? 0.3 : len / n * 0.8, rng() < 0.5 ? c1 : c2,
          alongX ? lx + off : lx, 0.14 + ph + bh / 2, alongX ? lz : lz + off);
      }
      for (let i = 0; i < 2; i++) addCyl(g, 0.022, 0.022, 0.5 + rng() * 0.5, 4, rebar, lx + (alongX ? (rng() - 0.5) * len : 0), 0.14 + ph + 0.35, lz + (alongX ? 0 : (rng() - 0.5) * len), (rng() - 0.5) * 0.5, 0, (rng() - 0.5) * 0.6);
    }
    const [wx, wz] = toWorld(lx, lz);
    world.addBoxCollider(wx, wz, alongX ? len / 2 : 0.18, alongX ? 0.18 : len / 2, rot);
  };
  // pared trasera
  const b1 = w * 0.34, b2 = w * 0.34, b3 = w - b1 - b2;
  piece(-w / 2 + b1 / 2, -d / 2, b1, h * 0.86, true, c1);
  piece(-w / 2 + b1 + b2 / 2, -d / 2, b2, h, true, c2);
  piece(w / 2 - b3 / 2, -d / 2, b3, h * 0.6, true, c1);
  // laterales
  piece(-w / 2, -d / 4, d / 2, h * 0.94, false, c2);
  piece(-w / 2, d / 4, d / 2, h * 0.56, false, c1);
  piece(w / 2, -d / 4, d / 2, h * 0.78, false, c1);
  piece(w / 2, d / 4, d / 2, h * 0.42, false, c2);
  // frente con hueco de puerta
  const door = 1.9, side = (w - door) / 2;
  piece(-w / 2 + side / 2, d / 2, side, h * 0.8, true, c1);
  piece(w / 2 - side / 2, d / 2, side, h * 0.47, true, c2);
  addBox(g, door + 0.4, 0.32, 0.34, c2, 0, 0.14 + 2.62, d / 2);
  // escombros y ventanas tapiadas
  for (let i = 0; i < 5; i++) {
    const rx = (rng() - 0.5) * (w - 1.2), rz = (rng() - 0.5) * (d - 1.2);
    if (Math.abs(rx) < 0.9 && rz > 0) continue;
    addBox(g, 0.4 + rng() * 0.6, 0.22 + rng() * 0.3, 0.35 + rng() * 0.5, rng() < 0.5 ? c1 : c2, rx, 0.22, rz, 0, rng() * 3, rng() * 0.4);
  }
  addBox(g, 1.05, 0.95, 0.1, std(0x4d4538, { rough: 1 }), -w * 0.2, 2.05, -d / 2 + 0.21);
  for (let i = 0; i < 3; i++) addBox(g, 1.16, 0.09, 0.09, rebar, -w * 0.2, 1.78 + i * 0.28, -d / 2 + 0.29, 0, 0, (i - 1) * 0.3);
  if (second) {
    addBox(g, w * 0.54, 0.18, d * 0.56, c2, -w * 0.2, h * 0.53, -d * 0.18);
    addBox(g, 0.28, h * 0.5, 0.3, c1, w * 0.2, h * 0.3, d * 0.16);
    addBox(g, w * 0.36, 0.26, 0.28, c2, -w * 0.2, h * 0.78, -d * 0.45);
  }
  world.shootBlockers.push(g);
  return g;
}

export function buildRuins(world) {
  const X = -46, Z = -42;
  makeDirtPatch(world, X, Z, 19, 0x6f6857);
  makeDirtPatch(world, X, Z, 7.0, 0x615c51);
  makeRuin(world, { x: -52.0, z: -46.4, w: 6.6, d: 5.4, h: 3.8, rot: 0.08, color: 0x9a927e, color2: 0x898170 });
  makeRuin(world, { x: -39.8, z: -48.0, w: 7.0, d: 5.4, h: 4.9, rot: -0.1, color: 0x928c7b, color2: 0x817a6a, second: true });
  makeRuin(world, { x: -52.6, z: -35.8, w: 6.0, d: 5.0, h: 3.3, rot: 0.18, color: 0x99917d, color2: 0x8c8471 });
  makeCar(world, -47.2, -43.0, 0.8, { color: 0x6e5c48 });
  makeCampfire(world, -43.3, -41.0, { intensity: 34 });
  makeCrate(world, -49.4, -44.9, { rot: 0.2, label: 'Caja del viejo pueblo', sector: 'ruins', color: 0x6e563d, guaranteed: 'good' });
  makeCrate(world, -41.2, -45.3, { rot: -0.35, label: 'Caja del viejo pueblo', sector: 'ruins', color: 0x735a40 });
  makeCrate(world, -57.6, -34.9, { rot: 0.4, label: 'Caja saqueada', sector: 'ruins', color: 0x65523d });
  makeBarrel(world, -49.8, -40.2, { color: 0x6f5139, tilt: 0.15 }); makeBarrel(world, -49.1, -40.5, { color: 0x5a5849 });
  makeBanner(world, -45.0, -38.2, 0.5, 0x7c2e28);
  // farola caída
  const lampG = new THREE.Group(); lampG.position.set(-48.9, world.heightAt(-48.9, -39.2), -39.2); lampG.rotation.z = 1.12; lampG.rotation.y = 0.6; world.scene.add(lampG);
  addCyl(lampG, 0.08, 0.12, 5.2, 6, std(0x4a4e48, { rough: 0.6, metal: 0.4 }), 0, 2.6, 0);
  addBox(lampG, 1.3, 0.08, 0.1, std(0x4a4e48, { rough: 0.6, metal: 0.4 }), 0.55, 5.2, 0);
  addBox(lampG, 0.46, 0.14, 0.24, std(0x6d6d62, { rough: 0.6, metal: 0.3 }), 1.15, 5.12, 0);
  makeDeadTree(world, -57.2, -41.2, 1.25, 61); makeDeadTree(world, -35.0, -50.2, 1.0, 62); makeDeadTree(world, -37.6, -33.8, 0.9, 63);
  makeRock(world, -43.6, -51.0, 1.0, 64, 0x77705f); makeRock(world, -57.0, -29.8, 0.75, 65, 0x807866);
  world.enemySpawns.push({ x: -50.2, z: -41.2, homeYaw: 0.8, kind: 'raider', camp: 'ruins', hp: 62 });
  world.enemySpawns.push({ x: -43.6, z: -44.9, homeYaw: -0.4, kind: 'raider', camp: 'ruins', hp: 66 });
  world.enemySpawns.push({ x: -45.6, z: -38.3, homeYaw: 0.2, kind: 'raider', camp: 'ruins', hp: 58 });
}

export function buildCrater(world) {
  const X = 62, Z = 8;
  makeDirtPatch(world, X, Z, 14.0, 0x5f604c);
  const y0 = world.heightAt(X, Z);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(6.4, 22), new THREE.MeshBasicMaterial({ color: 0x66b53e, transparent: true, opacity: 0.9, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(X, y0 + 0.08, Z); world.scene.add(pool);
  const pool2 = new THREE.Mesh(new THREE.CircleGeometry(4.5, 18), new THREE.MeshBasicMaterial({ color: 0xa9e95e, transparent: true, opacity: 0.55, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  pool2.rotation.x = -Math.PI / 2; pool2.position.set(X, y0 + 0.095, Z); world.scene.add(pool2);
  const bubbleMat = new THREE.MeshBasicMaterial({ color: 0xcaf58a, transparent: true, opacity: 0.75, toneMapped: false });
  const bubbles = [];
  const rng = mulberry32(707);
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22 + rng() * 0.3, 6, 5), bubbleMat);
    const a = rng() * 6.28, r = rng() * 4.6;
    b.position.set(X + Math.cos(a) * r, y0 + 0.15, Z + Math.sin(a) * r);
    b.userData = { base: b.position.y, phase: rng() * 6, r: 0.16 + rng() * 0.22 };
    world.scene.add(b); bubbles.push(b);
  }
  const light = new THREE.PointLight(0x8ee05a, 46, 26, 2); light.position.set(X, y0 + 2.4, Z); world.scene.add(light);
  world.animated.push((t) => {
    light.intensity = 42 + 8 * Math.sin(t * 2.1);
    for (const b of bubbles) { const k = (Math.sin(t * 1.3 + b.userData.phase) + 1) / 2; b.position.y = b.userData.base + k * 0.55; b.scale.setScalar(0.7 + k * 0.5); }
    pool2.material.opacity = 0.46 + 0.12 * Math.sin(t * 1.7);
  });
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2 + rng() * 0.2, r = 6.9 + rng() * 1.4;
    makeRock(world, X + Math.cos(a) * r, Z + Math.sin(a) * r, 0.55 + rng() * 0.6, 80 + i, i % 3 === 0 ? 0x6f7657 : 0x77705f);
  }
  makeBarrel(world, X - 5.7, Z + 5.3, { toxic: true, color: 0x6c6a45 });
  makeBarrel(world, X - 6.5, Z + 4.4, { toxic: false, color: 0x6c6a45, tilt: 0.12 });
  makeBarrel(world, X + 6.2, Z - 5.6, { toxic: true, color: 0x6a6542 });
  makeDeadTree(world, X - 9.2, Z - 3.2, 1.0, 71); makeDeadTree(world, X + 9.8, Z + 5.2, 1.15, 72);
  // cartel de peligro
  const sg = new THREE.Group(); sg.position.set(X - 7.0, world.heightAt(X - 7.0, Z + 7.2), Z + 7.2); sg.rotation.y = -0.72; world.scene.add(sg);
  addCyl(sg, 0.07, 0.1, 2.6, 6, std(0x4b3b2d, { rough: 1 }), -0.95, 1.3, 0); addCyl(sg, 0.07, 0.1, 2.6, 6, std(0x4b3b2d, { rough: 1 }), 0.95, 1.3, 0);
  addPlate(sg, 'PELIGRO', 0, 2.25, 0.06, { w: 2.2, h: 0.62, bg: '#a88d3c', fg: '#26231b', pxW: 512, pxH: 140, size: 80 });
  addPlate(sg, 'CRÁTER CENIZA', 0, 1.5, 0.06, { w: 2.2, h: 0.5, bg: '#2b2a21', fg: '#d6c388', pxW: 512, pxH: 120, size: 54 });
  world.addBoxCollider(X - 7.0, Z + 7.2, 1.1, 0.12, -0.72);
  world.addCircleCollider(X, Z, 6.2); // el charco tóxico no se puede cruzar
  world.crater = { x: X, z: Z, r: 14, poolR: 6.4 };
  world.enemySpawns.push({ x: X - 8.5, z: Z - 3.5, homeYaw: 1.2, kind: 'hound', camp: 'crater', hp: 38 });
  world.enemySpawns.push({ x: X + 7.5, z: Z + 7.2, homeYaw: -2.2, kind: 'hound', camp: 'crater', hp: 38 });
  world.enemySpawns.push({ x: X - 8.0, z: Z + 5.0, homeYaw: 2.3, kind: 'raider', camp: 'crater', hp: 54 });
}
