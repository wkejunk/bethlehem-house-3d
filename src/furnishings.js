import * as THREE from 'three';
import { HOUSE_DIMS } from './house.js';

/**
 * Lathe-turned authentic first-century Levantine storage amphora / jar.
 */
function createAmphora(scale = 1, mat, hasHandles = true) {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.10, 0.01),
    new THREE.Vector2(0.18, 0.14),
    new THREE.Vector2(0.24, 0.34),
    new THREE.Vector2(0.22, 0.52),
    new THREE.Vector2(0.11, 0.66),
    new THREE.Vector2(0.09, 0.78),
    new THREE.Vector2(0.125, 0.84),
    new THREE.Vector2(0.10, 0.85),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  const body = new THREE.Mesh(geo, mat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  if (hasHandles) {
    const handleGeo = new THREE.TorusGeometry(0.075, 0.016, 6, 12, Math.PI * 1.1);
    for (const s of [-1, 1]) {
      const h = new THREE.Mesh(handleGeo, mat);
      h.position.set(s * 0.17, 0.62, 0);
      h.rotation.z = s * -0.5;
      if (s < 0) h.rotation.y = Math.PI;
      h.castShadow = true;
      g.add(h);
    }
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Simple shallow terracotta bowl / dish.
 */
function createBowl(radius = 0.14, mat) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius * 0.55, 0.005),
    new THREE.Vector2(radius * 0.92, radius * 0.42),
    new THREE.Vector2(radius, radius * 0.55),
    new THREE.Vector2(radius * 0.92, radius * 0.56),
    new THREE.Vector2(radius * 0.82, radius * 0.40),
    new THREE.Vector2(radius * 0.48, 0.025),
    new THREE.Vector2(0.0, 0.02),
  ];
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Woven reed basket (open top, optionally filled with raw fleece or grain).
 */
function createBasket(radius = 0.24, height = 0.34, mats, fillMat = null) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.78, height, 14, 1, true),
    mats.reedMat,
  );
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const bottom = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.78, 12), mats.reedMat);
  bottom.rotation.x = -Math.PI / 2;
  bottom.position.y = 0.01;
  g.add(bottom);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.022, 6, 14), mats.darkTimber);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = height;
  g.add(rim);

  if (fillMat) {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.88, 10, 8), fillMat);
    mound.scale.set(1, 0.45, 1);
    mound.position.y = height - 0.04;
    g.add(mound);
  }
  return g;
}

/**
 * First-century Herodian clay oil lamp with animated glowing flame & PointLight.
 */
function createOilLamp({ x, y, z, mats, intensity = 2.6, distance = 6.5, castShadow = false, label = 'Oil Lamp' }) {
  const g = new THREE.Group();
  g.name = label;
  g.position.set(x, y, z);

  // Wheel-thrown saucer body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mats.terracottaPale);
  body.scale.set(1, 0.48, 1);
  body.position.y = 0.036;
  body.castShadow = true;
  g.add(body);

  // Flared Herodian spatulated nozzle
  const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.035, 0.08), mats.terracottaPale);
  nozzle.position.set(0, 0.038, 0.075);
  g.add(nozzle);

  // Glowing wick flame sprite / teardrop mesh
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.020, 0.068, 7), flameMat);
  flame.position.set(0, 0.082, 0.095);
  g.add(flame);

  const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), coreMat);
  core.position.set(0, 0.068, 0.095);
  g.add(core);

  // Enlarged invisible hit-sphere so tiny clay lamps are easy to hover and click
  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 6),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false }),
  );
  hitSphere.position.set(0, 0.08, 0.04);
  g.add(hitSphere);

  // Soft warm amber light (kept shadow-free to avoid 6-pass cubemap overhead per lamp)
  const light = new THREE.PointLight(0xffa748, intensity, distance, 1.55);
  light.position.set(0, 0.22, 0.09);
  light.castShadow = false;
  g.add(light);

  return {
    group: g,
    label,
    light,
    flame,
    core,
    lit: true,
    baseIntensity: intensity,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Upright wooden ancient Judean warp-weighted weaving loom (matching Harvard mockup).
 */
function createWeavingLoom(mats) {
  const g = new THREE.Group();
  const h = 1.95;
  const w = 1.25;

  // Two vertical wooden uprights
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, h, 8), mats.timber);
    post.position.set(s * (w / 2), h / 2, 0);
    post.castShadow = true;
    g.add(post);

    // Foot brace
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.44), mats.darkTimber);
    foot.position.set(s * (w / 2), 0.03, 0);
    g.add(foot);
  }

  // Top & lower crossbars
  for (const cy of [h - 0.12, h - 0.55, 0.42]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, w + 0.24, 8), mats.darkTimber);
    bar.rotation.z = Math.PI / 2;
    bar.position.y = cy;
    bar.castShadow = true;
    g.add(bar);
  }

  // Partially woven striped fabric panel
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.92, 0.025), mats.rugPrimary);
  cloth.position.set(0, h - 0.62, 0.01);
  cloth.castShadow = true;
  g.add(cloth);

  // Clay loom weights dangling along bottom warp threads
  const weightGeo = new THREE.SphereGeometry(0.036, 7, 6);
  const threadMat = new THREE.MeshBasicMaterial({ color: 0xcbb894 });
  for (let i = 0; i < 8; i++) {
    const tx = -(w - 0.26) / 2 + (i / 7) * (w - 0.26);
    const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.65, 4), threadMat);
    thread.position.set(tx, 0.55, 0.01);
    g.add(thread);

    const wt = new THREE.Mesh(weightGeo, mats.terracottaDark);
    wt.scale.set(0.85, 1.25, 0.85);
    wt.position.set(tx, 0.22 + (i % 2) * 0.05, 0.01);
    g.add(wt);
  }

  return g;
}

