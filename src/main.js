// ASHLINE — juego 3D en primera persona: estado, entrada, combate y bucle principal
import * as THREE from '../vendor/three.module.js';
import {
  SPAWN, EYE_HEIGHT, CRATER, ZONES, DEFAULT_ZONE, WEAPONS, BUILD_ITEMS, DIALOGUES, DOG_LINES,
  computeStats, clamp, lerp, damp, WORLD_RADIUS
} from './config.js';
import { initWorld } from './world.js';
import { createBuilt } from './buildings.js';
import { std, glow } from './kit.js';
import { Sparks, Pickups } from './fx.js';
import { createEnemies, createCompanions } from './entities.js';
import { Sfx } from './audio.js';
import { buildGun, disposeGun, getFlashTexture } from './viewmodel.js';
import { UI } from './ui.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.04, 720);
camera.rotation.order = 'YXZ';
scene.add(camera);

const world = initWorld(scene, renderer);
const sfx = new Sfx();
const sparks = new Sparks(scene);
const pickups = new Pickups(scene, world);

const params = new URLSearchParams(location.search);
const isTouch = params.has('touch') || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0);

let elapsed = 0, menuT = 0, last = performance.now();

const player = {
  x: SPAWN.x, z: SPAWN.z, feetY: 0, vy: 0, yaw: SPAWN.yaw, pitch: -0.03, onGround: true,
  hp: 100, maxHp: 100, ap: 100, rad: 8, scrap: 22, meds: 1,
  weapons: WEAPONS.map(def => ({ mods: new Set(), mag: def.magSize, reserve: def.ammoStart[1] })),
  cur: 0, moving: false, sprinting: false, bobPhase: 0, stepT: 0, radius: 0.42, speed: 0
};
player.feetY = world.heightAt(player.x, player.z);

const built = [];
const quest = { stage: 0, complete: false };
const stats = { kills: 0, looted: 0 };
const input = { firing: false, ads: false, dragging: false, lookDX: 0, lookDY: 0 };
const keys = new Set();
const joy = { x: 0, y: 0 };

const G = {
  mode: 'menu', started: false, locked: false, panel: null, buildItem: null,
  reloadT: 0, reloadDur: 1, nextFire: 0, dryFireT: 0, camKick: 0, camKickYaw: 0, shake: 0,
  stats, built, player, camera, crew: null
};

// ---------- entidades ----------
const enemies = createEnemies(world, {
  onAggro: () => {},
  onPlayerHit: (dmg) => applyPlayerDamage(dmg),
  onEnemyShot: (e, from, chance) => {
    const d = Math.hypot(e.x - player.x, e.z - player.z);
    sfx.enemyShot(d);
    sparks.spawn(from.x, from.y, from.z, 0xffc97a, 4, 2.4, 0.14, 1, 0.2);
    if (Math.random() < chance) {
      applyPlayerDamage(6 + Math.random() * 5);
    } else {
      const gh = world.heightAt(player.x, player.z);
      sparks.spawn(player.x + (Math.random() - 0.5) * 2.2, gh + 0.6 + Math.random() * 1.2, player.z + (Math.random() - 0.5) * 2.2, 0xffe0a8, 5, 2.2, 0.28, 5, 0.4);
    }
  },
  onKilled: (e) => {
    stats.kills++;
    sfx.kill();
    const scrap = 1 + Math.floor(Math.random() * 3);
    pickups.drop(e.x, e.z, 'scrap', scrap);
    if (Math.random() < 0.42) pickups.drop(e.x, e.z, 'ammo', 1);
    if (Math.random() < (e.kind === 'hound' ? 0.3 : 0.22)) pickups.drop(e.x, e.z, 'med', 1);
    UI.toast(e.kind === 'hound' ? 'Sabueso mutante abatido' : 'Saqueador Cuervo abatido', '', 1300);
    checkQuest();
  }
});
const companions = createCompanions(world, {
  onDogFind: () => {
    if (G.mode !== 'playing') return;
    player.scrap += 2;
    sfx.pickup();
    UI.dialogue('CHISPA', 'Chispa escarba entre los escombros y te trae chatarra.');
    UI.toast('+2 ⬥ chatarra · Chispa encontró algo', 'good', 2200);
  }
});
const mara = companions.mara, dog = companions.dog;
mara.talked = 0;
G.crew = { mara, dog };

