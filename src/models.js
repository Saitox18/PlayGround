// ASHLINE — modelos low-poly de personajes y mascota
import { THREE, std, addBox, addCyl, addSphere, glow } from './kit.js';

export function createHumanoid(opts = {}) {
  const c = {
    skin: 0xb9855f, coat: 0x5b5a48, coatDark: 0x3e4036, pants: 0x3b3832, boots: 0x24231f,
    accent: 0xa34a34, hair: 0x2c221c, metal: 0x6d6a5d, armor: 0x7a4c31, ...opts.colors
  };
  const skin = std(c.skin, { rough: 0.82 }), coat = std(c.coat, { rough: 0.95 }), coatDark = std(c.coatDark, { rough: 0.95 });
  const pants = std(c.pants, { rough: 0.95 }), boots = std(c.boots, { rough: 0.8 }), accent = std(c.accent, { rough: 0.88 });
  const hair = std(c.hair, { rough: 1 }), metal = std(c.metal, { rough: 0.55, metal: 0.35 }), armor = std(c.armor, { rough: 0.72, metal: 0.18 });
  const g = new THREE.Group();
  const legL = new THREE.Group(), legR = new THREE.Group();
  legL.position.set(-0.14, 0.86, 0); legR.position.set(0.14, 0.86, 0); g.add(legL, legR);
  for (const [leg, side] of [[legL, -1], [legR, 1]]) {
    addBox(leg, 0.24, 0.78, 0.27, pants, 0, -0.39, 0);
    addBox(leg, 0.28, 0.2, 0.37, boots, 0, -0.76, 0.04);
    addBox(leg, 0.27, 0.07, 0.31, coatDark, 0, -0.2, 0);
    if (opts.kneePads) addBox(leg, 0.25, 0.16, 0.08, armor, 0, -0.37, 0.17);
  }
  const torso = addBox(g, opts.bulky ? 0.62 : 0.54, 0.67, opts.bulky ? 0.4 : 0.34, coat, 0, 1.24, 0);
  addBox(g, 0.59, 0.1, 0.38, coatDark, 0, 0.95, 0);
  addBox(g, 0.13, 0.1, 0.15, armor, 0, 0.98, 0.2); // hebilla
  if (opts.longCoat) {
    addBox(g, 0.56, 0.42, 0.4, coat, 0, 0.8, -0.03);
    addBox(g, 0.18, 0.42, 0.41, coatDark, 0, 0.8, 0.02);
  }
  if (opts.scarf) addBox(g, 0.58, 0.14, 0.42, accent, 0, 1.52, 0.02);
  if (opts.armor) {
    addBox(g, 0.5, 0.4, 0.07, armor, 0, 1.3, 0.2);
    addBox(g, 0.1, 0.5, 0.08, metal, 0, 1.3, 0.225, 0, 0, 0.55);
    addBox(g, 0.1, 0.5, 0.08, metal, 0, 1.3, 0.225, 0, 0, -0.55);
  }
  if (opts.satchel) {
    addBox(g, 0.14, 0.34, 0.42, std(0x5a4029, { rough: 0.95 }), 0.32, 0.95, -0.03);
    addBox(g, 0.06, 0.62, 0.07, std(0x3d2c1e, { rough: 0.95 }), -0.22, 1.27, 0.18, 0, 0, 0.52);
  }
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.37, 1.49, 0); armR.position.set(0.37, 1.49, 0); g.add(armL, armR);
  for (const [arm, side] of [[armL, -1], [armR, 1]]) {
    addBox(arm, opts.bulky ? 0.22 : 0.18, 0.62, opts.bulky ? 0.24 : 0.2, coat, 0, -0.3, 0);
    addBox(arm, opts.bulky ? 0.25 : 0.2, 0.13, opts.bulky ? 0.27 : 0.22, armor, 0, -0.55, 0.02);
    addBox(arm, 0.17, 0.15, 0.2, skin, 0, -0.67, 0.02);
    if (opts.pauldrons) {
      addBox(arm, 0.3, 0.16, 0.36, armor, side * 0.03, 0.06, 0);
      addCyl(arm, 0, 0.055, 0.24, 5, metal, side * 0.12, 0.23, 0);
    }
  }
  const head = new THREE.Group(); head.position.set(0, 1.8, 0); g.add(head);
  addBox(g, 0.17, 0.12, 0.17, skin, 0, 1.6, 0);
  addBox(head, 0.34, 0.34, 0.34, skin, 0, 0, 0);
  addBox(head, 0.38, 0.13, 0.38, hair, 0, 0.17, -0.01);
  addBox(head, 0.37, 0.27, 0.12, hair, 0, 0.02, -0.17);
  addBox(head, 0.045, 0.05, 0.02, std(0x1e1815, { rough: 0.5 }), -0.085, 0.02, 0.175);
  addBox(head, 0.045, 0.05, 0.02, std(0x1e1815, { rough: 0.5 }), 0.085, 0.02, 0.175);
  addBox(head, 0.09, 0.035, 0.03, std(0x8a5b45, { rough: 0.9 }), 0, -0.09, 0.18);
  if (opts.bun) {
    addSphere(head, 0.13, 7, hair, 0, 0.18, -0.23);
    addBox(head, 0.08, 0.3, 0.34, hair, -0.19, 0.0, -0.02);
    addBox(head, 0.08, 0.26, 0.3, hair, 0.19, -0.02, -0.03);
  }
  if (opts.bandana) {
    addBox(head, 0.39, 0.12, 0.39, accent, 0, 0.14, 0);
    addBox(head, 0.36, 0.17, 0.05, accent, 0, -0.075, 0.18);
    addBox(head, 0.34, 0.085, 0.045, std(0x24231f, { rough: 0.4, metal: 0.3 }), 0, 0.055, 0.186);
    addBox(head, 0.075, 0.04, 0.03, glow(0xd9a44a), -0.085, 0.055, 0.212, 0, 0, 0, false);
    addBox(head, 0.075, 0.04, 0.03, glow(0xd9a44a), 0.085, 0.055, 0.212, 0, 0, 0, false);
  }
  if (opts.hood) {
    addBox(head, 0.42, 0.15, 0.44, coatDark, 0, 0.19, -0.03);
    addBox(head, 0.08, 0.36, 0.42, coatDark, -0.21, 0.03, -0.03);
    addBox(head, 0.08, 0.36, 0.42, coatDark, 0.21, 0.03, -0.03);
  }
  if (opts.goggles) {
    addBox(head, 0.3, 0.09, 0.07, metal, 0, 0.05, 0.19);
    addCyl(head, 0.055, 0.055, 0.09, 8, std(0x9b6a3c, { rough: 0.4, metal: 0.2 }), -0.085, 0.05, 0.22, Math.PI / 2);
    addCyl(head, 0.055, 0.055, 0.09, 8, std(0x9b6a3c, { rough: 0.4, metal: 0.2 }), 0.085, 0.05, 0.22, Math.PI / 2);
  }
  if (opts.hold) {
    armL.rotation.set(-1.12, 0, 0.32); armR.rotation.set(-1.24, 0, -0.3);
    const rifle = new THREE.Group(); rifle.position.set(0.14, 1.25, 0.3); g.add(rifle);
    const wood = std(0x6f4b30, { rough: 0.92 }), dark = std(0x333731, { rough: 0.55, metal: 0.35 });
    addBox(rifle, 0.1, 0.16, 0.7, wood, 0, 0, 0.08);
    addBox(rifle, 0.09, 0.15, 0.34, wood, 0, -0.03, -0.36, 0.16, 0, 0);
    addCyl(rifle, 0.03, 0.035, 0.72, 6, dark, 0, 0.04, 0.62, Math.PI / 2);
    addBox(rifle, 0.07, 0.09, 0.3, dark, 0, 0.03, 0.32);
    addBox(rifle, 0.05, 0.12, 0.22, dark, 0, -0.16, 0.08, 0.22, 0, 0);
  }
  return {
    group: g, legL, legR, armL, armR, head, torso, height: 2.0,
    baseArmL: { x: opts.hold ? -1.12 : 0, z: opts.hold ? 0.32 : 0 },
    baseArmR: { x: opts.hold ? -1.24 : 0, z: opts.hold ? -0.3 : 0 }
  };
}

