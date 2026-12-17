import * as THREE from 'three';
import { HOUSE_DIMS } from './house.js';

/**
 * Shared low-overhead geometries & period-accurate first-century Levantine
 * wool/linen/skin material palette so 35+ figures render fast and crisp.
 */
function createPeoplePalette(mats) {
  const mat = (hex, roughness = 0.92) =>
    new THREE.MeshStandardMaterial({ color: hex, roughness, metalness: 0.0 });

  return {
    skins: [
      mat(0xc8956e, 0.78),
      mat(0xba845e, 0.78),
      mat(0xd3a47f, 0.78),
      mat(0xac7652, 0.78),
      mat(0xc28f68, 0.78),
    ],
    hairs: [
      mat(0x231a15, 0.95),
      mat(0x36271d, 0.95),
      mat(0x52453b, 0.95), // graying elder
      mat(0x9a9186, 0.95), // silver elder
    ],
    // First-century Judean natural wool & linen dyes (Cave of Letters / Masada palette)
    tunics: [
      mat(0xdcd0b8, 0.94), // undyed cream wool
      mat(0xc9b89c, 0.94), // unbleached linen
      mat(0x8e4234, 0.93), // madder terracotta red
      mat(0x3b526b, 0.93), // muted Judean indigo
      mat(0xb28238, 0.93), // saffron ochre
      mat(0x5d6646, 0.93), // olive sage wool
      mat(0x634733, 0.94), // walnut brown wool
      mat(0x7c5c46, 0.94), // warm homespun brown
      mat(0x4b433c, 0.95), // charcoal goat-hair
      mat(0xa16b4f, 0.93), // russet clay wool
    ],
    cloaks: [
      mat(0x5a402e, 0.95),
      mat(0x7b3b2f, 0.94),
      mat(0x32475e, 0.94),
      mat(0xc4b08e, 0.94),
      mat(0x484f3a, 0.94),
      mat(0x936b32, 0.94),
      mats.rugPrimary,
      mats.rugSecondary,
    ],
    veils: [
      mat(0xe7dcc6, 0.92), // soft cream linen veil
      mat(0xd5c5a8, 0.92), // warm oatmeal veil
      mat(0xc9b293, 0.93), // sand linen
      mat(0x405872, 0.92), // muted indigo shawl (Mary)
      mat(0x8c4738, 0.93), // madder headscarf
    ],
    swaddleWhite: mat(0xf0e8d8, 0.90),
    swaddleBand: mat(0xe0d4bc, 0.92),
    beltDark: mat(0x3f2b1c, 0.90),
    sandalLeather: mat(0x4d3420, 0.88),
    sheepskin: mat(0xd8ccb5, 0.97),
    staffWood: mats.darkTimber,
    reedMat: mats.reedMat,
  };
}

/**
 * Shared unit-friendly geometries to keep draw/memory footprint tiny.
 */