// ---------- vista del arma ----------
const viewRoot = new THREE.Group();
camera.add(viewRoot);
let viewModel = null, muzzleFlash = null, muzzleMats = [];
const view = { recoil: 0, ads: 0, reloadK: 0, switchK: 0, swayX: 0, swayY: 0, bobT: 0, flashT: 0, sprintK: 0 };
const muzzleLight = new THREE.PointLight(0xffb060, 0, 14, 2);
muzzleLight.position.set(0.24, -0.14, -0.95);
camera.add(muzzleLight);

function buildViewModel() {
  if (viewModel) { viewRoot.remove(viewModel.group); disposeGun(viewModel.group); viewModel = null; }
  const def = WEAPONS[player.cur], w = player.weapons[player.cur];
  const gun = buildGun(def.id, w.mods);
  const g = gun.group;
  g.position.copy(gun.basePos); g.rotation.copy(gun.baseRot);
  viewRoot.add(g);

  // fogonazo: dos planos cruzados aditivos
  const fm = new THREE.MeshBasicMaterial({ map: getFlashTexture(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide });
  const flash = new THREE.Group();
  const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), fm);
  const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), fm); p2.rotation.y = Math.PI / 2;
  const p3 = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44), fm); p3.rotation.x = Math.PI / 2;
  flash.add(p1, p2, p3);
  flash.position.set(0, gun.muzzleY, gun.muzzleZ);
  flash.visible = false; flash.renderOrder = 20;
  g.add(flash);
  viewModel = { group: g, basePos: gun.basePos, adsPos: gun.adsPos, baseRot: gun.baseRot };
  muzzleFlash = flash; muzzleMats = [fm];
  muzzleLight.position.set(gun.basePos.x * 0.8, gun.basePos.y + 0.1, gun.muzzleZ - 0.4);
}

function updateViewModel(dt) {
  if (!viewModel) return;
  const g = viewModel.group;
  const playing = G.mode === 'playing';
  const adsOn = playing && input.ads && !G.buildItem && G.reloadT <= 0;
  view.ads = damp(view.ads, adsOn ? 1 : 0, 13, dt);
  view.swayX = damp(view.swayX, clamp(-input.lookDX * 0.0011, -0.05, 0.05), 11, dt);
  view.swayY = damp(view.swayY, clamp(input.lookDY * 0.0011, -0.05, 0.05), 11, dt);
  input.lookDX = 0; input.lookDY = 0;
  view.recoil = damp(view.recoil, 0, 11, dt);
  view.flashT = Math.max(0, view.flashT - dt);
  view.switchK = Math.max(0, view.switchK - dt * 4.2);

  view.bobT += dt * (playing && player.moving ? (player.sprinting ? 13 : 9.2) : 2.0);
  const amp = player.moving && playing ? (player.sprinting ? 1.45 : 1) * (1 - view.ads * 0.75) : 0.24;
  const bx = Math.sin(view.bobT) * 0.012 * amp, by = Math.abs(Math.cos(view.bobT)) * 0.011 * amp;

  const x = lerp(viewModel.basePos.x, viewModel.adsPos.x, view.ads) + bx + view.swayX * (1 - view.ads * 0.7);
  const y = lerp(viewModel.basePos.y, viewModel.adsPos.y, view.ads) - by + view.swayY * (1 - view.ads * 0.7);
  const z = lerp(viewModel.basePos.z, viewModel.adsPos.z, view.ads) + view.recoil * 0.05;
  let rx = viewModel.baseRot.x + view.recoil * 0.085 - view.swayY * 0.9;
  let ry = viewModel.baseRot.y + view.swayX * 1.15;
  let rz = viewModel.baseRot.z;

  view.sprintK = damp(view.sprintK, playing && player.sprinting && player.moving && !input.ads && !G.buildItem ? 1 : 0, 9, dt);
  const sp = view.sprintK;
  const sx = x - sp * 0.05, sy = y - sp * 0.075, sz = z;
  ry += sp * 0.42; rx -= sp * 0.08; rz -= sp * 0.1;

  let reloadK = 0;
  if (G.reloadT > 0 && G.reloadDur > 0) {
    const r = 1 - G.reloadT / G.reloadDur;
    reloadK = Math.sin(Math.min(1, r) * Math.PI);
  }
  const sk = Math.sin(Math.min(1, view.switchK) * Math.PI);
  g.position.set(sx, sy - reloadK * 0.26 - sk * 0.3, sz);
  g.rotation.set(rx - reloadK * 0.55 - sk * 0.45, ry, rz + reloadK * 0.45);

  if (muzzleFlash) {
    muzzleFlash.visible = view.flashT > 0;
    if (muzzleFlash.visible) {
      muzzleFlash.rotation.z += dt * 26;
      muzzleFlash.scale.setScalar(0.8 + Math.random() * 0.55);
    }
  }
  muzzleLight.intensity = view.flashT > 0 ? 20 : 0;
}

