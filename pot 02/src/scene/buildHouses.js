import * as THREE from 'three';
import { HOUSES } from '../data/houses.js';

function createSignboardTexture(title, subtitle, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Wooden cream background
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 172, 26);
  ctx.fill();

  // Accent border
  ctx.lineWidth = 10;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  // Top accent bar
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(24, 24, 464, 18, 9);
  ctx.fill();

  // House Name
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 46px "Fredoka", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 86);

  // Category Subtitle
  ctx.fillStyle = '#475569';
  ctx.font = '600 24px "Inter", "Segoe UI", sans-serif';
  ctx.fillText(subtitle, 256, 138);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createSignboard(house) {
  const signGroup = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x7c5335, roughness: 0.88 });

  [-0.85, 0.85].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 1.35, 6), postMat);
    post.position.set(x, 0.675, 0);
    post.castShadow = true;
    signGroup.add(post);
  });

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.92, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x6b442a, roughness: 0.85 })
  );
  backing.position.set(0, 1.15, 0);
  backing.castShadow = true;
  signGroup.add(backing);

  const tex = createSignboardTexture(house.name, house.category, house.accent);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.82),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 })
  );
  face.position.set(0, 1.15, 0.066);
  signGroup.add(face);

  const backFace = face.clone();
  backFace.position.z = -0.066;
  backFace.rotation.y = Math.PI;
  signGroup.add(backFace);

  return signGroup;
}

function createWindow(w, h, frameColor, windowMat) {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.12),
    new THREE.MeshStandardMaterial({ color: frameColor, roughness: 0.6 })
  );
  g.add(frame);

  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), windowMat);
  glass.position.z = 0.065;
  g.add(glass);

  return g;
}

function tagHouseRecursive(group, houseId) {
  group.userData.houseId = houseId;
  group.traverse((child) => {
    child.userData.houseId = houseId;
  });
}

