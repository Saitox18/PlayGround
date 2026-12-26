// ASHLINE — partículas, chispas y objetos recogibles
import { THREE } from './kit.js';

export class Sparks {
  constructor(scene) {
    this.count = 240;
    this.pos = new Float32Array(this.count * 3);
    this.col = new Float32Array(this.count * 3);
    this.data = [];
    for (let i = 0; i < this.count; i++) { this.pos[i * 3 + 1] = -999; this.data.push({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, g: 7, r: 1, gc: 1, b: 1 }); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, sizeAttenuation: true }));
    this.points.frustumCulled = false; scene.add(this.points);
    this.cursor = 0;
  }
  spawn(x, y, z, color, count = 8, speed = 2.6, life = 0.55, gravity = 7, upBias = 0.65) {
    const c = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      const idx = this.cursor++ % this.count, d = this.data[idx];
      d.life = d.max = life * (0.6 + Math.random() * 0.65);
      d.vx = (Math.random() - 0.5) * speed; d.vy = (Math.random() * upBias + 0.12) * speed; d.vz = (Math.random() - 0.5) * speed;
      d.g = gravity; d.r = c.r; d.gc = c.g; d.b = c.b;
      this.pos[idx * 3] = x; this.pos[idx * 3 + 1] = y; this.pos[idx * 3 + 2] = z;
      this.col[idx * 3] = c.r; this.col[idx * 3 + 1] = c.g; this.col[idx * 3 + 2] = c.b;
    }
  }
  update(dt) {
    const p = this.pos, c = this.col, data = this.data;
    let any = false;
    for (let i = 0; i < this.count; i++) {
      const d = data[i];
      if (d.life <= 0) continue;
      any = true; d.life -= dt;
      if (d.life <= 0) { p[i * 3 + 1] = -999; c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = 0; continue; }
      p[i * 3] += d.vx * dt; p[i * 3 + 1] += d.vy * dt; p[i * 3 + 2] += d.vz * dt; d.vy -= d.g * dt;
      const k = Math.min(1, d.life / d.max * 1.4);
      c[i * 3] = d.r * k; c[i * 3 + 1] = d.gc * k; c[i * 3 + 2] = d.b * k;
    }
    if (any) { this.points.geometry.attributes.position.needsUpdate = true; this.points.geometry.attributes.color.needsUpdate = true; }
  }
}

const ICON_COLORS = { scrap: 0xe4b25e, ammo: 0xe3c27a, med: 0xe97c63 };

export class Pickups {
  constructor(scene, world) { this.scene = scene; this.world = world; this.items = []; }
  drop(x, z, type = 'scrap', amount = 1) {
    const [rx, rz] = this.world.resolveColliders(x, z, 0.25);
    const jitter = 0.5 + Math.random() * 0.6, a = Math.random() * Math.PI * 2;
    const px = rx + Math.cos(a) * jitter, pz = rz + Math.sin(a) * jitter;
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.36, 14), new THREE.MeshBasicMaterial({ color: ICON_COLORS[type] || 0xffc15a, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.38; g.add(ring);
    const basic = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
    const box = (w, h, d, mat, lx = 0, ly = 0, lz = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(lx, ly, lz); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m;
    };
    if (type === 'scrap') {
      box(0.42, 0.09, 0.12, basic(0x8f6a45), 0, 0, 0, 0, 0, 0.7); box(0.42, 0.09, 0.12, basic(0xb7834b), 0, 0.02, 0, 0, 0.5, -0.65);
      box(0.17, 0.17, 0.17, basic(0xf0c15c), 0, 0.1, 0);
    } else if (type === 'ammo') {
      box(0.34, 0.24, 0.24, basic(0x5c6c48), 0, 0, 0);
      for (let i = 0; i < 3; i++) box(0.055, 0.12, 0.055, basic(0xe8c16a), -0.1 + i * 0.1, 0.17, 0);
      box(0.35, 0.045, 0.25, basic(0x2d3227), 0, 0.04, 0);
    } else {
      box(0.34, 0.26, 0.24, basic(0xe6dcc0), 0, 0, 0); box(0.2, 0.065, 0.04, basic(0xb84334), 0, 0.01, 0.125); box(0.065, 0.2, 0.04, basic(0xb84334), 0, 0.01, 0.125);
    }
    g.scale.setScalar(0.01); this.scene.add(g);
    this.items.push({ x: px, z: pz, type, amount, group: g, age: 0, phase: Math.random() * 6.28 });
  }
  update(dt, time, player, onCollect) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i]; it.age += dt;
      const y = this.world.heightAt(it.x, it.z) + 0.48 + Math.sin(time * 2.5 + it.phase) * 0.11;
      it.group.position.set(it.x, y, it.z); it.group.rotation.y = time * 1.5 + it.phase;
      it.group.scale.setScalar(Math.min(1, it.age / 0.22));
      const d = Math.hypot(player.x - it.x, player.z - it.z);
      if (d < 1.8 && it.age > 0.3) {
        onCollect(it.type, it.amount, it);
        this.scene.remove(it.group); this.items.splice(i, 1);
      }
    }
  }
}
