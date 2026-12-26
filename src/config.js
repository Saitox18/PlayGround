// ASHLINE — datos de juego y utilidades puras
export const WORLD_RADIUS = 92;
export const EYE_HEIGHT = 1.68;
export const SPAWN = { x: 0, z: 15.2, yaw: 0 };
export const CRATER = { x: 62, z: 8, r: 11 };

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export function angleLerp(a, b, t) {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ZONES = [
  { id: 'rustwood', name: 'PUESTO RUSTWOOD', sector: 'SECTOR 04', x: 0, z: 2, r: 27, tag: 'Hogar' },
  { id: 'tower', name: 'REPETIDOR 04', sector: 'SECTOR 06', x: 26, z: -46, r: 16, tag: 'Señal' },
  { id: 'camp', name: 'CAMPAMENTO CUERVO', sector: 'SECTOR 02', x: -44, z: 34, r: 16, tag: 'Peligro' },
  { id: 'gas', name: 'ESTACIÓN SECA', sector: 'SECTOR 03', x: 42, z: 38, r: 16, tag: 'Peligro' },
  { id: 'ruins', name: 'VIEJO PUEBLO', sector: 'SECTOR 05', x: -46, z: -42, r: 19, tag: 'Ruinas' },
  { id: 'crater', name: 'CRÁTER CENIZA', sector: 'SECTOR 07', x: 62, z: 8, r: 13, tag: 'Radiactivo' }
];
export const DEFAULT_ZONE = { id: 'waste', name: 'PÁRAMO DE CENIZA', sector: 'SECTOR 04', tag: 'Yermo' };

export const ROAD_PATHS = [
  [[0, 42], [0, 22], [0, 12], [0, 4], [-4, -7], [5, -18], [14, -31], [26, -42]],
  [[0, 12], [-8, 8], [-22, 14], [-32, 24], [-42, 33]],
  [[0, 12], [8, 8], [22, 18], [32, 28], [41, 37]],
  [[0, 5], [-12, -2], [-26, -14], [-36, -27], [-46, -40]]
];
export const ROAD_WIDTH = 4.2;
export const FLATS = [
  { x: 0, z: 2, r: 31 },
  { x: 26, z: -46, r: 15 },
  { x: -44, z: 34, r: 15 },
  { x: 42, z: 38, r: 15 },
  { x: -46, z: -42, r: 19 },
  { x: 62, z: 8, r: 13 }
];
export const LANDMARKS = [
  { id: 'rustwood', name: 'PUESTO RUSTWOOD', x: 0, z: 2, kind: 'home' },
  { id: 'tower', name: 'REPETIDOR 04', x: 26, z: -46, kind: 'tower' },
  { id: 'camp', name: 'CAMP. CUERVO', x: -44, z: 34, kind: 'danger' },
  { id: 'gas', name: 'ESTACIÓN SECA', x: 42, z: 38, kind: 'danger' },
  { id: 'ruins', name: 'VIEJO PUEBLO', x: -46, z: -42, kind: 'danger' },
  { id: 'crater', name: 'CRÁTER CENIZA', x: 62, z: 8, kind: 'toxic' }
];

export const WEAPONS = [
  {
    id: 'rifle', name: 'Rifle oxidado', short: 'RIFLE', desc: 'Viejo fusil de tubo y madera. Fiable, versátil y con balas de sobra.',
    dmg: 24, rps: 4.6, magSize: 24, spread: 0.014, recoil: 1.0, pellets: 1, reload: 1.55, range: 95, auto: true,
    ammoStart: [24, 72], reserveMax: 192,
    mods: [
      { id: 'sight', name: 'Mira réflex', desc: 'Dispersión −45 %', cost: 2, effects: { spreadMul: 0.55 }, visual: 'sight' },
      { id: 'barrel', name: 'Cañón pulido', desc: '+30 % de daño', cost: 3, effects: { dmgMul: 1.3 }, visual: 'barrel' },
      { id: 'mag', name: 'Cargador extendido', desc: '+12 balas por cargador', cost: 2, effects: { magAdd: 12 }, visual: 'mag' },
      { id: 'stock', name: 'Culata de madera', desc: 'Retroceso −35 %', cost: 2, effects: { recoilMul: 0.65 }, visual: 'stock' }
    ]
  },
  {
    id: 'pistol', name: 'Revólver chatarra', short: 'REVÓLVER', desc: 'Un tambor artesanal y mucha convicción. Cada disparo pesa.',
    dmg: 48, rps: 1.9, magSize: 6, spread: 0.008, recoil: 1.5, pellets: 1, reload: 1.35, range: 80, auto: false,
    ammoStart: [6, 30], reserveMax: 96,
    mods: [
      { id: 'sight', name: 'Punto láser', desc: 'Dispersión −40 %', cost: 2, effects: { spreadMul: 0.6 }, visual: 'sight' },
      { id: 'barrel', name: 'Cañón reforzado', desc: '+35 % de daño', cost: 3, effects: { dmgMul: 1.35 }, visual: 'barrel' },
      { id: 'mag', name: 'Tambor de 8', desc: '+2 balas por carga', cost: 2, effects: { magAdd: 2 }, visual: 'mag' },
      { id: 'stock', name: 'Empuñadura de goma', desc: 'Retroceso −40 %', cost: 2, effects: { recoilMul: 0.6 }, visual: 'stock' }
    ]
  },
  {
    id: 'shotgun', name: 'Escopeta de cañería', short: 'ESCOPETA', desc: 'Dos tubos, pólvora y siete perdigones. Devastadora de cerca.',
    dmg: 11, rps: 1.15, magSize: 2, spread: 0.062, recoil: 2.2, pellets: 7, reload: 1.9, range: 30, auto: false,
    ammoStart: [2, 12], reserveMax: 48,
    mods: [
      { id: 'barrel', name: 'Cañón doble', desc: '+1 perdigón por disparo', cost: 3, effects: { pelletAdd: 1 }, visual: 'barrel' },
      { id: 'stock', name: 'Culata de chapa', desc: 'Retroceso −40 %', cost: 2, effects: { recoilMul: 0.6 }, visual: 'stock' },
      { id: 'sight', name: 'Mira de cinta', desc: 'Dispersión −25 %', cost: 2, effects: { spreadMul: 0.75 }, visual: 'sight' },
      { id: 'mag', name: 'Recámara gemela', desc: '+1 cartucho por carga', cost: 3, effects: { magAdd: 1 }, visual: 'mag' }
    ]
  }
];

export function computeStats(def, mods) {
  let dmg = def.dmg, spread = def.spread, recoil = def.recoil, magSize = def.magSize, pellets = def.pellets;
  for (const mod of def.mods) {
    if (!mods.has(mod.id)) continue;
    const e = mod.effects;
    if (e.dmgMul) dmg *= e.dmgMul;
    if (e.spreadMul) spread *= e.spreadMul;
    if (e.recoilMul) recoil *= e.recoilMul;
    if (e.magAdd) magSize += e.magAdd;
    if (e.pelletAdd) pellets += e.pelletAdd;
  }
  return { ...def, dmg, spread, recoil, magSize, pellets };
}

export const BUILD_ITEMS = [
  { id: 'wall', name: 'Muro de chatarra', cost: 2, desc: 'Panel de chapa ondulada y vigas. Bloquea el paso.' },
  { id: 'bed', name: 'Cama de campaña', cost: 3, desc: 'Colchón, manta y almohada. Sube la moral del puesto.' },
  { id: 'lamp', name: 'Farol de aceite', cost: 3, desc: 'Luz cálida para las noches del yermo.' },
  { id: 'purifier', name: 'Purificador de agua', cost: 5, desc: 'Depósito, filtro y cañería. Agua limpia para todos.' },
  { id: 'watch', name: 'Torre de vigilancia', cost: 7, desc: 'Plataforma elevada con techo y escalera.' }
];

export const DIALOGUES = [
  '¿Alguna vez recuerdas el cielo azul? Yo casi.',
  'El Repetidor 04 lleva años mudo. Si alguien puede despertarlo, eres tú.',
  'No dejes que Chispa se acerque al charco verde del Cráter Ceniza.',
  'Traje latas y cables. Con eso y tus manos, este puesto puede ser un hogar.',
  'Cuando esto acabe, podríamos… quedarnos. Tú y yo. ¿No te gustaría?',
  'Los Cuervos acampan al oeste. No son muchos, pero disparan primero.'
];
export const DOG_LINES = [
  'Chispa mueve la cola y olfatea tus botas.',
  'Chispa señala hacia el horizonte con las orejas erguidas.',
  'Chispa suelta un ladrido corto. Parece contenta de verte.'
];
