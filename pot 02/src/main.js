import { HOUSES } from './data/houses.js';
import { PROJECTS_BY_HOUSE } from './data/projects.js';
import { createScene, isWebGLAvailable } from './scene/createScene.js';
import { buildWorld } from './scene/buildWorld.js';
import { buildHouses } from './scene/buildHouses.js';
import { setupInteractions } from './scene/interactions.js';
import { CarController } from './scene/CarController.js';
import { CharacterController } from './scene/CharacterController.js';
import { AnimationManager } from './scene/AnimationManager.js';
import { CameraController } from './scene/CameraController.js';
import { JourneyController } from './scene/JourneyController.js';
import { HouseDoorController } from './scene/HouseDoorController.js';
import { InteriorManager } from './scene/InteriorManager.js';
import { InteriorCameraController } from './scene/InteriorCameraController.js';
import { InteractiveObjectManager } from './scene/InteractiveObjectManager.js';
import { HouseNavigationController } from './scene/HouseNavigationController.js';
import { renderProjectGallery } from './ui/ProjectGallery.js';
import { showProjectDetails, hideProjectDetails, navigateRelative } from './ui/ProjectDetailsPanel.js';
import { createProjectExplorer } from './ui/ProjectExplorer.js';

const loadingScreen = document.getElementById('loading-screen');
const loadingBar = document.getElementById('loading-bar');
const loadingStatus = document.getElementById('loading-status');
const canvasContainer = document.getElementById('canvas-container');
const fallbackSection = document.getElementById('webgl-fallback');
const fallbackGrid = document.getElementById('fallback-grid');

const hudTop = document.querySelector('.hud-top');
const journeyBar = document.getElementById('journey-bar');
const houseNav = document.getElementById('house-nav');
const houseCard = document.getElementById('house-card');
const cardBadge = document.getElementById('card-badge');
const cardAccentDot = document.getElementById('card-accent-dot');
const cardTitle = document.getElementById('card-title');
const cardTagline = document.getElementById('card-tagline');
const cardDescription = document.getElementById('card-description');
const closeCardBtn = document.getElementById('close-card-btn');
const cardResetBtn = document.getElementById('card-reset-btn');
const cardJourneyBtn = document.getElementById('card-journey-btn');
const cardEnterBtn = document.getElementById('card-enter-btn');
const resetCameraBtn = document.getElementById('reset-camera-btn');
const toggleThemeBtn = document.getElementById('toggle-theme-btn');
const qualitySelect = document.getElementById('quality-select');
const themeIcon = document.getElementById('theme-icon');
const themeLabel = document.getElementById('theme-label');

const journeyStatus = document.getElementById('journey-status');
const startJourneyBtn = document.getElementById('start-journey-btn');
const pauseJourneyBtn = document.getElementById('pause-journey-btn');
const resetJourneyBtn = document.getElementById('reset-journey-btn');

// Interior UI
const interiorHud = document.getElementById('interior-hud');
const interiorHouseName = document.getElementById('interior-house-name');
const interiorResetCamBtn = document.getElementById('interior-reset-cam-btn');
const exitHouseBtn = document.getElementById('exit-house-btn');
const projectGalleryList = document.getElementById('project-gallery-list');
const projectDetailsPanel = document.getElementById('project-details-panel');
const pdCloseBtn = document.getElementById('pd-close-btn');
const openExplorerBtn = document.getElementById('open-explorer-btn');
const projectExplorerEl = document.getElementById('project-explorer');

function setProgress(pct, text) {
  if (loadingBar) loadingBar.style.width = `${pct}%`;
  if (loadingStatus) loadingStatus.textContent = text;
}

function renderFallback() {
  loadingScreen.classList.add('is-hidden');
  fallbackSection.hidden = false;
  fallbackGrid.innerHTML = HOUSES.map(
    (h) => `
    <article class="fallback-card" style="--accent-default: ${h.accent}">
      <span class="fallback-cat">${h.category}</span>
      <h2>${h.name}</h2>
      <p>${h.description}</p>
    </article>
  `
  ).join('');
}