function createSharedGeos() {
  const blanketMound = new THREE.CylinderGeometry(0.22, 0.24, 1.24, 10, 1, false, 0, Math.PI);
  blanketMound.rotateZ(Math.PI / 2);
  blanketMound.rotateY(Math.PI / 2);

  return {
    head: new THREE.SphereGeometry(0.115, 10, 9),
    neck: new THREE.CylinderGeometry(0.048, 0.056, 0.08, 8),
    hairCap: new THREE.SphereGeometry(0.122, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
    beard: new THREE.ConeGeometry(0.085, 0.14, 8),
    headcloth: new THREE.CylinderGeometry(0.126, 0.148, 0.22, 10, 1, false),
    headCord: new THREE.TorusGeometry(0.125, 0.014, 6, 14),
    veilHood: new THREE.SphereGeometry(0.132, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.68),
    veilDrape: new THREE.CylinderGeometry(0.135, 0.23, 0.42, 10, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    torso: new THREE.CylinderGeometry(0.155, 0.185, 0.56, 10),
    skirtStand: new THREE.CylinderGeometry(0.18, 0.255, 0.82, 10),
    skirtSeated: new THREE.CylinderGeometry(0.18, 0.30, 0.30, 10),
    arm: new THREE.CylinderGeometry(0.048, 0.040, 0.46, 7),
    hand: new THREE.SphereGeometry(0.042, 7, 6),
    belt: new THREE.CylinderGeometry(0.182, 0.188, 0.08, 10),
    shoulderCloak: new THREE.CylinderGeometry(0.19, 0.235, 0.48, 10, 1, true, Math.PI * 0.28, Math.PI * 1.44),
    legFolded: new THREE.CylinderGeometry(0.068, 0.056, 0.44, 7),
    foot: new THREE.BoxGeometry(0.09, 0.045, 0.18),
    staffShaft: new THREE.CylinderGeometry(0.018, 0.022, 1.52, 7),
    staffHook: new THREE.TorusGeometry(0.072, 0.018, 6, 12, Math.PI * 1.15),
    blanketMound,
    pillow: new THREE.CylinderGeometry(0.085, 0.085, 0.46, 8),
  };
}

/**
 * Adds a sculpted head with hair, optional beard, and male headcloth or female veil.
 */
function buildHeadGroup(opts, pal, geos) {
  const headGroup = new THREE.Group();
  const skinMat = pal.skins[opts.skinIdx % pal.skins.length];
  const hairMat = pal.hairs[opts.hairIdx % pal.hairs.length];

  const neck = new THREE.Mesh(geos.neck, skinMat);
  neck.position.y = 0.03;
  headGroup.add(neck);

  const head = new THREE.Mesh(geos.head, skinMat);
  head.position.y = 0.145;
  head.scale.set(0.95, 1.06, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Hair cap
  const hair = new THREE.Mesh(geos.hairCap, hairMat);
  hair.position.set(0, 0.16, -0.012);
  hair.rotation.x = -0.18;
  headGroup.add(hair);

  // Subtle nose bridge for readable face direction even at medium distance
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.042, 0.035), skinMat);
  nose.position.set(0, 0.14, 0.112);
  headGroup.add(nose);

  if (opts.gender === 'male' && opts.beard) {
    const beard = new THREE.Mesh(geos.beard, hairMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, 0.068, 0.052);
    beard.scale.set(1.0, 0.9, 0.85);
    headGroup.add(beard);
  }

  if (opts.headwear === 'veil') {
    const veilMat = opts.veilMat || pal.veils[opts.veilIdx % pal.veils.length];
    const hood = new THREE.Mesh(geos.veilHood, veilMat);
    hood.position.set(0, 0.162, -0.015);
    hood.rotation.x = -0.22;
    hood.castShadow = true;
    headGroup.add(hood);

    const drape = new THREE.Mesh(geos.veilDrape, veilMat);
    drape.position.set(0, -0.04, -0.02);
    drape.castShadow = true;
    headGroup.add(drape);
  } else if (opts.headwear === 'keffiyeh') {
    const clothMat = opts.veilMat || pal.veils[opts.veilIdx % pal.veils.length];
    const hood = new THREE.Mesh(geos.veilHood, clothMat);
    hood.position.set(0, 0.168, -0.01);
    hood.rotation.x = -0.15;
    hood.castShadow = true;
    headGroup.add(hood);

    const clothBack = new THREE.Mesh(geos.veilDrape, clothMat);
    clothBack.position.set(0, -0.02, -0.018);
    clothBack.scale.set(0.95, 0.72, 0.95);
    headGroup.add(clothBack);

    // Traditional dark woven headband cord (agal-style ancient binding)
    const cord = new THREE.Mesh(geos.headCord, pal.beltDark);
    cord.rotation.x = Math.PI / 2 - 0.12;
    cord.position.set(0, 0.215, -0.005);
    headGroup.add(cord);
  }

  return headGroup;
}

/**
 * Adds a carved gnarled wooden shepherd's crook / walking staff.
 */
function buildShepherdStaff(pal, geos, heightScale = 1.0) {
  const staff = new THREE.Group();
  const shaft = new THREE.Mesh(geos.staffShaft, pal.staffWood);
  shaft.position.y = 0.76 * heightScale;
  shaft.scale.y = heightScale;
  shaft.castShadow = true;
  staff.add(shaft);

  const hook = new THREE.Mesh(geos.staffHook, pal.staffWood);
  hook.position.set(0.068, 1.52 * heightScale, 0);
  hook.castShadow = true;
  staff.add(hook);

  return staff;
}

/**
 * Builds an articulated, period-accurate first-century Judean person in one of:
 * 'standing' | 'seated' | 'kneeling' | 'lying' | 'reclining'
 */
function createJudeanPerson(cfg, pal, geos) {
  const {
    pose = 'seated',
    gender = 'male',
    scale = 1.0,
    skinIdx = 0,
    hairIdx = 0,
    tunicIdx = 0,
    cloakIdx = 0,
    veilIdx = 0,
    tunicMat = null,
    cloakMat = null,
    veilMat = null,
    hasCloak = true,
    beard = gender === 'male' && scale >= 0.85,
    headwear = gender === 'female' ? 'veil' : 'none',
    armPose = 'rest', // 'rest' | 'reach' | 'heart' | 'staffRight' | 'staffLeft' | 'pray' | 'gesture' | 'mangerReach'
    leanForward = 0,
    headYaw = 0,
    headPitch = 0,
    sheepskin = false,
  } = cfg;

  const root = new THREE.Group();
  const tMat = tunicMat || pal.tunics[tunicIdx % pal.tunics.length];
  const cMat = sheepskin ? pal.sheepskin : (cloakMat || pal.cloaks[cloakIdx % pal.cloaks.length]);
  const sMat = pal.skins[skinIdx % pal.skins.length];

  let animTarget = null;
  let baseHeadY = 0;

  if (pose === 'lying') {
    // Sleeping person curled/resting on a mat under a draped wool blanket!
    const pillow = new THREE.Mesh(geos.pillow, pal.cloaks[(cloakIdx + 2) % pal.cloaks.length]);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(0, 0.085, -0.68);
    pillow.castShadow = true;
    root.add(pillow);

    // Blanket-covered sleeping body mound (blanketMound already bulges +Y along Z)
    const blanket = new THREE.Mesh(geos.blanketMound, cMat);
    blanket.scale.set(1.14, 0.84, 1.0);
    blanket.position.set(0, 0.015, 0.14);
    blanket.castShadow = true;
    blanket.receiveShadow = true;
    root.add(blanket);

    // Shoulder / upper tunic peeking out above blanket
    const upperShoulder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.18, 0.24, 9),
      tMat,
    );
    upperShoulder.rotation.x = Math.PI / 2;
    upperShoulder.position.set(0, 0.125, -0.44);
    upperShoulder.castShadow = true;
    root.add(upperShoulder);

    // Sleeping head resting sideways on pillow
    const headG = buildHeadGroup({ gender, skinIdx, hairIdx, beard, headwear, veilIdx, veilMat }, pal, geos);
    headG.position.set(0, 0.145, -0.52);
    headG.rotation.set(-Math.PI / 2 + 0.14, headYaw || 0.42, 0.0);
    root.add(headG);
    animTarget = blanket;
    baseHeadY = 0.02;

    root.scale.setScalar(scale);
    return {
      group: root,
      pose,
      animTarget,
      baseY: baseHeadY,
      headGroup: headG,
      baseHeadYaw: headG.rotation.y,
      phase: Math.random() * Math.PI * 2,
    };
  }

  // Upright / Seated / Kneeling / Reclining body pivot
  const upperBody = new THREE.Group();
  let hipY = 0.80;

  if (pose === 'standing') {
    hipY = 0.82;
    const skirt = new THREE.Mesh(geos.skirtStand, tMat);
    skirt.position.y = 0.44;
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    root.add(skirt);

    // Sandaled feet peeking slightly below tunic hem
    for (const sx of [-0.09, 0.09]) {
      const foot = new THREE.Mesh(geos.foot, pal.sandalLeather);
      foot.position.set(sx, 0.025, 0.05);
      root.add(foot);
    }
  } else if (pose === 'seated') {
    hipY = 0.24;
    const skirt = new THREE.Mesh(geos.skirtSeated, tMat);
    skirt.position.y = 0.15;
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    root.add(skirt);

    // Crossed folded legs draped in tunic cloth
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(geos.legFolded, tMat);
      leg.rotation.z = Math.PI / 2;
      leg.rotation.y = s * 0.55;
      leg.position.set(s * 0.14, 0.068, 0.16);
      leg.castShadow = true;
      root.add(leg);
    }
  } else if (pose === 'kneeling') {
    hipY = 0.42;
    // Lower draped kneeling robe over tucked calves
    const kneeSkirt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.23, 0.44, 10),
      tMat,
    );
    kneeSkirt.position.set(0, 0.22, -0.02);
    kneeSkirt.castShadow = true;
    kneeSkirt.receiveShadow = true;
    root.add(kneeSkirt);

    // Tucked lower legs behind knees
    for (const s of [-1, 1]) {
      const calf = new THREE.Mesh(geos.legFolded, tMat);
      calf.rotation.x = Math.PI / 2;
      calf.position.set(s * 0.10, 0.068, -0.22);
      calf.castShadow = true;
      root.add(calf);
    }
  } else if (pose === 'reclining') {
    hipY = 0.20;
    // Extended legs to the side under draped robe
    const legs = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.20, 0.85, 9),
      tMat,
    );
    legs.rotation.z = Math.PI / 2 - 0.12;
    legs.position.set(0.36, 0.12, 0.06);
    legs.castShadow = true;
    root.add(legs);
  }

  upperBody.position.y = hipY;
  upperBody.rotation.x = leanForward;
  if (pose === 'reclining') {
    upperBody.rotation.z = 0.36; // propped up on right elbow
  }
  root.add(upperBody);

  // Torso
  const torso = new THREE.Mesh(geos.torso, tMat);
  torso.position.y = 0.28;
  torso.castShadow = true;
  torso.receiveShadow = true;
  upperBody.add(torso);

  // Woven waist sash / belt
  const belt = new THREE.Mesh(geos.belt, pal.beltDark);
  belt.position.y = 0.06;
  upperBody.add(belt);

  // Draped shoulder mantle / cloak (himation)
  if (hasCloak) {
    const cloak = new THREE.Mesh(geos.shoulderCloak, cMat);
    cloak.position.set(0, 0.31, -0.01);
    cloak.castShadow = true;
    upperBody.add(cloak);
  }

  // Arms & hands positioned according to pose
  const buildArm = (side, rx, rz, ry = 0) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.19, 0.50, 0.01);
    pivot.rotation.set(rx, ry, rz);

    const sleeve = new THREE.Mesh(geos.arm, tMat);
    sleeve.position.y = -0.21;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(geos.hand, sMat);
    hand.position.y = -0.44;
    pivot.add(hand);

    upperBody.add(pivot);
    return pivot;
  };

  if (armPose === 'mangerReach') {
    // Mary's gentle outstretched hand resting toward the lowered feeding trough + other hand near heart
    buildArm(-1, -0.76, -0.14, 0.18);
    buildArm(1, -0.72, 0.40, -0.24);
  } else if (armPose === 'heart') {
    buildArm(-1, -0.82, -0.45, 0.25);
    buildArm(1, -0.25, 0.15, 0);
  } else if (armPose === 'pray') {
    buildArm(-1, -0.95, -0.32, 0.22);
    buildArm(1, -0.95, 0.32, -0.22);
  } else if (armPose === 'reach') {
    buildArm(-1, -0.78, -0.12, 0.15);
    buildArm(1, -0.58, 0.18, -0.1);
  } else if (armPose === 'gesture') {
    buildArm(-1, -0.85, -0.25, 0.18);
    buildArm(1, -0.32, 0.16, 0);
  } else if (armPose === 'staffRight') {
    buildArm(-1, -0.35, -0.18, 0.1);
    buildArm(1, -0.68, 0.12, -0.1);
    const staff = buildShepherdStaff(pal, geos, 1.0);
    staff.position.set(0.28, 0, 0.24);
    staff.rotation.z = -0.06;
    root.add(staff);
  } else if (armPose === 'staffLeft') {
    buildArm(-1, -0.68, -0.12, 0.1);
    buildArm(1, -0.55, 0.36, -0.2);
    const staff = buildShepherdStaff(pal, geos, 0.96);
    staff.position.set(-0.28, 0, 0.24);
    staff.rotation.z = 0.06;
    root.add(staff);
  } else if (pose === 'reclining') {
    buildArm(-1, -0.2, -0.65, 0); // propping elbow on floor
    buildArm(1, -0.45, 0.22, 0);
  } else {
    // Relaxed resting arms
    buildArm(-1, -0.34, -0.14, 0.08);
    buildArm(1, -0.34, 0.14, -0.08);
  }

  // Head
  const headG = buildHeadGroup({ gender, skinIdx, hairIdx, beard, headwear, veilIdx, veilMat }, pal, geos);
  headG.position.y = 0.56;
  headG.rotation.y = headYaw;
  headG.rotation.x = headPitch;
  upperBody.add(headG);

  root.scale.setScalar(scale);

  return {
    group: root,
    pose,
    animTarget: upperBody,
    baseY: hipY,
    headGroup: headG,
    baseHeadYaw: headYaw,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Builds Swaddled Baby Jesus (Luke 2:7) nestled in the straw-filled stone feeding trough!
 */
function createSwaddledBaby(pal) {
  const g = new THREE.Group();
  g.name = 'BabyJesusInManger';

  // Soft folded linen cloth laid across the golden straw beneath the infant
  const liner = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.032, 0.62),
    pal.swaddleBand,
  );
  liner.position.y = 0.016;
  liner.receiveShadow = true;
  g.add(liner);

  // Snug swaddled infant body (tapered capsule-like cylinder)
  const swaddleBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.056, 0.36, 10),
    pal.swaddleWhite,
  );
  swaddleBody.rotation.x = Math.PI / 2;
  swaddleBody.position.set(0, 0.082, 0.05);
  swaddleBody.castShadow = true;
  g.add(swaddleBody);

  // Criss-crossed woven linen swaddling bands around baby's body (Luke 2:7)
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.068 - i * 0.003, 0.011, 6, 14),
      i % 2 === 0 ? pal.swaddleBand : pal.swaddleWhite,
    );
    band.position.set(0, 0.084, -0.06 + i * 0.082);
    band.rotation.x = (i % 2 === 0 ? 0.22 : -0.22);
    g.add(band);
  }

  // Soft rounded linen foot tuck
  const feetTuck = new THREE.Mesh(
    new THREE.SphereGeometry(0.056, 8, 7),
    pal.swaddleWhite,
  );
  feetTuck.position.set(0, 0.078, 0.23);
  g.add(feetTuck);

  // Peaceful newborn head resting gently on folded linen cushion
  const headCushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.22, 8),
    pal.swaddleBand,
  );
  headCushion.rotation.z = Math.PI / 2;
  headCushion.position.set(0, 0.06, -0.19);
  g.add(headCushion);

  const babyHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.064, 10, 8),
    pal.skins[2],
  );
  babyHead.position.set(0, 0.118, -0.175);
  babyHead.castShadow = true;
  g.add(babyHead);

  // Soft linen wrap framing the back of baby's head + dark newborn hair tuft
  const hood = new THREE.Mesh(
    new THREE.SphereGeometry(0.069, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    pal.swaddleWhite,
  );
  hood.position.set(0, 0.116, -0.184);
  hood.rotation.x = -Math.PI * 0.45;
  g.add(hood);

  const hairTuft = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 8, 6),
    pal.hairs[0],
  );
  hairTuft.scale.set(1.0, 0.45, 0.85);
  hairTuft.position.set(0, 0.155, -0.195);
  g.add(hairTuft);

  return g;
}

