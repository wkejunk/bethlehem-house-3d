import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createMaterialLibrary } from './textures.js';
import { buildPillaredHouse, HOUSE_DIMS } from './house.js';
import { populateFurnishings } from './furnishings.js';
import { populateAnimals } from './animals.js';
import { populatePeople } from './people.js';
import { TOUR_STOPS } from './annotations.js';

// =========================================================================
// SCENE, CAMERA & RENDERER SETUP
// =========================================================================
const container = document.getElementById('viewport');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  46,
  window.innerWidth / window.innerHeight,
  0.08,
  140,
);
camera.position.set(10.5, 6.8, 12.2);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});

// Detect software WebGL (e.g. SwiftShader / llvmpipe / headless) so we never starve the UI thread
let isSoftwareRenderer = false;
try {
  const gl = renderer.getContext();
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  const rendererStr = dbg
    ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
    : String(gl.getParameter(gl.RENDERER) || '');
  isSoftwareRenderer = /swiftshader|llvmpipe|software|mesa offscreen|basic render/i.test(rendererStr);
} catch (_) {
  isSoftwareRenderer = false;
}

renderer.setPixelRatio(isSoftwareRenderer ? 1 : Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // Re-render static shadows ONLY when cutaways change!
renderer.shadowMap.needsUpdate = true;
renderer.shadowMap.type = isSoftwareRenderer ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// Orbit Controls (active in Orbit mode)
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.dampingFactor = 0.08;
orbit.maxPolarAngle = Math.PI * 0.495;
orbit.minDistance = 1.8;
orbit.maxDistance = 30;
orbit.target.set(0.0, 2.6, 0.2);

// =========================================================================
// ATMOSPHERE: DAYLIGHT & STARRY BETHLEHEM NIGHT
// =========================================================================
const DAY_BG = new THREE.Color('#d9cbb4');
const NIGHT_BG = new THREE.Color('#0c1428');
const currentBg = DAY_BG.clone();
scene.background = currentBg;
scene.fog = new THREE.FogExp2(DAY_BG.getHex(), 0.012);

// Sky hemisphere fill
const hemiLight = new THREE.HemisphereLight(0xfff5e4, 0x8f7454, 0.85);
scene.add(hemiLight);

// Primary Sun / Moon directional light with static-on-demand shadows
const sunLight = new THREE.DirectionalLight(0xfff0d4, 2.25);
sunLight.position.set(13, 18, 11);
sunLight.castShadow = true;
const shadowRes = isSoftwareRenderer ? 512 : 1024;
sunLight.shadow.mapSize.set(shadowRes, shadowRes);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 48;
sunLight.shadow.camera.left = -12;
sunLight.shadow.camera.right = 12;
sunLight.shadow.camera.top = 12;
sunLight.shadow.camera.bottom = -12;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Subtle warm bounce fill from opposite front-left
const bounceLight = new THREE.DirectionalLight(0xdcc098, 0.48);
bounceLight.position.set(-10, 6, 9);
scene.add(bounceLight);

// Starfield dome for Bethlehem Night mode
function createStarfield() {
  const count = 900;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.15 + Math.random() * 0.85); // upper hemisphere
    const r = 52 + Math.random() * 14;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const warmth = 0.85 + Math.random() * 0.15;
    colors[i * 3] = warmth;
    colors[i * 3 + 1] = warmth * (0.92 + Math.random() * 0.08);
    colors[i * 3 + 2] = 0.82 + Math.random() * 0.18;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.42,
    vertexColors: true,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const pts = new THREE.Points(geo, mat);

  // Bright star in the eastern Bethlehem sky
  const brightStar = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfff6d4, transparent: true, opacity: 0.0 }),
  );
  brightStar.position.set(18, 28, -32);
  pts.add(brightStar);

  return { pts, mat, brightStar };
}
const starfield = createStarfield();
scene.add(starfield.pts);

// =========================================================================
// BUILD HOUSE, FURNISHINGS & ANIMALS
// =========================================================================
const mats = createMaterialLibrary();
const { root: houseRoot, groups } = buildPillaredHouse(mats);
scene.add(houseRoot);

const { lamps, interactiveCovers } = populateFurnishings(groups, mats);
const { animals } = populateAnimals(groups, mats);
const { people } = populatePeople(groups, mats);

// =========================================================================
// STATE MANAGEMENT
// =========================================================================
const state = {
  isNight: false,
  nightBlend: 0, // 0 = daylight, 1 = night
  mode: 'orbit', // 'orbit' | 'walk'
  walkFloor: 'lower', // 'lower' | 'upper' | 'roof' | 'outside'
  cutaway: {
    front: true, // true = wall visible
    right: true,
    upper: true,
    roof: true,
  },
  people: {
    upper: false,
    lower: false,
    helpers: false,
    shepherds: false,
  },
  showLabels: true,
  activeStopId: 'exterior',
  cisternClosed: true,
  cisternOpenBlend: 0, // 0 = seated closed, 1 = slid open beside collar
  interact: {
    penGateOpen: false,
    penGateBlend: 0,
    frontDoorOpen: true,
    frontDoorBlend: 1,
    roofHatchOpen: true,
    roofHatchBlend: 1,
    cookPotOpen: false,
    cookPotBlend: 0,
    tabunOpen: false,
    tabunBlend: 0,
    diningCoverOpen: false,
    diningCoverBlend: 0,
    lampPulse: 0,
  },
};

// Smooth camera transition tween for Orbit mode
let camTween = null;

function applyCutawayVisibility() {
  const { front, right, upper, roof } = state.cutaway;
  // Lower walls
  groups.frontWallLower.visible = front;
  groups.rightWallLower.visible = right;
  // Upper level
  groups.upperStructure.visible = upper;
  groups.upperFurnishings.visible = upper;
  groups.frontWallUpper.visible = upper && front;
  groups.rightWallUpper.visible = upper && right;
  // Roof level
  const roofVis = upper && roof;
  groups.roofStructure.visible = roofVis;
  groups.roofFrontParapet.visible = roofVis && front;
  groups.roofRightParapet.visible = roofVis && right;
  // People per level + helpers + shepherds
  groups.upperPeopleGroup.visible = upper && state.people.upper;
  groups.lowerPeopleGroup.visible = state.people.lower;
  groups.lowerHelpersGroup.visible = state.people.helpers;
  groups.shepherdsGroup.visible = state.people.shepherds;

  renderer.shadowMap.needsUpdate = true;
  syncCutawayUI();
}

