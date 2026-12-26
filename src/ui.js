// ASHLINE — interfaz: HUD, brújula, mapa, paneles, avisos y números de daño
import {
  WEAPONS, BUILD_ITEMS, ZONES, DEFAULT_ZONE, LANDMARKS, ROAD_PATHS, WORLD_RADIUS,
  computeStats
} from './config.js';

const $ = (id) => document.getElementById(id);
const pad2 = (n) => String(n).padStart(2, '0');
const wrapDeg = (a) => { a = ((a + 180) % 360 + 360) % 360 - 180; return a; };
const wrapRad = (a) => { a = ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a; };

const ZONE_COLORS = { rustwood: '#e6b75d', tower: '#d6d1c1', camp: '#e0624a', gas: '#e0624a', ruins: '#e0624a', crater: '#9cdd58', waste: '#b9b192' };
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];

const BLUEPRINTS = {
  wall: '<path d="M3 20V9l5-3v3l5-3v3l5-3v14z"/><path d="M8 9v11M13 9v11"/>',
  bed: '<path d="M3 19V7M3 15h18v4M21 19v-4M6 15v-3h6v3M14 15v-2h4v2"/>',
  lamp: '<path d="M12 21V8M7 21h10M9 8h6l-1.5-4h-3zM12 5V3"/>',
  purifier: '<rect x="6" y="7" width="11" height="14"/><path d="M6 11h11M11.5 7V4M17 14h3v4h-3M17 10h2"/>',
  watch: '<path d="M4 21L8 9h8l4 12M8 9V4h8v5M3 15h18M12 13v8M6 21h12"/>'
};

