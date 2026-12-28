import { buildInteriorRoom } from './InteriorEnvironment.js';

/**
 * Lazy-builds and caches the active cutaway interior room.
 * Swaps visibility between the outdoor village groups and the interior room
 * to keep draw calls low and prevent wall clipping.
 */
export class InteriorManager {
  constructor(scene, outdoorObjects = []) {
    this.scene = scene;
    this.outdoorObjects = outdoorObjects;
    this.cache = new Map();
    this.activeHouseId = null;
    this.activeGroup = null;
  }

  enter(houseId) {
    // Hide outdoor village
    this.outdoorObjects.forEach((obj) => {
      if (obj) obj.visible = false;
    });

    // Hide previous interior if any
    if (this.activeGroup) {
      this.activeGroup.visible = false;
    }

    // Lazy-build interior
    let group = this.cache.get(houseId);
    if (!group) {
      group = buildInteriorRoom(houseId);
      this.cache.set(houseId, group);
      this.scene.add(group);
    }

    group.visible = true;
    this.activeGroup = group;
    this.activeHouseId = houseId;
    return group;
  }

  exit() {
    if (this.activeGroup) {
      this.activeGroup.visible = false;
      this.activeGroup = null;
    }
    this.activeHouseId = null;

    // Restore outdoor village
    this.outdoorObjects.forEach((obj) => {
      if (obj) obj.visible = true;
    });
  }

  getActiveGroup() {
    return this.activeGroup;
  }

  isInside() {
    return this.activeHouseId !== null;
  }

  dispose() {
    this.cache.forEach((group) => {
      this.scene.remove(group);
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    });
    this.cache.clear();
  }
}