function setCutaway(next) {
  state.cutaway = { ...state.cutaway, ...next };
  // If upper is turned off, also keep roof logically off unless re-enabled
  applyCutawayVisibility();
}

function setPeopleVisibility(next) {
  state.people = { ...state.people, ...next };
  applyCutawayVisibility();
  wakeRender(900);
}

function transitionToOrbitView(posArr, targetArr, duration = 0.85) {
  if (state.mode === 'walk') {
    setCameraMode('orbit');
  }
  camTween = {
    startPos: camera.position.clone(),
    endPos: new THREE.Vector3(...posArr),
    startTarget: orbit.target.clone(),
    endTarget: new THREE.Vector3(...targetArr),
    t: 0,
    duration,
  };
}

// =========================================================================
// FIRST-PERSON WALK-THROUGH ENGINE (Drag-to-Look + WASD/Arrows + Floor Jump)
// =========================================================================
const walk = {
  yaw: 0, // looking along -Z (into house)
  pitch: -0.05,
  isDragging: false,
  lastX: 0,
  lastY: 0,
  keys: new Set(),
  padDir: { forward: 0, right: 0 },
  eyeOffset: 1.62,
};

const WALK_SPAWNS = {
  outside: { pos: [0.0, 1.62, 6.6], yaw: 0, pitch: 0.04 },
  lower: { pos: [-0.25, 1.62, 3.65], yaw: -0.35, pitch: -0.14 },
  upper: { pos: [-1.75, HOUSE_DIMS.upperFloorY + 1.62, 2.35], yaw: -0.58, pitch: -0.14 },
  roof: { pos: [-1.4, HOUSE_DIMS.roofFloorY + 1.62, 2.1], yaw: -0.45, pitch: -0.1 },
};

function updateWalkOrientation() {
  const euler = new THREE.Euler(walk.pitch, walk.yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(euler);
}

function teleportWalkFloor(floorKey) {
  state.walkFloor = floorKey;
  const sp = WALK_SPAWNS[floorKey] || WALK_SPAWNS.lower;
  camera.position.set(...sp.pos);
  walk.yaw = sp.yaw;
  walk.pitch = sp.pitch;
  updateWalkOrientation();

  // Ensure structure is visible around player when walking inside!
  if (floorKey === 'upper') {
    setCutaway({ front: true, right: true, upper: true, roof: true });
  } else if (floorKey === 'roof') {
    setCutaway({ front: true, right: true, upper: true, roof: true });
  }
  syncWalkFloorUI();
}

function setCameraMode(mode) {
  state.mode = mode;
  camTween = null;

  if (mode === 'walk') {
    orbit.enabled = false;
    // Close cutaways for authentic fully enclosed walk-through!
    setCutaway({ front: true, right: true, upper: true, roof: true });
    teleportWalkFloor(state.walkFloor === 'roof' ? 'lower' : state.walkFloor);
    document.body.classList.add('mode-walk');
  } else {
    orbit.enabled = true;
    document.body.classList.remove('mode-walk');
    // Aim orbit target just ahead of current camera smoothly
    const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    orbit.target.copy(camera.position).addScaledVector(lookDir, 4.5);
    orbit.target.y = Math.max(0.5, Math.min(5.5, orbit.target.y));
    orbit.update();
  }
  syncModeUI();
}

// Mouse & touch drag-to-look in Walk mode
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'walk') {
    camTween = null; // user grabbed orbit camera
    return;
  }
  walk.isDragging = true;
  walk.lastX = e.clientX;
  walk.lastY = e.clientY;
  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (state.mode !== 'walk' || !walk.isDragging) return;
  const dx = e.clientX - walk.lastX;
  const dy = e.clientY - walk.lastY;
  walk.lastX = e.clientX;
  walk.lastY = e.clientY;
  walk.yaw -= dx * 0.0042;
  walk.pitch = Math.max(-1.25, Math.min(1.15, walk.pitch - dy * 0.0038));
  updateWalkOrientation();
});

renderer.domElement.addEventListener('pointerup', (e) => {
  walk.isDragging = false;
  if (renderer.domElement.hasPointerCapture(e.pointerId)) {
    renderer.domElement.releasePointerCapture(e.pointerId);
  }
});

// Keyboard navigation
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const code = e.code;
  walk.keys.add(code);

  if (code === 'KeyN') {
    toggleDayNight();
  } else if (code === 'KeyV') {
    setCameraMode(state.mode === 'walk' ? 'orbit' : 'walk');
  } else if (code === 'Digit1') {
    selectTourStop('exterior');
  } else if (code === 'Digit2') {
    selectTourStop('manger');
  } else if (code === 'Digit3') {
    selectTourStop('kataluma');
  } else if (code === 'Digit4') {
    selectTourStop('animals');
  }
});

window.addEventListener('keyup', (e) => {
  walk.keys.delete(e.code);
});

