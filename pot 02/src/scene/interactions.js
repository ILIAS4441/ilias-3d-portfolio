import * as THREE from 'three';
import gsap from 'gsap';
import { DEFAULT_CAMERA_POS, DEFAULT_CAMERA_TARGET } from './createScene.js';

export function setupInteractions({ camera, controls, domElement, houseMap, houseMeshes, onSelectHouse, onResetView }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredId = null;
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(event) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function findHoveredHouse() {
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(houseMeshes, true);
    if (hits.length > 0) {
      return hits[0].object.userData.houseId || null;
    }
    return null;
  }

  function setHoverVisual(id, active) {
    if (!id || !houseMap.has(id)) return;
    const { group } = houseMap.get(id);
    gsap.to(group.position, {
      y: active ? 0.16 : 0,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  function focusHouse(houseId) {
    const entry = houseMap.get(houseId);
    if (!entry) return;
    const { data } = entry;

    const targetPos = new THREE.Vector3(
      data.position.x + data.cameraOffset.x,
      data.cameraOffset.y,
      data.position.z + data.cameraOffset.z
    );
    const targetLook = new THREE.Vector3(data.position.x, 1.5, data.position.z);

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 1.05,
      ease: 'power3.inOut',
    });
    gsap.to(controls.target, {
      x: targetLook.x,
      y: targetLook.y,
      z: targetLook.z,
      duration: 1.05,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    if (onSelectHouse) onSelectHouse(data);
  }

  function resetCamera() {
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    gsap.to(camera.position, {
      x: DEFAULT_CAMERA_POS.x,
      y: DEFAULT_CAMERA_POS.y,
      z: DEFAULT_CAMERA_POS.z,
      duration: 1.0,
      ease: 'power3.inOut',
    });
    gsap.to(controls.target, {
      x: DEFAULT_CAMERA_TARGET.x,
      y: DEFAULT_CAMERA_TARGET.y,
      z: DEFAULT_CAMERA_TARGET.z,
      duration: 1.0,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    if (onResetView) onResetView();
  }

  const handlePointerMove = (e) => {
    updatePointer(e);
    const hitId = findHoveredHouse();
    if (hitId !== hoveredId) {
      if (hoveredId) setHoverVisual(hoveredId, false);
      hoveredId = hitId;
      if (hoveredId) setHoverVisual(hoveredId, true);
      domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
    }
  };

  const handlePointerDown = (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
    domElement.style.cursor = hoveredId ? 'pointer' : 'grabbing';
  };

  const handlePointerUp = (e) => {
    const dx = e.clientX - pointerDownPos.x;
    const dy = e.clientY - pointerDownPos.y;
    const moved = Math.hypot(dx, dy);
    domElement.style.cursor = hoveredId ? 'pointer' : 'grab';

    // Only treat as a click if pointer barely moved (not orbiting)
    if (moved < 6) {
      updatePointer(e);
      const hitId = findHoveredHouse();
      if (hitId) {
        focusHouse(hitId);
      }
    }
  };

  domElement.style.cursor = 'grab';
  domElement.addEventListener('pointermove', handlePointerMove);
  domElement.addEventListener('pointerdown', handlePointerDown);
  domElement.addEventListener('pointerup', handlePointerUp);

  return {
    focusHouse,
    resetCamera,
    dispose: () => {
      domElement.removeEventListener('pointermove', handlePointerMove);
      domElement.removeEventListener('pointerdown', handlePointerDown);
      domElement.removeEventListener('pointerup', handlePointerUp);
    },
  };
}