function buildBottomNav(onSelect) {
  houseNav.innerHTML = '';
  const pillMap = new Map();

  HOUSES.forEach((house) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-pill';
    btn.style.setProperty('--pill-accent', house.accent);
    btn.innerHTML = `<span class="pill-dot" aria-hidden="true"></span><span>${house.name}</span>`;
    btn.addEventListener('click', () => onSelect(house.id));
    houseNav.appendChild(btn);
    pillMap.set(house.id, btn);
  });

  return pillMap;
}

function init() {
  if (!isWebGLAvailable()) {
    renderFallback();
    return;
  }

  setProgress(20, 'Setting up sky & lighting...');
  const sceneCtx = createScene(canvasContainer);

  setProgress(45, 'Growing miniature village...');
  const world = buildWorld(sceneCtx.scene);

  setProgress(70, 'Constructing five project houses...');
  const houses = buildHouses(sceneCtx.scene);

  setProgress(88, 'Preparing car, character & interiors...');
  const car = new CarController(sceneCtx.scene, world.roadCurve);
  const character = new CharacterController(sceneCtx.scene);
  const animationManager = new AnimationManager();
  const cameraController = new CameraController(sceneCtx.camera, sceneCtx.controls);

  // Phase 3 controllers
  const doorController = new HouseDoorController(houses.houseMap);
  const interiorManager = new InteriorManager(sceneCtx.scene, [
    world.worldGroup,
    houses.housesGroup,
    car.root,
    character.root,
  ]);
  const interiorCamera = new InteriorCameraController(sceneCtx.camera, sceneCtx.controls);
  const interactiveObjects = new InteractiveObjectManager(
    sceneCtx.camera,
    sceneCtx.renderer.domElement,
    (project) => {
      const list = PROJECTS_BY_HOUSE[project.houseId] || [project];
      showProjectDetails(projectDetailsPanel, project, list);
    }
  );

  let selectedHouseId = HOUSES[0].id;
  let pillMap = new Map();

  const updateActivePill = (id) => {
    pillMap.forEach((btn, key) => {
      btn.classList.toggle('is-active', key === id);
    });
  };

  const showHouseCard = (house) => {
    if (interiorManager.isInside()) return;
    selectedHouseId = house.id;
    houseCard.style.setProperty('--accent-default', house.accent);
    cardBadge.textContent = house.category;
    cardAccentDot.style.background = house.accent;
    cardTitle.textContent = house.name;
    cardTagline.textContent = house.tagline;
    cardDescription.textContent = house.description;
    houseCard.hidden = false;
    updateActivePill(house.id);
    if (!animationManager.isRunning() && journeyStatus) {
      journeyStatus.textContent = `Ready: ${house.name}`;
    }
  };

  const hideHouseCard = () => {
    houseCard.hidden = true;
    updateActivePill(null);
  };

  const houseNavController = new HouseNavigationController({
    doorController,
    interiorManager,
    interiorCamera,
    interactiveObjects,
    cameraController,
    onEnter: (houseId) => {
      const h = houses.houseMap.get(houseId)?.data;
      if (hudTop) hudTop.hidden = true;
      if (journeyBar) journeyBar.hidden = true;
      if (houseNav) houseNav.hidden = true;
      hideHouseCard();
      if (interiorHouseName && h) interiorHouseName.textContent = h.name;
      renderProjectGallery(
        projectGalleryList,
        PROJECTS_BY_HOUSE[houseId] || [],
        (project) => showProjectDetails(projectDetailsPanel, project, PROJECTS_BY_HOUSE[houseId] || [])
      );
      if (interiorHud) interiorHud.hidden = false;
    },
    onExit: () => {
      if (interiorHud) interiorHud.hidden = true;
      hideProjectDetails(projectDetailsPanel);
      if (hudTop) hudTop.hidden = false;
      if (journeyBar) journeyBar.hidden = false;
      if (houseNav) houseNav.hidden = false;
    },
  });

  const journey = new JourneyController({
    car,
    character,
    animationManager,
    cameraController,
    houseMap: houses.houseMap,
    onStep: (text) => {
      if (journeyStatus) journeyStatus.textContent = text;
    },
  });

  animationManager.onStateChange = (state) => {
    if (state === 'playing') {
      startJourneyBtn.hidden = true;
      pauseJourneyBtn.hidden = false;
      pauseJourneyBtn.textContent = '⏸ Pause';
    } else if (state === 'paused') {
      startJourneyBtn.hidden = true;
      pauseJourneyBtn.hidden = false;
      pauseJourneyBtn.textContent = '▶ Resume';
    } else {
      startJourneyBtn.hidden = false;
      pauseJourneyBtn.hidden = true;
    }
  };

  const interactions = setupInteractions({
    camera: sceneCtx.camera,
    controls: sceneCtx.controls,
    domElement: sceneCtx.renderer.domElement,
    houseMap: houses.houseMap,
    houseMeshes: houses.houseMeshes,
    onSelectHouse: showHouseCard,
    onResetView: hideHouseCard,
  });

  pillMap = buildBottomNav((houseId) => interactions.focusHouse(houseId));

  const triggerStartJourney = () => {
    if (animationManager.isRunning() || interiorManager.isInside()) return;
    hideHouseCard();
    journey.startJourney(selectedHouseId);
  };

  startJourneyBtn.addEventListener('click', triggerStartJourney);
  cardJourneyBtn.addEventListener('click', triggerStartJourney);
  cardEnterBtn.addEventListener('click', () => {
    if (animationManager.isRunning()) return;
    houseNavController.enterHouse(selectedHouseId);
  });

  exitHouseBtn.addEventListener('click', () => houseNavController.exitHouse());
  interiorResetCamBtn.addEventListener('click', () => interiorCamera.resetInteriorView());
  pdCloseBtn.addEventListener('click', () => hideProjectDetails(projectDetailsPanel));

  const projectExplorer = createProjectExplorer({
    container: projectExplorerEl,
    onSelectProject: (project, list) => {
      showProjectDetails(projectDetailsPanel, project, list);
    },
  });

  if (openExplorerBtn) {
    openExplorerBtn.addEventListener('click', () => projectExplorer.open());
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!projectDetailsPanel.hidden) hideProjectDetails(projectDetailsPanel);
      else if (projectExplorerEl && !projectExplorerEl.hidden) projectExplorer.close();
    } else if (!projectDetailsPanel.hidden && e.key === 'ArrowRight') {
      navigateRelative(1);
    } else if (!projectDetailsPanel.hidden && e.key === 'ArrowLeft') {
      navigateRelative(-1);
    }
  });

  pauseJourneyBtn.addEventListener('click', () => {
    if (animationManager.state === 'playing') journey.pause();
    else if (animationManager.state === 'paused') journey.resume();
  });

  resetJourneyBtn.addEventListener('click', () => {
    doorController.closeAllInstant();
    journey.reset();
    hideHouseCard();
  });

  closeCardBtn.addEventListener('click', hideHouseCard);
  cardResetBtn.addEventListener('click', () => interactions.resetCamera());
  resetCameraBtn.addEventListener('click', () => {
    cameraController.stopFollowing();
    interactions.resetCamera();
  });

  // Day / Night toggle
  let isNight = false;
  toggleThemeBtn.addEventListener('click', () => {
    isNight = !isNight;
    document.body.classList.toggle('night-mode', isNight);
    sceneCtx.setLightingMode(isNight);
    world.setNightMode(isNight);
    houses.setNightMode(isNight);
    car.setNightMode(isNight);
    themeIcon.textContent = isNight ? '☀️' : '🌙';
    themeLabel.textContent = isNight ? 'Day' : 'Night';
  });

  // Graphics Quality Preset
  if (qualitySelect) {
    sceneCtx.setQualityPreset('auto');
    qualitySelect.addEventListener('change', () => {
      sceneCtx.setQualityPreset(qualitySelect.value);
    });
  }

  // Respect prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Animation loop
  let prevTime = performance.now();
  const startTime = prevTime;
  const animate = () => {
    requestAnimationFrame(animate);
    const now = performance.now();
    const delta = Math.min(0.05, (now - prevTime) * 0.001);
    const elapsed = (now - startTime) * 0.001;
    prevTime = now;

    if (!interiorManager.isInside()) {
      if (!prefersReducedMotion) world.update(elapsed);
      character.update(delta);
      cameraController.update(delta);
    }
    sceneCtx.controls.update();
    sceneCtx.renderer.render(sceneCtx.scene, sceneCtx.camera);
  };
  animate();

  setProgress(100, 'Welcome to the village!');
  setTimeout(() => {
    loadingScreen.classList.add('is-hidden');
  }, 400);
}

init();
