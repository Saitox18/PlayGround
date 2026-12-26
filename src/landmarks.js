// ASHLINE — ensamblaje del mundo: asentamiento, sitios, dispersión y horizontes
import { THREE, std, addCyl } from './kit.js';
import { FLATS, ROAD_PATHS, mulberry32 } from './config.js';
import { makeDeadTree, makeRock, makeCar, makeCrate, makeBus, makeBarrel } from './props.js';
import { buildSettlement, makeMesaRing, addSettlementExtras } from './settlement.js';
import { buildCamp, buildGasStation, buildRuins, buildCrater } from './sites.js';

function distToRoad(x, z) {
  let best = 1e9;
  for (const pts of ROAD_PATHS) for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
    const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - (ax + dx * t), z - (az + dz * t)));
  }
  return best;
}
function flatClearance(x, z) {
  let best = 1e9;
  for (const f of FLATS) best = Math.min(best, Math.hypot(x - f.x, z - f.z) - f.r);
  return best;
}
function makeDryBush(world, x, z, seed) {
  const rng = mulberry32(seed * 131 + 7), mats = [std(0x7d6b46, { rough: 1 }), std(0x6b603d, { rough: 1 }), std(0x8b7448, { rough: 1 })];
  const g = new THREE.Group(); g.position.set(x, world.heightAt(x, z), z); world.scene.add(g);
  const n = 3 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const len = 0.35 + rng() * 0.45, a = rng() * 0.7 - 0.35, b = rng() * 6.28;
    addCyl(g, 0.012, 0.045, len, 4, mats[i % mats.length], Math.cos(b) * 0.12, len * 0.46, Math.sin(b) * 0.12, a, b, a * 0.8, false);
  }
}

export function buildScatter(world) {
  const rng = mulberry32(1337);
  // árboles muertos
  let placed = 0, tries = 0;
  while (placed < 38 && tries < 500) {
    tries++;
    const x = (rng() - 0.5) * 178, z = (rng() - 0.5) * 178, r = Math.hypot(x, z);
    if (r < 20 || r > 88 || flatClearance(x, z) < 2.2 || distToRoad(x, z) < 5.2) continue;
    makeDeadTree(world, x, z, 0.78 + rng() * 0.6, 100 + placed * 3); placed++;
  }
  // rocas
  placed = 0; tries = 0;
  while (placed < 64 && tries < 600) {
    tries++;
    const x = (rng() - 0.5) * 180, z = (rng() - 0.5) * 180, r = Math.hypot(x, z);
    if (r < 16 || r > 89 || flatClearance(x, z) < 0.9 || distToRoad(x, z) < 4.0) continue;
    const size = 0.35 + rng() * 1.15;
    makeRock(world, x, z, size, 300 + placed, rng() < 0.33 ? 0x7c7361 : (rng() < 0.5 ? 0x6f6a5c : 0x887b66)); placed++;
  }
  // arbustos secos
  placed = 0; tries = 0;
  while (placed < 60 && tries < 600) {
    tries++;
    const x = (rng() - 0.5) * 180, z = (rng() - 0.5) * 180, r = Math.hypot(x, z);
    if (r < 16 || r > 89 || flatClearance(x, z) < 1.2 || distToRoad(x, z) < 3.6) continue;
    makeDryBush(world, x, z, placed + 1); placed++;
  }
  // vehículos y hallazgos junto a las rutas
  makeBus(world, 12.4, -24.5, -0.55, { color: 0x7c7a5e });
  makeCrate(world, 15.2, -26.2, { rot: 0.4, label: 'Caja del autobús', sector: 'rustwood', color: 0x70573d });
  makeBarrel(world, 10.0, -26.6, { color: 0x74533a });
  makeCar(world, -24.95, 21.05, -0.785, { color: 0x6b5a45 });
  makeCrate(world, -26.9, 23.2, { rot: -0.2, label: 'Caja del caminante', sector: 'rustwood', color: 0x6f563c });
  makeCar(world, 24.9, 25.1, 0.75, { color: 0x5e6255 });
  makeCrate(world, 26.5, 23.3, { rot: 0.3, label: 'Caja del caminante', sector: 'rustwood', color: 0x6a543d });
  makeDeadTree(world, -27.6, 24.6, 0.9, 411);
  makeDeadTree(world, 27.4, 24.2, 0.85, 412);
}

export function buildAllProps(world) {
  world.enemySpawns = [];
  buildSettlement(world);
  addSettlementExtras(world);
  buildCamp(world);
  buildGasStation(world);
  buildRuins(world);
  buildCrater(world);
  // guardias del repetidor
  world.enemySpawns.push({ x: 23.2, z: -41.3, homeYaw: 0.4, kind: 'raider', camp: 'tower', hp: 68 });
  world.enemySpawns.push({ x: 29.4, z: -41.0, homeYaw: -0.6, kind: 'raider', camp: 'tower', hp: 72 });
  buildScatter(world);
  makeMesaRing(world);
  return world;
}
