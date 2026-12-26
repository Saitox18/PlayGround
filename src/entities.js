// ASHLINE — enemigos, compañera y mascota
import { THREE, std, addBox } from './kit.js';
import { clamp, angleLerp, SPAWN } from './config.js';
import { createHumanoid, createDog } from './models.js';

export function createEnemies(world, hooks = {}) {
  const list = [];
  for (const s of world.enemySpawns) {
    const isHound = s.kind === 'hound';
    const model = isHound
      ? createDog({ fur: 0x5a5045, furDark: 0x3a332c, cream: 0x857864, accent: 0x8e2f27, eye: 0xff6a3c })
      : createHumanoid({
        colors: { coat: 0x453c33, coatDark: 0x2b2824, pants: 0x312f2a, accent: 0x953b2f, hair: 0x211c19, armor: 0x744a35, boots: 0x1f1d1a },
        bandana: true, armor: true, pauldrons: true, bulky: true, hold: true, kneePads: true
      });
    const group = model.group, baseScale = isHound ? 1.22 : 1;
    group.position.set(s.x, world.heightAt(s.x, s.z), s.z);
    group.rotation.y = s.homeYaw || 0;
    group.scale.setScalar(baseScale);
    world.scene.add(group);
    const e = {
      id: list.length, kind: s.kind, camp: s.camp, name: isHound ? 'Sabueso mutante' : 'Saqueador Cuervo',
      x: s.x, z: s.z, homeX: s.x, homeZ: s.z, homeYaw: s.homeYaw || 0, yaw: s.homeYaw || 0, targetYaw: s.homeYaw || 0,
      hp: s.hp || 60, maxHp: s.hp || 60, radius: isHound ? 0.4 : 0.42, model, group, baseScale,
      alive: true, aggro: false, deathT: 0, hitFlash: 0, lunge: 0, walk: Math.random() * 6, moving: false,
      fireCd: 0.8 + Math.random() * 1.2, attackCd: 0.6, shootT: 0, seed: Math.random() * 10,
      aggroRange: isHound ? 23 : 27, speed: isHound ? 4.65 : 2.3, preferred: 9.5,
      strafeSign: Math.random() < 0.5 ? -1 : 1
    };
    model.head.traverse(o => { if (o.isMesh) o.userData.part = 'head'; });
    group.traverse(o => { if (o.isMesh) o.userData.enemy = e; });
    if (!isHound) {
      const fm = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.95, toneMapped: false, fog: false });
      e.flash = new THREE.Mesh(new THREE.SphereGeometry(0.17, 5, 4), fm);
      e.flash.position.set(0.14, 1.27, 1.05); e.flash.visible = false; group.add(e.flash);
    }
    list.push(e);
  }

  function damage(e, amount, point, part) {
    if (!e.alive) return { killed: false, dealt: 0, crit: 1 };
    const crit = part === 'head' ? (e.kind === 'hound' ? 1.35 : 1.65) : 1;
    const dealt = amount * crit;
    e.hp -= dealt; e.aggro = true; e.hitFlash = 0.14;
    if (e.hp <= 0) {
      e.hp = 0; e.alive = false; e.deathT = 0; e.aggro = false; e.moving = false;
      if (e.flash) e.flash.visible = false;
      hooks.onKilled?.(e, part, point);
      return { killed: true, dealt, crit };
    }
    return { killed: false, dealt, crit };
  }

  function update(dt, time, player) {
    for (const e of list) {
      const g = e.group;
      if (!e.alive) {
        if (e.deathT < 1.2) {
          e.deathT += dt;
          const k = Math.min(1, e.deathT / 0.55);
          g.rotation.x = -k * 1.42; g.rotation.z = (e.seed > 5 ? 1 : -1) * k * 0.16;
          g.position.y = world.heightAt(e.x, e.z) + Math.sin(k * Math.PI) * 0.12;
        }
        continue;
      }
      e.fireCd -= dt; e.attackCd -= dt; e.shootT = Math.max(0, e.shootT - dt);
      e.hitFlash = Math.max(0, e.hitFlash - dt); e.lunge = Math.max(0, e.lunge - dt);
      const dx = player.x - e.x, dz = player.z - e.z, dist = Math.hypot(dx, dz) || 0.001;
      const ux = dx / dist, uz = dz / dist;
      if (!e.aggro && dist < e.aggroRange && player.alive) { e.aggro = true; hooks.onAggro?.(e); }
      let mx = 0, mz = 0, speed = 0, facePlayer = false;
      if (e.aggro) {
        if (Math.hypot(e.x - e.homeX, e.z - e.homeZ) > 46 || dist > 52) {
          e.aggro = false;
        } else if (e.kind === 'hound') {
          facePlayer = true;
          if (dist > 2.0) { mx = ux; mz = uz; speed = e.speed; }
          else if (e.attackCd <= 0) { e.attackCd = 1.3; e.lunge = 0.28; hooks.onPlayerHit?.(10, e, 'melee'); }
        } else {
          facePlayer = true;
          if (dist > 13.5) { mx = ux; mz = uz; speed = e.speed; }
          else if (dist < 5.0) { mx = -ux; mz = -uz; speed = e.speed * 0.8; }
          else { mx = -uz * e.strafeSign; mz = ux * e.strafeSign; speed = 0.62; if (Math.random() < dt * 0.3) e.strafeSign *= -1; }
          if (dist < 2.2 && e.attackCd <= 0) { e.attackCd = 1.15; e.lunge = 0.25; hooks.onPlayerHit?.(8, e, 'melee'); }
          if (dist < 24 && e.fireCd <= 0) {
            e.fireCd = 1.55 + Math.random() * 1.15; e.shootT = 0.14;
            const chance = clamp(0.58 - dist * 0.013 - (player.sprinting ? 0.1 : 0), 0.16, 0.55);
            hooks.onEnemyShot?.(e, { x: e.x + Math.sin(e.yaw) * 0.92, y: world.heightAt(e.x, e.z) + 1.28, z: e.z + Math.cos(e.yaw) * 0.92 }, chance);
          }
        }
      }
      if (!e.aggro) {
        const hx = e.homeX - e.x, hz = e.homeZ - e.z, hd = Math.hypot(hx, hz);
        if (hd > 0.9) { mx = hx / hd; mz = hz / hd; speed = 1.7; e.targetYaw = Math.atan2(mx, mz); }
        else e.targetYaw = e.homeYaw + Math.sin(time * 0.45 + e.seed) * 0.5;
      } else if (facePlayer) {
        e.targetYaw = Math.atan2(dx, dz);
      }
      e.moving = speed > 0;
      if (speed > 0 && (mx || mz)) {
        let nx = e.x + mx * speed * dt, nz = e.z + mz * speed * dt;
        [nx, nz] = world.resolveColliders(nx, nz, e.radius);
        const pdx = nx - player.x, pdz = nz - player.z, pd = Math.hypot(pdx, pdz) || 1;
        if (pd < 1.15) { nx = player.x + pdx / pd * 1.15; nz = player.z + pdz / pd * 1.15; }
        e.x = nx; e.z = nz;
      }
      e.yaw = angleLerp(e.yaw, e.targetYaw, 1 - Math.exp(-dt * 7));
      const gy = world.heightAt(e.x, e.z), m = e.moving ? 1 : 0.14;
      e.walk += dt * (e.moving ? (e.kind === 'hound' ? 12 : 7.2) : 1.8);
      const lungeK = e.lunge > 0 ? Math.sin((e.lunge / 0.28) * Math.PI) * 0.3 : 0;
      g.rotation.set(0, e.yaw, 0); g.rotation.x = -e.lunge * 0.35;
      g.position.set(e.x + Math.sin(e.yaw) * lungeK, gy + (e.kind === 'hound' && e.moving ? Math.abs(Math.sin(e.walk)) * 0.05 : 0), e.z + Math.cos(e.yaw) * lungeK);
      g.scale.setScalar(e.baseScale * (1 + e.hitFlash * 0.45));
      const mod = e.model, p = e.walk;
      if (e.kind === 'hound') {
        mod.legFL.rotation.x = Math.sin(p) * 0.68 * m; mod.legBR.rotation.x = Math.sin(p) * 0.68 * m;
        mod.legFR.rotation.x = -Math.sin(p) * 0.68 * m; mod.legBL.rotation.x = -Math.sin(p) * 0.68 * m;
        mod.tail.rotation.y = Math.sin(time * 9 + e.seed) * 0.42; mod.tail.rotation.x = -0.08 + Math.sin(time * 3.1 + e.seed) * 0.12;
        mod.head.rotation.x = e.lunge > 0 ? -0.35 : Math.sin(p * 0.5) * 0.05;
      } else {
        mod.legL.rotation.x = Math.sin(p) * 0.58 * m; mod.legR.rotation.x = -Math.sin(p) * 0.58 * m;
        mod.armL.rotation.x = mod.baseArmL.x + Math.sin(time * 1.7 + e.seed) * 0.03;
        mod.armR.rotation.x = mod.baseArmR.x + Math.sin(time * 1.9 + e.seed) * 0.03 + e.shootT * 1.5;
        mod.torso.position.y = 1.24 + Math.sin(time * 1.9 + e.seed) * 0.008;
        if (e.flash) { e.flash.visible = e.shootT > 0; if (e.flash.visible) e.flash.scale.setScalar(0.8 + Math.random() * 0.6); }
      }
    }
  }

  function reset() {
    for (const e of list) {
      e.alive = true; e.hp = e.maxHp; e.x = e.homeX; e.z = e.homeZ; e.yaw = e.homeYaw; e.targetYaw = e.homeYaw;
      e.aggro = false; e.deathT = 0; e.hitFlash = 0; e.shootT = 0; e.lunge = 0; e.moving = false; e.fireCd = 1 + Math.random();
      e.group.rotation.set(0, e.homeYaw, 0); e.group.scale.setScalar(e.baseScale);
      e.group.position.set(e.homeX, world.heightAt(e.homeX, e.homeZ), e.homeZ);
      if (e.flash) e.flash.visible = false;
    }
  }
  const aliveGroups = () => list.filter(e => e.alive).map(e => e.group);
  return { list, damage, update, reset, aliveGroups };
}