function updateWalkMovement(dt) {
  if (state.mode !== 'walk') return;

  let fwd = walk.padDir.forward;
  let right = walk.padDir.right;
  if (walk.keys.has('KeyW') || walk.keys.has('ArrowUp')) fwd += 1;
  if (walk.keys.has('KeyS') || walk.keys.has('ArrowDown')) fwd -= 1;
  if (walk.keys.has('KeyD') || walk.keys.has('ArrowRight')) right += 1;
  if (walk.keys.has('KeyA') || walk.keys.has('ArrowLeft')) right -= 1;

  if (fwd === 0 && right === 0) return;

  const speed = 2.65 * dt;
  const forwardVec = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
  const rightVec = new THREE.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));

  const move = new THREE.Vector3()
    .addScaledVector(forwardVec, fwd)
    .addScaledVector(rightVec, right);
  if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed);

  const nextX = camera.position.x + move.x;
  const nextZ = camera.position.z + move.z;

  // Keep player smoothly bounded inside walkable zones per floor
  const limX = HOUSE_DIMS.innerHalfW - 0.38;
  const limZBack = -HOUSE_DIMS.innerHalfD + 0.42;

  if (state.walkFloor === 'lower' || state.walkFloor === 'outside') {
    // Allow walking right through the front doorway between inside and courtyard!
    const inDoorBand = Math.abs(nextX) < 0.56;
    const isInsideNow = camera.position.z < 4.55;
    let clampedX = nextX;
    let clampedZ = nextZ;

    if (isInsideNow) {
      clampedX = Math.max(-limX, Math.min(limX, nextX));
      clampedZ = Math.max(limZBack, nextZ);
      if (!inDoorBand && clampedZ > HOUSE_DIMS.innerHalfD - 0.42) {
        clampedZ = HOUSE_DIMS.innerHalfD - 0.42;
      }
      // Prevent walking straight through the solid right animal-pen barrier wall
      if (camera.position.x < 1.2 && clampedX > 1.05 && clampedZ < 3.1 && clampedZ > -2.2) {
        clampedX = 1.05;
      }
    } else {
      // Courtyard outside
      clampedX = Math.max(-11, Math.min(11, nextX));
      clampedZ = Math.max(inDoorBand ? 4.2 : 5.55, Math.min(13, nextZ));
    }
    camera.position.set(clampedX, walk.eyeOffset, clampedZ);
    state.walkFloor = camera.position.z < 4.9 ? 'lower' : 'outside';
  } else if (state.walkFloor === 'upper') {
    const clampedX = Math.max(-limX, Math.min(limX, nextX));
    const clampedZ = Math.max(limZBack, Math.min(HOUSE_DIMS.innerHalfD - 0.42, nextZ));
    camera.position.set(clampedX, HOUSE_DIMS.upperFloorY + walk.eyeOffset, clampedZ);
  } else if (state.walkFloor === 'roof') {
    const rLimX = HOUSE_DIMS.outerW / 2 - 0.65;
    const rLimZ = HOUSE_DIMS.outerD / 2 - 0.65;
    const clampedX = Math.max(-rLimX, Math.min(rLimX, nextX));
    const clampedZ = Math.max(-rLimZ, Math.min(rLimZ, nextZ));
    camera.position.set(clampedX, HOUSE_DIMS.roofFloorY + walk.eyeOffset, clampedZ);
  }
}

// =========================================================================
// INTERACTIVE 3D PINS & LUKE 2 INFO CARD
// =========================================================================
const pinLayer = document.getElementById('pin-layer');
const pinElements = [];

for (const stop of TOUR_STOPS) {
  const btn = document.createElement('button');
  btn.className = 'pin-btn';
  btn.dataset.stopId = stop.id;
  btn.innerHTML = `<span class="pin-num">${stop.num}</span><span class="pin-label">${stop.shortLabel}</span>`;
  btn.addEventListener('click', () => selectTourStop(stop.id));
  pinLayer.appendChild(btn);
  pinElements.push({
    el: btn,
    stop,
    vec: new THREE.Vector3(...stop.pinPos),
  });
}

let cachedInfoRect = null;
let cachedDrawerRect = null;
let cachedHeaderRect = null;
let cachedTourRect = null;

function isCompactViewport() {
  return window.innerWidth <= 760 || window.innerHeight <= 540;
}

function refreshHudRects() {
  const infoEl = document.getElementById('info-card');
  const drawerEl = document.getElementById('cutaway-drawer');
  const headerEl = document.getElementById('hud-header');
  const tourEl = document.getElementById('tour-strip');
  cachedInfoRect = infoEl && !infoEl.classList.contains('hidden') ? infoEl.getBoundingClientRect() : null;
  cachedDrawerRect = drawerEl ? drawerEl.getBoundingClientRect() : null;
  cachedHeaderRect = headerEl ? headerEl.getBoundingClientRect() : null;
  cachedTourRect = tourEl ? tourEl.getBoundingClientRect() : null;
}

const overlapsRect = (x, y, rect, padX = 48, padY = 16) =>
  rect &&
  x >= rect.left - padX &&
  x <= rect.right + padX &&
  y >= rect.top - padY &&
  y <= rect.bottom + padY;

function updateProjectedPins() {
  if (!state.showLabels) {
    if (pinLayer.style.display !== 'none') pinLayer.style.display = 'none';
    return;
  }
  if (pinLayer.style.display !== 'block') pinLayer.style.display = 'block';

  const w = window.innerWidth;
  const h = window.innerHeight;
  const proj = new THREE.Vector3();

  for (const p of pinElements) {
    let visible = true;
    if (p.stop.floor === 'upper' && !state.cutaway.upper) visible = false;
    if (p.stop.floor === 'roof' && (!state.cutaway.upper || !state.cutaway.roof)) visible = false;

    proj.copy(p.vec).project(camera);
    const sx = (proj.x * 0.5 + 0.5) * w;
    const sy = (-proj.y * 0.5 + 0.5) * h;

    const show =
      visible &&
      proj.z <= 1 &&
      proj.z >= -1 &&
      sx >= 48 &&
      sx <= w - 48 &&
      sy >= 44 &&
      sy <= h - 52 &&
      !overlapsRect(sx, sy, cachedHeaderRect, 12, 16) &&
      !overlapsRect(sx, sy, cachedTourRect, 12, 16) &&
      !overlapsRect(sx, sy, cachedInfoRect) &&
      !overlapsRect(sx, sy, cachedDrawerRect);

    if (!show) {
      if (p.lastShow !== false) {
        p.el.style.opacity = '0';
        p.el.style.pointerEvents = 'none';
        p.lastShow = false;
      }
      continue;
    }

    const rx = Math.round(sx * 2) / 2;
    const ry = Math.round(sy * 2) / 2;
    if (p.lastX !== rx || p.lastY !== ry) {
      p.el.style.transform = `translate(-50%, -50%) translate(${rx}px, ${ry}px)`;
      p.lastX = rx;
      p.lastY = ry;
    }
    if (p.lastShow !== true) {
      p.el.style.opacity = '1';
      p.el.style.pointerEvents = 'auto';
      p.lastShow = true;
    }
    const isActive = state.activeStopId === p.stop.id;
    if (p.lastActive !== isActive) {
      p.el.classList.toggle('active', isActive);
      p.lastActive = isActive;
    }
  }
}