function buildIndividualHouse(house, windowMat) {
  const group = new THREE.Group();
  group.name = `House_${house.id}`;

  const wallMat = new THREE.MeshStandardMaterial({
    color: house.wallColor,
    roughness: 0.78,
    flatShading: true,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: house.roofColor,
    roughness: 0.62,
    flatShading: true,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: house.trimColor,
    roughness: 0.6,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: house.doorColor,
    roughness: 0.55,
  });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 });

  // Stone foundation
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 3.6), baseMat);
  foundation.position.y = 0.175;
  foundation.castShadow = true;
  foundation.receiveShadow = true;
  group.add(foundation);

  // Main body variations per house
  if (house.id === 'website') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.35, 3.1), wallMat);
    body.position.y = 1.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.15, 1.8, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.15, 1, 0.98);
    roof.position.y = 3.55;
    roof.castShadow = true;
    group.add(roof);

    // Chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, 0.45), trimMat);
    chimney.position.set(1.1, 3.65, -0.5);
    chimney.castShadow = true;
    group.add(chimney);

    // Front wide studio windows
    const winL = createWindow(0.85, 0.8, house.trimColor, windowMat);
    winL.position.set(-1.1, 1.55, 1.56);
    group.add(winL);

    const winR = createWindow(0.85, 0.8, house.trimColor, windowMat);
    winR.position.set(1.1, 1.55, 1.56);
    group.add(winR);
  } else if (house.id === 'app') {
    // Two-story compact mobile-inspired silhouette
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.95, 2.9), wallMat);
    body.position.y = 1.8;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.42, 3.25), roofMat);
    roofCap.position.y = 3.45;
    roofCap.castShadow = true;
    group.add(roofCap);

    const topUnit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 1.6), trimMat);
    topUnit.position.set(0, 3.9, -0.2);
    topUnit.castShadow = true;
    group.add(topUnit);

    // Tall vertical app-screen windows
    [-0.95, 0.95].forEach((wx) => {
      const w = createWindow(0.62, 1.0, house.trimColor, windowMat);
      w.position.set(wx, 2.25, 1.46);
      group.add(w);
    });
  } else if (house.id === 'ai') {
    // Futuristic octagonal-style lab cottage with glowing dome & antenna
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.3, 3.1), wallMat);
    body.position.y = 1.5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.75, 1.15, 6), roofMat);
    roof.position.y = 3.22;
    roof.castShadow = true;
    group.add(roof);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), windowMat);
    dome.position.y = 3.76;
    group.add(dome);

    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.1, 6), trimMat);
    antenna.position.set(0.9, 4.15, -0.3);
    group.add(antenna);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.9,
    }));
    orb.position.set(0.9, 4.75, -0.3);
    group.add(orb);

    [-1.05, 1.05].forEach((wx) => {
      const w = createWindow(0.75, 0.65, house.trimColor, windowMat);
      w.position.set(wx, 1.65, 1.56);
      group.add(w);
    });
  } else if (house.id === 'video') {
    // Creative loft with slanted studio roof & clapperboard roof accent
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.4, 3.0), wallMat);
    body.position.y = 1.55;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.45, 3.45), roofMat);
    roof.position.y = 2.95;
    roof.rotation.z = -0.14;
    roof.castShadow = true;
    group.add(roof);

    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 12), trimMat);
    reel.rotation.x = Math.PI / 2;
    reel.position.set(-0.9, 3.65, 0.4);
    reel.castShadow = true;
    group.add(reel);

    [-1.12, 1.12].forEach((wx) => {
      const w = createWindow(0.72, 0.72, house.trimColor, windowMat);
      w.position.set(wx, 1.62, 1.52);
      group.add(w);
    });
  } else {
    // Design House: charming atelier with pitched roof & colorful awning
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.75, 2.35, 3.1), wallMat);
    body.position.y = 1.52;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.05, 1.75, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.12, 1, 0.96);
    roof.position.y = 3.55;
    roof.castShadow = true;
    group.add(roof);

    const awning = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.7), trimMat);
    awning.position.set(0, 2.02, 1.82);
    awning.rotation.x = 0.25;
    awning.castShadow = true;
    group.add(awning);

    [-1.1, 1.1].forEach((wx) => {
      const w = createWindow(0.72, 0.78, house.trimColor, windowMat);
      w.position.set(wx, 1.55, 1.56);
      group.add(w);
    });
  }

  // Front Door Frame with proper left-edge hinge pivot (Phase 3 interactive door)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.5, 0.16), trimMat);
  doorFrame.position.set(0, 1.08, 1.52);
  group.add(doorFrame);

  // Dark interior doorway backdrop revealed when door opens
  const doorwayInner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 1.38),
    new THREE.MeshStandardMaterial({
      color: 0x1e2433,
      emissive: 0xffd08a,
      emissiveIntensity: 0.45,
      roughness: 0.6,
    })
  );
  doorwayInner.position.set(0, 1.05, 1.535);
  group.add(doorwayInner);

  const doorPivot = new THREE.Group();
  doorPivot.name = `DoorPivot_${house.id}`;
  // Hinge positioned at the left edge of the door opening
  doorPivot.position.set(-0.42, 1.05, 1.58);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.38, 0.09), doorMat);
  door.position.set(0.42, 0, 0);
  door.castShadow = true;
  doorPivot.add(door);

  const knob = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3, metalness: 0.5 })
  );
  knob.position.set(0.7, -0.03, 0.065);
  doorPivot.add(knob);

  group.add(doorPivot);
  group.userData.doorPivot = doorPivot;

  // Small front step
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.18, 0.55), baseMat);
  step.position.set(0, 0.26, 1.85);
  step.receiveShadow = true;
  group.add(step);

  // Readable Category Signboard in front of each house
  const sign = createSignboard(house);
  sign.position.set(0, 0, 3.05);
  group.add(sign);

  // Side windows for 360° exploration
  const sideWinL = createWindow(0.75, 0.65, house.trimColor, windowMat);
  sideWinL.position.set(-1.92, 1.6, 0);
  sideWinL.rotation.y = -Math.PI / 2;
  if (house.id !== 'app') group.add(sideWinL);

  const sideWinR = createWindow(0.75, 0.65, house.trimColor, windowMat);
  sideWinR.position.set(1.92, 1.6, 0);
  sideWinR.rotation.y = Math.PI / 2;
  if (house.id !== 'app') group.add(sideWinR);

  group.position.set(house.position.x, 0, house.position.z);
  group.rotation.y = house.rotationY;
  group.userData.baseY = 0;

  tagHouseRecursive(group, house.id);
  return group;
}

export function buildHouses(scene) {
  const housesGroup = new THREE.Group();
  housesGroup.name = 'ProjectHouses';
  scene.add(housesGroup);

  const windowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffc857,
    emissiveIntensity: 0.22,
    roughness: 0.2,
    metalness: 0.1,
  });

  const houseMap = new Map();
  const houseMeshes = [];

  HOUSES.forEach((house) => {
    const group = buildIndividualHouse(house, windowMat);
    housesGroup.add(group);
    houseMap.set(house.id, { data: house, group, doorPivot: group.userData.doorPivot });
    houseMeshes.push(group);
  });

  const setNightMode = (isNight) => {
    windowMat.emissiveIntensity = isNight ? 1.85 : 0.22;
    windowMat.color.set(isNight ? 0xffe599 : 0xfff3c4);
  };

  return {
    housesGroup,
    houseMap,
    houseMeshes,
    setNightMode,
  };
}