/**
 * Populates all Stage 2 Luke 2 people into three separately toggleable groups:
 *   - groups.upperPeopleGroup: 26 period-accurate relatives crowding the upper kataluma (max capacity!)
 *   - groups.lowerPeopleGroup: Mary, Joseph, Swaddled Baby Jesus in the feeding trough,
 *                              plus a Bethlehem midwife/relative and 1 chore-room bread helper
 *   - groups.shepherdsGroup:   5 visiting Bethlehem shepherds with crooks (Luke 2:15–18)
 */
export function populatePeople(groups, mats) {
  const pal = createPeoplePalette(mats);
  const geos = createSharedGeos();
  const animatedPeople = [];

  const addPerson = (targetGroup, cfg, x, y, z, rotY) => {
    const p = createJudeanPerson(cfg, pal, geos);
    p.group.position.set(x, y, z);
    p.group.rotation.y = rotY;
    targetGroup.add(p.group);
    animatedPeople.push(p);
    return p;
  };

  // =========================================================================
  // 1. LOWER LEVEL PEOPLE (Holy Family in Middle Room + Household Helpers)
  // =========================================================================
  const lowerG = groups.lowerPeopleGroup;

  // Swaddled Baby Jesus nestled right inside the straw-filled stone feeding trough!
  const baby = createSwaddledBaby(pal);
  baby.position.set(
    HOUSE_DIMS.anchors.babyInManger.x,
    HOUSE_DIMS.anchors.babyInManger.y + 0.045,
    HOUSE_DIMS.anchors.babyInManger.z,
  );
  // Orient baby's head toward the front/Mary side (+Z/-X) so face is warmly visible from middle room
  baby.rotation.y = Math.PI + 0.12;
  lowerG.add(baby);

  // Mary: kneeling tenderly on the woven reed mat directly beside the stone manger!
  addPerson(
    lowerG,
    {
      pose: 'kneeling',
      gender: 'female',
      scale: 0.94,
      skinIdx: 2,
      hairIdx: 0,
      tunicMat: pal.tunics[0], // soft homespun cream-wool tunic
      cloakMat: pal.veils[3],  // muted Galilean indigo-blue mantle
      veilMat: pal.veils[0],   // clean draped cream linen head-veil
      headwear: 'veil',
      armPose: 'mangerReach',
      leanForward: 0.26,
      headPitch: 0.28,
      headYaw: -0.05,
    },
    0.78, 0.025, 1.92, Math.PI / 2,
  );

  // Joseph: kneeling/crouching protectively beside Mary & the manger!
  addPerson(
    lowerG,
    {
      pose: 'kneeling',
      gender: 'male',
      scale: 1.02,
      skinIdx: 1,
      hairIdx: 1,
      beard: true,
      tunicMat: pal.tunics[6], // warm walnut carpenter's wool tunic
      cloakMat: pal.cloaks[5], // ochre woven travel cloak
      headwear: 'none',
      armPose: 'heart',
      leanForward: 0.18,
      headPitch: 0.24,
      headYaw: -0.08,
    },
    0.46, 0.025, 2.74, 2.32,
  );

  // Joseph's weathered travel staff resting beside him on the edge of the mat
  const josephStaff = buildShepherdStaff(pal, geos, 0.92);
  josephStaff.position.set(0.10, 0.05, 2.68);
  josephStaff.rotation.set(Math.PI / 2 - 0.04, 0.25, 0.35);
  lowerG.add(josephStaff);

  // =========================================================================
  // 1b. OTHER LOWER-LEVEL FAMILY MEMBERS (Midwife/Relative & Bread Baker)
  // =========================================================================
  const helpersG = groups.lowerHelpersGroup;

  // Bethlehem female relative / midwife attending quietly with warm water near the back of the mat
  addPerson(
    helpersG,
    {
      pose: 'seated',
      gender: 'female',
      scale: 0.93,
      skinIdx: 3,
      hairIdx: 2,
      tunicIdx: 2,
      cloakIdx: 3,
      veilIdx: 1,
      headwear: 'veil',
      armPose: 'reach',
      leanForward: 0.10,
      headYaw: 0.12,
    },
    0.34, 0.025, 0.96, 0.58,
  );

  // Household woman in Left Chore Room tending the warm domed tabun bread oven
  addPerson(
    helpersG,
    {
      pose: 'kneeling',
      gender: 'female',
      scale: 0.92,
      skinIdx: 0,
      hairIdx: 0,
      tunicIdx: 5,
      cloakIdx: 3,
      veilIdx: 2,
      headwear: 'veil',
      armPose: 'reach',
      leanForward: 0.22,
      headPitch: 0.18,
    },
    -2.82, 0.0, 3.68, -1.25,
  );

  // =========================================================================
  // 2. VISITING BETHLEHEM SHEPHERDS (Luke 2:15–18) — Separately Toggleable!
  //    Positioned clearly in the Lower Middle Room, clear of open front door,
  //    cistern, and Holy Family, gazing in wonder toward Baby Jesus!
  // =========================================================================
  const shepG = groups.shepherdsGroup;

  // Shepherd 1: Elder bearded shepherd kneeling in awe facing the stone manger
  addPerson(
    shepG,
    {
      pose: 'kneeling',
      gender: 'male',
      scale: 1.0,
      skinIdx: 3,
      hairIdx: 3, // silver beard
      beard: true,
      tunicIdx: 1,
      sheepskin: true,
      veilIdx: 2,
      headwear: 'keffiyeh',
      armPose: 'pray',
      leanForward: 0.18,
      headPitch: 0.06,
    },
    -0.42, 0.0, 2.38, 1.82,
  );
  const kneelStaff = buildShepherdStaff(pal, geos, 0.98);
  kneelStaff.position.set(-0.66, 0.04, 2.52);
  kneelStaff.rotation.set(Math.PI / 2, 0.42, 0.15);
  shepG.add(kneelStaff);

  // Shepherd 2: Younger shepherd crouching forward eagerly to glimpse baby Jesus
  addPerson(
    shepG,
    {
      pose: 'kneeling',
      gender: 'male',
      scale: 0.92,
      skinIdx: 0,
      hairIdx: 0,
      beard: false,
      tunicIdx: 7,
      cloakIdx: 0,
      veilIdx: 1,
      headwear: 'keffiyeh',
      armPose: 'heart',
      leanForward: 0.24,
      headPitch: 0.05,
    },
    -0.84, 0.0, 1.52, 1.38,
  );

  // Shepherd 3: Weathered standing shepherd leaning on his tall crook
  addPerson(
    shepG,
    {
      pose: 'standing',
      gender: 'male',
      scale: 1.03,
      skinIdx: 3,
      hairIdx: 2,
      beard: true,
      tunicIdx: 8,
      sheepskin: true,
      veilIdx: 0,
      headwear: 'keffiyeh',
      armPose: 'staffRight',
      leanForward: 0.06,
      headPitch: 0.18,
    },
    -0.88, 0.0, 3.08, 2.02,
  );

  // Shepherd 4: Standing shepherd near front-right entryway gesturing in wonder
  addPerson(
    shepG,
    {
      pose: 'standing',
      gender: 'male',
      scale: 0.99,
      skinIdx: 1,
      hairIdx: 1,
      beard: true,
      tunicIdx: 0,
      cloakIdx: 6,
      veilIdx: 2,
      headwear: 'keffiyeh',
      armPose: 'staffLeft',
      leanForward: 0.05,
      headPitch: 0.16,
    },
    0.92, 0.0, 3.82, 2.82,
  );

  // Shepherd 5: Fifth shepherd stepping in across the open front doorway threshold
  addPerson(
    shepG,
    {
      pose: 'standing',
      gender: 'male',
      scale: 0.97,
      skinIdx: 4,
      hairIdx: 0,
      beard: true,
      tunicIdx: 6,
      cloakIdx: 3,
      veilIdx: 1,
      headwear: 'keffiyeh',
      armPose: 'staffRight',
      leanForward: 0.08,
      headPitch: 0.12,
    },
    0.38, 0.0, 4.62, 2.75,
  );

  // =========================================================================
  // 3. UPPER ROOM (KATALUMA) — MAX CENSUS CROWDING (26 PERIOD-ACCURATE PEOPLE!)
  //    Clearly illustrating Luke 2:7: "...no place for them in the kataluma."
  //    Every figure stays well clear of both ladder hatches & upper timber posts:
  //      - Main ladder hatch: X [-3.72..-2.52], Z [1.35..3.15]
  //      - Roof ladder hatch: X [-3.65..-2.75], Z [-4.25..-2.95]
  //      - Timber posts: X = ±1.45, Z = +2.55 and Z = -1.35
  // =========================================================================
  const upG = groups.upperPeopleGroup;
  const upY = HOUSE_DIMS.upperFloorY;

  // Add 4 extra rolled-out census overflow reed sleeping mats so every sleeping guest has bedding!
  const overflowMats = [
    { x: 0.15, z: -0.95, ry: Math.PI / 2 },
    { x: -0.15, z: -2.05, ry: Math.PI / 2 },
    { x: -2.65, z: 3.92, ry: Math.PI / 2 },
    { x: 0.35, z: 3.88, ry: Math.PI / 2 },
  ];
  for (const om of overflowMats) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.025, 1.72), pal.reedMat);
    m.position.set(om.x, upY + 0.015, om.z);
    m.rotation.y = om.ry;
    m.receiveShadow = true;
    upG.add(m);
  }

  // --- A. Communal Evening Meal Circle around the low dining tray (0.05, upY, 1.55) — 6 people ---
  const diningRing = [
    { a: 0.15, gender: 'male', scale: 1.02, tunicIdx: 3, cloakIdx: 0, hairIdx: 2, skinIdx: 1, armPose: 'reach', headwear: 'keffiyeh' },
    { a: 1.18, gender: 'female', scale: 0.92, tunicIdx: 2, cloakIdx: 3, hairIdx: 0, skinIdx: 2, armPose: 'gesture', headwear: 'veil', veilIdx: 0 },
    { a: 2.22, gender: 'male', scale: 0.99, tunicIdx: 4, cloakIdx: 1, hairIdx: 1, skinIdx: 0, armPose: 'reach', headwear: 'none' },
    { a: 3.25, gender: 'male', scale: 0.96, tunicIdx: 0, cloakIdx: 2, hairIdx: 3, skinIdx: 3, armPose: 'gesture', headwear: 'keffiyeh', veilIdx: 1 },
    { a: 4.28, gender: 'female', scale: 0.90, tunicIdx: 5, cloakIdx: 4, hairIdx: 0, skinIdx: 4, armPose: 'rest', headwear: 'veil', veilIdx: 4 },
    { a: 5.25, gender: 'male', scale: 0.72, tunicIdx: 9, cloakIdx: 3, hairIdx: 0, skinIdx: 2, armPose: 'reach', headwear: 'none', beard: false }, // youth at meal
  ];
  for (const d of diningRing) {
    const r = 0.92;
    const px = 0.05 + Math.cos(d.a) * r;
    const pz = 1.55 + Math.sin(d.a) * r;
    const faceTray = Math.atan2(0.05 - px, 1.55 - pz);
    addPerson(
      upG,
      { ...d, pose: 'seated', leanForward: 0.12 },
      px, upY + 0.024, pz, faceTray,
    );
  }

  // --- B. Right-Side Sleeping & Family Bay (X: +1.8 .. +3.9) — 9 people ---
  // 1-2: Two sleeping guests on back-right mats (3.15, -2.85) & (2.05, -2.90)
  addPerson(
    upG,
    { pose: 'lying', gender: 'male', scale: 0.98, skinIdx: 1, hairIdx: 1, tunicIdx: 1, cloakIdx: 1, headwear: 'none' },
    3.15, upY + 0.05, -2.85, 0.0,
  );
  addPerson(
    upG,
    { pose: 'lying', gender: 'female', scale: 0.92, skinIdx: 2, hairIdx: 0, tunicIdx: 0, cloakIdx: 2, headwear: 'veil', veilIdx: 1 },
    2.05, upY + 0.05, -2.90, 0.05,
  );
  // 3: Child curled asleep near parents at far back-right corner
  addPerson(
    upG,
    { pose: 'lying', gender: 'male', scale: 0.66, skinIdx: 0, hairIdx: 0, beard: false, tunicIdx: 4, cloakIdx: 5, headwear: 'none' },
    2.58, upY + 0.03, -4.05, Math.PI / 2,
  );
  // 4-5: Two guests resting/reclining on mid-right mats (3.18, 0.25) & (3.18, 1.55)
  addPerson(
    upG,
    { pose: 'lying', gender: 'male', scale: 1.0, skinIdx: 3, hairIdx: 2, tunicIdx: 6, cloakIdx: 5, headwear: 'none' },
    3.18, upY + 0.05, 0.25, Math.PI / 2,
  );
  addPerson(
    upG,
    { pose: 'reclining', gender: 'male', scale: 0.97, skinIdx: 0, hairIdx: 1, tunicIdx: 7, cloakIdx: 0, headwear: 'keffiyeh', veilIdx: 2, headYaw: -0.25 },
    3.22, upY + 0.05, 1.55, -Math.PI / 2 + 0.15,
  );
  // 6: Mother sitting on front-right mat (2.85, 3.15) with child beside her
  addPerson(
    upG,
    { pose: 'seated', gender: 'female', scale: 0.93, skinIdx: 2, hairIdx: 0, tunicIdx: 3, cloakIdx: 6, headwear: 'veil', veilIdx: 0, armPose: 'gesture' },
    2.82, upY + 0.05, 3.05, -2.2,
  );
  // 7: Young child seated happily next to mother on front-right mat
  addPerson(
    upG,
    { pose: 'seated', gender: 'female', scale: 0.62, skinIdx: 2, hairIdx: 0, tunicIdx: 9, hasCloak: false, headwear: 'none', armPose: 'rest' },
    2.18, upY + 0.03, 3.45, -1.65,
  );
  // 8: Elder relative seated against right wall between mats conversing
  addPerson(
    upG,
    { pose: 'seated', gender: 'male', scale: 0.96, skinIdx: 3, hairIdx: 3, beard: true, tunicIdx: 0, cloakIdx: 4, headwear: 'keffiyeh', veilIdx: 1, armPose: 'rest' },
    3.62, upY + 0.03, -1.15, -1.55,
  );
  // 9: Standing relative near right-back post talking with seated elders
  addPerson(
    upG,
    { pose: 'standing', gender: 'male', scale: 1.01, skinIdx: 4, hairIdx: 0, beard: true, tunicIdx: 5, cloakIdx: 0, headwear: 'none', armPose: 'gesture' },
    2.18, upY + 0.02, -0.78, 1.15,
  );

  // --- C. Center-Back & Center-Front Overflow Zone (X: -1.3 .. +1.3) — 6 people ---
  // 10-11: Two sleeping relatives on center-back overflow mats (0.15, -0.95) & (-0.15, -2.05)
  addPerson(
    upG,
    { pose: 'lying', gender: 'female', scale: 0.91, skinIdx: 4, hairIdx: 1, tunicIdx: 2, cloakIdx: 7, headwear: 'veil', veilIdx: 2 },
    0.15, upY + 0.04, -0.95, Math.PI / 2,
  );
  addPerson(
    upG,
    { pose: 'lying', gender: 'male', scale: 0.99, skinIdx: 1, hairIdx: 2, tunicIdx: 8, cloakIdx: 3, headwear: 'none' },
    -0.15, upY + 0.04, -2.05, -Math.PI / 2,
  );
  // 12-13: Two women chatting near the upright weaving loom in back-center
  addPerson(
    upG,
    { pose: 'standing', gender: 'female', scale: 0.92, skinIdx: 0, hairIdx: 0, tunicIdx: 4, cloakIdx: 3, headwear: 'veil', veilIdx: 0, armPose: 'gesture' },
    -0.92, upY + 0.02, -3.55, 1.25,
  );
  addPerson(
    upG,
    { pose: 'seated', gender: 'female', scale: 0.90, skinIdx: 2, hairIdx: 2, tunicIdx: 1, cloakIdx: 1, headwear: 'veil', veilIdx: 4, armPose: 'rest' },
    1.08, upY + 0.02, -3.72, -1.05,
  );
  // 14-15: Family couple resting on front-center overflow mat (0.35, 3.88) by front window
  addPerson(
    upG,
    { pose: 'lying', gender: 'male', scale: 0.98, skinIdx: 0, hairIdx: 0, tunicIdx: 3, cloakIdx: 0, headwear: 'none' },
    0.35, upY + 0.04, 3.88, Math.PI / 2,
  );
  addPerson(
    upG,
    { pose: 'seated', gender: 'female', scale: 0.91, skinIdx: 1, hairIdx: 0, tunicIdx: 9, cloakIdx: 2, headwear: 'veil', veilIdx: 1, armPose: 'heart' },
    -0.95, upY + 0.02, 3.85, 2.35,
  );

  // --- D. Left-Side Bay (X: -3.9 .. -1.7, completely clear of both ladder hatches!) — 5 people ---
  // 16-17: Couple on left-middle mat (-2.85, -0.95)
  addPerson(
    upG,
    { pose: 'lying', gender: 'female', scale: 0.92, skinIdx: 3, hairIdx: 1, tunicIdx: 0, cloakIdx: 5, headwear: 'veil', veilIdx: 0 },
    -2.85, upY + 0.05, -0.95, -Math.PI / 2,
  );
  addPerson(
    upG,
    { pose: 'seated', gender: 'male', scale: 0.98, skinIdx: 1, hairIdx: 2, beard: true, tunicIdx: 6, cloakIdx: 6, headwear: 'keffiyeh', veilIdx: 2, armPose: 'rest' },
    -2.82, upY + 0.03, -2.02, 0.72,
  );
  // 18: Boy seated near left-center pillar watching the dinner circle
  addPerson(
    upG,
    { pose: 'seated', gender: 'male', scale: 0.68, skinIdx: 0, hairIdx: 0, beard: false, tunicIdx: 5, hasCloak: false, headwear: 'none', armPose: 'rest' },
    -1.92, upY + 0.02, 0.35, 1.12,
  );
  // 19-20: Two relatives on front-left overflow mat (-2.65, 3.92) ahead of ladder hatch
  addPerson(
    upG,
    { pose: 'lying', gender: 'male', scale: 0.96, skinIdx: 4, hairIdx: 0, tunicIdx: 7, cloakIdx: 2, headwear: 'none' },
    -2.65, upY + 0.04, 3.92, Math.PI / 2,
  );
  addPerson(
    upG,
    { pose: 'seated', gender: 'female', scale: 0.89, skinIdx: 2, hairIdx: 0, tunicIdx: 2, cloakIdx: 3, headwear: 'veil', veilIdx: 1, armPose: 'gesture' },
    -3.75, upY + 0.02, 0.42, 1.38,
  );

  return {
    people: animatedPeople,
    counts: {
      upper: 26,
      lower: 3, // Mary, Joseph, Swaddled Baby Jesus
      helpers: 2, // Bethlehem midwife/relative & chore-room baker
      shepherds: 5,
    },
  };
}