function setInfoVisible(visible) {
  const card = document.getElementById('info-card');
  const btn = document.getElementById('btn-info-toggle');
  if (card) card.classList.toggle('hidden', !visible);
  if (btn) btn.classList.toggle('active', visible);
  if (visible && window.innerWidth <= 760) {
    // On narrow portrait phones, tuck the drawer so Info & Drawer never overlap
    const drawer = document.getElementById('cutaway-drawer');
    if (drawer) drawer.classList.add('collapsed');
    const dh = document.getElementById('drawer-head');
    if (dh) dh.setAttribute('aria-expanded', 'false');
  }
  requestAnimationFrame(refreshHudRects);
}

function renderInfoCard(stop, showCard = true) {
  if (!stop) {
    setInfoVisible(false);
    return;
  }
  document.getElementById('info-badge').textContent = `Stop ${stop.num} of ${TOUR_STOPS.length} · ${stop.subtitle}`;
  document.getElementById('info-title').textContent = stop.title;
  document.getElementById('info-scripture').textContent = stop.scripture;
  document.getElementById('info-desc').textContent = stop.description;

  document.querySelectorAll('.tour-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.stopId === stop.id);
  });
  setInfoVisible(showCard);
}

function selectTourStop(stopId) {
  const stop = TOUR_STOPS.find((s) => s.id === stopId);
  if (!stop) return;
  state.activeStopId = stop.id;
  setCutaway(stop.cutaway);
  transitionToOrbitView(stop.cameraPos, stop.targetPos, 0.9);
  renderInfoCard(stop, true);
}

// =========================================================================
// UI BINDINGS
// =========================================================================
function toggleDayNight() {
  state.isNight = !state.isNight;
  for (const lamp of lamps) {
    lamp.lit = true;
  }
  const btn = document.getElementById('btn-day-night');
  btn.textContent = state.isNight ? 'Night · Oil Lamps' : 'Daylight';
  btn.classList.toggle('is-night', state.isNight);
}

function syncCutawayUI() {
  document.getElementById('chk-front').checked = state.cutaway.front;
  document.getElementById('chk-right').checked = state.cutaway.right;
  document.getElementById('chk-upper').checked = state.cutaway.upper;
  document.getElementById('chk-roof').checked = state.cutaway.roof;

  const chkPAll = document.getElementById('chk-people-all');
  const chkPU = document.getElementById('chk-people-upper');
  const chkPL = document.getElementById('chk-people-lower');
  const chkPH = document.getElementById('chk-people-helpers');
  const chkPS = document.getElementById('chk-people-shepherds');
  if (chkPU) chkPU.checked = state.people.upper;
  if (chkPL) chkPL.checked = state.people.lower;
  if (chkPH) chkPH.checked = state.people.helpers;
  if (chkPS) chkPS.checked = state.people.shepherds;
  if (chkPAll) {
    const allOn =
      state.people.upper &&
      state.people.lower &&
      state.people.helpers &&
      state.people.shepherds;
    const anyOn =
      state.people.upper ||
      state.people.lower ||
      state.people.helpers ||
      state.people.shepherds;
    chkPAll.checked = allOn;
    chkPAll.indeterminate = anyOn && !allOn;
  }

  const { front, right, upper, roof } = state.cutaway;
  const presetMap = {
    enclosed: front && right && upper && roof,
    frontCut: !front && right && upper && roof,
    openUpper: !front && right && upper && !roof,
    groundPlan: !upper,
  };
  document.querySelectorAll('.cutaway-preset').forEach((b) => {
    b.classList.toggle('active', Boolean(presetMap[b.dataset.preset]));
  });
}

function syncModeUI() {
  document.getElementById('btn-mode-orbit').classList.toggle('active', state.mode === 'orbit');
  document.getElementById('btn-mode-walk').classList.toggle('active', state.mode === 'walk');
  document.getElementById('walk-hud').classList.toggle('hidden', state.mode !== 'walk');
}

function syncWalkFloorUI() {
  document.querySelectorAll('.walk-floor-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.floor === state.walkFloor);
  });
}

// Build bottom tour chips
const tourStrip = document.getElementById('tour-strip');
for (const stop of TOUR_STOPS) {
  const chip = document.createElement('button');
  chip.className = 'tour-chip';
  chip.dataset.stopId = stop.id;
  chip.innerHTML = `<span class="chip-n">${stop.num}</span>${stop.shortLabel}`;
  chip.addEventListener('click', () => selectTourStop(stop.id));
  tourStrip.appendChild(chip);
}

// Wire header & panel controls
document.getElementById('btn-day-night').addEventListener('click', toggleDayNight);
document.getElementById('btn-mode-orbit').addEventListener('click', () => setCameraMode('orbit'));
document.getElementById('btn-mode-walk').addEventListener('click', () => setCameraMode('walk'));

document.getElementById('btn-labels').addEventListener('click', () => {
  state.showLabels = !state.showLabels;
  const btn = document.getElementById('btn-labels');
  btn.classList.toggle('active', state.showLabels);
  btn.textContent = state.showLabels ? 'Labels On' : 'Labels Off';
});

document.getElementById('btn-close-info').addEventListener('click', () => {
  setInfoVisible(false);
  wakeRender();
});

const btnInfoToggle = document.getElementById('btn-info-toggle');
if (btnInfoToggle) {
  btnInfoToggle.addEventListener('click', () => {
    const card = document.getElementById('info-card');
    const isHidden = card.classList.contains('hidden');
    setInfoVisible(isHidden);
    wakeRender();
  });
}

function toggleDrawerCollapsed(forceCollapsed) {
  const drawer = document.getElementById('cutaway-drawer');
  const head = document.getElementById('drawer-head');
  if (!drawer) return;
  const nextCollapsed =
    typeof forceCollapsed === 'boolean' ? forceCollapsed : !drawer.classList.contains('collapsed');
  drawer.classList.toggle('collapsed', nextCollapsed);
  if (head) head.setAttribute('aria-expanded', String(!nextCollapsed));
  // On portrait phones, hide Info card while Views & People drawer is open so they never overlap
  if (!nextCollapsed && window.innerWidth <= 760) {
    setInfoVisible(false);
  }
  requestAnimationFrame(refreshHudRects);
  wakeRender();
}

const drawerHead = document.getElementById('drawer-head');
if (drawerHead) {
  drawerHead.addEventListener('click', () => toggleDrawerCollapsed());
  drawerHead.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleDrawerCollapsed();
    }
  });
}

