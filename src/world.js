// ASHLINE — terreno, cielo, iluminación, carreteras y física del mundo
import { THREE, std } from './kit.js';
import { FLATS, ROAD_PATHS, ROAD_WIDTH, WORLD_RADIUS, clamp, smoothstep, mulberry32 } from './config.js';
import { buildAllProps } from './landmarks.js';

export function terrainBase(x, z) {
  return Math.sin(x * 0.075 + 0.6) * Math.cos(z * 0.065 - 0.3) * 1.1
    + Math.sin(x * 0.18 + z * 0.13) * 0.28
    + Math.sin(z * 0.21 - x * 0.11 + 1.7) * 0.18;
}
export function heightAt(x, z) {
  let blend = 0;
  for (const f of FLATS) {
    const d = Math.hypot(x - f.x, z - f.z);
    blend = Math.max(blend, smoothstep(f.r, f.r + 11, d));
  }
  return terrainBase(x, z) * blend * 1.3;
}

export function initWorld(scene, renderer) {
  const world = {
    scene, colliders: [], shootBlockers: [], animated: [], interactSpots: [], crates: [],
    heightAt,
    addBoxCollider(x, z, hw, hd, rot = 0) { const c = { type: 'box', x, z, hw, hd, rot }; world.colliders.push(c); return c; },
    addCircleCollider(x, z, r) { const c = { type: 'circle', x, z, r }; world.colliders.push(c); return c; },
    resolveColliders(px, pz, radius = 0.42) {
      let x = px, z = pz;
      for (let pass = 0; pass < 2; pass++) {
        for (const c of world.colliders) {
          if (c.type === 'circle') {
            const dx = x - c.x, dz = z - c.z, min = c.r + radius;
            const d2 = dx * dx + dz * dz;
            if (d2 < min * min) {
              const d = Math.sqrt(d2) || 0.0001;
              x = c.x + (dx / d) * min; z = c.z + (dz / d) * min;
            }
          } else {
            const dx = x - c.x, dz = z - c.z, cos = Math.cos(c.rot), sin = Math.sin(c.rot);
            let lx = dx * cos - dz * sin, lz = dx * sin + dz * cos;
            const cx = clamp(lx, -c.hw, c.hw), cz = clamp(lz, -c.hd, c.hd);
            let ox = lx - cx, oz = lz - cz, d2 = ox * ox + oz * oz;
            if (d2 < radius * radius) {
              if (d2 < 1e-8) {
                const px2 = c.hw - Math.abs(lx), pz2 = c.hd - Math.abs(lz);
                if (px2 < pz2) lx = (lx >= 0 ? 1 : -1) * (c.hw + radius);
                else lz = (lz >= 0 ? 1 : -1) * (c.hd + radius);
              } else {
                const d = Math.sqrt(d2); lx = cx + (ox / d) * radius; lz = cz + (oz / d) * radius;
              }
              x = c.x + lx * cos + lz * sin; z = c.z - lx * sin + lz * cos;
            }
          }
        }
      }
      return [x, z];
    },
    spotFree(x, z, radius = 0.45) {
      if (Math.hypot(x, z) > WORLD_RADIUS - 2) return false;
      const [rx, rz] = world.resolveColliders(x, z, radius);
      return Math.hypot(rx - x, rz - z) < 0.03;
    }
  };

  // ---------- CIELO ----------
  const sunDir = new THREE.Vector3(-0.52, 0.34, -0.78).normalize();
  world.sunDir = sunDir;
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(0x214c5a) }, uHorizon: { value: new THREE.Color(0xd68a58) },
      uGround: { value: new THREE.Color(0x6d5640) }, uSun: { value: sunDir }
    },
    vertexShader: `varying vec3 vDir; void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uSun; varying vec3 vDir;
      void main(){
        vec3 d=normalize(vDir);
        float h=max(d.y,0.0);
        vec3 col=mix(uHorizon,uTop,pow(h,0.48));
        col=mix(col,uGround,smoothstep(0.0,-0.16,d.y));
        float band=sin(atan(d.z,d.x)*7.0+sin(atan(d.z,d.x)*3.0)*2.0+d.y*16.0);
        float clouds=smoothstep(0.35,0.95,band)*smoothstep(0.02,0.14,d.y)*smoothstep(0.55,0.2,d.y);
        col=mix(col,vec3(0.97,0.66,0.49),clouds*0.32);
        float sd=max(dot(d,normalize(uSun)),0.0);
        col+=vec3(1.0,0.78,0.46)*pow(sd,420.0)*2.6;
        col+=vec3(1.0,0.52,0.27)*pow(sd,10.0)*0.32;
        gl_FragColor=vec4(col,1.0);
      }`
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(340, 32, 16), skyMat);
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  world.sky = sky;

  // ---------- LUCES ----------
  const hemi = new THREE.HemisphereLight(0xa8c3cf, 0x5c4a35, 1.35);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffcf9e, 2.65);
  sun.castShadow = true;
  const isSmall = Math.min(innerWidth, innerHeight) < 700;
  sun.shadow.mapSize.set(isSmall ? 1024 : 2048, isSmall ? 1024 : 2048);
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 170;
  sun.shadow.camera.left = -38; sun.shadow.camera.right = 38; sun.shadow.camera.top = 38; sun.shadow.camera.bottom = -38;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035;
  scene.add(sun); scene.add(sun.target);
  world.sun = sun;
  const fill = new THREE.DirectionalLight(0x7c9dbb, 0.45);
  fill.position.set(30, 20, 40); scene.add(fill);
  scene.fog = new THREE.Fog(0xc28e69, 46, 175);

  // ---------- TERRENO ----------
  const SIZE = 280, SEG = 108;
  let geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
  }
  geo = geo.toNonIndexed();
  const p2 = geo.attributes.position;
  const colors = new Float32Array(p2.count * 3);
  const palette = [0x6c6448, 0x797051, 0x5f5c45, 0x847655, 0x585c45, 0x8b7b59, 0x6a5f46];
  const col = new THREE.Color();
  for (let i = 0; i < p2.count; i += 3) {
    const cx = (p2.getX(i) + p2.getX(i + 1) + p2.getX(i + 2)) / 3;
    const cz = (p2.getZ(i) + p2.getZ(i + 1) + p2.getZ(i + 2)) / 3;
    const r = mulberry32(Math.floor(cx * 17.3 + cz * 31.7 + 4000))();
    let idx = Math.floor(r * palette.length);
    const noise = Math.sin(cx * 0.11) * Math.cos(cz * 0.09) + Math.sin((cx + cz) * 0.05);
    if (noise > 0.75) idx = 3; else if (noise < -0.85) idx = 2;
    col.setHex(palette[idx]);
    const shade = 0.94 + r * 0.12;
    for (let k = 0; k < 3; k++) { colors[(i + k) * 3] = col.r * shade; colors[(i + k) * 3 + 1] = col.g * shade; colors[(i + k) * 3 + 2] = col.b * shade; }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true }));
  terrain.receiveShadow = true; scene.add(terrain); world.terrain = terrain;

  // ---------- CARRETERAS ----------
  const roadMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, flatShading: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  for (const pts of ROAD_PATHS) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'catmullrom', 0.35);
    const n = Math.ceil(curve.getLength() * 1.6);
    const verts = [], roadCols = [];
    const cA = new THREE.Color(), roadPalette = [0x625d4e, 0x6d6655, 0x595548, 0x756c59];
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const a = curve.getPoint(t0), b = curve.getPoint(t1), ta = curve.getTangent(t0).normalize();
      const px = -ta.z, pz = ta.x, hw = ROAD_WIDTH / 2;
      const alx = a.x + px * hw, alz = a.z + pz * hw, arx = a.x - px * hw, arz = a.z - pz * hw;
      const blx = b.x + px * hw, blz = b.z + pz * hw, brx = b.x - px * hw, brz = b.z - pz * hw;
      const y = 0.055;
      const P = (x, z) => [x, heightAt(x, z) + y, z];
      const A = P(alx, alz), B = P(arx, arz), C = P(blx, blz), D = P(brx, brz);
      verts.push(...A, ...B, ...C, ...B, ...D, ...C);
      cA.setHex(roadPalette[Math.floor(mulberry32(i * 13 + 7)() * roadPalette.length)]);
      for (let k = 0; k < 6; k++) roadCols.push(cA.r, cA.g, cA.b);
    }
    const rg = new THREE.BufferGeometry();
    rg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    rg.setAttribute('color', new THREE.Float32BufferAttribute(roadCols, 3));
    rg.computeVertexNormals();
    const road = new THREE.Mesh(rg, roadMat); road.receiveShadow = true; scene.add(road);
  }

  // ---------- POLVO EN SUSPENSIÓN ----------
  const dustCount = 420, dpos = new Float32Array(dustCount * 3), rngD = mulberry32(991);
  for (let i = 0; i < dustCount; i++) { dpos[i * 3] = (rngD() - 0.5) * 34; dpos[i * 3 + 1] = (rngD() - 0.5) * 9 + 2; dpos[i * 3 + 2] = (rngD() - 0.5) * 34; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffe0b0, size: 0.075, transparent: true, opacity: 0.5, depthWrite: false, sizeAttenuation: true }));
  dust.frustumCulled = false; scene.add(dust); world.dust = dust;

  buildAllProps(world);
  return world;
}