export const UI = {
  game: null,
  el: {},
  ticks: [],
  cache: {},
  panel: null,
  toastT: null,
  dialogueT: null,
  hitT: null,
  locT: null,

  init(game) {
    this.game = game;
    const ids = ['hud', 'menu', 'pause', 'death', 'panel', 'panelContent', 'panelClose', 'scrim', 'startBtn', 'resumeBtn', 'respawnBtn',
      'medBtn', 'muteBtn', 'dock', 'weaponSlots', 'hpBar', 'hpNum', 'apBar', 'apNum', 'radBar', 'radNum', 'medNum', 'scrapNum',
      'weaponName', 'weaponMods', 'ammoMag', 'ammoReserve', 'reloadTip', 'toast', 'toastText', 'dialogue', 'dialogueName', 'dialogueText',
      'hitmarker', 'prompt', 'promptText', 'buildHint', 'buildHintText', 'dmgNums', 'damageFlash', 'compassTarget', 'location',
      'locSector', 'locName', 'quest', 'questName', 'questText', 'questStep1', 'questStep2', 'questStep3', 'dialogueBox', 'menuHint'];
    for (const id of ids) this.el[id] = $(id);
    const el = this.el;

    // Brújula: 24 marcas cada 15°, etiquetas cada 45°
    const wrap = $('compassTicks');
    wrap.innerHTML = '';
    this.ticks = [];
    for (let i = 0; i < 24; i++) {
      const deg = i * 15;
      const major = i % 3 === 0;
      const d = document.createElement('div');
      d.className = 'ctick' + (major ? ' major' : '');
      d.innerHTML = major ? `<em>${DIRS[i / 3]}</em><i></i>` : '<i></i>';
      wrap.appendChild(d);
      this.ticks.push({ el: d, deg });
    }

    el.startBtn.addEventListener('click', () => game.start());
    el.resumeBtn.addEventListener('click', () => game.resume());
    el.respawnBtn.addEventListener('click', () => game.respawn());
    el.medBtn.addEventListener('click', () => game.useMed());
    el.muteBtn.addEventListener('click', () => game.toggleMute());
    el.panelClose.addEventListener('click', () => game.closePanel());
    el.scrim.addEventListener('click', () => game.closePanel());
    el.dock.querySelectorAll('button[data-panel]').forEach(b => b.addEventListener('click', () => game.openPanel(b.dataset.panel)));
    el.weaponSlots.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-wi]');
      if (b) game.selectWeapon(Number(b.dataset.wi));
    });
    el.panelContent.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action]');
      if (!t || t.disabled) return;
      game.panelAction(t.dataset.action, t.dataset);
    });
    el.pause.addEventListener('click', (e) => { if (e.target === el.pause) game.resume(); });
  },

  setTouch(on) { document.body.classList.toggle('touch', on); },

  enterGame() {
    this.el.menu.classList.add('gone');
    this.el.hud.classList.remove('hidden');
    this.el.pause.classList.add('hidden');
    this.el.death.classList.add('hidden');
  },

  showPause(on) { this.el.pause.classList.toggle('hidden', !on); },
  showDeath(on) { this.el.death.classList.toggle('hidden', !on); },
  hideMenu() { this.el.menu.classList.add('gone'); },

  // ---------- avisos ----------
  toast(text, kind = '', dur = 2800) {
    const { toast, toastText } = this.el;
    toastText.textContent = text;
    toast.className = 'show ' + kind;
    clearTimeout(this.toastT);
    this.toastT = setTimeout(() => { toast.className = kind; }, dur);
  },
  dialogue(name, text, dur = 4400) {
    const { dialogue, dialogueName, dialogueText } = this.el;
    dialogueName.textContent = name;
    dialogueText.textContent = text;
    dialogue.classList.add('show');
    clearTimeout(this.dialogueT);
    this.dialogueT = setTimeout(() => dialogue.classList.remove('show'), dur);
  },
  hit(kind = '') {
    const h = this.el.hitmarker;
    h.className = 'show ' + kind;
    clearTimeout(this.hitT);
    this.hitT = setTimeout(() => { h.className = kind === 'kill' ? 'kill' : (kind === 'crit' ? 'crit' : ''); }, 130);
  },
  prompt(text, build = false) {
    const p = this.el.prompt;
    if (!text) { p.classList.remove('show', 'build'); return; }
    this.el.promptText.textContent = text;
    p.classList.add('show');
    p.classList.toggle('build', build);
    p.querySelector('kbd').textContent = build ? 'CLIC' : 'E';
  },
  buildHint(text) {
    const b = this.el.buildHint;
    if (!text) { b.classList.add('hidden'); return; }
    this.el.buildHintText.textContent = text;
    b.classList.remove('hidden');
  },
  flashDamage() {
    const f = this.el.damageFlash;
    f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit');
  },
  damageNumber(worldPos, text, kind = '') {
    const cam = this.game.camera;
    const v = worldPos.clone().project(cam);
    if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.08 || Math.abs(v.y) > 1.08) return;
    const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
    const d = document.createElement('div');
    d.className = 'dmgnum ' + kind;
    d.textContent = text;
    d.style.left = (x + (Math.random() - 0.5) * 18) + 'px';
    d.style.top = y + 'px';
    this.el.dmgNums.appendChild(d);
    setTimeout(() => d.remove(), 780);
  },

  setLocation(sector, name) {
    const key = sector + '|' + name;
    if (this.cache.loc === key) return;
    this.cache.loc = key;
    const loc = this.el.location;
    loc.classList.add('switching');
    clearTimeout(this.locT);
    this.locT = setTimeout(() => {
      this.el.locSector.textContent = sector;
      this.el.locName.textContent = name;
      loc.classList.remove('switching');
    }, 190);
  },

  setQuest(title, text, stage, complete) {
    this.el.questName.textContent = title;
    this.el.questText.textContent = text;
    this.el.quest.classList.toggle('complete', !!complete);
    this.el.quest.querySelector('.quest-label').textContent = complete ? 'MISIÓN COMPLETA' : 'MISIÓN ACTIVA';
    this.el.questStep1.classList.toggle('on', true);
    this.el.questStep2.classList.toggle('on', stage >= 1 || complete);
    this.el.questStep3.classList.toggle('on', stage >= 2 || complete);
  },

  // ---------- brújula ----------
  updateCompass(yaw, target) {
    const heading = -yaw * 180 / Math.PI;
    const ppd = 2.35, cx = 145;
    for (const t of this.ticks) {
      const rel = wrapDeg(t.deg - heading);
      if (Math.abs(rel) > 64) { if (t.el.style.display !== 'none') t.el.style.display = 'none'; continue; }
      if (t.el.style.display === 'none') t.el.style.display = '';
      const edge = 1 - Math.max(0, (Math.abs(rel) - 44) / 20);
      t.el.style.transform = `translateX(calc(-50% + ${(rel * ppd).toFixed(1)}px))`;
      t.el.style.opacity = edge.toFixed(2);
    }
    const tg = this.el.compassTarget;
    if (!target) { tg.style.opacity = '0'; return; }
    const dx = target.x - this.game.player.x, dz = target.z - this.game.player.z;
    const b = Math.atan2(-dx, -dz) * 180 / Math.PI;
    const rel = wrapDeg(-b - heading);
    const clamped = Math.max(-58, Math.min(58, rel));
    tg.style.opacity = String(Math.max(0.25, 1 - Math.max(0, Math.abs(rel) - 50) / 30)).slice(0, 4);
    tg.style.transform = `translateX(calc(-50% + ${(clamped * ppd).toFixed(1)}px))`;
  },

  // ---------- HUD ----------
  weaponLabel(wi) {
    const w = this.game.player.weapons[wi];
    return w.mods.size ? [...w.mods].map(id => {
      const m = WEAPONS[wi].mods.find(x => x.id === id); return m ? m.name : id;
    }).join(' · ') : 'SIN MODIFICACIONES';
  },

  refreshWeapons() {
    const p = this.game.player;
    this.cache.weaponSig = '';
    this.el.weaponSlots.innerHTML = p.weapons.map((w, i) =>
      `<button type="button" data-wi="${i}" class="${i === p.cur ? 'active' : ''}"><kbd>${i + 1}</kbd>${WEAPONS[i].short}</button>`
    ).join('');
    this.updateHUD(this.game);
  },

  updateHUD(game) {
    const p = game.player;
    const w = p.weapons[p.cur], def = WEAPONS[p.cur], mods = w.mods;
    const sig = `${p.hp}|${p.ap}|${p.rad}|${p.meds}|${p.scrap}|${p.cur}|${w.mag}|${w.reserve}|${mods.size}|${game.reloadT > 0}|${p.hp / p.maxHp}`;
    this.updateCompass(game.yaw, game.questTarget());
    if (this.cache.hudSig === sig) return;
    this.cache.hudSig = sig;
    const el = this.el;
    el.hpBar.style.width = clamp01(p.hp / p.maxHp) * 100 + '%';
    el.hpNum.textContent = Math.max(0, Math.ceil(p.hp));
    el.apBar.style.width = clamp01(p.ap / 100) * 100 + '%';
    el.apNum.textContent = Math.round(p.ap);
    el.radBar.style.width = clamp01(p.rad / 100) * 100 + '%';
    el.radNum.textContent = Math.round(p.rad);
    el.radBar.parentElement.parentElement.classList.toggle('hot', p.rad > 60);
    el.medNum.textContent = '×' + p.meds;
    el.medBtn.classList.toggle('empty', p.meds <= 0);
    el.scrapNum.textContent = p.scrap;
    el.weaponName.textContent = def.name.toUpperCase();
    el.weaponMods.textContent = mods.size ? [...mods].map(id => def.mods.find(m => m.id === id)?.name || id).join(' · ') : 'SIN MODIFICACIONES';
    el.ammoMag.textContent = pad2(w.mag);
    el.ammoReserve.textContent = w.reserve;
    el.ammoMag.parentElement.classList.toggle('low', w.mag <= Math.max(1, Math.ceil(def.magSize * 0.2)));
    el.reloadTip.classList.toggle('hidden', !(w.mag === 0 && w.reserve > 0 && game.reloadT <= 0));
    el.weaponSlots.querySelectorAll('button').forEach((b, i) => b.classList.toggle('active', i === p.cur));
  },

  // ---------- paneles ----------
  openPanel(type, game) {
    this.panel = type;
    this.renderPanel(type, game);
    document.body.classList.add('panel-open');
    this.el.panel.classList.add('open');
    this.el.panel.setAttribute('aria-hidden', 'false');
    this.el.scrollTop = 0;
    this.el.dock.querySelectorAll('button[data-panel]').forEach(b => b.classList.toggle('active', b.dataset.panel === type));
  },
  closePanel() {
    this.panel = null;
    document.body.classList.remove('panel-open');
    this.el.panel.classList.remove('open');
    this.el.panel.setAttribute('aria-hidden', 'true');
    this.el.dock.querySelectorAll('button[data-panel]').forEach(b => b.classList.remove('active'));
  },
  renderPanel(type, game) {
    if (type === 'map') { this.renderMap(game); }
    else if (type === 'build') { this.renderBuild(game); }
    else if (type === 'weapons') { this.renderWeapons(game); }
    else if (type === 'crew') { this.renderCrew(game); }
  },
  refreshPanel(game) { if (this.panel) this.renderPanel(this.panel, game); },

  renderMap(game) {
    const p = game.player;
    const zones = [...ZONES].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z));
    const here = game.currentZone();
    const rows = zones.map(z => {
      const d = Math.round(Math.hypot(z.x - p.x, z.z - p.z));
      const col = ZONE_COLORS[z.id] || '#b9b192';
      return `<div class="zone-row ${z.id === here.id ? 'here' : ''}"><i style="background:${col}"></i><div><b>${z.name}</b><small>${z.sector} · ${z.tag}</small></div><span>${d} m</span></div>`;
    }).join('');
    this.el.panelContent.innerHTML = `
      <div class="panel-kicker">NAVEGACIÓN</div>
      <h2 class="panel-title">MAPA DEL YERMO</h2>
      <p class="panel-sub">Sector 04 y alrededores. El puesto está en el centro; el Repetidor 04 espera al norte.</p>
      <div class="map-frame"><canvas id="mapCanvas" width="620" height="620"></canvas></div>
      <div class="map-legend">
        <span><i class="lg home"></i>Hogar</span><span><i class="lg danger"></i>Peligro</span>
        <span><i class="lg tower"></i>Repetidor</span><span><i class="lg toxic"></i>Tóxico</span><span><i class="lg you"></i>Tú</span>
      </div>
      <div class="panel-kicker" style="margin-top:14px">ZONAS CONOCIDAS</div>
      ${rows}
      <div class="panel-foot"><span>POSICIÓN</span><b>${Math.round(p.x)} / ${Math.round(p.z)}</b></div>`;
    this.drawMap($('mapCanvas'), game);
  },

  drawMap(canvas, game) {
    if (!canvas) return;
    const g = canvas.getContext('2d'), S = canvas.width, cx = S / 2, cy = S / 2;
    const R = S * 0.468, scale = R / (WORLD_RADIUS + 6);
    const p = game.player;
    const X = (x) => cx + x * scale, Y = (z) => cy + z * scale;
    g.clearRect(0, 0, S, S);
    g.fillStyle = '#0e120d'; g.fillRect(0, 0, S, S);
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
    const grd = g.createRadialGradient(cx, cy, 20, cx, cy, R);
    grd.addColorStop(0, '#262b1e'); grd.addColorStop(0.65, '#1b2117'); grd.addColorStop(1, '#12160f');
    g.fillStyle = grd; g.fillRect(0, 0, S, S);
    // textura de cuadrícula
    g.strokeStyle = 'rgba(226,188,110,.07)'; g.lineWidth = 1;
    for (let i = -WORLD_RADIUS; i <= WORLD_RADIUS; i += 14) {
      g.beginPath(); g.moveTo(X(i), Y(-WORLD_RADIUS)); g.lineTo(X(i), Y(WORLD_RADIUS)); g.stroke();
      g.beginPath(); g.moveTo(X(-WORLD_RADIUS), Y(i)); g.lineTo(X(WORLD_RADIUS), Y(i)); g.stroke();
    }
    // manchas de terreno
    g.fillStyle = 'rgba(120,100,64,.12)';
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = 18 + (i * 17) % 62;
      g.beginPath(); g.arc(X(Math.cos(a) * r), Y(Math.sin(a) * r), 12 + (i % 4) * 6, 0, Math.PI * 2); g.fill();
    }
    // carreteras
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const path of ROAD_PATHS) {
      g.beginPath();
      path.forEach(([x, z], i) => i ? g.lineTo(X(x), Y(z)) : g.moveTo(X(x), Y(z)));
      g.strokeStyle = '#5b5442'; g.lineWidth = 11; g.stroke();
      g.strokeStyle = '#8d8262'; g.lineWidth = 2; g.setLineDash([10, 12]); g.stroke(); g.setLineDash([]);
    }
    // zonas
    for (const z of ZONES) {
      const col = ZONE_COLORS[z.id] || '#b9b192';
      g.beginPath(); g.arc(X(z.x), Y(z.z), z.r * scale, 0, Math.PI * 2);
      g.fillStyle = col + '22'; g.fill();
      g.strokeStyle = col + '88'; g.lineWidth = 2; g.setLineDash([7, 6]); g.stroke(); g.setLineDash([]);
    }
    // cráter: charco
    g.beginPath(); g.arc(X(62), Y(8), 6.4 * scale, 0, Math.PI * 2);
    g.fillStyle = 'rgba(140,214,82,.28)'; g.fill(); g.strokeStyle = 'rgba(160,230,98,.7)'; g.lineWidth = 2; g.stroke();
    // estructuras construidas
    for (const b of game.built) {
      g.save(); g.translate(X(b.x), Y(b.z)); g.rotate(-b.rot || 0);
      g.fillStyle = '#e8bd6c'; g.fillRect(-5, -5, 10, 10); g.strokeStyle = '#1a1a12'; g.lineWidth = 1.5; g.strokeRect(-5, -5, 10, 10);
      g.restore();
    }
    // marcadores
    for (const lm of LANDMARKS) {
      const col = lm.kind === 'home' ? '#e6b75d' : lm.kind === 'tower' ? '#e4e0d2' : lm.kind === 'toxic' ? '#9cdd58' : '#e0624a';
      const px = X(lm.x), py = Y(lm.z);
      if (lm.kind === 'home') {
        g.beginPath(); g.arc(px, py, 15, 0, Math.PI * 2); g.fillStyle = 'rgba(230,183,93,.2)'; g.fill();
        g.strokeStyle = col; g.lineWidth = 2; g.stroke();
      }
      g.save(); g.translate(px, py); g.rotate(Math.PI / 4);
      g.fillStyle = col; g.fillRect(-5, -5, 10, 10);
      g.strokeStyle = '#11140e'; g.lineWidth = 2; g.strokeRect(-5, -5, 10, 10);
      g.restore();
      g.font = `${lm.kind === 'home' ? '600 16px' : '600 13px'} "IBM Plex Mono",monospace`;
      g.textAlign = 'center'; g.textBaseline = 'top';
      g.lineWidth = 4; g.strokeStyle = 'rgba(10,12,9,.85)';
      g.strokeText(lm.name, px, py + 13);
      g.fillStyle = lm.kind === 'home' ? '#ffe1a0' : '#e5dcc2';
      g.fillText(lm.name, px, py + 13);
    }
    // objetivo de misión
    const target = game.questTarget();
    if (target) {
      const tx = X(target.x), ty = Y(target.z);
      g.strokeStyle = '#ffd36b'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(tx, ty, 21, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(tx, ty, 29, 0.2, 1.5); g.stroke();
      g.beginPath(); g.arc(tx, ty, 29, 0.2 + Math.PI, 1.5 + Math.PI); g.stroke();
    }
    // jugador
    const px = X(p.x), py = Y(p.z);
    g.beginPath(); g.arc(px, py, 17, 0, Math.PI * 2); g.fillStyle = 'rgba(255,240,200,.14)'; g.fill();
    g.save(); g.translate(px, py); g.rotate(-game.yaw);
    g.beginPath(); g.moveTo(0, -13); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath();
    g.fillStyle = '#fff3cf'; g.fill(); g.strokeStyle = '#1a1a12'; g.lineWidth = 2.5; g.stroke();
    g.restore();
    g.restore();
    // borde
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.strokeStyle = 'rgba(226,188,110,.45)'; g.lineWidth = 3; g.stroke();
    g.font = '600 13px "IBM Plex Mono",monospace'; g.fillStyle = 'rgba(226,188,110,.7)'; g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillText('SECTOR 04', 14, 12);
    g.textAlign = 'right'; g.fillText('N ↑', S - 14, 12);
  },

  renderBuild(game) {
    const p = game.player;
    const cards = BUILD_ITEMS.map(it => {
      const poor = p.scrap < it.cost;
      return `<button type="button" class="build-card ${poor ? 'poor' : ''}" data-action="build" data-item="${it.id}">
        <div class="blueprint"><svg viewBox="0 0 24 24">${BLUEPRINTS[it.id] || ''}</svg></div>
        <div class="bc-body"><h3>${it.name}<em>${it.cost} ⬥</em></h3><p>${it.desc}</p></div>
        <span class="bc-cta">${poor ? 'FALTA CHATARRA' : 'COLOCAR'}</span>
      </button>`;
    }).join('');
    this.el.panelContent.innerHTML = `
      <div class="panel-kicker">CONSTRUCCIÓN</div>
      <h2 class="panel-title">LEVANTA TU REFUGIO</h2>
      <p class="panel-sub">Elige una pieza, apunta al suelo y colócala. La chatarra se recupera saqueando cajas y abatiendo saqueadores.</p>
      <div class="res-bar">
        <div><b>${p.scrap}</b><span>CHATARRA</span></div>
        <div><b>${game.built.length}</b><span>ESTRUCTURAS</span></div>
        <div><b>${game.stats.looted}</b><span>CAJAS ABIERTAS</span></div>
      </div>
      <div id="buildList">${cards}</div>
      <div class="build-tip"><kbd>CLIC</kbd> o <kbd>E</kbd> para colocar la pieza · <kbd>Q</kbd> o clic derecho para cancelar. Las construcciones quedan en el mundo y bloquean el paso.</div>
      <div class="panel-foot"><span>TALLER DE CAMPO</span><b>${p.scrap} ⬥ disponibles</b></div>`;
  },

  renderWeapons(game) {
    const p = game.player;
    const cards = WEAPONS.map((def, i) => {
      const w = p.weapons[i], st = computeStats(def, w.mods), active = i === p.cur;
      const mods = def.mods.map(m => {
        const owned = w.mods.has(m.id), poor = !owned && p.scrap < m.cost;
        return `<button type="button" class="mod-btn ${owned ? 'owned' : ''} ${poor ? 'poor' : ''}" data-action="toggle-mod" data-wi="${i}" data-mod="${m.id}" title="${m.desc}">
          <span><b>${m.name}</b><small>${m.desc}</small></span><em>${owned ? '✓ INSTALADA' : `${m.cost} ⬥`}</em></button>`;
      }).join('');
      return `<div class="weapon-card ${active ? 'active' : ''}" data-action="equip-weapon" data-wi="${i}">
        <span class="wc-equip">EQUIPADA</span>
        <div class="wc-head"><div><h3>${def.name}</h3><span class="wc-tag">${active ? 'EN MANO · CLIC PARA GUARDAR' : 'CLIC PARA EQUIPAR'}</span></div></div>
        <p class="wc-desc">${def.desc}</p>
        <div class="wc-stats">
          <div class="wc-stat"><span>DAÑO</span><b>${Math.round(st.dmg * st.pellets)}${st.pellets > 1 ? ` <small style="font-size:9px;opacity:.65">×${st.pellets}</small>` : ''}</b></div>
          <div class="wc-stat"><span>CADENCIA</span><b>${st.rps.toFixed(1)}/s</b></div>
          <div class="wc-stat"><span>CARGADOR</span><b>${st.magSize}</b></div>
          <div class="wc-stat"><span>RESERVA</span><b>${w.reserve}</b></div>
        </div>
        <div class="wc-mods">${mods}</div>
      </div>`;
    }).join('');
    this.el.panelContent.innerHTML = `
      <div class="panel-kicker">TALLER DE ARMAS</div>
      <h2 class="panel-title">MODIFICA TU ARSENAL</h2>
      <p class="panel-sub">Tres armas, doce modificaciones. Instala piezas con chatarra y cambia de arma con <b>1 · 2 · 3</b> o haciendo clic en una tarjeta.</p>
      ${cards}
      <div class="panel-foot"><span>CHATARRA DISPONIBLE</span><b>${p.scrap} ⬥</b></div>`;
  },

  renderCrew(game) {
    const m = game.crew.mara, d = game.crew.dog;
    const mLine = m.partner
      ? 'Te mira como si el yermo pesara menos cuando estás cerca. Ahora son algo más que compañeros.'
      : m.following ? 'Te cubre la espalda sin que tengas que pedírselo. Mantiene el rifle listo.' : 'Sigue junto a la hoguera, con el rifle siempre a mano.';
    const dLine = d.following ? 'Chispa te sigue a todas partes y olfatea el horizonte.' : 'Chispa descansa junto al puesto, atenta a cualquier ruido.';
    const canRomance = m.affinity >= 70 && !m.partner;
    this.el.panelContent.innerHTML = `
      <div class="panel-kicker">EQUIPO</div>
      <h2 class="panel-title">QUIENES CAMINAN CONTIGO</h2>
      <p class="panel-sub">Habla con Mara, cuida de Chispa y gana su confianza. La afinidad crece con cada gesto.</p>
      <div class="crew-card">
        <div class="crew-avatar">M</div>
        <div class="crew-body">
          <h3>MARA <small>${m.partner ? 'PAREJA ♥' : 'COMPAÑERA · EXPLORADORA'}</small></h3>
          <p>${mLine}</p>
          <div class="aff-row"><span>AFINIDAD</span><div class="aff-bar ${m.partner ? 'love' : ''}"><i style="width:${Math.round(m.affinity)}%"></i></div><span>${Math.round(m.affinity)}/100</span></div>
        </div>
        <div class="crew-actions">
          <button type="button" data-action="mara-talk">HABLAR</button>
          <button type="button" data-action="mara-follow" class="${m.following ? 'on' : ''}">${m.following ? 'QUE SE QUEDE' : 'ACOMPÁÑAME'}</button>
          <button type="button" data-action="mara-romance" class="love" ${m.partner || !canRomance ? 'disabled' : ''}>${m.partner ? 'PAREJA ♥' : canRomance ? 'MOMENTO ESPECIAL' : 'MOMENTO ESPECIAL · 70'}</button>
        </div>
      </div>
      <div class="crew-sep">MASCOTA</div>
      <div class="crew-card">
        <div class="crew-avatar dog">C</div>
        <div class="crew-body">
          <h3>CHISPA <small>SABUESA DEL YERMO</small></h3>
          <p>${dLine}</p>
          <div class="aff-row"><span>AFINIDAD</span><div class="aff-bar love"><i style="width:${Math.round(d.affinity)}%"></i></div><span>${Math.round(d.affinity)}/100</span></div>
        </div>
        <div class="crew-actions">
          <button type="button" data-action="dog-pet">ACARICIAR</button>
          <button type="button" data-action="dog-follow" class="dog ${d.following ? 'on' : ''}">${d.following ? 'QUE DESCANSE' : 'SÍGUEME'}</button>
        </div>
      </div>
      <div class="crew-tip">Mara te acompañará y combatirá a tu lado si se lo pides. Con <b>70</b> de afinidad podrás dar un paso más. Chispa te avisa cuando encuentra chatarra entre las ruinas.</div>
      <div class="panel-foot"><span>VÍNCULOS</span><b>${m.partner ? 'Mara ♥ · ' : ''}${d.affinity >= 80 ? 'Chispa fiel' : 'Chispa contenta'}</b></div>`;
  }
};

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