/**
 * Rolled or unrolled sleeping mat + folded wool blanket.
 */
function createSleepingMat(unrolled = true, mats, blanketMat = null) {
  const g = new THREE.Group();
  if (unrolled) {
    const matMesh = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.035, 1.78), mats.reedMat);
    matMesh.position.y = 0.018;
    matMesh.receiveShadow = true;
    g.add(matMesh);

    // Rolled pillow/headrest bolster at one end
    const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.68, 10), blanketMat || mats.woolCream);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(0, 0.095, -0.72);
    pillow.castShadow = true;
    g.add(pillow);

    // Folded wool cloak/blanket across foot of mat
    if (blanketMat) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.07, 0.64), blanketMat);
      bl.position.set(0, 0.068, 0.35);
      bl.castShadow = true;
      g.add(bl);
    }
  } else {
    // Tightly rolled mat standing or lying
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.92, 12), mats.reedMat);
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.12;
    roll.castShadow = true;
    roll.receiveShadow = true;
    g.add(roll);
  }
  return g;
}

/**
 * Populates both the Ground Floor (storage, chore room, middle hall, animal pen shelf)
 * and Upper Kataluma (dining area, loom, sleeping mats, hanging textiles, oil lamps).
 * Returns animated lamp controllers for flickering & day/night intensity control.
 */
