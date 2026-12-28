import gsap from 'gsap';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from './createScene.js';

const INTERIOR_CAM_POS = { x: 9.8, y: 8.6, z: 10.6 };
const INTERIOR_TARGET = { x: 0, y: 1.6, z: -1.0 };

/**
 * Smooth cinematic camera controller for entering, exploring, resetting, and exiting interiors.
 */
export class InteriorCameraController {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
  }

  transitionToInterior(duration = 0.9) {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    this.controls.minDistance = 5;
    this.controls.maxDistance = 22;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;

    return new Promise((resolve) => {
      gsap.to(this.camera.position, {
        ...INTERIOR_CAM_POS,
        duration,
        ease: 'power3.inOut',
      });
      gsap.to(this.controls.target, {
        ...INTERIOR_TARGET,
        duration,
        ease: 'power3.inOut',
        onUpdate: () => this.controls.update(),
        onComplete: resolve,
      });
    });
  }

  resetInteriorView(duration = 0.7) {
    return this.transitionToInterior(duration);
  }

  transitionToVillage(duration = 0.95) {
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    this.controls.minDistance = 8;
    this.controls.maxDistance = 48;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.12;

    return new Promise((resolve) => {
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
        onComplete: resolve,
      });
    });
  }
}
