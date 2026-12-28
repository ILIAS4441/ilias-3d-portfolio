import * as THREE from 'three';

/**
 * Cute stylized low-poly cartoon character with an articulated skeletal hierarchy:
 * root -> hips -> torso -> head (beanie, eyes, smile), backpack, left/right arm pivots,
 * left/right leg pivots (with shoes).
 *
 * Also supports THREE.AnimationMixer if a rigged GLB model is loaded in the future
 * via `attachGLTFModel(gltf)`. When no external GLB is present, it runs a smooth
 * articulated procedural animation state machine for:
 * Idle, Walking, Standing, Exiting Car, Turning, Door Approach.
 */
export const CHARACTER_STATES = {
  IDLE: 'Idle',
  WALKING: 'Walking',
  STANDING: 'Standing',
  EXITING_CAR: 'Exiting Car',
  TURNING: 'Turning',
  DOOR_APPROACH: 'Door Approach',
};

export class CharacterController {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'CartoonCharacter';

    this.state = CHARACTER_STATES.IDLE;
    this.phase = 0;
    this.mixer = null;
    this.actions = new Map();
    this.activeAction = null;

    this.joints = {};
    this._buildProceduralRig();
    this.root.visible = false;
    this.scene.add(this.root);
  }

  _buildProceduralRig() {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfad2b8, roughness: 0.65 });
    const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.75 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.6 });
    const beanieMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.78 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.75 });
    const backpackMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });

    // Hips anchor
    const hips = new THREE.Group();
    hips.position.y = 0.68;
    this.root.add(hips);
    this.joints.hips = hips;

    // Torso (hoodie)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.38), hoodieMat);
    torso.position.y = 0.32;
    torso.castShadow = true;
    torso.receiveShadow = true;
    hips.add(torso);
    this.joints.torso = torso;

    // Cute backpack
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.2), backpackMat);
    backpack.position.set(0, 0.32, -0.26);
    backpack.castShadow = true;
    hips.add(backpack);

    // Head group
    const head = new THREE.Group();
    head.position.set(0, 0.82, 0);
    hips.add(head);
    this.joints.head = head;

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), skinMat);
    headMesh.scale.set(1.05, 0.96, 1.0);
    headMesh.castShadow = true;
    head.add(headMesh);

    // Hair tuft + Beanie
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.16), hairMat);
    hair.position.set(0, 0.11, 0.2);
    head.add(hair);

    const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), beanieMat);
    beanie.position.y = 0.05;
    beanie.castShadow = true;
    head.add(beanie);

    const beanieRim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.05, 8, 18), beanieMat);
    beanieRim.rotation.x = Math.PI / 2;
    beanieRim.position.y = 0.08;
    head.add(beanieRim);

    // Eyes
    [-0.1, 0.1].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
      eye.position.set(ex, 0.01, 0.26);
      head.add(eye);
    });

    // Arms (pivoted at shoulder)
    const buildArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.36, 0.54, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.4, 8), hoodieMat);
      sleeve.position.y = -0.18;
      sleeve.castShadow = true;
      pivot.add(sleeve);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), skinMat);
      hand.position.y = -0.4;
      pivot.add(hand);

      hips.add(pivot);
      return pivot;
    };
    this.joints.leftArm = buildArm(-1);
    this.joints.rightArm = buildArm(1);

    // Legs (pivoted at hip)
    const buildLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.15, 0.06, 0);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.48, 8), pantsMat);
      leg.position.y = -0.24;
      leg.castShadow = true;
      pivot.add(leg);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.32), shoeMat);
      shoe.position.set(0, -0.52, 0.05);
      shoe.castShadow = true;
      pivot.add(shoe);

      hips.add(pivot);
      return pivot;
    };
    this.joints.leftLeg = buildLeg(-1);
    this.joints.rightLeg = buildLeg(1);
  }

  /**
   * Optional hook for integrating a rigged GLB/GLTF character later.
   * Uses THREE.AnimationMixer with smooth cross-fades.
   */
  attachGLTFModel(gltf) {
    if (!gltf?.scene) return;
    this.root.clear();
    this.root.add(gltf.scene);
    if (gltf.animations && gltf.animations.length > 0) {
      this.mixer = new THREE.AnimationMixer(gltf.scene);
      gltf.animations.forEach((clip) => {
        this.actions.set(clip.name.toLowerCase(), this.mixer.clipAction(clip));
      });
    }
  }

  setState(newState) {
    if (this.state === newState) return;
    this.state = newState;

    if (this.mixer && this.actions.size > 0) {
      const key = newState.toLowerCase();
      const next = this.actions.get(key) || this.actions.get('idle');
      if (next && next !== this.activeAction) {
        if (this.activeAction) this.activeAction.fadeOut(0.22);
        next.reset().fadeIn(0.22).play();
        this.activeAction = next;
      }
    }
  }

  setVisible(visible) {
    this.root.visible = visible;
  }

  placeAt(vec3, rotationY = 0) {
    this.root.position.set(vec3.x, 0.06, vec3.z);
    this.root.rotation.y = rotationY;
  }

  update(delta) {
    if (this.mixer) {
      this.mixer.update(delta);
      return;
    }

    if (!this.root.visible) return;
    const { hips, head, leftArm, rightArm, leftLeg, rightLeg } = this.joints;
    if (!hips) return;

    this.phase += delta;

    if (this.state === CHARACTER_STATES.WALKING || this.state === CHARACTER_STATES.DOOR_APPROACH) {
      const speed = this.state === CHARACTER_STATES.DOOR_APPROACH ? 7.5 : 10.5;
      const s = Math.sin(this.phase * speed);
      const bob = Math.abs(Math.cos(this.phase * speed)) * 0.06;

      hips.position.y = 0.68 + bob;
      leftLeg.rotation.x = s * 0.65;
      rightLeg.rotation.x = -s * 0.65;
      leftArm.rotation.x = -s * 0.55;
      rightArm.rotation.x = s * 0.55;
      head.rotation.y = Math.sin(this.phase * 2.5) * 0.05;
      head.rotation.z = Math.sin(this.phase * speed * 0.5) * 0.03;
    } else if (this.state === CHARACTER_STATES.EXITING_CAR) {
      const s = Math.sin(this.phase * 6);
      hips.position.y = 0.64 + Math.abs(s) * 0.05;
      leftLeg.rotation.x = 0.35 + s * 0.2;
      rightLeg.rotation.x = -0.25 - s * 0.2;
      leftArm.rotation.x = -0.4;
      rightArm.rotation.x = -0.4;
      head.rotation.y = 0;
    } else if (this.state === CHARACTER_STATES.TURNING) {
      hips.position.y = 0.68;
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x *= 0.85;
      rightArm.rotation.x *= 0.85;
      head.rotation.y = Math.sin(this.phase * 4) * 0.14;
    } else {
      // Idle / Standing breathing & subtle wave sway
      const breath = Math.sin(this.phase * 2.6);
      hips.position.y = 0.68 + breath * 0.018;
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x = breath * 0.06;
      rightArm.rotation.x = -breath * 0.06;
      head.rotation.y = Math.sin(this.phase * 1.4) * 0.08;
      head.rotation.z = Math.sin(this.phase * 1.8) * 0.03;
    }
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