// ---------- entrada: teclado, ratón, táctil ----------
function applyLook(dx, dy) {
  const sens = 0.0023 * (input.ads ? 0.72 : 1);
  player.yaw -= dx * sens;
  player.pitch = clamp(player.pitch - dy * sens, -1.42, 1.42);
  input.lookDX += dx; input.lookDY += dy;
}
function requestLock() {
  if (isTouch) return;
  try { const p = canvas.requestPointerLock && canvas.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  G.locked = locked;
  if (!locked && G.mode === 'playing' && !isTouch && G.started) pauseGame();
});

window.addEventListener('keydown', (e) => {
  const code = e.code;
  if (code === 'Tab') e.preventDefault();
  if (e.repeat) { if (code === 'Space') e.preventDefault(); return; }
  if (code === 'Escape') {
    if (G.mode === 'panel') closePanel();
    else if (G.mode === 'playing') { if (G.buildItem) cancelBuild(); else pauseGame(); }
    return;
  }
  if (G.mode === 'menu') { if (code === 'Enter' || code === 'Space') { e.preventDefault(); startGame(); } return; }
  if (G.mode === 'dead') { if (code === 'Enter' || code === 'Space') { e.preventDefault(); respawn(); } return; }
  if (G.mode === 'pause') { if (code === 'Enter' || code === 'KeyP') resumeGame(); return; }
  if (G.mode === 'panel') {
    const map = { KeyM: 'map', KeyB: 'build', KeyT: 'weapons', KeyC: 'crew' };
    if (map[code]) openPanel(map[code]);
    return;
  }
  const panelKey = { KeyM: 'map', KeyB: 'build', KeyT: 'weapons', KeyC: 'crew' }[code];
  if (panelKey) { openPanel(panelKey); return; }
  if (code === 'KeyP') { pauseGame(); return; }
  if (code === 'KeyQ' && G.buildItem) { cancelBuild(); return; }
  if (code === 'KeyE') { if (G.buildItem) placeBuilt(); else interact(); return; }
  if (code === 'KeyR') { if (G.buildItem) cancelBuild(); else startReload(); return; }
  if (code === 'KeyH') { useMed(); return; }
  if (code === 'Digit1' || code === 'Numpad1') { selectWeapon(0); return; }
  if (code === 'Digit2' || code === 'Numpad2') { selectWeapon(1); return; }
  if (code === 'Digit3' || code === 'Numpad3') { selectWeapon(2); return; }
  if (code === 'Space') { e.preventDefault(); if (!G.buildItem) jump(); return; }
  keys.add(code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); input.firing = false; input.ads = false; input.dragging = false; });

canvas.addEventListener('mousedown', (e) => {
  if (G.mode !== 'playing') return;
  if (!G.locked && !isTouch) { input.dragging = true; requestLock(); }
  if (e.button === 0) {
    if (G.buildItem) placeBuilt();
    else { input.firing = true; tryFire(); }
  } else if (e.button === 2) {
    if (G.buildItem) cancelBuild(); else input.ads = true;
  }
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) { input.firing = false; input.dragging = false; }
  if (e.button === 2) input.ads = false;
});
window.addEventListener('mousemove', (e) => {
  if (G.mode !== 'playing' || isTouch) return;
  if (G.locked || input.dragging) applyLook(e.movementX || 0, e.movementY || 0);
});
window.addEventListener('contextmenu', (e) => e.preventDefault());

// mirar arrastrando en pantalla táctil
let lookId = null, lookX = 0, lookY = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'touch' || !isTouch || G.mode !== 'playing') return;
  if (lookId === null) {
    lookId = e.pointerId; lookX = e.clientX; lookY = e.clientY;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch' || e.pointerId !== lookId || G.mode !== 'playing') return;
  const dx = e.clientX - lookX, dy = e.clientY - lookY;
  lookX = e.clientX; lookY = e.clientY;
  applyLook(dx * 1.35, dy * 1.25);
});
const endLook = (e) => { if (e.pointerId === lookId) lookId = null; };
canvas.addEventListener('pointerup', endLook);
canvas.addEventListener('pointercancel', endLook);

