import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Procedural stylized low-poly compact cartoon car (inspired by warm amber beetle with cream stripe).
 * Features:
 * - 4 rotating wheels
 * - Headlights & rear brake lights (night-mode & braking aware)
 * - Separate left & right door hinge pivots for smooth open/close animation
 * - Smooth path-based movement along the village roadCurve
 */
export class CarController {
  constructor(scene, roadCurve) {
    this.scene = scene;
    this.roadCurve = roadCurve;
    this.root = new THREE.Group();
    this.root.name = 'CartoonCar';

    this.wheels = [];
    this.leftDoorPivot = null;
    this.rightDoorPivot = null;
    this.headlightMat = null;
    this.headlightBeams = [];
    this.taillightMat = null;
    this.wheelRadius = 0.34;
    this.currentT = 0.04;
    this.lastPos = new THREE.Vector3();
    this.isNight = false;

    this._buildProceduralCar();
    this.scene.add(this.root);
    this.resetToStart();
  }

  _buildProceduralCar() {
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.34,
      metalness: 0.22,
    });
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      roughness: 0.45,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.35,
      metalness: 0.55,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.15,
      metalness: 0.4,
      transparent: true,
      opacity: 0.88,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.9,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.3,
      metalness: 0.6,
    });

    this.headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfff9db,
      emissive: 0xffe066,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    this.taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.3,
      roughness: 0.3,
    });

    // Lower chassis
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.56, 2.7), bodyMat);
    chassis.position.y = 0.56;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    this.root.add(chassis);

    // Cream racing stripe along hood & roof
    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 2.66), stripeMat);
    hoodStripe.position.set(0, 0.85, 0);
    this.root.add(hoodStripe);

    // Rounded cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.58, 1.5), bodyMat);
    cabin.position.set(0, 1.08, -0.1);
    cabin.castShadow = true;
    cabin.receiveShadow = true;
    this.root.add(cabin);

    const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 1.48), stripeMat);
    roofStripe.position.set(0, 1.38, -0.1);
    this.root.add(roofStripe);

    // Windshield & rear window
    const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.44), glassMat);
    frontGlass.position.set(0, 1.08, 0.66);
    this.root.add(frontGlass);

    const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.44), glassMat);
    rearGlass.position.set(0, 1.08, -0.86);
    rearGlass.rotation.y = Math.PI;
    this.root.add(rearGlass);

    // Front & rear bumpers
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.2, 0.22), trimMat);
    frontBumper.position.set(0, 0.36, 1.38);
    frontBumper.castShadow = true;
    this.root.add(frontBumper);

    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.2, 0.22), trimMat);
    rearBumper.position.set(0, 0.36, -1.38);
    rearBumper.castShadow = true;
    this.root.add(rearBumper);

    // Headlights
    [-0.5, 0.5].forEach((x) => {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 12), this.headlightMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(x, 0.62, 1.36);
      this.root.add(lamp);

      const spot = new THREE.PointLight(0xfff1a8, 0, 8, 1.6);
      spot.position.set(x, 0.62, 1.8);
      this.root.add(spot);
      this.headlightBeams.push(spot);
    });

    // Rear taillights
    [-0.52, 0.52].forEach((x) => {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), this.taillightMat);
      tail.position.set(x, 0.6, -1.36);
      this.root.add(tail);
    });

    // Separate hinged doors (left = driver/side toward -X, right = +X)
    const buildDoor = (side) => {
      const pivot = new THREE.Group();
      // Hinge located at front edge of door opening
      pivot.position.set(side * 0.8, 0.64, 0.48);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.96), bodyMat);
      panel.position.set(0, 0, -0.48);
      panel.castShadow = true;
      pivot.add(panel);

      const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.72), glassMat);
      windowPane.position.set(0, 0.42, -0.48);
      pivot.add(windowPane);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.18), trimMat);
      handle.position.set(side * 0.06, 0.08, -0.78);
      pivot.add(handle);

      this.root.add(pivot);
      return pivot;
    };

    this.leftDoorPivot = buildDoor(-1);
    this.rightDoorPivot = buildDoor(1);

    // 4 Wheels
    const wheelPositions = [
      [-0.82, this.wheelRadius, 0.84],
      [0.82, this.wheelRadius, 0.84],
      [-0.82, this.wheelRadius, -0.84],
      [0.82, this.wheelRadius, -0.84],
    ];
    wheelPositions.forEach(([x, y, z]) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(x, y, z);

      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(this.wheelRadius, this.wheelRadius, 0.24, 16),
        tireMat
      );
      tire.rotation.z = Math.PI / 2;
      tire.castShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(this.wheelRadius * 0.55, this.wheelRadius * 0.55, 0.26, 8),
        rimMat
      );
      rim.rotation.z = Math.PI / 2;
      wheelGroup.add(rim);

      this.root.add(wheelGroup);
      this.wheels.push(wheelGroup);
    });
  }

  placeAtCurveT(t) {
    const clampedT = THREE.MathUtils.clamp(t, 0.01, 0.99);
    const point = this.roadCurve.getPointAt(clampedT);
    const tangent = this.roadCurve.getTangentAt(clampedT);

    // Compute distance moved to rotate wheels realistically
    const dist = this.lastPos.lengthSq() > 0 ? point.distanceTo(this.lastPos) : 0;
    const dir = clampedT >= this.currentT ? 1 : -1;
    const angleDelta = (dist / this.wheelRadius) * dir;
    this.wheels.forEach((w) => {
      w.rotation.x += angleDelta;
    });

    this.root.position.set(point.x, 0.1, point.z);
    this.root.rotation.y = Math.atan2(tangent.x, tangent.z);

    this.currentT = clampedT;
    this.lastPos.copy(point);
  }

  findParkingTForHouse(housePosition) {
    const target = new THREE.Vector3(housePosition.x, 0, housePosition.z);
    let bestT = 0.5;
    let minD = Infinity;
    const samples = 80;
    for (let i = 4; i <= samples - 4; i++) {
      const t = i / samples;
      const p = this.roadCurve.getPointAt(t);
      const d = p.distanceTo(target);
      if (d < minD) {
        minD = d;
        bestT = t;
      }
    }
    return bestT;
  }

  getDoorSideWorldPosition(side = 'left', offsetOut = 1.45) {
    const s = side === 'left' ? -1 : 1;
    const localPos = new THREE.Vector3(s * offsetOut, 0, 0.0);
    return localPos.applyMatrix4(this.root.matrixWorld);
  }

  setNightMode(isNight) {
    this.isNight = isNight;
    this.headlightMat.emissiveIntensity = isNight ? 2.6 : 0.35;
    this.taillightMat.emissiveIntensity = isNight ? 1.8 : 0.3;
    this.headlightBeams.forEach((l) => {
      l.intensity = isNight ? 2.8 : 0;
    });
  }

  setBraking(braking) {
    if (!this.taillightMat) return;
    this.taillightMat.emissiveIntensity = braking ? 2.8 : this.isNight ? 1.8 : 0.3;
  }

  resetDoorsInstant() {
    if (this.leftDoorPivot) this.leftDoorPivot.rotation.y = 0;
    if (this.rightDoorPivot) this.rightDoorPivot.rotation.y = 0;
  }

  resetToStart() {
    this.resetDoorsInstant();
    this.lastPos.set(0, 0, 0);
    this.placeAtCurveT(0.05);
    this.setBraking(false);
  }

  createDriveTween(targetT, duration = 3.2) {
    const proxy = { t: this.currentT };
    return gsap.to(proxy, {
      t: targetT,
      duration,
      ease: 'power2.inOut',
      onStart: () => this.setBraking(false),
      onUpdate: () => this.placeAtCurveT(proxy.t),
      onComplete: () => this.setBraking(true),
    });
  }

  createDoorTween(open = true, side = 'left', duration = 0.65) {
    const pivot = side === 'left' ? this.leftDoorPivot : this.rightDoorPivot;
    const targetAngle = open ? (side === 'left' ? -1.08 : 1.08) : 0;
    return gsap.to(pivot.rotation, {
      y: targetAngle,
      duration,
      ease: 'power2.out',
    });
  }

  dispose() {
    this.scene.remove(this.root);
    this.root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }
}