export function createDog(colors = {}) {
  const g = new THREE.Group();
  const fur = std(colors.fur ?? 0x8d6b45, { rough: 0.98 }), furDark = std(colors.furDark ?? 0x5f462f, { rough: 0.98 }), cream = std(colors.cream ?? 0xc6ab7e, { rough: 0.95 });
  const dark = std(0x26231f, { rough: 0.85 }), accent = std(colors.accent ?? 0x3f7770, { rough: 0.85 });
  const eyeColor = colors.eye ?? 0xa6ec74;
  addBox(g, 0.38, 0.34, 0.78, fur, 0, 0.54, 0);
  addBox(g, 0.4, 0.36, 0.28, cream, 0, 0.55, 0.23);
  addBox(g, 0.37, 0.1, 0.6, furDark, 0, 0.71, -0.02);
  const head = new THREE.Group(); head.position.set(0, 0.75, 0.5); g.add(head);
  addBox(head, 0.33, 0.29, 0.32, fur, 0, 0, 0);
  addBox(head, 0.2, 0.16, 0.25, cream, 0, -0.07, 0.25);
  addBox(head, 0.1, 0.08, 0.07, dark, 0, -0.02, 0.39);
  addBox(head, 0.26, 0.06, 0.08, furDark, 0, 0.13, 0.13);
  addBox(head, 0.05, 0.06, 0.03, dark, -0.09, 0.04, 0.172);
  addBox(head, 0.06, 0.06, 0.035, glow(eyeColor, 1.2), 0.09, 0.04, 0.173, 0, 0, 0, false);
  addBox(head, 0.1, 0.19, 0.09, furDark, -0.13, 0.22, -0.02, 0, 0, -0.22);
  addBox(head, 0.1, 0.19, 0.09, furDark, 0.13, 0.22, -0.02, 0, 0, 0.22);
  addBox(g, 0.42, 0.08, 0.15, accent, 0, 0.66, 0.37);
  addBox(g, 0.09, 0.12, 0.04, std(0xd5b25f, { rough: 0.5, metal: 0.4 }), 0, 0.58, 0.46);
  const legs = [];
  for (const [x, z] of [[-0.14, 0.28], [0.14, 0.28], [-0.14, -0.27], [0.14, -0.27]]) {
    const p = new THREE.Group(); p.position.set(x, 0.4, z); g.add(p);
    addBox(p, 0.11, 0.36, 0.13, fur, 0, -0.18, 0);
    addBox(p, 0.14, 0.09, 0.2, cream, 0, -0.35, 0.03);
    legs.push(p);
  }
  const tail = new THREE.Group(); tail.position.set(0, 0.62, -0.36); g.add(tail);
  addBox(tail, 0.085, 0.085, 0.42, furDark, 0, 0.13, -0.19, -0.72, 0, 0);
  addBox(tail, 0.11, 0.11, 0.13, cream, 0, 0.27, -0.37, -0.72, 0, 0);
  return { group: g, head, legs, tail, height: 1.05, legFL: legs[0], legFR: legs[1], legBL: legs[2], legBR: legs[3] };
}
