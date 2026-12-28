import * as THREE from 'three';

/**
 * Raycaster strictly scoped to `userData.interactive === true` objects inside the active interior room.
 */
export class InteractiveObjectManager {
  constructor(camera, domElement, onSelectProject) {
    this.camera = camera;
    this.domElement = domElement;
    this.onSelectProject = onSelectProject;
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.activeRoom = null;
    this.downPos = { x: 0, y: 0 };

    this._onMove = this._handleMove.bind(this);
    this._onDown = this._handleDown.bind(this);
    this._onUp = this._handleUp.bind(this);

    domElement.addEventListener('pointermove', this._onMove);
    domElement.addEventListener('pointerdown', this._onDown);
    domElement.addEventListener('pointerup', this._onUp);
  }

  setActiveRoom(roomGroup) {
    this.activeRoom = roomGroup;
  }

  _updatePointer(e) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  _hitInteractive() {
    if (!this.activeRoom || !this.activeRoom.visible) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.activeRoom.children, true);
    for (const h of hits) {
      if (h.object.userData?.interactive && h.object.userData?.project) {
        return h.object.userData.project;
      }
    }
    return null;
  }

  _handleMove(e) {
    if (!this.activeRoom) return;
    this._updatePointer(e);
    const proj = this._hitInteractive();
    this.domElement.style.cursor = proj ? 'pointer' : 'grab';
  }

  _handleDown(e) {
    this.downPos = { x: e.clientX, y: e.clientY };
  }

  _handleUp(e) {
    if (!this.activeRoom) return;
    if (Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) >= 6) return;
    this._updatePointer(e);
    const proj = this._hitInteractive();
    if (proj && this.onSelectProject) {
      this.onSelectProject(proj);
    }
  }

  dispose() {
    this.domElement.removeEventListener('pointermove', this._onMove);
    this.domElement.removeEventListener('pointerdown', this._onDown);
    this.domElement.removeEventListener('pointerup', this._onUp);
  }
}
