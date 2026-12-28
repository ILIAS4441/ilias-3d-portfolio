import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 19, 28);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0.5, 0.8, -3.2);

export function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function createSkyDome() {
  const skyGeo = new THREE.SphereGeometry(120, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x5fa8f5) },
      bottomColor: { value: new THREE.Color(0xf7ecd5) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition + vec3(0.0, 22.0, 0.0)).y;
        float t = clamp(pow(max(h, 0.0), 0.72), 0.0, 1.0);
        gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(skyGeo, skyMat);
  dome.name = 'SkyDome';
  return dome;
}

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xdceeff, 0.011);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 220);
  camera.position.copy(DEFAULT_CAMERA_POS);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(DEFAULT_CAMERA_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI / 2 - 0.12;
  controls.minPolarAngle = 0.25;
  controls.minDistance = 8;
  controls.maxDistance = 48;
  controls.enablePan = true;
  controls.panSpeed = 0.7;
  controls.update();

  // Sky dome
  const skyDome = createSkyDome();
  scene.add(skyDome);

  // Lighting rig
  const hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x6f9e56, 0.95);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4dd, 1.85);
  sunLight.position.set(18, 28, 20);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 5;
  sunLight.shadow.camera.far = 75;
  const d = 24;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xa5d8ff, 0.45);
  fillLight.position.set(-20, 12, -16);
  scene.add(fillLight);

  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', handleResize);

  const setLightingMode = (isNight) => {
    if (isNight) {
      skyDome.material.uniforms.topColor.value.set(0x090f24);
      skyDome.material.uniforms.bottomColor.value.set(0x1b294d);
      scene.fog.color.set(0x121c38);
      scene.fog.density = 0.014;
      hemiLight.color.set(0x6b88d6);
      hemiLight.groundColor.set(0x1c2540);
      hemiLight.intensity = 0.55;
      sunLight.color.set(0x9ec5ff);
      sunLight.intensity = 0.72;
      fillLight.color.set(0x38bdf8);
      fillLight.intensity = 0.35;
      renderer.toneMappingExposure = 1.15;
    } else {
      skyDome.material.uniforms.topColor.value.set(0x5fa8f5);
      skyDome.material.uniforms.bottomColor.value.set(0xf7ecd5);
      scene.fog.color.set(0xdceeff);
      scene.fog.density = 0.011;
      hemiLight.color.set(0xdff0ff);
      hemiLight.groundColor.set(0x6f9e56);
      hemiLight.intensity = 0.95;
      sunLight.color.set(0xfff4dd);
      sunLight.intensity = 1.85;
      fillLight.color.set(0xa5d8ff);
      fillLight.intensity = 0.45;
      renderer.toneMappingExposure = 1.08;
    }
  };

  const setQualityPreset = (preset = 'auto') => {
    const isSmallScreen = window.innerWidth <= 768;
    const effective = preset === 'auto' ? (isSmallScreen ? 'medium' : 'high') : preset;

    if (effective === 'low') {
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = false;
      sunLight.castShadow = false;
    } else if (effective === 'medium') {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
    } else {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      sunLight.castShadow = true;
    }
    renderer.shadowMap.needsUpdate = true;
    return effective;
  };

  return {
    scene,
    camera,
    renderer,
    controls,
    setLightingMode,
    setQualityPreset,
    dispose: () => {
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    },
  };
}
