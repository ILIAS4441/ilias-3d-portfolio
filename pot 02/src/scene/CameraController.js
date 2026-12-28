import * as THREE from 'three';
import gsap from 'gsap';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from './createScene.js';

/**
 * Cinematic camera controller that smoothly follows the car or character
 * during a journey, while preserving manual OrbitControls when idle.
 */
export class CameraController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.followTarget = null;
    this.followOffset = new THREE.Vector3(6.5, 6.2, 8.8);
    this.desiredPos = new THREE.Vector3();
    this.desiredLook = new THREE.Vector3();
    this.isFollowing = false;
  }

  startFollowing(object3D, offset) {
    this.followTarget = object3D;
    if (offset) this.followOffset.copy(offset);
    this.isFollowing = true;
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);
  }

  stopFollowing() {
    this.isFollowing = false;
    this.followTarget = null;
  }

  update(delta = 0.016) {
    if (!this.isFollowing || !this.followTarget) return;
    const t = Math.min(1, delta * 3.8);

    this.desiredLook.set(
      this.followTarget.position.x,
      this.followTarget.position.y + 1.0,
      this.followTarget.position.z
    );
    this.desiredPos.copy(this.desiredLook).add(this.followOffset);

    this.camera.position.lerp(this.desiredPos, t);
    this.controls.target.lerp(this.desiredLook, t);
    this.controls.update();
  }

  focusPoint(posVec3, offsetVec3, duration = 1.0) {
    this.stopFollowing();
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.camera.position, {
      x: posVec3.x + offsetVec3.x,
      y: posVec3.y + offsetVec3.y,
      z: posVec3.z + offsetVec3.z,
      duration,
      ease: 'power3.inOut',
    });
    gsap.to(this.controls.target, {
      x: posVec3.x,
      y: posVec3.y + 1.2,
      z: posVec3.z,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => this.controls.update(),
    });
  }

  reset(duration = 0.95) {
    this.stopFollowing();
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    gsap.to(this.camera.position, {
      x: DEFAULT_CAMERA_POS.x,
      y: DEFAULT_CAMERA_POS.y,
      z: DEFAULT_CAMERA_POS.z,
      duration,
      ease: 'power3.inOut',
    });
    gsap.to(this.controls.target, {
      x: DEFAULT_CAMERA_TARGET.x,
      y: DEFAULT_CAMERA_TARGET.y,
      z: DEFAULT_CAMERA_TARGET.z,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => this.controls.update(),
    });
  }
}