export function createCompanions(world, hooks = {}) {
  const s = world.npcSpawns;
  const maraModel = createHumanoid({
    colors: { coat: 0x3f6b66, coatDark: 0x2c4d49, pants: 0x393c36, accent: 0xc7854d, hair: 0x2b201b, boots: 0x29251f },
    longCoat: true, scarf: true, satchel: true, bun: true, hold: true
  });
  world.scene.add(maraModel.group);
  const dogModel = createDog({});
  world.scene.add(dogModel.group);
  const mara = {
    kind: 'mara', name: 'Mara', x: s.mara.x, z: s.mara.z, homeX: s.mara.x, homeZ: s.mara.z,
    yaw: Math.atan2(SPAWN.x - s.mara.x, SPAWN.z - s.mara.z), targetYaw: 0, model: maraModel, group: maraModel.group,
    following: false, speed: 4.9, walk: 0, moving: false, affinity: 38, partner: false, talkCd: 0, lineIdx: 0
  };
  mara.targetYaw = mara.yaw;
  const dog = {
    kind: 'dog', name: 'Chispa', x: s.dog.x, z: s.dog.z, homeX: s.dog.x, homeZ: s.dog.z, yaw: Math.atan2(SPAWN.x - s.dog.x, SPAWN.z - s.dog.z),
    targetYaw: 0, model: dogModel, group: dogModel.group, following: true, speed: 5.5, walk: 0, moving: false, affinity: 64, petCd: 0, findTimer: 0
  };
  dog.targetYaw = dog.yaw;
  maraModel.group.position.set(mara.x, world.heightAt(mara.x, mara.z), mara.z); maraModel.group.rotation.y = mara.yaw;
  dogModel.group.position.set(dog.x, world.heightAt(dog.x, dog.z), dog.z); dogModel.group.rotation.y = dog.yaw;

  function update(dt, time, player) {
    mara.talkCd = Math.max(0, mara.talkCd - dt); dog.petCd = Math.max(0, dog.petCd - dt);
    for (const c of [mara, dog]) {
      const isDog = c.kind === 'dog';
      const dx = player.x - c.x, dz = player.z - c.z, dist = Math.hypot(dx, dz) || 0.001;
      let moving = false, tx = 0, tz = 0, sp = 0;
      const stop = isDog ? 1.9 : 2.7;
      if (c.following) {
        if (dist > 32) {
          const bx = player.x + Math.sin(player.yaw) * 2.2, bz = player.z + Math.cos(player.yaw) * 2.2;
          const [rx, rz] = world.resolveColliders(bx, bz, 0.4); c.x = rx; c.z = rz;
          c.targetYaw = Math.atan2(player.x - c.x, player.z - c.z);
        } else if (dist > stop) {
          tx = dx / dist; tz = dz / dist; sp = c.speed * (dist > 9 ? 1.25 : 1); moving = true;
          c.targetYaw = Math.atan2(tx, tz);
        } else c.targetYaw = Math.atan2(dx, dz);
      } else {
        const hx = c.homeX - c.x, hz = c.homeZ - c.z, hd = Math.hypot(hx, hz);
        if (hd > 0.7) { tx = hx / hd; tz = hz / hd; sp = 2.2; moving = true; c.targetYaw = Math.atan2(tx, tz); }
        else if (dist < 9) c.targetYaw = Math.atan2(dx, dz);
        else c.targetYaw = c.yaw + Math.sin(time * 0.4 + c.homeX) * 0.15;
      }
      if (moving) {
        let nx = c.x + tx * sp * dt, nz = c.z + tz * sp * dt;
        [nx, nz] = world.resolveColliders(nx, nz, 0.36);
        const pdx = nx - player.x, pdz = nz - player.z, pd = Math.hypot(pdx, pdz) || 1;
        if (pd < 1.25) { nx = player.x + pdx / pd * 1.25; nz = player.z + pdz / pd * 1.25; }
        c.x = nx; c.z = nz;
      }
      c.moving = moving; c.walk += dt * (moving ? (isDog ? (sp > 5.2 ? 13.5 : 10.5) : 7.2) : 2.0);
      c.yaw = angleLerp(c.yaw, c.targetYaw, 1 - Math.exp(-dt * 7));
      const gy = world.heightAt(c.x, c.z), m = moving ? 1 : 0.12, p = c.walk, mod = c.model;
      if (isDog) {
        c.group.position.set(c.x, gy + (moving ? Math.abs(Math.sin(p)) * 0.055 : 0), c.z); c.group.rotation.y = c.yaw;
        mod.legFL.rotation.x = Math.sin(p) * 0.66 * m; mod.legBR.rotation.x = Math.sin(p) * 0.66 * m;
        mod.legFR.rotation.x = -Math.sin(p) * 0.66 * m; mod.legBL.rotation.x = -Math.sin(p) * 0.66 * m;
        mod.tail.rotation.y = Math.sin(time * (c.following ? 9 : 5.5) + 1) * 0.55;
        mod.tail.rotation.x = -0.08 + Math.sin(time * 3.1) * 0.12;
        mod.head.rotation.y = Math.sin(time * 1.25) * 0.14; mod.head.rotation.x = moving ? Math.sin(p) * 0.04 : 0;
        if (c.following) {
          c.findTimer += dt;
          if (c.findTimer > 24) { c.findTimer = 0; hooks.onDogFind?.(); }
        }
      } else {
        c.group.position.set(c.x, gy, c.z); c.group.rotation.y = c.yaw;
        mod.legL.rotation.x = Math.sin(p) * 0.55 * m; mod.legR.rotation.x = -Math.sin(p) * 0.55 * m;
        mod.armL.rotation.x = mod.baseArmL.x + Math.sin(p) * 0.1 * m + Math.sin(time * 1.8) * 0.025;
        mod.armR.rotation.x = mod.baseArmR.x - Math.sin(p) * 0.1 * m + Math.sin(time * 1.8 + 1) * 0.025;
        mod.head.rotation.y = moving ? 0 : Math.sin(time * 0.7) * 0.16 + clamp((Math.atan2(dx, dz) - c.yaw), -0.6, 0.6) * 0.3;
      }
    }
  }
  return { mara, dog, update };
}