// joystick táctil
const joyEl = $('joystick'), knob = $('joyKnob');
let joyId = null;
function joyUpdate(e) {
  const r = joyEl.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const max = r.width * 0.34, len = Math.hypot(dx, dy);
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  knob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  joy.x = dx / max; joy.y = dy / max;
}
joyEl.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopPropagation();
  if (joyId !== null) return;
  joyId = e.pointerId;
  try { joyEl.setPointerCapture(e.pointerId); } catch (err) {}
  joyUpdate(e);
});
joyEl.addEventListener('pointermove', (e) => { if (e.pointerId !== joyId) return; e.preventDefault(); joyUpdate(e); });
const joyEnd = (e) => {
  if (e.pointerId !== joyId) return;
  joyId = null; joy.x = 0; joy.y = 0; knob.style.transform = '';
};
joyEl.addEventListener('pointerup', joyEnd);
joyEl.addEventListener('pointercancel', joyEnd);

function holdBtn(id, onDown, onUp) {
  const b = $(id);
  if (!b) return;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    b.classList.add('down');
    onDown && onDown();
  });
  const up = () => { b.classList.remove('down'); onUp && onUp(); };
  b.addEventListener('pointerup', up);
  b.addEventListener('pointercancel', up);
  b.addEventListener('pointerleave', up);
}
holdBtn('btnFire', () => {
  if (G.mode !== 'playing') return;
  if (G.buildItem) { placeBuilt(); return; }
  input.firing = true; input.touchFire = true; tryFire();
}, () => { input.firing = false; input.touchFire = false; });
holdBtn('btnUse', () => {
  if (G.mode !== 'playing') return;
  if (G.buildItem) placeBuilt(); else interact();
});
holdBtn('btnJump', () => { if (G.mode === 'playing' && !G.buildItem) jump(); });
holdBtn('btnReload', () => {
  if (G.mode !== 'playing') return;
  if (G.buildItem) cancelBuild(); else startReload();
});

// ---------- flujo de juego ----------
function startGame() {
  if (G.started) return;
  sfx.init(); sfx.click();
  G.started = true; G.mode = 'playing';
  player.x = SPAWN.x; player.z = SPAWN.z; player.yaw = SPAWN.yaw; player.pitch = -0.03;
  player.feetY = world.heightAt(player.x, player.z);
  UI.enterGame();
  UI.refreshWeapons();
  updateQuestUI();
  buildViewModel();
  last = performance.now();
  requestLock();
  UI.toast('Bienvenido a Rustwood. Sigue la brújula hasta el Repetidor 04.', '', 4200);
  setTimeout(() => {
    if (G.started && (G.mode === 'playing' || G.mode === 'panel')) {
      UI.dialogue('MARA', 'Despierta, dormilón. El Repetidor 04 sigue mudo… y tú tienes las manos más hábiles del puesto.', 5200);
    }
  }, 3200);
}
function pauseGame() {
  if (G.mode !== 'playing') return;
  cancelBuild(true);
  G.mode = 'pause';
  input.firing = false; input.ads = false; input.dragging = false; keys.clear();
  UI.showPause(true); UI.prompt(null); UI.buildHint(null); lastPromptKey = '';
  if (document.pointerLockElement) document.exitPointerLock();
}
function resumeGame() {
  if (G.mode !== 'pause') return;
  G.mode = 'playing'; UI.showPause(false); last = performance.now();
  sfx.init(); requestLock();
}
function die() {
  if (G.mode === 'dead') return;
  G.mode = 'dead';
  input.firing = false; input.ads = false; input.dragging = false; keys.clear();
  cancelBuild(true); UI.showDeath(true); UI.prompt(null); UI.buildHint(null); lastPromptKey = '';
  sfx.hurt();
  if (document.pointerLockElement) document.exitPointerLock();
}
function respawn() {
  if (G.mode !== 'dead') return;
  player.hp = player.maxHp; player.ap = 100; player.rad = Math.max(8, player.rad - 25);
  player.x = SPAWN.x; player.z = SPAWN.z; player.yaw = SPAWN.yaw; player.pitch = -0.03;
  player.feetY = world.heightAt(player.x, player.z); player.vy = 0; player.onGround = true;
  for (const e of enemies.list) if (e.alive) e.aggro = false;
  G.mode = 'playing'; UI.showDeath(false); last = performance.now();
  sfx.init(); requestLock();
  UI.toast('Te despiertas en Rustwood. El yermo sigue ahí fuera.', '', 3000);
}
function toggleMute() {
  sfx.init(); sfx.muted = !sfx.muted;
  UI.el.muteBtn.classList.toggle('muted', sfx.muted);
  UI.toast(sfx.muted ? 'Sonido silenciado' : 'Sonido activado', '', 1400);
}

