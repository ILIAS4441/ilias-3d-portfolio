import * as THREE from 'three';
import { PROJECTS_BY_HOUSE } from '../data/projects.js';

function makeScreenTexture(title, accentHex, lines = []) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, c.width, c.height);

  // Top bar
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, c.width, 34);

  // Window dots
  ['#f87171', '#facc15', '#4ade80'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(24 + i * 22, 17, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px "Inter", sans-serif';
  ctx.fillText(title, 28, 92);

  // Stylized UI / code bars
  lines.forEach((w, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? accentHex : '#64748b';
    ctx.fillRect(28, 128 + idx * 32, w, 16);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function tagInteractive(obj, project) {
  obj.userData.interactive = true;
  obj.userData.project = project;
  obj.traverse((child) => {
    child.userData.interactive = true;
    child.userData.project = project;
  });
}

function addBaseRoom(group, { floorColor, wallColor, trimColor, accentColor }) {
  // Cutaway floor slab
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(10.6, 0.5, 9.6),
    new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.78 })
  );
  floor.position.y = -0.25;
  floor.receiveShadow = true;
  group.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.65 });

  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.2, 0.4), wallMat);
  backWall.position.set(0, 2.6, -4.6);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Left wall
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 9.6), wallMat);
  leftWall.position.set(-5.1, 2.6, 0);
  leftWall.receiveShadow = true;
  group.add(leftWall);

  // Trim caps
  const capBack = new THREE.Mesh(new THREE.BoxGeometry(10.75, 0.28, 0.52), trimMat);
  capBack.position.set(0, 5.28, -4.6);
  group.add(capBack);

  const capLeft = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 9.75), trimMat);
  capLeft.position.set(-5.1, 5.28, 0);
  group.add(capLeft);

  // Accent rug
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.06, 4.2),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.92 })
  );
  rug.position.set(0.6, 0.03, 0.6);
  rug.receiveShadow = true;
  group.add(rug);

  // Interior warm lighting
  const amb = new THREE.AmbientLight(0xffffff, 0.65);
  group.add(amb);
  const key = new THREE.DirectionalLight(0xfff4dd, 1.35);
  key.position.set(7, 12, 8);
  key.castShadow = true;
  group.add(key);
  const glow = new THREE.PointLight(accentColor, 1.6, 16, 1.5);
  glow.position.set(-2.5, 3.6, -2.5);
  group.add(glow);
}

function addDesk(group, x, z, color = 0x8b5e3c) {
  const desk = new THREE.Group();
  desk.position.set(x, 0, z);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
  const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });

  const top = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 1.9), mat);
  top.position.y = 1.45;
  top.castShadow = true;
  top.receiveShadow = true;
  desk.add(top);

  [
    [-1.9, -0.7],
    [1.9, -0.7],
    [-1.9, 0.7],
    [1.9, 0.7],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.14), legMat);
    leg.position.set(lx, 0.725, lz);
    leg.castShadow = true;
    desk.add(leg);
  });

  group.add(desk);
  return desk;
}

function addPlant(group, x, z) {
  const p = new THREE.Group();
  p.position.set(x, 0, z);
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.28, 0.6, 10),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 })
  );
  pot.position.y = 0.3;
  pot.castShadow = true;
  p.add(pot);

  const leaf = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.55, 0),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75, flatShading: true })
  );
  leaf.position.y = 0.95;
  leaf.castShadow = true;
  p.add(leaf);
  group.add(p);
}

function addChair(group, x, z, color = 0x475569) {
  const c = new THREE.Group();
  c.position.set(x, 0, z);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.18, 1.1), mat);
  seat.position.y = 0.85;
  seat.castShadow = true;
  c.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.18), mat);
  back.position.set(0, 1.45, 0.48);
  back.castShadow = true;
  c.add(back);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.85, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  stem.position.y = 0.42;
  c.add(stem);
  group.add(c);
}

