import gsap from 'gsap';

/**
 * Controls individual hinged front doors for all five houses using GSAP.
 * Tracks door state ('closed' | 'opening' | 'open' | 'closing') to prevent overlapping animations.
 */
export class HouseDoorController {
  constructor(houseMap) {
    this.houseMap = houseMap;
    this.states = new Map();
    houseMap.forEach((_, id) => {
      this.states.set(id, 'closed');
    });
  }

  getState(houseId) {
    return this.states.get(houseId) || 'closed';
  }

  openDoor(houseId, duration = 0.85) {
    const entry = this.houseMap.get(houseId);
    if (!entry?.doorPivot) return Promise.resolve();
    const state = this.getState(houseId);
    if (state === 'open' || state === 'opening') return Promise.resolve();

    this.states.set(houseId, 'opening');
    return new Promise((resolve) => {
      gsap.to(entry.doorPivot.rotation, {
        y: -1.65,
        duration,
        ease: 'power2.out',
        onComplete: () => {
          this.states.set(houseId, 'open');
          resolve();
        },
      });
    });
  }

  closeDoor(houseId, duration = 0.7) {
    const entry = this.houseMap.get(houseId);
    if (!entry?.doorPivot) return Promise.resolve();
    const state = this.getState(houseId);
    if (state === 'closed' || state === 'closing') return Promise.resolve();

    this.states.set(houseId, 'closing');
    return new Promise((resolve) => {
      gsap.to(entry.doorPivot.rotation, {
        y: 0,
        duration,
        ease: 'power2.inOut',
        onComplete: () => {
          this.states.set(houseId, 'closed');
          resolve();
        },
      });
    });
  }

  closeAllInstant() {
    this.houseMap.forEach((entry, id) => {
      if (entry?.doorPivot) {
        gsap.killTweensOf(entry.doorPivot.rotation);
        entry.doorPivot.rotation.y = 0;
      }
      this.states.set(id, 'closed');
    });
  }
}
