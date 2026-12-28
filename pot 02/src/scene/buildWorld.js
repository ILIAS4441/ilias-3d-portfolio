import * as THREE from 'three';
import { HOUSES } from '../data/houses.js';

function createRoundTree(scale = 1, leafColor = 0x4ca950) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.26 * scale, 1.15 * scale, 7),
    new THREE.MeshStandardMaterial({ color: 0x7c5335, roughness: 0.9 })
  );
  trunk.position.y = 0.56 * scale;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const canopyMat = new THREE.MeshStandardMaterial({
    color: leafColor,
    roughness: 0.85,
    flatShading: true,
  });

  const mainCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 * scale, 1), canopyMat);
  mainCrown.position.y = 1.65 * scale;
  mainCrown.castShadow = true;
  mainCrown.receiveShadow = true;
  group.add(mainCrown);

  const puff1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62 * scale, 0), canopyMat);
  puff1.position.set(0.55 * scale, 1.35 * scale, 0.25 * scale);
  puff1.castShadow = true;
  group.add(puff1);

  const puff2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55 * scale, 0), canopyMat);
  puff2.position.set(-0.5 * scale, 1.45 * scale, -0.25 * scale);
  puff2.castShadow = true;
  group.add(puff2);

  return group;
}

function createPineTree(scale = 1, color = 0x2e7d47) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15 * scale, 0.22 * scale, 0.9 * scale, 6),
    new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.9 })
  );
  trunk.position.y = 0.45 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    flatShading: true,
  });

  const tiers = [
    { r: 1.05, h: 1.45, y: 1.3 },
    { r: 0.8, h: 1.25, y: 2.1 },
    { r: 0.52, h: 1.0, y: 2.8 },
  ];
  tiers.forEach((tier) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r * scale, tier.h * scale, 7), mat);
    cone.position.y = tier.y * scale;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);
  });

  return group;
}

function createBushAndFlowers(x, z, color = 0xf472b6) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);

  const bushMat = new THREE.MeshStandardMaterial({
    color: 0x3f9c4f,
    roughness: 0.88,
    flatShading: true,
  });
  const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), bushMat);
  bush.scale.set(1.25, 0.72, 1.1);
  bush.position.y = 0.26;
  bush.castShadow = true;
  group.add(bush);

  const flowerMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
  const offsets = [
    [-0.18, 0.45, 0.14],
    [0.14, 0.48, -0.08],
    [0.02, 0.42, 0.2],
  ];
  offsets.forEach(([fx, fy, fz]) => {
    const petal = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), flowerMat);
    petal.position.set(fx, fy, fz);
    group.add(petal);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), centerMat);
    core.position.set(fx, fy + 0.04, fz);
    group.add(core);
  });

  return group;
}

function createStreetLight() {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.35 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 6), poleMat);
  base.position.y = 0.11;
  base.castShadow = true;
  group.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 2.35, 6), poleMat);
  pole.position.y = 1.3;
  pole.castShadow = true;
  group.add(pole);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.2, 6), poleMat);
  cap.position.y = 2.66;
  cap.castShadow = true;
  group.add(cap);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff7cc,
    emissive: 0xffd166,
    emissiveIntensity: 0.25,
    roughness: 0.25,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), bulbMat);
  bulb.position.y = 2.48;
  group.add(bulb);

  const light = new THREE.PointLight(0xffdd88, 0, 9, 1.8);
  light.position.set(0, 2.4, 0);
  group.add(light);

  return { group, bulbMat, light };
}

function createBench() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa46d3d, roughness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.6 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.48), woodMat);
  seat.position.y = 0.36;
  seat.castShadow = true;
  seat.receiveShadow = true;
  group.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 0.08), woodMat);
  back.position.set(0, 0.62, -0.2);
  back.rotation.x = -0.16;
  back.castShadow = true;
  group.add(back);

  [-0.55, 0.55].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.42), legMat);
    leg.position.set(lx, 0.18, 0);
    leg.castShadow = true;
    group.add(leg);
  });

  return group;
}

function createCloud(scale = 1) {
  const cloud = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    flatShading: true,
    transparent: true,
    opacity: 0.9,
  });
  const puffs = [
    [0, 0, 0, 1.1],
    [-0.95, -0.15, 0.1, 0.8],
    [0.95, -0.12, -0.1, 0.85],
    [0.35, 0.45, 0, 0.7],
  ];
  puffs.forEach(([x, y, z, r]) => {
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), mat);
    mesh.position.set(x * scale, y * scale, z * scale);
    cloud.add(mesh);
  });
  return { group: cloud, mat };
}