// Individual cutaway toggles
document.getElementById('chk-front').addEventListener('change', (e) => { setCutaway({ front: e.target.checked }); wakeRender(); });
document.getElementById('chk-right').addEventListener('change', (e) => { setCutaway({ right: e.target.checked }); wakeRender(); });
document.getElementById('chk-upper').addEventListener('change', (e) => { setCutaway({ upper: e.target.checked }); wakeRender(); });
document.getElementById('chk-roof').addEventListener('change', (e) => { setCutaway({ roof: e.target.checked, upper: e.target.checked ? true : state.cutaway.upper }); wakeRender(); });

// Master & per-category people visibility toggles
document.getElementById('chk-people-all').addEventListener('change', (e) => {
  const show = e.target.checked;
  setPeopleVisibility({ upper: show, lower: show, helpers: show, shepherds: show });
});
document.getElementById('chk-people-upper').addEventListener('change', (e) => {
  setPeopleVisibility({ upper: e.target.checked });
});
document.getElementById('chk-people-lower').addEventListener('change', (e) => {
  setPeopleVisibility({ lower: e.target.checked });
});
document.getElementById('chk-people-helpers').addEventListener('change', (e) => {
  setPeopleVisibility({ helpers: e.target.checked });
});
document.getElementById('chk-people-shepherds').addEventListener('change', (e) => {
  setPeopleVisibility({ shepherds: e.target.checked });
});

// =========================================================================
// UNIFIED INTERACTIVE 3D OBJECTS (Lamps, Cistern, Pen Gate, Doors & Covers)
// =========================================================================
const interactTip = document.getElementById('interact-tip');
const interactToast = document.getElementById('interact-toast');
let toastTimer = null;

function showInteractToast(text) {
  if (!interactToast) return;
  interactToast.textContent = text;
  interactToast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    interactToast.classList.add('hidden');
  }, 1900);
}

// Cistern cover toggle (both via drawer checkbox and direct 3D click on the cistern)
function toggleCisternCover(forceClosed) {
  state.cisternClosed = typeof forceClosed === 'boolean' ? forceClosed : !state.cisternClosed;
  const chk = document.getElementById('chk-cistern-cover');
  if (chk) chk.checked = state.cisternClosed;
  showInteractToast(state.cisternClosed ? 'Cistern cover closed' : 'Cistern cover slid open');
  wakeRender(1600);
}

const chkCistern = document.getElementById('chk-cistern-cover');
if (chkCistern) {
  chkCistern.addEventListener('change', (e) => toggleCisternCover(e.target.checked));
}

function isObjectTreeVisible(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

const interactables = [];
const registerInteractable = (entry) => {
  if (entry.object) interactables.push(entry);
};

// 1. All 5 Herodian Clay Oil Lamps — clicking in Daylight transitions to Night;
//    clicking in darkness snuffs out / relights that individual lamp (only the Daylight button restores daylight)
lamps.forEach((lamp, idx) => {
  registerInteractable({
    id: `lamp-${idx}`,
    object: lamp.group,
    getLabel: () => {
      const name = lamp.label || 'Oil Lamp';
      if (!state.isNight) return `${name} · Switch to Night`;
      return lamp.lit ? `${name} · Snuff Out Flame` : `${name} · Relight Flame`;
    },
    onClick: () => {
      if (!state.isNight) {
        toggleDayNight();
        state.interact.lampPulse = 1.0;
        showInteractToast('Oil lamps lit · Bethlehem Night');
        wakeRender(2200);
      } else {
        lamp.lit = !lamp.lit;
        if (lamp.lit) state.interact.lampPulse = 0.7;
        showInteractToast(
          lamp.lit
            ? `${lamp.label || 'Oil Lamp'} relit`
            : `${lamp.label || 'Oil Lamp'} snuffed out`,
        );
        wakeRender(1200);
      }
    },
  });
});

// 2. Covered Chore-Room Household Water Cistern
registerInteractable({
  id: 'cistern',
  object: groups.cisternGroup,
  getLabel: () => (state.cisternClosed ? 'Water Cistern · Slide Cover Open' : 'Water Cistern · Close Cover'),
  onClick: () => toggleCisternCover(),
});

// 3. Hinged Slatted Wooden Animal Pen Gate
registerInteractable({
  id: 'pen-gate',
  object: groups.penGatePivot,
  getLabel: () => (state.interact.penGateOpen ? 'Animal Pen Gate · Close' : 'Animal Pen Gate · Swing Open'),
  onClick: () => {
    state.interact.penGateOpen = !state.interact.penGateOpen;
    showInteractToast(state.interact.penGateOpen ? 'Animal pen gate opened' : 'Animal pen gate closed');
    wakeRender(1600);
  },
});

// 4. Front Planked Cedar House Door
registerInteractable({
  id: 'front-door',
  object: groups.frontDoorPivot,
  getLabel: () => (state.interact.frontDoorOpen ? 'Cedar Front Door · Close' : 'Cedar Front Door · Open'),
  onClick: () => {
    state.interact.frontDoorOpen = !state.interact.frontDoorOpen;
    showInteractToast(state.interact.frontDoorOpen ? 'Front cedar door opened' : 'Front cedar door closed');
    wakeRender(1600);
  },
});

// 5. Middle-Room Hearth Cooking Pot Lid
registerInteractable({
  id: 'cook-pot-lid',
  object: interactiveCovers.cookPotLid,
  getLabel: () => (state.interact.cookPotOpen ? 'Cooking Pot Lid · Cover Pot' : 'Cooking Pot Lid · Lift to Peek'),
  onClick: () => {
    state.interact.cookPotOpen = !state.interact.cookPotOpen;
    showInteractToast(state.interact.cookPotOpen ? 'Cooking pot uncovered (lentil stew)' : 'Cooking pot covered');
    wakeRender(1600);
  },
});

// 6. Left Chore-Room Domed Clay Tabun Bread Oven Cover
registerInteractable({
  id: 'tabun-cover',
  object: interactiveCovers.tabunCover,
  getLabel: () => (state.interact.tabunOpen ? 'Bread Oven Cover · Replace' : 'Bread Oven Cover · Lift'),
  onClick: () => {
    state.interact.tabunOpen = !state.interact.tabunOpen;
    showInteractToast(state.interact.tabunOpen ? 'Tabun bread oven uncovered' : 'Tabun bread oven covered');
    wakeRender(1600);
  },
});

// 7. Upper Kataluma Woven Dining Food Cover (Tabaq)
registerInteractable({
  id: 'dining-cover',
  object: interactiveCovers.diningFoodCover,
  getLabel: () => (state.interact.diningCoverOpen ? 'Woven Food Cover · Cover Meal' : 'Woven Food Cover · Uncover Meal'),
  onClick: () => {
    state.interact.diningCoverOpen = !state.interact.diningCoverOpen;
    showInteractToast(state.interact.diningCoverOpen ? 'Evening meal uncovered' : 'Evening meal covered');
    wakeRender(1600);
  },
});

// 8. Flat Roof Hinged Wooden Hatch Cover
registerInteractable({
  id: 'roof-hatch',
  object: groups.roofHatchPivot,
  getLabel: () => (state.interact.roofHatchOpen ? 'Roof Hatch Cover · Close' : 'Roof Hatch Cover · Prop Open'),
  onClick: () => {
    state.interact.roofHatchOpen = !state.interact.roofHatchOpen;
    showInteractToast(state.interact.roofHatchOpen ? 'Roof hatch propped open' : 'Roof hatch closed');
    wakeRender(1600);
  },
});

function toggleInteractable(id) {
  const entry = interactables.find((item) => item.id === id);
  if (entry) entry.onClick();
}

const interactRaycaster = new THREE.Raycaster();
const interactPointer = new THREE.Vector2();

function pickInteractable(clientX, clientY) {
  const rect = renderer.domElement.getBoundingClientRect();
  interactPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  interactPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  interactRaycaster.setFromCamera(interactPointer, camera);

  const visibleEntries = interactables.filter((e) => isObjectTreeVisible(e.object));
  const roots = visibleEntries.map((e) => e.object);
  const hits = interactRaycaster.intersectObjects(roots, true);
  if (hits.length === 0) return null;

  const hitObj = hits[0].object;
  for (const entry of visibleEntries) {
    let cur = hitObj;
    while (cur) {
      if (cur === entry.object) return entry;
      cur = cur.parent;
    }
  }
  return null;
}

let downPos = null;
let lastHoverCheck = 0;

function hideInteractTip() {
  document.body.classList.remove('hover-interactive');
  if (interactTip) interactTip.classList.add('hidden');
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (e.buttons || walk.isDragging) {
    hideInteractTip();
    return;
  }
  const now = performance.now();
  if (now - lastHoverCheck < 75) return;
  lastHoverCheck = now;

  const entry = pickInteractable(e.clientX, e.clientY);
  if (entry) {
    document.body.classList.add('hover-interactive');
    if (interactTip) {
      interactTip.textContent = `Click · ${entry.getLabel()}`;
      interactTip.classList.remove('hidden');
      const tx = Math.min(window.innerWidth - 260, e.clientX + 14);
      const ty = Math.max(14, e.clientY - 34);
      interactTip.style.transform = `translate(${Math.round(tx)}px, ${Math.round(ty)}px)`;
    }
  } else {
    hideInteractTip();
  }
});