export function populateFurnishings(groups, mats) {
  const lamps = [];
  const lower = groups.lowerFurnishings;
  const upper = groups.upperFurnishings;
  const upY = HOUSE_DIMS.upperFloorY;

  // =========================================================================
  // A. BACK STORAGE BROADROOM (Z: -4.4 to -2.65)
  // =========================================================================
  const amphoraSpots = [
    [-3.65, -4.10, 1.15, mats.terracotta],
    [-3.05, -4.15, 0.92, mats.terracottaPale],
    [-2.50, -4.10, 1.05, mats.terracottaDark],
    [-3.70, -3.35, 0.85, mats.terracotta],
    [-1.75, -4.15, 1.10, mats.terracottaPale],
    [1.70, -4.15, 1.15, mats.terracotta],
    [2.35, -4.10, 0.95, mats.terracottaDark],
    [3.00, -4.15, 1.12, mats.terracottaPale],
    [3.65, -4.05, 0.88, mats.terracotta],
    [3.60, -3.25, 1.02, mats.terracottaDark],
  ];
  for (const [ax, az, sc, m] of amphoraSpots) {
    const amp = createAmphora(sc, m, sc > 0.9);
    amp.position.set(ax, 0, az);
    amp.rotation.y = ax * 1.3;
    lower.add(amp);
  }

  // Burlap/linen grain sacks leaned in back storage room
  const sackSpots = [
    [-0.95, -4.12, 0.34, 0.56],
    [-0.45, -4.18, 0.30, 0.48],
    [0.85, -4.15, 0.32, 0.52],
  ];
  for (const [sx, sz, sr, sh] of sackSpots) {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(sr, 10, 8), mats.linen);
    sack.scale.set(1, sh / sr, 0.88);
    sack.position.set(sx, sh * 0.48, sz);
    sack.castShadow = true;
    sack.receiveShadow = true;
    lower.add(sack);
  }

  // Wooden storage shelf on back storage wall
  const backShelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.42), mats.timber);
  backShelf.position.set(0.0, 1.35, -4.40);
  backShelf.castShadow = true;
  lower.add(backShelf);
  for (const bx of [-0.75, 0.0, 0.65]) {
    const bowl = createBowl(0.15, bx === 0 ? mats.terracottaPale : mats.terracotta);
    bowl.position.set(bx, 1.38, -4.38);
    lower.add(bowl);
  }

  // =========================================================================
  // B. LEFT CHORE & WORKSHOP ROOM (X: -4.15 to -1.75)
  // =========================================================================
  // Traditional domed clay Tabun bread oven / hearth in front-left corner
  const tabunGroup = new THREE.Group();
  tabunGroup.position.set(-3.58, 0, 3.92);
  const tabunPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.44, 0.25),
    new THREE.Vector2(0.36, 0.52),
    new THREE.Vector2(0.22, 0.66),
    new THREE.Vector2(0.18, 0.66),
    new THREE.Vector2(0.18, 0.54),
  ];
  const tabun = new THREE.Mesh(new THREE.LatheGeometry(tabunPts, 14), mats.plasterWall);
  tabun.castShadow = true;
  tabun.receiveShadow = true;
  tabunGroup.add(tabun);

  // Warm glowing ember bed + freshly baking flatbread inside top opening of tabun
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff6b26 });
  const embers = new THREE.Mesh(new THREE.CircleGeometry(0.17, 10), emberMat);
  embers.rotation.x = -Math.PI / 2;
  embers.position.y = 0.55;
  tabunGroup.add(embers);

  const bakingFlatbread = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.13, 0.022, 12),
    mats.terracottaPale,
  );
  bakingFlatbread.position.set(0.01, 0.568, 0.0);
  tabunGroup.add(bakingFlatbread);

  // Interactive domed clay tabun oven lid (ghata) with clay loop handle
  const tabunCover = new THREE.Group();
  tabunCover.name = 'TabunOvenCover';
  tabunCover.position.set(0, 0.66, 0);
  const tLidDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.42),
    mats.terracottaPale,
  );
  tLidDome.scale.set(1, 0.52, 1);
  tLidDome.castShadow = true;
  tLidDome.receiveShadow = true;
  tabunCover.add(tLidDome);
  const tLidHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.048, 0.013, 6, 12, Math.PI),
    mats.terracotta,
  );
  tLidHandle.position.y = 0.105;
  tLidHandle.castShadow = true;
  tabunCover.add(tLidHandle);
  tabunGroup.add(tabunCover);

  lower.add(tabunGroup);

  // Stone saddle grinding quern & handstone (for grinding wheat into flour)
  const quernGroup = new THREE.Group();
  quernGroup.position.set(-3.45, 0, -0.52);
  quernGroup.rotation.y = 0.35;
  const quernBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.38), mats.fieldstone);
  quernBase.position.y = 0.08;
  quernBase.castShadow = true;
  quernBase.receiveShadow = true;
  quernGroup.add(quernBase);
  const mano = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 8), mats.limestonePillar);
  mano.rotation.x = Math.PI / 2;
  mano.position.set(0.06, 0.20, 0);
  mano.castShadow = true;
  quernGroup.add(mano);
  lower.add(quernGroup);

  // Woven baskets with raw wool & grain in chore room (clear of the covered cistern at -2.48, 0.65)
  const woolBasket = createBasket(0.28, 0.36, mats, mats.woolCream);
  woolBasket.position.set(-2.25, 0, -1.45);
  lower.add(woolBasket);

  const grainBasket = createBasket(0.24, 0.28, mats, mats.straw);
  grainBasket.position.set(-3.65, 0, -1.35);
  lower.add(grainBasket);

  // Tall bundle of dried reeds/stalks leaning near the ladder (matching Harvard mockup!)
  const reedBundle = new THREE.Group();
  reedBundle.position.set(-3.88, 0, 1.35);
  reedBundle.rotation.z = -0.14;
  for (let i = 0; i < 9; i++) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.65 + (i % 3) * 0.12, 5), mats.straw);
    const a = (i / 9) * Math.PI * 2;
    stalk.position.set(Math.cos(a) * 0.06, 0.84, Math.sin(a) * 0.06);
    stalk.castShadow = true;
    reedBundle.add(stalk);
  }
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 6, 10), mats.darkTimber);
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.85;
  reedBundle.add(tie);
  lower.add(reedBundle);

  // Water jars beside left wall
  const choreJar1 = createAmphora(0.75, mats.terracottaPale, true);
  choreJar1.position.set(-3.82, 0, 0.45);
  lower.add(choreJar1);

  const choreJar2 = createAmphora(0.58, mats.terracotta, false);
  choreJar2.position.set(-3.75, 0, 2.35);
  lower.add(choreJar2);

  // Small clay lamp on a low stone stand in the chore room
  const choreStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.62, 8), mats.limestonePillar);
  choreStand.position.set(-2.15, 0.31, 2.75);
  choreStand.castShadow = true;
  lower.add(choreStand);
  const choreLamp = createOilLamp({ x: -2.15, y: 0.62, z: 2.75, mats, intensity: 2.2, distance: 6.2 });
  lower.add(choreLamp.group);
  lamps.push(choreLamp);

  // =========================================================================
  // C. LOWER MIDDLE ROOM (Central Hallway — Ready for Mary, Joseph & Baby in Stage 2!)
  // =========================================================================
  // Clean woven reed resting mat laid beside the low manger wall (for Mary & Joseph!)
  const middleMat = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.025, 2.15), mats.reedMat);
  middleMat.position.set(0.38, 0.015, 1.92);
  middleMat.receiveShadow = true;
  lower.add(middleMat);

  // Soft folded travel cloak & linen swaddling bundle resting neatly on the edge of the mat
  const cloakFold = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.56), mats.indigoCloth);
  cloakFold.position.set(-0.04, 0.07, 1.12);
  cloakFold.rotation.y = 0.16;
  cloakFold.castShadow = true;
  lower.add(cloakFold);

  const waterJug = createAmphora(0.46, mats.terracottaPale, true);
  waterJug.position.set(0.92, 0, 0.92);
  lower.add(waterJug);

  const washBowl = createBowl(0.16, mats.terracotta);
  washBowl.position.set(0.88, 0.02, 2.86);
  lower.add(washBowl);

  // Key storytelling oil lamp on a small timber corbel on the front-right pillar beside the Manger!
  const mangerLampCorbel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.24), mats.darkTimber);
  mangerLampCorbel.position.set(HOUSE_DIMS.rightColX - 0.30, 1.28, 3.04);
  lower.add(mangerLampCorbel);
  const mangerLamp = createOilLamp({
    x: HOUSE_DIMS.rightColX - 0.30,
    y: 1.305,
    z: 3.04,
    mats,
    intensity: 3.4,
    distance: 7.5,
    castShadow: true,
  });
  lower.add(mangerLamp.group);
  lamps.push(mangerLamp);

  // Secondary warm oil lamp resting on the solid stone end curb behind the rear pillar
  const backHallLamp = createOilLamp({
    x: HOUSE_DIMS.rightColX,
    y: 0.58,
    z: -1.82,
    mats,
    intensity: 2.0,
    distance: 5.8,
  });
  lower.add(backHallLamp.group);
  lamps.push(backHallLamp);

  // --- Middle-Room Household Work & Cooking Items (from reference video photo) ---
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x45403c,
    roughness: 0.94,
    metalness: 0.02,
  });
  const charMat = new THREE.MeshStandardMaterial({
    color: 0x241d19,
    roughness: 0.98,
    metalness: 0.0,
  });
  const onionMat = new THREE.MeshStandardMaterial({
    color: 0xd9c39b,
    roughness: 0.85,
    metalness: 0.0,
  });

  // 1. Large pale limestone saddle grinding quern + dark basalt grinder stone (rear-right floor)
  const midQuern = new THREE.Group();
  midQuern.position.set(0.42, 0.0, -1.05);
  midQuern.rotation.y = -0.36;
  const mqSlab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.82), mats.mangerStone);
  mqSlab.position.y = 0.065;
  mqSlab.castShadow = true;
  mqSlab.receiveShadow = true;
  midQuern.add(mqSlab);
  const mqEdge = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.86), mats.mangerStone);
  mqEdge.position.y = 0.04;
  mqEdge.receiveShadow = true;
  midQuern.add(mqEdge);
  // Dark volcanic basalt loaf-shaped grinding handstone (mano) resting across the quern
  const mqStone = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.44, 10), basaltMat);
  mqStone.rotation.z = Math.PI / 2;
  mqStone.scale.set(1.0, 1.0, 1.25);
  mqStone.position.set(0.0, 0.17, -0.06);
  mqStone.castShadow = true;
  mqStone.receiveShadow = true;
  midQuern.add(mqStone);
  lower.add(midQuern);

  // 2. Low two-handled woven basket overflowing with golden grain behind the quern
  const midGrainBasket = createBasket(0.27, 0.23, mats, mats.straw);
  midGrainBasket.position.set(-0.38, 0.0, -1.62);
  // Twin braided basket loop handles
  for (const s of [-1, 1]) {
    const bHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.065, 0.014, 6, 12, Math.PI),
      mats.darkTimber,
    );
    bHandle.position.set(s * 0.25, 0.23, 0);
    bHandle.rotation.y = Math.PI / 2;
    midGrainBasket.add(bHandle);
  }
  // Small folded linen cloth tucked beside grain mound
  const basketCloth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.16), mats.linen);
  basketCloth.position.set(-0.08, 0.21, -0.05);
  basketCloth.rotation.set(0.15, 0.4, -0.2);
  midGrainBasket.add(basketCloth);
  lower.add(midGrainBasket);

  // 3. Low chunky stone work block topped with carved 3-legged stone tripod mortar & pestle (left side)
  const mortarStation = new THREE.Group();
  mortarStation.position.set(-0.92, 0.0, -0.58);
  const workBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.44), mats.mangerStone);
  workBlock.position.y = 0.15;
  workBlock.castShadow = true;
  workBlock.receiveShadow = true;
  mortarStation.add(workBlock);

  // Three-legged carved stone tripod mortar bowl (classic Levantine vessel)
  const tripod = new THREE.Group();
  tripod.position.set(0.02, 0.30, 0.0);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.11, 7), mats.mangerInteriorStone);
    leg.position.set(Math.cos(a) * 0.085, 0.055, Math.sin(a) * 0.085);
    leg.rotation.z = Math.cos(a) * -0.14;
    leg.rotation.x = Math.sin(a) * 0.14;
    leg.castShadow = true;
    tripod.add(leg);
  }
  const mortarBowl = createBowl(0.135, mats.mangerInteriorStone);
  mortarBowl.position.y = 0.095;
  tripod.add(mortarBowl);
  const mortarGrain = new THREE.Mesh(new THREE.SphereGeometry(0.10, 9, 6), mats.straw);
  mortarGrain.scale.set(1, 0.32, 1);
  mortarGrain.position.y = 0.145;
  tripod.add(mortarGrain);
  // Stone pestle resting diagonally across mortar rim
  const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.19, 8), mats.mangerStone);
  pestle.position.set(0.04, 0.19, 0.01);
  pestle.rotation.set(0.25, 0.3, -1.05);
  pestle.castShadow = true;
  tripod.add(pestle);
  mortarStation.add(tripod);
  lower.add(mortarStation);

  // 4. Terracotta bowl with onions/bulbs & small shallow dish resting on the left low stone ledge
  const ledgeBowlGroup = new THREE.Group();
  ledgeBowlGroup.position.set(-1.42, 0.78, -0.22);
  const ledgeBowl = createBowl(0.17, mats.terracottaPale);
  ledgeBowl.rotation.z = -0.24; // tilted gently inward like the photo
  ledgeBowl.position.y = 0.03;
  ledgeBowlGroup.add(ledgeBowl);
  for (const [ox, oy, oz, r] of [
    [-0.03, 0.075, -0.03, 0.036],
    [0.04, 0.07, 0.02, 0.038],
    [-0.02, 0.072, 0.055, 0.032],
    [0.045, 0.078, -0.045, 0.034],
  ]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 7), onionMat);
    bulb.scale.set(1, 0.85, 1);
    bulb.position.set(ox, oy, oz);
    ledgeBowlGroup.add(bulb);
  }
  lower.add(ledgeBowlGroup);

  const ledgeDish = createBowl(0.11, mats.terracotta);
  ledgeDish.position.set(-1.40, 0.78, 0.28);
  ledgeDish.scale.y = 0.55;
  lower.add(ledgeDish);

  // 5. Stone-ringed floor cooking hearth / firepit with terracotta cooking pot & two small clay juglets
  const hearthGroup = new THREE.Group();
  hearthGroup.position.set(-0.62, 0.0, 0.28);
  // Ash & warm charred coal bed
  const ashBed = new THREE.Mesh(new THREE.CircleGeometry(0.27, 14), charMat);
  ashBed.rotation.x = -Math.PI / 2;
  ashBed.position.y = 0.015;
  hearthGroup.add(ashBed);
  const hearthEmbers = new THREE.Mesh(
    new THREE.CircleGeometry(0.15, 10),
    new THREE.MeshBasicMaterial({ color: 0xe85a1c }),
  );
  hearthEmbers.rotation.x = -Math.PI / 2;
  hearthEmbers.position.y = 0.019;
  hearthGroup.add(hearthEmbers);

  // Ring of rough dark hearthstones framing the cooking fire
  const hearthStoneCount = 7;
  for (let i = 0; i < hearthStoneCount; i++) {
    const a = (i / hearthStoneCount) * Math.PI * 2 + 0.22;
    const st = new THREE.Mesh(
      new THREE.BoxGeometry(0.18 + (i % 2) * 0.04, 0.09 + (i % 3) * 0.02, 0.14),
      basaltMat,
    );
    st.position.set(Math.cos(a) * 0.29, 0.045, Math.sin(a) * 0.29);
    st.rotation.y = -a + Math.PI / 2 + (i % 2 ? 0.12 : -0.1);
    st.castShadow = true;
    st.receiveShadow = true;
    hearthGroup.add(st);
  }

  // Round wide-bellied terracotta cooking pot nestled in the hearth center
  const cookPotPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.09, 0.01),
    new THREE.Vector2(0.155, 0.08),
    new THREE.Vector2(0.16, 0.14),
    new THREE.Vector2(0.105, 0.205),
    new THREE.Vector2(0.092, 0.235),
    new THREE.Vector2(0.112, 0.245),
    new THREE.Vector2(0.095, 0.248),
  ];
  const cookPot = new THREE.Mesh(new THREE.LatheGeometry(cookPotPts, 14), mats.terracotta);
  cookPot.position.set(0.0, 0.02, 0.02);
  cookPot.castShadow = true;
  cookPot.receiveShadow = true;
  hearthGroup.add(cookPot);

  // Warm simmering lentil stew visible inside the pot when lid is lifted
  const stewMat = new THREE.MeshStandardMaterial({
    color: 0x9c4d1f,
    roughness: 0.35,
    metalness: 0.05,
  });
  const potStew = new THREE.Mesh(new THREE.CircleGeometry(0.095, 12), stewMat);
  potStew.rotation.x = -Math.PI / 2;
  potStew.position.set(0.0, 0.242, 0.02);
  hearthGroup.add(potStew);

  // Interactive fitted domed terracotta cooking pot lid with pinched knob
  const cookPotLid = new THREE.Group();
  cookPotLid.name = 'CookingPotLid';
  cookPotLid.position.set(0.0, 0.268, 0.02);
  const pLidRim = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.122, 0.018, 14), mats.terracottaDark);
  pLidRim.castShadow = true;
  cookPotLid.add(pLidRim);
  const pLidDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.116, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.45),
    mats.terracottaDark,
  );
  pLidDome.scale.set(1, 0.48, 1);
  pLidDome.position.y = 0.005;
  pLidDome.castShadow = true;
  cookPotLid.add(pLidDome);
  const pLidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), mats.terracottaPale);
  pLidKnob.position.y = 0.068;
  cookPotLid.add(pLidKnob);
  hearthGroup.add(cookPotLid);

  // Two tiny clay juglets / oil & condiment jars flanking the cooking pot on the hearthstones
  const jugletLeft = createAmphora(0.20, mats.terracottaPale, false);
  jugletLeft.position.set(-0.22, 0.06, -0.10);
  hearthGroup.add(jugletLeft);

  const jugletRight = createAmphora(0.18, mats.terracottaDark, false);
  jugletRight.position.set(0.21, 0.06, -0.08);
  hearthGroup.add(jugletRight);

  lower.add(hearthGroup);

  // 6. Small dark terracotta jug tucked cleanly beside the rear solid-stone manger wall
  const sideMangerJug = createAmphora(0.36, mats.terracottaDark, true);
  sideMangerJug.position.set(0.98, 0.0, -0.15);
  sideMangerJug.rotation.y = 0.8;
  lower.add(sideMangerJug);

  // 7. Back-storage doorway amphora cluster & tall tied wheat sheaf (framed through storage doorway!)
  const doorwayJars = [
    [0.48, -2.98, 1.24, mats.terracottaPale, true],  // extra-large storage pithos (right)
    [-0.10, -3.16, 0.86, mats.terracottaPale, true], // medium buff jar (center-back)
    [0.10, -2.74, 0.58, mats.terracotta, true],      // warm red two-handled jar (front-center)
    [-0.44, -2.84, 0.66, mats.linen, false],         // pale cream jar (left)
  ];
  for (const [jx, jz, sc, jm, handles] of doorwayJars) {
    const jar = createAmphora(sc, jm, handles);
    jar.position.set(jx, 0.0, jz);
    jar.rotation.y = jx * 2.1;
    lower.add(jar);
  }

  // Tall bound sheaf of golden grain stalks leaning just inside the left side of the storage doorway
  const doorSheaf = new THREE.Group();
  doorSheaf.position.set(-0.56, 0.0, -2.62);
  doorSheaf.rotation.z = -0.10;
  for (let i = 0; i < 8; i++) {
    const stalk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.020, 1.48 + (i % 3) * 0.10, 5),
      mats.straw,
    );
    const a = (i / 8) * Math.PI * 2;
    stalk.position.set(Math.cos(a) * 0.05, 0.74, Math.sin(a) * 0.05);
    stalk.castShadow = true;
    doorSheaf.add(stalk);
  }
  const sheafTie = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 6, 10), mats.darkTimber);
  sheafTie.rotation.x = Math.PI / 2;
  sheafTie.position.y = 0.74;
  doorSheaf.add(sheafTie);
  lower.add(doorSheaf);

  // Small jars on right animal-pen wall shelf (visible when right wall is shown)
  const shelfJar = createAmphora(0.32, mats.terracotta, false);
  shelfJar.position.set(HOUSE_DIMS.innerHalfW - 0.16, 1.545, 3.32);
  groups.rightWallLower.add(shelfJar);
  const shelfBowl = createBowl(0.10, mats.terracottaPale);
  shelfBowl.position.set(HOUSE_DIMS.innerHalfW - 0.16, 1.545, 2.95);
  groups.rightWallLower.add(shelfBowl);

  // =========================================================================
  // D. UPPER FLOOR — THE KATALUMA (Main Living & Guest Lodging Room, Y = 3.12m)
  // =========================================================================
  // Large striped woven Judean floor rugs covering central gathering area
  const rugCenter = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.024, 3.85), mats.rugPrimary);
  rugCenter.position.set(0.05, upY + 0.012, 1.25);
  rugCenter.receiveShadow = true;
  upper.add(rugCenter);

  const rugRight = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.024, 3.10), mats.rugSecondary);
  rugRight.position.set(2.85, upY + 0.012, 0.65);
  rugRight.receiveShadow = true;
  upper.add(rugRight);

  // Low circular wooden dining tray & evening meal bowls in center-front of Kataluma
  const diningGroup = new THREE.Group();
  diningGroup.position.set(0.05, upY + 0.024, 1.55);
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.54, 0.05, 18), mats.darkTimber);
  tray.position.y = 0.08;
  tray.castShadow = true;
  tray.receiveShadow = true;
  diningGroup.add(tray);

  // Short legs under low communal table/tray
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 6), mats.darkTimber);
    leg.position.set(Math.cos(a) * 0.36, 0.04, Math.sin(a) * 0.36);
    diningGroup.add(leg);
  }

  // Communal stew bowl, smaller side dishes, flatbreads, and wine pitcher
  const mainDish = createBowl(0.18, mats.terracotta);
  mainDish.position.set(0, 0.105, 0);
  diningGroup.add(mainDish);

  const mainStew = new THREE.Mesh(new THREE.CircleGeometry(0.155, 14), stewMat);
  mainStew.rotation.x = -Math.PI / 2;
  mainStew.position.set(0, 0.168, 0);
  diningGroup.add(mainStew);

  // Interactive domed handwoven Levantine reed food cover (tabaq) over central stew bowl
  const diningFoodCover = new THREE.Group();
  diningFoodCover.name = 'DiningFoodCover';
  diningFoodCover.position.set(0, 0.11, 0);
  const fcDome = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.21, 16, 1, true),
    mats.reedMat,
  );
  fcDome.position.y = 0.105;
  fcDome.castShadow = true;
  fcDome.receiveShadow = true;
  diningFoodCover.add(fcDome);
  const fcRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 6, 16), mats.darkTimber);
  fcRim.rotation.x = Math.PI / 2;
  fcRim.position.y = 0.008;
  diningFoodCover.add(fcRim);
  const fcKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), mats.darkTimber);
  fcKnob.position.y = 0.218;
  diningFoodCover.add(fcKnob);
  diningGroup.add(diningFoodCover);

  const sideDish1 = createBowl(0.11, mats.terracottaPale);
  sideDish1.position.set(-0.28, 0.105, 0.15);
  diningGroup.add(sideDish1);

  const sideDish2 = createBowl(0.11, mats.terracottaDark);
  sideDish2.position.set(0.26, 0.105, 0.18);
  diningGroup.add(sideDish2);

  // Stacked pita flatbreads on tray
  for (let b = 0; b < 3; b++) {
    const bread = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.115, 0.018, 12),
      mats.terracottaPale,
    );
    bread.position.set(0.24, 0.115 + b * 0.019, -0.20);
    diningGroup.add(bread);
  }

  const pitcher = createAmphora(0.36, mats.terracotta, true);
  pitcher.position.set(-0.30, 0.105, -0.22);
  diningGroup.add(pitcher);
  upper.add(diningGroup);

  // Upright Wooden Weaving Loom in center-back bay (matching Harvard Semitic Museum mockup!)
  const loom = createWeavingLoom(mats);
  loom.position.set(0.10, upY, -3.55);
  upper.add(loom);

  // Multiple Sleeping Mats, Cushions & Rolled Bedding showing a FULL guest room (Luke 2:7)!
  const matConfigs = [
    { x: 3.15, z: -2.85, ry: 0.0, unrolled: true, cloth: mats.crimsonCloth },
    { x: 2.05, z: -2.90, ry: 0.05, unrolled: true, cloth: mats.indigoCloth },
    { x: 3.18, z: 0.25, ry: Math.PI / 2, unrolled: true, cloth: mats.ochreCloth },
    { x: 3.18, z: 1.55, ry: Math.PI / 2, unrolled: true, cloth: mats.crimsonCloth },
    { x: 2.85, z: 3.15, ry: 0.18, unrolled: true, cloth: mats.indigoCloth },
    { x: -2.85, z: -0.95, ry: -Math.PI / 2, unrolled: true, cloth: mats.ochreCloth },
    { x: -1.85, z: -3.55, ry: 0.08, unrolled: false, cloth: null },
    { x: 3.65, z: 3.85, ry: 0.4, unrolled: false, cloth: null },
  ];
  for (const mc of matConfigs) {
    const sm = createSleepingMat(mc.unrolled, mats, mc.cloth);
    sm.position.set(mc.x, upY + 0.025, mc.z);
    sm.rotation.y = mc.ry;
    upper.add(sm);
  }

  // Hanging colorful woven garments / cloaks along the left wall near the roof ladder
  const cloakPegBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 8), mats.darkTimber);
  cloakPegBar.rotation.x = Math.PI / 2;
  cloakPegBar.position.set(-HOUSE_DIMS.innerHalfW + 0.12, upY + 1.72, -2.15);
  upper.add(cloakPegBar);

  const hangingClothes = [
    { z: -2.65, h: 1.02, mat: mats.crimsonCloth },
    { z: -2.22, h: 1.15, mat: mats.indigoCloth },
    { z: -1.78, h: 0.96, mat: mats.ochreCloth },
  ];
  for (const hc of hangingClothes) {
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.06, hc.h, 0.34), hc.mat);
    drape.position.set(-HOUSE_DIMS.innerHalfW + 0.14, upY + 1.72 - hc.h / 2, hc.z);
    drape.castShadow = true;
    upper.add(drape);
  }

  // Suspended central hanging oil lamp in Upper Kataluma (matching Harvard mockup!)
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.12, 5), mats.darkTimber);
  cord.position.set(0.05, upY + 2.08, 1.55);
  upper.add(cord);

  const hangTray = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.03, 12), mats.terracottaDark);
  hangTray.position.set(0.05, upY + 1.52, 1.55);
  upper.add(hangTray);

  const upperCenterLamp = createOilLamp({
    x: 0.05,
    y: upY + 1.535,
    z: 1.55,
    mats,
    intensity: 3.8,
    distance: 9.0,
    castShadow: true,
    label: 'Hanging Oil Lamp',
  });
  upper.add(upperCenterLamp.group);
  lamps.push(upperCenterLamp);

  // Secondary upper oil lamp on a small wooden stand near back/right sleeping area
  const upperStand = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.72, 8), mats.darkTimber);
  upperStand.position.set(1.65, upY + 0.36, -1.65);
  upperStand.castShadow = true;
  upper.add(upperStand);

  const upperBackLamp = createOilLamp({
    x: 1.65,
    y: upY + 0.72,
    z: -1.65,
    mats,
    intensity: 2.5,
    distance: 7.5,
    label: 'Upper Room Oil Lamp',
  });
  upper.add(upperBackLamp.group);
  lamps.push(upperBackLamp);

  return {
    lamps,
    interactiveCovers: {
      tabunCover,
      cookPotLid,
      diningFoodCover,
    },
  };
}