function openPanel(type) {
  if (G.mode === 'menu' || G.mode === 'dead' || G.mode === 'pause') return;
  if (G.mode === 'panel' && G.panel === type) { closePanel(); return; }
  cancelBuild(true);
  G.panel = type; G.mode = 'panel';
  input.firing = false; input.ads = false; input.dragging = false; keys.clear();
  UI.prompt(null); lastPromptKey = '';
  UI.openPanel(type, G);
  if (document.pointerLockElement) document.exitPointerLock();
  sfx.init(); sfx.click();
}
function closePanel() {
  if (G.mode !== 'panel') return;
  G.panel = null; G.mode = 'playing';
  UI.closePanel(); last = performance.now();
  sfx.init(); requestLock();
}

function panelAction(action, data) {
  const wi = data.wi !== undefined ? Number(data.wi) : -1;
  if (action === 'build') { startBuild(data.item); return; }
  if (action === 'equip-weapon') { selectWeapon(wi, true); return; }
  if (action === 'toggle-mod') { toggleMod(wi, data.mod); return; }
  if (action === 'mara-talk') { talkMara(true); return; }
  if (action === 'mara-follow') {
    mara.following = !mara.following; sfx.click();
    UI.toast(mara.following ? 'Mara te acompañará a donde vayas.' : 'Mara se queda en el puesto.', '', 1900);
    UI.refreshPanel(G); return;
  }
  if (action === 'mara-romance') { romanceMara(); return; }
  if (action === 'dog-pet') { petDog(true); return; }
  if (action === 'dog-follow') {
    dog.following = !dog.following; sfx.click();
    UI.toast(dog.following ? 'Chispa te sigue a todas partes.' : 'Chispa se queda descansando en el puesto.', '', 1900);
    UI.refreshPanel(G); return;
  }
}

function selectWeapon(i, fromPanel = false) {
  if (i < 0 || i >= WEAPONS.length) return;
  if (i === player.cur) { if (fromPanel) closePanel(); return; }
  player.cur = i;
  G.reloadT = 0; G.reloadDur = 1; G.nextFire = elapsed + 0.4;
  view.switchK = 1;
  buildViewModel();
  UI.refreshWeapons();
  sfx.click();
  if (fromPanel) closePanel();
}

function toggleMod(wi, modId) {
  if (wi < 0 || wi >= WEAPONS.length) return;
  const def = WEAPONS[wi], w = player.weapons[wi];
  const mod = def.mods.find(m => m.id === modId);
  if (!mod || w.mods.has(modId)) return;
  if (player.scrap < mod.cost) { sfx.empty(); UI.toast(`Necesitas ${mod.cost} ⬥ para instalar ${mod.name}.`, 'warn', 2000); return; }
  player.scrap -= mod.cost;
  w.mods.add(modId);
  const st = computeStats(def, w.mods);
  if (mod.effects.magAdd) w.mag = Math.min(st.magSize, w.mag + mod.effects.magAdd);
  sfx.build();
  UI.toast(`${mod.name} instalada en ${def.name}`, 'good', 2200);
  if (wi === player.cur) { buildViewModel(); UI.refreshWeapons(); }
  UI.refreshPanel(G);
}

function useMed() {
  if (G.mode !== 'playing') return;
  if (player.meds <= 0) { sfx.empty(); UI.toast('No te quedan botiquines. Saquea cajas o abate enemigos.', 'warn', 2000); return; }
  if (player.hp >= player.maxHp && player.rad < 6) { UI.toast('No necesitas curarte ahora.', '', 1400); return; }
  player.meds--;
  player.hp = Math.min(player.maxHp, player.hp + 45);
  player.rad = Math.max(0, player.rad - 18);
  sfx.pickup();
  UI.toast('Botiquín usado · +45 salud · −18 radiación', 'good', 2200);
  if (G.panel) UI.refreshPanel(G);
}

function jump() {
  if (!player.onGround || player.ap < 4) return;
  player.vy = 6.4; player.onGround = false; player.ap -= 5;
}

// ---------- construcción ----------
let ghost = null;
const GHOST_RADIUS = { wall: 1.15, bed: 0.85, lamp: 0.45, purifier: 0.95, watch: 1.25 };