renderer.domElement.addEventListener('pointerleave', hideInteractTip);

renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downPos) return;
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  downPos = null;
  if (dist > 6) return; // ignore orbit/look drags
  const entry = pickInteractable(e.clientX, e.clientY);
  if (entry) {
    entry.onClick();
    if (interactTip && !interactTip.classList.contains('hidden')) {
      interactTip.textContent = `Click · ${entry.getLabel()}`;
    }
  }
});

// Quick cutaway presets
document.querySelectorAll('.cutaway-preset').forEach((btn) => {
  btn.addEventListener('click', () => {
    const p = btn.dataset.preset;
    if (p === 'enclosed') setCutaway({ front: true, right: true, upper: true, roof: true });
    if (p === 'frontCut') setCutaway({ front: false, right: true, upper: true, roof: true });
    if (p === 'openUpper') setCutaway({ front: false, right: true, upper: true, roof: false });
    if (p === 'groundPlan') setCutaway({ front: true, right: true, upper: false, roof: false });
    wakeRender();
  });
});

// Walk floor buttons
document.querySelectorAll('.walk-floor-btn').forEach((btn) => {
  btn.addEventListener('click', () => { teleportWalkFloor(btn.dataset.floor); wakeRender(); });
});

// On-screen walk pad for mouse/touch users
function bindWalkPad(id, fwd, right) {
  const el = document.getElementById(id);
  const start = (e) => {
    e.preventDefault();
    walk.padDir.forward = fwd;
    walk.padDir.right = right;
    wakeRender();
  };
  const end = () => {
    walk.padDir.forward = 0;
    walk.padDir.right = 0;
  };
  el.addEventListener('pointerdown', start);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointerleave', end);
  el.addEventListener('pointercancel', end);
}
bindWalkPad('pad-fwd', 1, 0);
bindWalkPad('pad-back', -1, 0);
bindWalkPad('pad-left', 0, -1);
bindWalkPad('pad-right', 0, 1);

// =========================================================================
// ADAPTIVE MAIN-THREAD-FRIENDLY ANIMATION LOOP
// Guarantees instant UI click responsiveness on both hardware GPUs and
// software WebGL renderers.
// =========================================================================
const clock = new THREE.Clock();
let avgRenderMs = isSoftwareRenderer ? 45 : 8;
let activeUntil = performance.now() + 1800;
let loopTimer = null;
let rafId = null;

function wakeRender(ms = 1400) {
  activeUntil = Math.max(activeUntil, performance.now() + ms);
  if (loopTimer !== null) {
    clearTimeout(loopTimer);
    loopTimer = null;
    scheduleNextFrame(true);
  }
}

function updateCameraProjection() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const aspect = w / Math.max(1, h);
  // Widen vertical FOV gently on narrow portrait phone screens so the full house fits cleanly
  camera.fov = aspect < 0.85 ? Math.min(68, 46 / Math.pow(aspect, 0.42)) : 46;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

// Initial UI & responsive viewport sync
updateCameraProjection();
applyCutawayVisibility();
syncModeUI();
if (isCompactViewport()) {
  toggleDrawerCollapsed(true);
}
renderInfoCard(TOUR_STOPS[0], true);
refreshHudRects();