export function buildWorld(scene) {
  const worldGroup = new THREE.Group();
  worldGroup.name = 'VillageWorld';
  scene.add(worldGroup);

  const lampRefs = [];
  const cloudRefs = [];
  const roadEdgeMats = [];

  // 1. Miniature Diorama Island Base
  const grassTop = new THREE.Mesh(
    new THREE.CylinderGeometry(20.5, 21.2, 1.1, 48),
    new THREE.MeshStandardMaterial({ color: 0x77c05b, roughness: 0.92 })
  );
  grassTop.position.y = -0.55;
  grassTop.receiveShadow = true;
  worldGroup.add(grassTop);

  const dirtLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(20.8, 18.2, 2.2, 32),
    new THREE.MeshStandardMaterial({ color: 0xa67449, roughness: 0.95, flatShading: true })
  );
  dirtLayer.position.y = -2.2;
  worldGroup.add(dirtLayer);

  const stoneUnder = new THREE.Mesh(
    new THREE.CylinderGeometry(18.0, 12.5, 1.8, 20),
    new THREE.MeshStandardMaterial({ color: 0x7b8291, roughness: 0.95, flatShading: true })
  );
  stoneUnder.position.y = -4.1;
  worldGroup.add(stoneUnder);

  // Subtle decorative central lawn ring
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(5.2, 5.4, 0.08, 32),
    new THREE.MeshStandardMaterial({ color: 0x8ad06a, roughness: 0.92 })
  );
  plaza.position.set(0.2, 0.02, 1.4);
  plaza.receiveShadow = true;
  worldGroup.add(plaza);

  // 2. Curved Asphalt Road Connecting All Five Houses
  const roadPoints = [
    new THREE.Vector3(-15.5, 0.06, 2.8),
    new THREE.Vector3(-10.2, 0.06, 0.0),
    new THREE.Vector3(-4.2, 0.06, -3.5),
    new THREE.Vector3(2.2, 0.06, -4.0),
    new THREE.Vector3(7.6, 0.06, -1.6),
    new THREE.Vector3(11.0, 0.06, 3.6),
  ];
  const roadCurve = new THREE.CatmullRomCurve3(roadPoints);

  const roadSamples = 64;
  const roadWidth = 3.2;
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.9 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.85 });
  const dashMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });
  const edgeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.0,
    roughness: 0.5,
  });
  roadEdgeMats.push(edgeGlowMat);

  for (let i = 0; i < roadSamples; i++) {
    const t = i / roadSamples;
    const tNext = (i + 1) / roadSamples;
    const p1 = roadCurve.getPoint(t);
    const p2 = roadCurve.getPoint(tNext);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const segLen = p1.distanceTo(p2) * 1.18;
    const angle = Math.atan2(p2.x - p1.x, p2.z - p1.z);

    const seg = new THREE.Mesh(new THREE.BoxGeometry(roadWidth, 0.12, segLen), roadMat);
    seg.position.set(mid.x, 0.04, mid.z);
    seg.rotation.y = angle;
    seg.receiveShadow = true;
    worldGroup.add(seg);

    // Curbs & Night-mode glow strip
    [-1, 1].forEach((side) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, segLen), side === 1 ? edgeGlowMat : curbMat);
      const offset = side * (roadWidth / 2 + 0.08);
      curb.position.set(
        mid.x + Math.cos(angle) * offset,
        0.07,
        mid.z - Math.sin(angle) * offset
      );
      curb.rotation.y = angle;
      curb.receiveShadow = true;
      worldGroup.add(curb);
    });

    // Dashed centerline
    if (i % 3 === 0) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, segLen * 0.72), dashMat);
      dash.position.set(mid.x, 0.11, mid.z);
      dash.rotation.y = angle;
      worldGroup.add(dash);
    }
  }

  // Stepping stone walkways from road to each house
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2d9c5, roughness: 0.9 });
  HOUSES.forEach((h) => {
    const housePos = new THREE.Vector3(h.position.x, 0, h.position.z);
    let closest = roadPoints[0];
    let minD = Infinity;
    for (let i = 0; i <= 40; i++) {
      const p = roadCurve.getPoint(i / 40);
      const d = p.distanceTo(housePos);
      if (d < minD) {
        minD = d;
        closest = p;
      }
    }
    const steps = 4;
    for (let s = 1; s <= steps; s++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 7), stoneMat);
      const f = s / (steps + 1);
      st.position.set(
        THREE.MathUtils.lerp(closest.x, housePos.x, f),
        0.04,
        THREE.MathUtils.lerp(closest.z, housePos.z, f)
      );
      st.receiveShadow = true;
      worldGroup.add(st);
    }
  });

  // 3. Decorative Mini Pond with Lily Pads
  const pondGroup = new THREE.Group();
  pondGroup.position.set(-1.5, 0.03, 5.8);
  worldGroup.add(pondGroup);

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.18,
    metalness: 0.12,
    transparent: true,
    opacity: 0.88,
  });
  const pondWater = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.0, 0.12, 24), waterMat);
  pondWater.scale.set(1.35, 1, 0.85);
  pondWater.receiveShadow = true;
  pondGroup.add(pondWater);

  // Pebbles around pond
  const pebbleMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85, flatShading: true });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const peb = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.08, 0),
      pebbleMat
    );
    peb.scale.set(1.2, 0.65, 1);
    peb.position.set(Math.cos(a) * 4.3, 0.1, Math.sin(a) * 2.75);
    peb.castShadow = true;
    peb.receiveShadow = true;
    pondGroup.add(peb);
  }

  // Lily pads
  const lilyMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });
  [
    [-1.4, 0.4, 0.42],
    [1.2, -0.5, 0.36],
    [0.2, 0.9, 0.32],
  ].forEach(([lx, lz, r]) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 12, 1, false, 0, Math.PI * 1.8), lilyMat);
    pad.position.set(lx, 0.08, lz);
    pondGroup.add(pad);
  });

  // 4. Street Lights along the road
  const lampPositions = [
    [-13.0, 0.0, 4.1],
    [-7.8, 0.0, 1.5],
    [-1.2, 0.0, -1.6],
    [4.8, 0.0, -1.2],
    [8.2, 0.0, 3.6],
  ];
  lampPositions.forEach(([x, y, z]) => {
    const lamp = createStreetLight();
    lamp.group.position.set(x, y, z);
    worldGroup.add(lamp.group);
    lampRefs.push(lamp);
  });

  // 5. Benches near the pond & center
  const bench1 = createBench();
  bench1.position.set(-1.5, 0, 2.2);
  bench1.rotation.y = Math.PI;
  worldGroup.add(bench1);

  const bench2 = createBench();
  bench2.position.set(4.5, 0, 5.2);
  bench2.rotation.y = -0.6;
  worldGroup.add(bench2);

  // 6. Trees (Round & Pine) around village perimeter
  const roundTreeSpecs = [
    [-15.8, -3.2, 1.15, 0x52b755],
    [-13.2, -10.4, 1.25, 0x4ca950],
    [-8.6, -14.2, 1.1, 0x61c45e],
    [5.2, -14.2, 1.2, 0x4ca950],
    [13.4, -9.8, 1.15, 0x5ab85a],
    [16.2, 2.2, 1.05, 0x4ca950],
    [8.8, 9.5, 1.2, 0x52b755],
    [-10.2, 8.8, 1.25, 0x48a84d],
    [-15.5, 6.2, 0.95, 0x66c963],
  ];
  roundTreeSpecs.forEach(([x, z, s, c]) => {
    const t = createRoundTree(s, c);
    t.position.set(x, 0, z);
    worldGroup.add(t);
  });

  const pineTreeSpecs = [
    [-10.4, -12.8, 1.15, 0x2f8549],
    [-2.5, -14.8, 1.3, 0x266f3d],
    [2.6, -15.0, 1.1, 0x2e7d47],
    [11.4, -12.4, 1.25, 0x266f3d],
    [15.8, -5.8, 1.05, 0x2f8549],
    [-16.4, 0.5, 1.1, 0x266f3d],
    [2.8, 11.4, 1.15, 0x2e7d47],
    [-6.8, 11.0, 1.05, 0x2f8549],
  ];
  pineTreeSpecs.forEach(([x, z, s, c]) => {
    const p = createPineTree(s, c);
    p.position.set(x, 0, z);
    worldGroup.add(p);
  });

  // 7. Bushes & Flower Gardens
  const flowerSpots = [
    [-9.2, -3.5, 0xf472b6],
    [-3.6, -7.8, 0xfacc15],
    [3.8, -8.2, 0x60a5fa],
    [10.2, -5.8, 0xfb923c],
    [10.5, 0.8, 0xf472b6],
    [-6.5, 5.2, 0xfacc15],
    [4.8, 2.2, 0xa78bfa],
    [-12.2, -2.5, 0xfb7185],
    [1.8, 8.6, 0xf472b6],
  ];
  flowerSpots.forEach(([x, z, c]) => {
    worldGroup.add(createBushAndFlowers(x, z, c));
  });

  // 8. Soft Floating Clouds
  const cloudSpecs = [
    [-14, 13.5, -16, 1.45],
    [10, 15.0, -18, 1.7],
    [19, 12.2, -4, 1.2],
    [-18, 12.8, 4, 1.25],
  ];
  cloudSpecs.forEach(([x, y, z, s], idx) => {
    const cloud = createCloud(s);
    cloud.group.position.set(x, y, z);
    scene.add(cloud.group);
    cloudRefs.push({
      group: cloud.group,
      mat: cloud.mat,
      baseX: x,
      speed: 0.14 + idx * 0.04,
      phase: idx * 1.6,
    });
  });

  const setNightMode = (isNight) => {
    lampRefs.forEach(({ bulbMat, light }) => {
      bulbMat.emissiveIntensity = isNight ? 2.4 : 0.25;
      light.intensity = isNight ? 2.4 : 0;
    });
    roadEdgeMats.forEach((m) => {
      m.emissiveIntensity = isNight ? 1.65 : 0.0;
    });
    cloudRefs.forEach(({ mat }) => {
      mat.opacity = isNight ? 0.24 : 0.9;
    });
  };

  const update = (elapsed) => {
    cloudRefs.forEach((c) => {
      c.group.position.x = c.baseX + Math.sin(elapsed * c.speed + c.phase) * 1.6;
    });
    pondWater.position.y = Math.sin(elapsed * 1.5) * 0.012;
  };

  return {
    worldGroup,
    roadCurve,
    setNightMode,
    update,
  };
}
