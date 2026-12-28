/**
 * Coordinates the complete Enter House and Exit House sequences
 * while preventing overlapping transitions.
 */
export class HouseNavigationController {
  constructor({
    doorController,
    interiorManager,
    interiorCamera,
    interactiveObjects,
    cameraController,
    onEnter,
    onExit,
  }) {
    this.doorController = doorController;
    this.interiorManager = interiorManager;
    this.interiorCamera = interiorCamera;
    this.interactiveObjects = interactiveObjects;
    this.cameraController = cameraController;
    this.onEnter = onEnter;
    this.onExit = onExit;
    this.busy = false;
    this.currentHouseId = null;
  }

  async enterHouse(houseId) {
    if (this.busy || this.interiorManager.isInside()) return;
    this.busy = true;
    this.currentHouseId = houseId;

    this.cameraController.stopFollowing();
    // 1. Open front door smoothly on its hinge pivot
    await this.doorController.openDoor(houseId, 0.85);

    // 2. Swap to lazy-built interior room
    const roomGroup = this.interiorManager.enter(houseId);
    this.interactiveObjects.setActiveRoom(roomGroup);

    // 3. Smooth camera transition into the cutaway room
    await this.interiorCamera.transitionToInterior(0.85);

    if (this.onEnter) this.onEnter(houseId);
    this.busy = false;
  }

  async exitHouse() {
    if (this.busy || !this.interiorManager.isInside()) return;
    this.busy = true;
    const prevId = this.currentHouseId;

    this.interactiveObjects.setActiveRoom(null);
    if (this.onExit) this.onExit();

    // 1. Restore outdoor village & transition camera back
    this.interiorManager.exit();
    await this.interiorCamera.transitionToVillage(0.85);

    // 2. Close house door smoothly
    if (prevId) {
      await this.doorController.closeDoor(prevId, 0.65);
    }

    this.currentHouseId = null;
    this.busy = false;
  }
}