orbit.addEventListener('change', () => wakeRender(900));
window.addEventListener('pointerdown', () => wakeRender(1200), { passive: true });
window.addEventListener('pointermove', (e) => { if (e.buttons) wakeRender(800); }, { passive: true });
window.addEventListener('wheel', () => wakeRender(1000), { passive: true });
window.addEventListener('keydown', () => wakeRender(1000), { passive: true });
window.addEventListener('click', () => wakeRender(1200), { passive: true });

function scheduleNextFrame(immediate = false) {
  if (rafId !== null || loopTimer !== null) return;
  const now = performance.now();
  const ia = state.interact;
  const interactMoving =
    Math.abs((state.cisternClosed ? 0 : 1) - state.cisternOpenBlend) > 0.005 ||
    Math.abs((ia.penGateOpen ? 1 : 0) - ia.penGateBlend) > 0.005 ||
    Math.abs((ia.frontDoorOpen ? 1 : 0) - ia.frontDoorBlend) > 0.005 ||
    Math.abs((ia.roofHatchOpen ? 1 : 0) - ia.roofHatchBlend) > 0.005 ||
    Math.abs((ia.cookPotOpen ? 1 : 0) - ia.cookPotBlend) > 0.005 ||
    Math.abs((ia.tabunOpen ? 1 : 0) - ia.tabunBlend) > 0.005 ||
    Math.abs((ia.diningCoverOpen ? 1 : 0) - ia.diningCoverBlend) > 0.005 ||
    ia.lampPulse > 0.01;

  const isActive =
    immediate ||
    now < activeUntil ||
    camTween !== null ||
    walk.isDragging ||
    walk.keys.size > 0 ||
    walk.padDir.forward !== 0 ||
    walk.padDir.right !== 0 ||
    Math.abs((state.isNight ? 1 : 0) - state.nightBlend) > 0.01 ||
    interactMoving;

  const isConstrained = isSoftwareRenderer || avgRenderMs > 22;

  if (!isConstrained) {
    rafId = requestAnimationFrame(tick);
  } else {
    // Yield to browser UI/click queue between frames on software/slow GPUs
    const gapMs = immediate ? 0 : isActive ? Math.min(48, Math.max(18, avgRenderMs * 0.6)) : 180;
    loopTimer = setTimeout(() => {
      loopTimer = null;
      rafId = requestAnimationFrame(tick);
    }, gapMs);
  }
}

function stepBlend(current, target, speed, dt) {
  if (Math.abs(target - current) <= 0.001) return { value: current, changed: false, settled: false };
  let next = current + (target - current) * Math.min(1, dt * speed);
  let settled = false;
  if (Math.abs(target - next) < 0.002) {
    next = target;
    settled = true;
  }
  return { value: next, changed: true, settled };
}