export function buildInteriorRoom(houseId) {
  const group = new THREE.Group();
  group.name = `Interior_${houseId}`;
  const projects = PROJECTS_BY_HOUSE[houseId] || [];
  const p1 = projects[0];
  const p2 = projects[1] || p1;

  if (houseId === 'website') {
    addBaseRoom(group, {
      floorColor: 0x8f623d,
      wallColor: 0xf4efe6,
      trimColor: 0x1e3a8a,
      accentColor: 0x93c5fd,
    });
    addDesk(group, -1.2, -3.2, 0xc28a5c);
    addChair(group, -1.2, -1.4, 0x3b82f6);
    addPlant(group, 3.6, -3.4);

    // Primary dual monitors
    const mon1 = new THREE.Group();
    mon1.position.set(-2.1, 2.25, -3.55);
    const frame1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.25, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    mon1.add(frame1);
    const screen1 = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 1.08),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('Web Studio', '#3b82f6', [320, 240, 380, 190]),
        emissive: 0x3b82f6,
        emissiveIntensity: 0.25,
      })
    );
    screen1.position.z = 0.068;
    mon1.add(screen1);
    if (p1) tagInteractive(mon1, p1);
    group.add(mon1);

    const mon2 = mon1.clone();
    mon2.position.set(0.0, 2.25, -3.35);
    mon2.rotation.y = -0.25;
    if (p2) tagInteractive(mon2, p2);
    group.add(mon2);
  } else if (houseId === 'app') {
    addBaseRoom(group, {
      floorColor: 0xe7dfd5,
      wallColor: 0xe6f7f5,
      trimColor: 0x0f766e,
      accentColor: 0x99f6e4,
    });
    addPlant(group, -3.6, -3.2);
    addPlant(group, 3.8, -3.2);

    // Smartphone showcase pedestal
    const phoneStand = new THREE.Group();
    phoneStand.position.set(-1.6, 0, -2.0);
    const ped1 = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 1.2, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
    );
    ped1.position.y = 0.6;
    ped1.castShadow = true;
    phoneStand.add(ped1);

    const phone = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 1.65, 0.12),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('Mobile App', '#14b8a6', [200, 260, 180, 220]),
        emissive: 0x14b8a6,
        emissiveIntensity: 0.28,
      })
    );
    phone.position.y = 2.1;
    phone.castShadow = true;
    phoneStand.add(phone);
    if (p1) tagInteractive(phoneStand, p1);
    group.add(phoneStand);

    // Tablet showcase pedestal
    const tabStand = new THREE.Group();
    tabStand.position.set(1.8, 0, -2.0);
    const ped2 = ped1.clone();
    tabStand.add(ped2);
    const tablet = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 1.15, 0.12),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('Tablet UI', '#0d9488', [320, 280, 200]),
        emissive: 0x0d9488,
        emissiveIntensity: 0.25,
      })
    );
    tablet.position.y = 1.9;
    tablet.castShadow = true;
    tabStand.add(tablet);
    if (p2) tagInteractive(tabStand, p2);
    group.add(tabStand);
  } else if (houseId === 'ai') {
    addBaseRoom(group, {
      floorColor: 0x1e2438,
      wallColor: 0x141a2e,
      trimColor: 0x22d3ee,
      accentColor: 0x6d28d9,
    });
    addDesk(group, 0, -3.2, 0x28324e);
    addChair(group, 0, -1.3, 0x7c3aed);

    // Floating holographic AI core
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.1,
        wireframe: false,
      })
    );
    core.position.set(3.1, 2.2, -2.4);
    if (p1) tagInteractive(core, p1);
    group.add(core);

    // Multi-screen node display
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 1.5, 0.14),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('AI Workflow', '#8b5cf6', [380, 290, 340, 210]),
        emissive: 0x8b5cf6,
        emissiveIntensity: 0.35,
      })
    );
    screen.position.set(-0.2, 2.5, -3.7);
    if (p2) tagInteractive(screen, p2);
    group.add(screen);
  } else if (houseId === 'video') {
    addBaseRoom(group, {
      floorColor: 0x3b2f2a,
      wallColor: 0x26262f,
      trimColor: 0xf97316,
      accentColor: 0xea580c,
    });
    addDesk(group, -0.4, -3.2, 0x6c4f3d);
    addChair(group, -0.4, -1.4, 0x334155);

    const monitor = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.45, 0.14),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('Video Timeline', '#f97316', [420, 360, 280, 390]),
        emissive: 0xf97316,
        emissiveIntensity: 0.32,
      })
    );
    monitor.position.set(-0.4, 2.45, -3.6);
    if (p1) tagInteractive(monitor, p1);
    group.add(monitor);

    // Studio camera on tripod
    const camGroup = new THREE.Group();
    camGroup.position.set(3.2, 0, -2.0);
    const camBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.65, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    camBody.position.y = 2.0;
    camGroup.add(camBody);
    const tripod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.55, 1.9, 3),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    );
    tripod.position.y = 0.95;
    camGroup.add(tripod);
    if (p2) tagInteractive(camGroup, p2);
    group.add(camGroup);
  } else {
    // Design House
    addBaseRoom(group, {
      floorColor: 0xd9b38c,
      wallColor: 0xfdf2f8,
      trimColor: 0xdb2777,
      accentColor: 0xfde047,
    });
    addDesk(group, -1.0, -3.2, 0xffffff);
    addChair(group, -1.0, -1.4, 0xec4899);
    addPlant(group, 3.6, -3.4);

    // Framed poster wall
    const frame1 = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.5, 0.14),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('Brand System', '#ec4899', [280, 320, 210]),
        emissive: 0xec4899,
        emissiveIntensity: 0.18,
      })
    );
    frame1.position.set(-1.4, 3.1, -4.3);
    if (p1) tagInteractive(frame1, p1);
    group.add(frame1);

    const frame2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 1.8, 0.14),
      new THREE.MeshStandardMaterial({
        map: makeScreenTexture('Poster Art', '#f59e0b', [220, 300, 180, 260]),
        emissive: 0xf59e0b,
        emissiveIntensity: 0.18,
      })
    );
    frame2.position.set(1.9, 2.9, -4.3);
    if (p2) tagInteractive(frame2, p2);
    group.add(frame2);
  }

  return group;
}