function startBuild(itemId) {
  const item = BUILD_ITEMS.find(i => i.id === itemId);
  if (!item) return;
  if (player.scrap < item.cost) { sfx.empty(); UI.toast(`Chatarra insuficiente: necesitas ${item.cost} ⬥.`, 'warn', 2000); return; }
  cancelBuild(true);
  if (G.mode === 'panel') { closePanel(); }
  G.buildItem = item;
  G.mode = 'playing';
  const { group } = createBuilt(item.id);
  const good = new THREE.MeshBasicMaterial({ color: 0x93e08a, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
  const bad = new THREE.MeshBasicMaterial({ color: 0xff6650, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
  const lights = [];
  group.traverse(o => { if (o.isLight) lights.push(o); });
  lights.forEach(l => l.parent && l.parent.remove(l));
  const meshes = [];
  group.traverse(o => { if (o.isMesh) { o.material = good; o.castShadow = false; o.receiveShadow = false; meshes.push(o); } });
  scene.add(group);
  ghost = { group, meshes, good, bad, x: player.x, z: player.z, rot: player.yaw, y: 0, valid: false, radius: GHOST_RADIUS[item.id] || 0.6 };
  lastPromptKey = '';
  sfx.click();
}
function cancelBuild(silent = false) {
  if (!G.buildItem && !ghost) return;
  if (ghost) {
    scene.remove(ghost.group);
    ghost.meshes.forEach(m => m.geometry && m.geometry.dispose());
    ghost.good.dispose(); ghost.bad.dispose();
    ghost = null;
  }
  const had = G.buildItem;
  G.buildItem = null; lastPromptKey = '';
  UI.prompt(null); UI.buildHint(null);
  if (!silent && had) sfx.click();
}
function updateGhost() {
  if (!G.buildItem || !ghost) return;
  const dist = clamp(3.7 + player.pitch * 2.2, 2.1, 4.8);
  const gx = player.x - Math.sin(player.yaw) * dist, gz = player.z - Math.cos(player.yaw) * dist;
  const gy = world.heightAt(gx, gz);
  ghost.x = gx; ghost.z = gz; ghost.y = gy; ghost.rot = player.yaw;
  ghost.group.position.set(gx, gy + 0.01, gz);
  ghost.group.rotation.y = player.yaw;
  const dCr = Math.hypot(gx - CRATER.x, gz - CRATER.z);
  const ok = world.spotFree(gx, gz, ghost.radius)
    && Math.hypot(gx, gz) < WORLD_RADIUS - 4
    && dCr > CRATER.r - 3
    && Math.hypot(gx - player.x, gz - player.z) > ghost.radius + 0.5;
  if (ghost.valid !== ok) {
    ghost.valid = ok;
    for (const m of ghost.meshes) m.material = ok ? ghost.good : ghost.bad;
  }
}
function placeBuilt() {
  if (!G.buildItem || !ghost) return;
  const item = G.buildItem;
  if (!ghost.valid) { sfx.empty(); UI.toast('No hay espacio suficiente aquí.', 'warn', 1500); return; }
  if (player.scrap < item.cost) { sfx.empty(); UI.toast('Chatarra insuficiente.', 'warn', 1500); cancelBuild(true); return; }
  const { x, z, rot } = ghost, gy = world.heightAt(x, z);
  player.scrap -= item.cost;
  const { group, info } = createBuilt(item.id);
  group.position.set(x, gy, z); group.rotation.y = rot;
  scene.add(group);
  let col;
  if (info.collider.type === 'box') col = world.addBoxCollider(x, z, info.collider.hw, info.collider.hd, rot);
  else col = world.addCircleCollider(x, z, info.collider.r);
  world.shootBlockers.push(group);
  built.push({ type: item.id, x, z, rot, group, collider: col, name: item.name });
  sfx.build();
  sparks.spawn(x, gy + 0.35, z, 0xdcc493, 16, 3.2, 0.55, 4, 0.85);
  G.shake = Math.max(G.shake, 0.2);
  UI.toast(`${item.name} construido · −${item.cost} ⬥`, 'good', 2200);
  if (built.length === 1) { UI.dialogue('MARA', 'No está nada mal. Con unas cuantas piezas más esto parecerá un hogar.', 4200); mara.affinity = Math.min(100, mara.affinity + 4); }
  if (player.scrap < item.cost) cancelBuild(true);
  else { lastPromptKey = ''; UI.buildHint(`${item.name} · ${item.cost} ⬥`); }
  if (G.panel) UI.refreshPanel(G);
}
