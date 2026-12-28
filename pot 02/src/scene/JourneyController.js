import * as THREE from 'three';
import { CHARACTER_STATES } from './CharacterController.js';

/**
 * Orchestrates the complete Phase 2 journey sequence:
 * 1. Car drives smoothly along the road toward the selected house.
 * 2. Car decelerates and stops at the parking point.
 * 3. Car door opens on its hinge pivot.
 * 4. Character exits the car and stands beside it.
 * 5. Car door closes smoothly.
 * 6. Character turns toward the house entrance.
 * 7. Character walks to the front door position.
 * 8. Character switches to Idle animation.
 */
export class JourneyController {
  constructor({ car, character, animationManager, cameraController, houseMap, onStep }) {
    this.car = car;
    this.character = character;
    this.animationManager = animationManager;
    this.cameraController = cameraController;
    this.houseMap = houseMap;
    this.onStep = onStep;
    this.activeHouseId = null;
  }

  _notify(label) {
    if (this.onStep) this.onStep(label);
  }

  startJourney(houseId) {
    if (this.animationManager.isRunning()) return false;
    const entry = this.houseMap.get(houseId);
    if (!entry) return false;

    const { data, group } = entry;
    this.activeHouseId = houseId;

    // Reset character inside car & doors closed
    this.car.resetDoorsInstant();
    this.character.setVisible(false);
    this.character.setState(CHARACTER_STATES.IDLE);

    const parkT = this.car.findParkingTForHouse(data.position);
    const tl = this.animationManager.createTimeline(() => {
      this._notify(`Arrived at ${data.name}`);
      this.cameraController.focusPoint(
        new THREE.Vector3(data.position.x, 0, data.position.z),
        new THREE.Vector3(data.cameraOffset.x * 0.75, data.cameraOffset.y * 0.85, data.cameraOffset.z * 0.75),
        0.9
      );
    });

    // Step 1: Drive toward selected house while camera follows car
    const driveDist = Math.abs(parkT - this.car.currentT);
    const driveDuration = Math.max(1.8, Math.min(4.2, driveDist * 5.2));
    tl.call(() => {
      this._notify(`Driving to ${data.name}...`);
      this.cameraController.startFollowing(this.car.root, new THREE.Vector3(5.8, 5.2, 8.2));
    });
    tl.add(this.car.createDriveTween(parkT, driveDuration));

    // Step 2: Open left door
    tl.call(() => {
      this._notify('Opening car door...');
      this.cameraController.startFollowing(this.car.root, new THREE.Vector3(-4.8, 3.8, 5.8));
    });
    tl.add(this.car.createDoorTween(true, 'left', 0.65));

    // Step 3: Character exits car & stands beside it
    const exitProxy = { p: 0 };
    const startWorld = new THREE.Vector3();
    const standWorld = new THREE.Vector3();
    const doorWorld = new THREE.Vector3();

    tl.call(() => {
      this._notify('Exiting car...');
      this.car.root.updateMatrixWorld(true);
      startWorld.copy(this.car.getDoorSideWorldPosition('left', 0.55));
      standWorld.copy(this.car.getDoorSideWorldPosition('left', 1.65));
      this.character.placeAt(startWorld, this.car.root.rotation.y - Math.PI / 2);
      this.character.setVisible(true);
      this.character.setState(CHARACTER_STATES.EXITING_CAR);
      exitProxy.p = 0;
    });

    tl.to(exitProxy, {
      p: 1,
      duration: 0.85,
      ease: 'power2.out',
      onUpdate: () => {
        const pos = startWorld.clone().lerp(standWorld, exitProxy.p);
        this.character.placeAt(pos, this.car.root.rotation.y - Math.PI / 2);
      },
      onComplete: () => {
        this.character.setState(CHARACTER_STATES.STANDING);
      },
    });

    // Step 4: Close car door
    tl.call(() => this._notify('Closing car door...'));
    tl.add(this.car.createDoorTween(false, 'left', 0.55));

    // Step 5: Compute front entrance position in world space & turn character
    const turnProxy = { r: 0 };
    let targetRotY = 0;
    tl.call(() => {
      this._notify(`Turning toward ${data.name}...`);
      group.updateMatrixWorld(true);
      doorWorld.set(0, 0, 2.35).applyMatrix4(group.matrixWorld);
      const dx = doorWorld.x - standWorld.x;
      const dz = doorWorld.z - standWorld.z;
      targetRotY = Math.atan2(dx, dz);
      turnProxy.r = this.character.root.rotation.y;
      this.character.setState(CHARACTER_STATES.TURNING);
      this.cameraController.startFollowing(this.character.root, new THREE.Vector3(3.8, 4.2, 6.8));
    });

    tl.to(turnProxy, {
      r: 1,
      duration: 0.45,
      ease: 'power2.inOut',
      onUpdate: () => {
        this.character.root.rotation.y = THREE.MathUtils.lerp(
          this.character.root.rotation.y,
          targetRotY,
          0.25
        );
      },
    });

    // Step 6: Walk toward the house front door
    const walkProxy = { p: 0 };
    tl.call(() => {
      this._notify(`Walking to ${data.name} entrance...`);
      this.character.setState(CHARACTER_STATES.WALKING);
      walkProxy.p = 0;
    });

    tl.to(walkProxy, {
      p: 1,
      duration: 2.2,
      ease: 'power1.inOut',
      onUpdate: () => {
        const pos = standWorld.clone().lerp(doorWorld, walkProxy.p);
        this.character.placeAt(pos, targetRotY);
        if (walkProxy.p > 0.78) {
          this.character.setState(CHARACTER_STATES.DOOR_APPROACH);
        }
      },
      onComplete: () => {
        this.character.setState(CHARACTER_STATES.IDLE);
      },
    });

    return true;
  }

  pause() {
    this.animationManager.pause();
    this._notify('Journey paused');
  }

  resume() {
    this.animationManager.resume();
    this._notify('Resuming journey...');
  }

  reset() {
    this.animationManager.kill();
    this.character.setVisible(false);
    this.character.setState(CHARACTER_STATES.IDLE);
    this.car.resetToStart();
    this.cameraController.reset();
    this.activeHouseId = null;
    this._notify('Select a house & start journey');
  }
}
