// ASHLINE — asentamiento Rustwood, molinos, mesas lejanas
import { THREE, std, glow, addBox, addCyl, addPlate, beam } from './kit.js';
import { mulberry32 } from './config.js';
import { makeShack, makeRadioTower } from './buildings.js';
import { makeCrate, makeCampfire, makeTent, makeFenceRun, makeWindmill, makeFlag, makeBarrel, makePowerPole, makeWire, makeDirtPatch, makeDeadTree, makeRock } from './props.js';

export function makeWorkbench(world, x, z, rot = 0.12) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); g.rotation.y = rot; world.scene.add(g);
  const wood = std(0x8a6845, { rough: 0.92 }), dark = std(0x4a3527, { rough: 0.95 }), metal = std(0x565850, { rough: 0.5, metal: 0.45 });
  const rust = std(0x8e5a3d, { rough: 0.75, metal: 0.2 }), lamp = std(0xffc15e, { emissive: 0xffa03e, emissiveIntensity: 1.8, rough: 0.4 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addBox(g, 0.13, 0.95, 0.13, dark, sx * 1.22, 0.48, sz * 0.38);
  addBox(g, 2.8, 0.15, 1.05, wood, 0, 1.0, 0);
  addBox(g, 2.55, 0.07, 0.82, dark, 0, 0.35, 0);
  addBox(g, 2.8, 0.08, 0.1, metal, 0, 0.98, 0.5);
  addBox(g, 2.8, 1.35, 0.09, std(0x514a3c, { rough: 0.95 }), 0, 1.68, -0.47);
  // herramientas colgadas
  addBox(g, 0.08, 0.8, 0.06, metal, -0.95, 1.65, -0.41, 0, 0, 0.2);
  addBox(g, 0.32, 0.16, 0.07, metal, -1.08, 2.02, -0.41, 0, 0, 0.2);
  addBox(g, 0.06, 0.62, 0.06, metal, -0.35, 1.62, -0.41);
  addBox(g, 0.26, 0.26, 0.07, rust, -0.35, 1.94, -0.41);
  addBox(g, 0.5, 0.08, 0.06, metal, 0.45, 1.88, -0.41);
  addBox(g, 0.08, 0.5, 0.06, metal, 0.28, 1.66, -0.41, 0, 0, -0.2);
  addBox(g, 0.08, 0.5, 0.06, metal, 0.62, 1.66, -0.41, 0, 0, 0.2);
  addBox(g, 1.15, 0.7, 0.05, std(0xcabf9d, { rough: 1 }), 0.95, 1.68, -0.41);
  for (let i = 0; i < 3; i++) addBox(g, 0.9 - i * 0.15, 0.025, 0.04, std(0x577480, { rough: 0.8 }), 0.95, 1.86 - i * 0.2, -0.375);
  // mesa: tornillo, cajas, herramientas
  addBox(g, 0.34, 0.32, 0.42, metal, -0.9, 1.24, 0.1);
  addBox(g, 0.5, 0.1, 0.12, metal, -0.9, 1.3, 0.36); addCyl(g, 0.035, 0.035, 0.45, 6, metal, -0.9, 1.38, 0.48, 0, 0, Math.PI / 2);
  addBox(g, 0.72, 0.3, 0.42, std(0x4f5f4e, { rough: 0.7, metal: 0.2 }), -0.15, 1.22, 0.15);
  addBox(g, 0.34, 0.2, 0.3, rust, 0.42, 1.18, 0.2); addBox(g, 0.2, 0.16, 0.22, std(0xb5843c, { rough: 0.7, metal: 0.2 }), 0.78, 1.16, 0.05);
  addBox(g, 0.05, 0.05, 0.62, metal, 1.12, 1.1, 0.02, 0, 0.25, 0); addBox(g, 0.2, 0.1, 0.06, dark, 1.2, 1.1, 0.3, 0, 0.25, 0);
  addBox(g, 0.14, 0.07, 0.05, std(0xcabf9d, { rough: 1 }), -0.28, 1.1, 0.36, 0, 0.4, 0);
  // lámpara de taller
  addCyl(g, 0.04, 0.05, 1.5, 6, metal, 1.05, 1.82, -0.35);
  addBox(g, 0.06, 0.06, 0.6, metal, 1.05, 2.56, -0.08);
  addBox(g, 0.3, 0.09, 0.3, metal, 1.05, 2.48, 0.22);
  addBox(g, 0.22, 0.2, 0.22, lamp, 1.05, 2.33, 0.22, 0, 0, 0, false);
  const l = new THREE.PointLight(0xffb35c, 22, 10, 2); l.position.set(1.05, 2.2, 0.3); g.add(l);
  world.addBoxCollider(x, z, 1.42, 0.56, rot);
  world.shootBlockers.push(g);
  return g;
}

export function buildSettlement(world) {
  makeDirtPatch(world, 0, 2, 25, 0x766c55);
  makeDirtPatch(world, 2.6, 3.2, 5.2, 0x6d6350);

  // Taller principal
  makeShack(world, {
    x: -7.3, z: -5.4, w: 8.6, d: 5.8, h: 3.1, rot: 0.12, wall: 0x7b5d43, wall2: 0x8f6f4e,
    roof: 0x824d38, roof2: 0x633e2f, doorX: -1.7, windowX: 1.65, sign: 'TALLER 04', signSub: 'REPARACIONES · CHATARRA', warmLight: true
  });
  // Almacén
  makeShack(world, {
    x: -18.2, z: 2.2, w: 4.8, d: 4.0, h: 2.65, rot: 0.55, wall: 0x746a54, wall2: 0x857960,
    roof: 0x6b4a39, roof2: 0x543a30, trim: 0x393026, doorX: -0.7, windowX: 0.95, sign: 'ALMACÉN', px: 384
  });
  // Puesto de trabajo
  makeWorkbench(world, -4.0, 0.6, 0.12);
  world.workbench = { x: -4.0, z: 0.6 };
  addPlate(world.scene, 'TALLER DE ARMAS', -4.0, world.heightAt(-4.0, 0.6) + 2.95, 0.45, { w: 2.1, h: 0.4, bg: '#221f19', fg: '#e0ba6c', size: 54 });
  // Hoguera central
  makeCampfire(world, 3.0, 3.4, { intensity: 42 });
  world.campfire = { x: 3.0, z: 3.4 };
  // Tienda de campaña
  makeTent(world, 9.6, 1.0, -0.42, { a: 0xc2ae85, b: 0x984f38, roll: 0x44736d });
  // Torre de agua
  makeWaterTower(world, 11.2, -6.8);
  // Cercas de chatarra
  makeFenceRun(world, [[-13, 3], [-13, -5], [-11.5, -11.5]], { gaps: 0.22, seed: 11 });
  makeFenceRun(world, [[15.6, 5.5], [16, -2], [15.4, -9]], { gaps: 0.3, seed: 23 });
  makeFenceRun(world, [[-10, 13], [-16, 11]], { gaps: 0.2, seed: 37 });
  // Molino, bandera, barriles
  makeWindmill(world, 17.0, 5.2, 1.05);
  makeFlag(world, 6.6, 8.8, 0x3f6f68);
  makeBarrel(world, -6.7, 1.2); makeBarrel(world, -7.25, 1.45, { color: 0x5b6455 }); makeBarrel(world, 14.1, -3.4); makeBarrel(world, 14.55, -4.15, { color: 0x71533c, tilt: 0.1 });
  makeBarrel(world, -14.2, -0.4, { color: 0x6b5a42 });
  // Cajas registrables
  makeCrate(world, -2.8, 5.1, { guaranteed: 'good', label: 'Caja de suministros', rot: 0.15 });
  makeCrate(world, 7.4, 5.6, { label: 'Caja de la tienda', rot: -0.35, guaranteed: 'mixed' });
  makeCrate(world, 13.4, 0.3, { label: 'Caja del molino', rot: 0.5 });

  // Árboles y rocas junto al puesto
  makeDeadTree(world, -11.5, 9.6, 1.05, 3); makeDeadTree(world, 15.2, 11.8, 0.9, 7); makeDeadTree(world, -19.5, -7.5, 1.2, 9);
  makeRock(world, 14.6, 8.2, 0.7, 12, 0x7d7464); makeRock(world, -14.0, 12.5, 0.55, 16, 0x746b5d);
  world.npcSpawns = { mara: { x: 5.1, z: 5.8 }, dog: { x: 1.9, z: 11.1 } };

  // Postes y cables hacia el repetidor
  const poles = [[-4.6, 7.5], [-7.4, -6.0], [1.2, -19.5], [9.8, -32.8], [19.5, -44.5]];
  const tops = [];
  for (const [px, pz] of poles) {
    makePowerPole(world, px, pz, 0.95);
    const y = world.heightAt(px, pz);
    for (const off of [-0.72, 0.72]) tops.push({ x: px + Math.cos(0.95) * off, y: y + 7.25, z: pz - Math.sin(0.95) * off, pair: off < 0 ? 0 : 1 });
  }
  for (let i = 0; i < poles.length - 1; i++) for (let k = 0; k < 2; k++) makeWire(world, tops[i * 2 + k], tops[(i + 1) * 2 + k], 0.95);
  return world;
}

function makeWaterTower(world, x, z) {
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); world.scene.add(g);
  const wood = std(0x544132, { rough: 1 }), tank = std(0x7f654d, { rough: 0.78, metal: 0.16 }), band = std(0x47463f, { rough: 0.55, metal: 0.4 });
  const rust = std(0x8d563b, { rough: 0.82, metal: 0.12 }), roof = std(0x6c4836, { rough: 0.85, metal: 0.1 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    beam(g, new THREE.Vector3(sx * 1.35, 0, sz * 1.35), new THREE.Vector3(sx * 1.0, 5.6, sz * 1.0), 0.1, wood, 6);
    world.addCircleCollider(x + sx * 1.3, z + sz * 1.3, 0.24);
  }
  beam(g, new THREE.Vector3(-1.3, 0.45, -1.3), new THREE.Vector3(1.15, 5.2, 1.15), 0.055, wood, 5);
  beam(g, new THREE.Vector3(1.3, 0.45, -1.3), new THREE.Vector3(-1.15, 5.2, 1.15), 0.055, wood, 5);
  addBox(g, 2.9, 0.16, 2.9, wood, 0, 3.0, 0);
  addBox(g, 2.5, 0.14, 2.5, wood, 0, 5.55, 0);
  for (const sx of [-1, 1]) addBox(g, 0.06, 0.7, 2.2, wood, sx * 1.45, 3.4, 0);
  addCyl(g, 2.0, 2.05, 2.9, 12, tank, 0, 7.15, 0);
  for (const y of [5.95, 6.8, 7.65, 8.45]) addCyl(g, 2.08, 2.08, 0.11, 12, band, 0, y, 0);
  addCyl(g, 0.24, 2.2, 1.05, 12, roof, 0, 9.12, 0);
  addCyl(g, 0.07, 0.09, 0.75, 6, band, 0, 9.95, 0);
  addCyl(g, 0.08, 0.08, 3.4, 6, band, -1.95, 5.3, 0.55, 0, 0, 0.15);
  addBox(g, 0.45, 0.3, 0.45, rust, -2.12, 3.55, 0.55);
  addCyl(g, 0.055, 0.055, 3.6, 6, band, 1.32, 2.9, 1.15, 0.42, 0, -0.2);
  addPlate(g, 'AGUA', 0, 6.8, 2.075, { w: 1.05, h: 0.4, bg: '#26302e', fg: '#d9c48c', pxW: 256, pxH: 96, size: 54 });
  world.shootBlockers.push(g);
}

export function makeMesaRing(world) {
  const rng = mulberry32(777);
  const cols = [0x995f40, 0x875139, 0xa76b46, 0x754835, 0xb27850];
  const mats = cols.map(c => std(c, { rough: 1 }));
  const count = 26;
  for (let i = 0; i < count; i++) {
    if (i === 3 || i === 14) continue; // huecos para ver el horizonte
    const a = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.12;
    const rad = 109 + rng() * 20, r = 6.5 + rng() * 7.5, h = 12 + rng() * 13;
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const g = new THREE.Group(); g.position.set(x, heightAtLocal(world, x, z) - 0.6, z); g.rotation.y = rng() * 6; world.scene.add(g);
    addCyl(g, r * 0.78, r, h * 0.52, 7, mats[i % mats.length], 0, h * 0.26, 0, 0, 0, 0, false);
    addCyl(g, r * 0.58, r * 0.77, h * 0.34, 6, mats[(i + 1) % mats.length], r * 0.04, h * 0.52 + h * 0.15, -r * 0.03, 0, 0.3, 0, false);
    addCyl(g, r * 0.36, r * 0.56, h * 0.24, 5, mats[(i + 2) % mats.length], -r * 0.05, h * 0.76 + h * 0.08, r * 0.04, 0, 0.7, 0, false);
    for (let k = 0; k < 3; k++) addCyl(g, r * (0.13 + rng() * 0.09), r * 0.22, h * 0.25, 5, mats[(i + k) % mats.length], (rng() - 0.5) * r * 1.3, h * 0.12, (rng() - 0.5) * r * 1.3, 0, rng() * 3, 0, false);
  }
}
function heightAtLocal(world, x, z) { return world.heightAt(x, z); }

export function addSettlementExtras(world) {
  makeRadioTower(world, 26, -46);
}