function tick() {
  rafId = null;
  const t0 = performance.now();
  const dt = Math.min(clock.getDelta(), 0.08);
  const elapsed = clock.getElapsedTime();

  // 1. Smooth Day <-> Night Atmosphere Transition
  const targetNight = state.isNight ? 1 : 0;
  state.nightBlend += (targetNight - state.nightBlend) * Math.min(1, dt * 4.5);
  if (Math.abs(targetNight - state.nightBlend) < 0.002) state.nightBlend = targetNight;
  const nb = state.nightBlend;

  currentBg.copy(DAY_BG).lerp(NIGHT_BG, nb);
  scene.background = currentBg;
  scene.fog.color.copy(currentBg);
  scene.fog.density = 0.011 + nb * 0.008;

  sunLight.color.setHex(0xfff0d4).lerp(new THREE.Color('#7ca0d6'), nb);
  sunLight.intensity = 2.25 * (1 - nb) + 0.42 * nb;

  hemiLight.color.setHex(0xfff5e4).lerp(new THREE.Color('#25365e'), nb);
  hemiLight.groundColor.setHex(0x8f7454).lerp(new THREE.Color('#1c1614'), nb);
  hemiLight.intensity = 0.85 * (1 - nb) + 0.28 * nb;

  bounceLight.intensity = 0.48 * (1 - nb) + 0.08 * nb;

  starfield.mat.opacity = Math.max(0, (nb - 0.25) / 0.75) * 0.92;
  starfield.brightStar.material.opacity = Math.max(0, (nb - 0.35) / 0.65);

  // 2. Flickering Herodian Oil Lamps (with gentle flare pulse & individual snuff-out at night)
  if (state.interact.lampPulse > 0.001) {
    state.interact.lampPulse = Math.max(0, state.interact.lampPulse - dt * 2.4);
  }
  const pulse = state.interact.lampPulse;
  const lampBoost = 0.38 + nb * 1.18 + pulse * 0.55;
  for (const lamp of lamps) {
    if (!lamp.lit) {
      lamp.light.intensity = 0;
      lamp.flame.visible = false;
      if (lamp.core) lamp.core.visible = false;
      continue;
    }
    lamp.flame.visible = true;
    if (lamp.core) lamp.core.visible = true;
    const flicker =
      Math.sin(elapsed * 7.2 + lamp.phase) * 0.07 +
      Math.sin(elapsed * 13.8 + lamp.phase * 1.9) * 0.04;
    lamp.light.intensity = lamp.baseIntensity * lampBoost * (1 + flicker);
    lamp.flame.scale.set(
      1 + flicker * 0.5 + pulse * 0.35,
      1 + flicker * 1.2 + pulse * 0.55,
      1 + flicker * 0.5 + pulse * 0.35,
    );
  }

  // 3. Gentle Animal Breathing & Curious Head Turns
  for (const a of animals) {
    const breath = Math.sin(elapsed * 1.8 + a.phase) * 0.009;
    a.body.position.y = a.baseBodyY + breath;
    a.headPivot.rotation.y = a.baseHeadRotY + Math.sin(elapsed * 0.55 + a.phase * 1.7) * 0.14;
    a.headPivot.rotation.x = a.baseHeadRotX + Math.sin(elapsed * 0.8 + a.phase) * 0.05;
  }

  // 3b. Gentle Human Idle Breathing & Subtle Conversational Head Motion
  for (const p of people) {
    if (p.pose === 'lying') {
      p.animTarget.scale.y = 0.84 + Math.sin(elapsed * 1.15 + p.phase) * 0.025;
    } else {
      p.animTarget.position.y = p.baseY + Math.sin(elapsed * 1.35 + p.phase) * 0.005;
      p.headGroup.rotation.y = p.baseHeadYaw + Math.sin(elapsed * 0.48 + p.phase * 1.4) * 0.08;
    }
  }

  // 3c. Smooth Interactive Object Transitions (Cistern, Pen Gate, Front Door, Roof Hatch & Food Covers)
  let shadowRefreshNeeded = false;
  const ia = state.interact;

  // Cistern Cover
  if (groups.cisternCover) {
    const step = stepBlend(state.cisternOpenBlend, state.cisternClosed ? 0 : 1, 6.5, dt);
    if (step.changed) {
      state.cisternOpenBlend = step.value;
      const b = step.value;
      const lift = Math.sin(b * Math.PI) * 0.14;
      groups.cisternCover.position.set(-0.42 * b, 0.222 * (1 - b) + 0.01 * b + lift, 0.76 * b);
      groups.cisternCover.rotation.y = 0.15 + 0.52 * b;
      groups.cisternCover.rotation.z = Math.sin(b * Math.PI) * 0.14;
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  // Hinged Animal Pen Gate (swings cleanly outward ~76 deg)
  if (groups.penGatePivot) {
    const step = stepBlend(ia.penGateBlend, ia.penGateOpen ? 1 : 0, 6.0, dt);
    if (step.changed) {
      ia.penGateBlend = step.value;
      groups.penGatePivot.rotation.y = 1.32 * step.value;
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  // Front Cedar House Door
  if (groups.frontDoorPivot) {
    const step = stepBlend(ia.frontDoorBlend, ia.frontDoorOpen ? 1 : 0, 5.5, dt);
    if (step.changed) {
      ia.frontDoorBlend = step.value;
      groups.frontDoorPivot.rotation.y = 1.18 * step.value;
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  // Rooftop Wooden Hatch Cover
  if (groups.roofHatchPivot) {
    const step = stepBlend(ia.roofHatchBlend, ia.roofHatchOpen ? 1 : 0, 5.5, dt);
    if (step.changed) {
      ia.roofHatchBlend = step.value;
      groups.roofHatchPivot.rotation.z = -2.18 * step.value;
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  // Middle-Room Hearth Cooking Pot Lid
  if (interactiveCovers.cookPotLid) {
    const step = stepBlend(ia.cookPotBlend, ia.cookPotOpen ? 1 : 0, 7.0, dt);
    if (step.changed) {
      ia.cookPotBlend = step.value;
      const b = step.value;
      const arc = Math.sin(b * Math.PI) * 0.16;
      interactiveCovers.cookPotLid.position.set(
        0.30 * b,
        0.268 * (1 - b) + 0.015 * b + arc,
        0.02 * (1 - b) + 0.34 * b,
      );
      interactiveCovers.cookPotLid.rotation.set(0.04 * b, 0.55 * b, Math.sin(b * Math.PI) * 0.16);
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  // Chore-Room Tabun Bread Oven Clay Cover
  if (interactiveCovers.tabunCover) {
    const step = stepBlend(ia.tabunBlend, ia.tabunOpen ? 1 : 0, 6.5, dt);
    if (step.changed) {
      ia.tabunBlend = step.value;
      const b = step.value;
      const arc = Math.sin(b * Math.PI) * 0.20;
      interactiveCovers.tabunCover.position.set(
        0.54 * b,
        0.66 * (1 - b) + 0.012 * b + arc,
        0.34 * b,
      );
      interactiveCovers.tabunCover.rotation.set(0.03 * b, 0.45 * b, Math.sin(b * Math.PI) * 0.18);
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  // Upper Kataluma Woven Dining Food Cover (Tabaq)
  if (interactiveCovers.diningFoodCover) {
    const step = stepBlend(ia.diningCoverBlend, ia.diningCoverOpen ? 1 : 0, 6.8, dt);
    if (step.changed) {
      ia.diningCoverBlend = step.value;
      const b = step.value;
      const arc = Math.sin(b * Math.PI) * 0.24;
      interactiveCovers.diningFoodCover.position.set(
        -0.11 * b,
        0.11 * (1 - b) + 0.0 * b + arc,
        0.84 * b,
      );
      interactiveCovers.diningFoodCover.rotation.y = 0.4 * b;
      if (step.settled) shadowRefreshNeeded = true;
    }
  }

  if (shadowRefreshNeeded) {
    renderer.shadowMap.needsUpdate = true;
  }

  // 4. Camera Tween (Orbit mode) or Walk-Through movement
  if (camTween && state.mode === 'orbit') {
    camTween.t += dt / camTween.duration;
    const ease = 1 - Math.pow(1 - Math.min(1, camTween.t), 3);
    camera.position.lerpVectors(camTween.startPos, camTween.endPos, ease);
    orbit.target.lerpVectors(camTween.startTarget, camTween.endTarget, ease);
    if (camTween.t >= 1) camTween = null;
  }

  if (state.mode === 'orbit') {
    orbit.update();
  } else {
    updateWalkMovement(dt);
  }

  updateProjectedPins();
  renderer.render(scene, camera);

  const renderMs = performance.now() - t0;
  avgRenderMs = avgRenderMs * 0.8 + renderMs * 0.2;

  scheduleNextFrame(false);
}

function handleViewportResize() {
  updateCameraProjection();
  if (isCompactViewport()) {
    const drawer = document.getElementById('cutaway-drawer');
    const info = document.getElementById('info-card');
    if (drawer && !drawer.classList.contains('collapsed') && info && !info.classList.contains('hidden') && window.innerWidth <= 760) {
      setInfoVisible(false);
    }
  }
  refreshHudRects();
  wakeRender();
}

window.addEventListener('resize', handleViewportResize);
window.addEventListener('orientationchange', () => setTimeout(handleViewportResize, 120));

// Expose debug/inspection hook cleanly on window for verification
window.__BETHLEHEM_APP__ = {
  state,
  groups,
  HOUSE_DIMS,
  interactables,
  selectTourStop,
  setCutaway,
  setPeopleVisibility,
  setCameraMode,
  teleportWalkFloor,
  toggleDayNight,
  toggleCisternCover,
  toggleInteractable,
  wakeRender,
};

scheduleNextFrame(true);
