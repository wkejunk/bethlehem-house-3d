import * as THREE from 'three';

export const HOUSE_DIMS = {
  outerW: 9.6,
  outerD: 10.4,
  wallT: 0.55,
  innerHalfW: 4.25, // X: -4.25 to +4.25
  innerHalfD: 4.65, // Z: -4.65 to +4.65
  groundFloorY: 0.0,
  upperFloorY: 3.12,
  roofFloorY: 6.14,
  parapetTopY: 6.86,
  leftColX: -1.45,
  rightColX: 1.45,
  storageWallZ: -2.35,
  mangerCenter: new THREE.Vector3(1.45, 0.46, 1.96),
  cisternCenter: new THREE.Vector3(-2.48, 0.0, 0.65),
  // Stage 2 ready anchor spots (for Mary, Joseph, baby Jesus, and Kataluma guests)
  anchors: {
    babyInManger: new THREE.Vector3(1.45, 0.455, 1.96),
    marySpot: new THREE.Vector3(0.72, 0.0, 1.92),
    josephSpot: new THREE.Vector3(0.45, 0.0, 2.75),
    cisternCenter: new THREE.Vector3(-2.48, 0.0, 0.65),
    katalumaCenter: new THREE.Vector3(0.0, 3.12, 0.4),
    ladderBottom: new THREE.Vector3(-3.12, 0.0, 3.55),
    ladderTop: new THREE.Vector3(-3.12, 3.12, 1.05),
    frontEntrance: new THREE.Vector3(0.0, 0.0, 5.8),
  },
};

function makeBox(w, h, d, mat, cast = true, receive = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/**
 * Helper to create a wall section along X (constant Z) with rectangular openings (doors/windows).
 * openings: [{ x0, x1, y0, y1 }]
 */
function buildWallAlongX(parent, {
  xStart, xEnd, yStart, yEnd, zCenter, thickness, material, openings = [],
}) {
  // Sort openings left to right
  const sorted = [...openings].sort((a, b) => a.x0 - b.x0);
  let cursor = xStart;

  for (const op of sorted) {
    if (op.x0 > cursor + 0.001) {
      const segW = op.x0 - cursor;
      const m = makeBox(segW, yEnd - yStart, thickness, material);
      m.position.set(cursor + segW / 2, (yStart + yEnd) / 2, zCenter);
      parent.add(m);
    }
    const opW = op.x1 - op.x0;
    // Below opening (sill)
    if (op.y0 > yStart + 0.001) {
      const bh = op.y0 - yStart;
      const m = makeBox(opW, bh, thickness, material);
      m.position.set(op.x0 + opW / 2, yStart + bh / 2, zCenter);
      parent.add(m);
    }
    // Above opening (lintel wall)
    if (yEnd > op.y1 + 0.001) {
      const th = yEnd - op.y1;
      const m = makeBox(opW, th, thickness, material);
      m.position.set(op.x0 + opW / 2, op.y1 + th / 2, zCenter);
      parent.add(m);
    }
    cursor = op.x1;
  }

  if (xEnd > cursor + 0.001) {
    const segW = xEnd - cursor;
    const m = makeBox(segW, yEnd - yStart, thickness, material);
    m.position.set(cursor + segW / 2, (yStart + yEnd) / 2, zCenter);
    parent.add(m);
  }
}

/**
 * Helper to create a wall section along Z (constant X) with rectangular openings.
 * openings: [{ z0, z1, y0, y1 }]
 */
function buildWallAlongZ(parent, {
  zStart, zEnd, yStart, yEnd, xCenter, thickness, material, openings = [],
}) {
  const sorted = [...openings].sort((a, b) => a.z0 - b.z0);
  let cursor = zStart;

  for (const op of sorted) {
    if (op.z0 > cursor + 0.001) {
      const segD = op.z0 - cursor;
      const m = makeBox(thickness, yEnd - yStart, segD, material);
      m.position.set(xCenter, (yStart + yEnd) / 2, cursor + segD / 2);
      parent.add(m);
    }
    const opD = op.z1 - op.z0;
    if (op.y0 > yStart + 0.001) {
      const bh = op.y0 - yStart;
      const m = makeBox(thickness, bh, opD, material);
      m.position.set(xCenter, yStart + bh / 2, op.z0 + opD / 2);
      parent.add(m);
    }
    if (yEnd > op.y1 + 0.001) {
      const th = yEnd - op.y1;
      const m = makeBox(thickness, th, opD, material);
      m.position.set(xCenter, op.y1 + th / 2, op.z0 + opD / 2);
      parent.add(m);
    }
    cursor = op.z1;
  }

  if (zEnd > cursor + 0.001) {
    const segD = zEnd - cursor;
    const m = makeBox(thickness, yEnd - yStart, segD, material);
    m.position.set(xCenter, (yStart + yEnd) / 2, cursor + segD / 2);
    parent.add(m);
  }
}

/**
 * Builds a rough-hewn wooden ladder with side rails and pegged rungs.
 */
function createWoodenLadder(height, width, rungCount, mats) {
  const group = new THREE.Group();
  const railGeo = new THREE.CylinderGeometry(0.038, 0.044, height, 8);
  const leftRail = new THREE.Mesh(railGeo, mats.timber);
  leftRail.position.set(-width / 2, height / 2, 0);
  leftRail.castShadow = true;
  leftRail.receiveShadow = true;
  group.add(leftRail);

  const rightRail = new THREE.Mesh(railGeo, mats.timber);
  rightRail.position.set(width / 2, height / 2, 0);
  rightRail.castShadow = true;
  rightRail.receiveShadow = true;
  group.add(rightRail);

  const rungGeo = new THREE.CylinderGeometry(0.025, 0.028, width + 0.06, 8);
  rungGeo.rotateZ(Math.PI / 2);
  for (let i = 0; i < rungCount; i++) {
    const t = (i + 0.7) / (rungCount + 0.4);
    const rung = new THREE.Mesh(rungGeo, mats.darkTimber);
    rung.position.set(0, t * height, 0.015);
    rung.castShadow = true;
    rung.receiveShadow = true;
    group.add(rung);
  }
  return group;
}

/**
 * Builds a wooden window frame with lintel, sill, and simple wood lattice bars.
 */
function addWindowFrame(parent, { x, y, z, w, h, depth, axis, mats }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (axis === 'Z') {
    g.rotation.y = Math.PI / 2;
  }
  // Wooden lintel extending slightly wider into masonry
  const lintel = makeBox(w + 0.32, 0.12, depth + 0.04, mats.darkTimber);
  lintel.position.set(0, h / 2 + 0.05, 0);
  g.add(lintel);

  // Wooden sill
  const sill = makeBox(w + 0.14, 0.07, depth + 0.06, mats.darkTimber);
  sill.position.set(0, -h / 2 - 0.02, 0);
  g.add(sill);

  // Inner vertical lattice mullions (first-century wooden grille)
  for (let i = -1; i <= 1; i += 2) {
    const bar = makeBox(0.04, h, 0.04, mats.timber);
    bar.position.set(i * (w * 0.22), 0, 0);
    g.add(bar);
  }
  const cross = makeBox(w, 0.04, 0.04, mats.timber);
  cross.position.set(0, 0, 0);
  g.add(cross);

  parent.add(g);
}

/**
 * Builds the complete First-Century Judean Four-Room Pillared House
 * with organized cutaway groups so any combination of Front, Right, Upper Floor,
 * and Roof visibility works cleanly.
 */
export function buildPillaredHouse(mats) {
  const root = new THREE.Group();
  root.name = 'BethlehemPillaredHouse';

  const {
    outerW, outerD, wallT, innerHalfW, innerHalfD,
    upperFloorY, roofFloorY, parapetTopY,
    leftColX, rightColX, storageWallZ,
  } = HOUSE_DIMS;

  const halfW = outerW / 2; // 4.8
  const halfD = outerD / 2; // 5.2
  const leftWallX = -halfW + wallT / 2;   // -4.525
  const rightWallX = halfW - wallT / 2;   // +4.525
  const backWallZ = -halfD + wallT / 2;   // -4.925
  const frontWallZ = halfD - wallT / 2;   // +4.925

  // Cutaway-controlled structural groups
  const groups = {
    groundBase: new THREE.Group(),
    frontWallLower: new THREE.Group(),
    frontWallUpper: new THREE.Group(),
    rightWallLower: new THREE.Group(),
    rightWallUpper: new THREE.Group(),
    upperStructure: new THREE.Group(), // deck + upper back/left walls + upper posts + ladder
    upperFurnishings: new THREE.Group(),
    roofStructure: new THREE.Group(),
    roofFrontParapet: new THREE.Group(),
    roofRightParapet: new THREE.Group(),
    lowerFurnishings: new THREE.Group(),
    animalsGroup: new THREE.Group(),
    peopleGroup: new THREE.Group(),
    upperPeopleGroup: new THREE.Group(),
    lowerPeopleGroup: new THREE.Group(),
    lowerHelpersGroup: new THREE.Group(),
    shepherdsGroup: new THREE.Group(),
    mangerHighlight: null,
    cisternGroup: null,
    cisternCover: null,
    frontDoorPivot: null,
    penGatePivot: null,
    roofHatchPivot: null,
  };

  Object.values(groups).forEach((g) => {
    if (g instanceof THREE.Group) root.add(g);
  });

  // =========================================================================
  // 1. SITE GROUND PLANE & FOUNDATION PLINTH
  // =========================================================================
  const siteGround = new THREE.Mesh(
    new THREE.CircleGeometry(28, 48),
    new THREE.MeshStandardMaterial({
      color: 0x8e795e,
      roughness: 0.98,
      metalness: 0,
    }),
  );
  siteGround.rotation.x = -Math.PI / 2;
  siteGround.position.y = -0.22;
  siteGround.receiveShadow = true;
  groups.groundBase.add(siteGround);

  // Stone foundation plinth under house
  const plinth = makeBox(outerW + 0.24, 0.24, outerD + 0.24, mats.fieldstone, false, true);
  plinth.position.set(0, -0.12, 0);
  groups.groundBase.add(plinth);

  // Packed earthen interior ground floor
  const groundFloor = makeBox(innerHalfW * 2 + 0.1, 0.06, innerHalfD * 2 + 0.1, mats.earthFloor, false, true);
  groundFloor.position.set(0, -0.02, 0);
  groups.groundBase.add(groundFloor);

  // Flagstone stones at the front doorway threshold & center hall entryway
  const thresholdFlag = makeBox(1.75, 0.07, 1.35, mats.limestonePillar, false, true);
  thresholdFlag.position.set(0, 0.015, 4.95);
  groups.groundBase.add(thresholdFlag);

  const entryFlags = [
    [-0.45, 4.05, 0.62, 0.52],
    [0.25, 4.10, 0.72, 0.58],
    [-0.12, 3.45, 0.68, 0.52],
    [0.52, 3.40, 0.54, 0.48],
    [-0.58, 3.42, 0.48, 0.50],
  ];
  for (const [fx, fz, fw, fd] of entryFlags) {
    const stone = makeBox(fw, 0.035, fd, mats.limestonePillar, false, true);
    stone.position.set(fx, 0.012, fz);
    stone.rotation.y = (fx * 0.3) % 0.15;
    groups.groundBase.add(stone);
  }

  // Straw bedding spread across the Right Animal Pen floor
  const penStraw = makeBox(2.38, 0.04, 5.2, mats.straw, false, true);
  penStraw.position.set(2.95, 0.015, 0.5);
  groups.groundBase.add(penStraw);

  // =========================================================================
  // 2. LOWER EXTERIOR WALLS (Fieldstone foundation 0–0.92m + Mud Plaster 0.92–3.12m)
  // =========================================================================
  const fndH = 0.92;
  const lowTopY = upperFloorY; // 3.12

  // -- BACK WALL (Lower) --
  buildWallAlongX(groups.groundBase, {
    xStart: -halfW, xEnd: halfW, yStart: 0, yEnd: fndH,
    zCenter: backWallZ, thickness: wallT + 0.04, material: mats.fieldstone,
  });
  buildWallAlongX(groups.groundBase, {
    xStart: -halfW, xEnd: halfW, yStart: fndH, yEnd: lowTopY,
    zCenter: backWallZ, thickness: wallT, material: mats.plasterWall,
    openings: [
      { x0: -2.8, x1: -2.2, y0: 1.95, y1: 2.38 },
      { x0: 2.2, x1: 2.8, y0: 1.95, y1: 2.38 },
    ],
  });
  addWindowFrame(groups.groundBase, { x: -2.5, y: 2.165, z: backWallZ, w: 0.6, h: 0.43, depth: wallT, axis: 'X', mats });
  addWindowFrame(groups.groundBase, { x: 2.5, y: 2.165, z: backWallZ, w: 0.6, h: 0.43, depth: wallT, axis: 'X', mats });

  // -- LEFT WALL (Lower) --
  buildWallAlongZ(groups.groundBase, {
    zStart: -innerHalfD, zEnd: innerHalfD, yStart: 0, yEnd: fndH,
    xCenter: leftWallX, thickness: wallT + 0.04, material: mats.fieldstone,
  });
  buildWallAlongZ(groups.groundBase, {
    zStart: -innerHalfD, zEnd: innerHalfD, yStart: fndH, yEnd: lowTopY,
    xCenter: leftWallX, thickness: wallT, material: mats.plasterWall,
    openings: [
      { z0: 0.2, z1: 0.78, y0: 1.85, y1: 2.32 },
    ],
  });
  addWindowFrame(groups.groundBase, { x: leftWallX, y: 2.085, z: 0.49, w: 0.58, h: 0.47, depth: wallT, axis: 'Z', mats });

  // Mudbrick cutaway stub visual on front-left vertical face (visible when Front Wall is hidden)
  const leftCutCapLower = makeBox(wallT - 0.02, lowTopY - fndH, 0.04, mats.mudbrickCut, false, true);
  leftCutCapLower.position.set(leftWallX, (lowTopY + fndH) / 2, innerHalfD + 0.01);
  groups.groundBase.add(leftCutCapLower);

  // -- RIGHT WALL (Lower, toggleable cutaway group) --
  buildWallAlongZ(groups.rightWallLower, {
    zStart: -innerHalfD, zEnd: innerHalfD, yStart: 0, yEnd: fndH,
    xCenter: rightWallX, thickness: wallT + 0.04, material: mats.fieldstone,
  });
  buildWallAlongZ(groups.rightWallLower, {
    zStart: -innerHalfD, zEnd: innerHalfD, yStart: fndH, yEnd: lowTopY,
    xCenter: rightWallX, thickness: wallT, material: mats.plasterWall,
    openings: [
      { z0: 1.35, z1: 1.95, y0: 1.90, y1: 2.35 }, // small air vent window above animal pen
    ],
  });
  addWindowFrame(groups.rightWallLower, { x: rightWallX, y: 2.125, z: 1.65, w: 0.6, h: 0.45, depth: wallT, axis: 'Z', mats });

  // Interior wall shelf & recessed niche on right wall (inspired by Harvard Semitic Museum mockup)
  const rightShelf = makeBox(0.32, 0.05, 0.95, mats.timber);
  rightShelf.position.set(innerHalfW - 0.16, 1.52, 3.15);
  groups.rightWallLower.add(rightShelf);
  for (const dz of [-0.34, 0.34]) {
    const strut = makeBox(0.28, 0.06, 0.06, mats.darkTimber);
    strut.position.set(innerHalfW - 0.14, 1.42, 3.15 + dz);
    strut.rotation.z = 0.42;
    groups.rightWallLower.add(strut);
  }

  // -- FRONT WALL (Lower, toggleable cutaway group) with central front doorway --
  const doorHalfW = 0.68;
  const doorH = 2.14;
  buildWallAlongX(groups.frontWallLower, {
    xStart: -halfW, xEnd: halfW, yStart: 0, yEnd: fndH,
    zCenter: frontWallZ, thickness: wallT + 0.04, material: mats.fieldstone,
    openings: [{ x0: -doorHalfW, x1: doorHalfW, y0: 0, y1: fndH }],
  });
  buildWallAlongX(groups.frontWallLower, {
    xStart: -halfW, xEnd: halfW, yStart: fndH, yEnd: lowTopY,
    zCenter: frontWallZ, thickness: wallT, material: mats.plasterWall,
    openings: [
      { x0: -doorHalfW, x1: doorHalfW, y0: fndH, y1: doorH },
      { x0: -3.25, x1: -2.65, y0: 1.75, y1: 2.25 },
    ],
  });
  addWindowFrame(groups.frontWallLower, { x: -2.95, y: 2.0, z: frontWallZ, w: 0.6, h: 0.5, depth: wallT, axis: 'X', mats });

  // Heavy wooden doorway frame, lintel & open planked wooden door
  const doorLintel = makeBox(doorHalfW * 2 + 0.48, 0.16, wallT + 0.06, mats.darkTimber);
  doorLintel.position.set(0, doorH + 0.07, frontWallZ);
  groups.frontWallLower.add(doorLintel);

  for (const s of [-1, 1]) {
    const jamb = makeBox(0.11, doorH, wallT + 0.02, mats.darkTimber);
    jamb.position.set(s * (doorHalfW - 0.03), doorH / 2, frontWallZ);
    groups.frontWallLower.add(jamb);
  }

  // Heavy planked cedar door swung gently inward so interior is inviting when walking in
  const doorPivot = new THREE.Group();
  doorPivot.name = 'FrontCedarDoor';
  doorPivot.position.set(-doorHalfW + 0.06, 0, innerHalfD + 0.05);
  doorPivot.rotation.y = 1.18; // swung inward ~68 deg
  const doorW = doorHalfW * 2 - 0.12;
  const doorPanel = makeBox(doorW, doorH - 0.06, 0.07, mats.timber);
  doorPanel.position.set(doorW / 2, (doorH - 0.06) / 2 + 0.02, 0);
  doorPivot.add(doorPanel);
  for (const by of [0.42, 1.05, 1.68]) {
    const batten = makeBox(doorW - 0.04, 0.10, 0.10, mats.darkTimber);
    batten.position.set(doorW / 2, by, 0.02);
    doorPivot.add(batten);
  }
  // Carved wooden pull handles on both faces of the cedar door
  for (const hz of [-0.06, 0.06]) {
    const pull = makeBox(0.05, 0.22, 0.05, mats.darkTimber);
    pull.position.set(doorW - 0.14, 1.04, hz);
    doorPivot.add(pull);
  }
  groups.frontWallLower.add(doorPivot);
  groups.frontDoorPivot = doorPivot;

  // =========================================================================
  // 3. GROUND FLOOR "CAPITAL LETTER E" INTERIOR ARCHITECTURE
  //    Back Broadroom (Storage), Left Chore Room, Center Hallway, Right Animal Pen
  // =========================================================================

  // -- TRANSVERSE BACK STORAGE WALL (separates Back Broadroom from 3 parallel bays) --
  const storageDoorHalfW = 0.74;
  const storageDoorH = 2.10;
  buildWallAlongX(groups.groundBase, {
    xStart: -innerHalfW, xEnd: innerHalfW, yStart: 0, yEnd: 2.75,
    zCenter: storageWallZ, thickness: 0.34, material: mats.plasterInterior,
    openings: [{ x0: -storageDoorHalfW, x1: storageDoorHalfW, y0: 0, y1: storageDoorH }],
  });
  const storageLintel = makeBox(storageDoorHalfW * 2 + 0.42, 0.14, 0.38, mats.darkTimber);
  storageLintel.position.set(0, storageDoorH + 0.06, storageWallZ);
  groups.groundBase.add(storageLintel);

  // -- TWO PARALLEL ROWS OF HEWN LIMESTONE PILLARS --
  const pillarZs = [3.08, 0.85, -1.25];
  const pillarH = 2.48;

  for (const colX of [leftColX, rightColX]) {
    for (const pz of pillarZs) {
      const pGroup = new THREE.Group();
      pGroup.position.set(colX, 0, pz);

      // Stone plinth base
      const base = makeBox(0.52, 0.18, 0.52, mats.fieldstone);
      base.position.y = 0.09;
      pGroup.add(base);

      // Slightly tapered hewn stone pillar shaft
      const shaftGeo = new THREE.CylinderGeometry(0.21, 0.25, pillarH - 0.32, 4);
      shaftGeo.rotateY(Math.PI / 4);
      const shaft = new THREE.Mesh(shaftGeo, mats.limestonePillar);
      shaft.position.y = 0.18 + (pillarH - 0.32) / 2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      pGroup.add(shaft);

      // Stone capital pad under wooden beam
      const cap = makeBox(0.46, 0.14, 0.46, mats.limestonePillar);
      cap.position.y = pillarH - 0.07;
      pGroup.add(cap);

      groups.groundBase.add(pGroup);
    }

    // Engaged pilaster against back transverse wall to support beam
    const pilaster = makeBox(0.38, pillarH, 0.24, mats.limestonePillar);
    pilaster.position.set(colX, pillarH / 2, storageWallZ + 0.26);
    groups.groundBase.add(pilaster);

    // Longitudinal heavy cedar lintel beam resting across the pillars
    const mainBeam = makeBox(0.30, 0.26, innerHalfD * 2 + 0.12, mats.darkTimber);
    mainBeam.position.set(colX, pillarH + 0.13, 0);
    groups.groundBase.add(mainBeam);
  }

  // -- LEFT LOW PARTIAL PARTITION WALL (between Left Chore Room & Center Middle Room) --
  // Spans between middle pillar (Z=0.85) and rear pillar (Z=-1.25) so front stays open
  const leftLowWall = makeBox(0.34, 0.72, 1.72, mats.fieldstone);
  leftLowWall.position.set(leftColX, 0.36, -0.20);
  groups.groundBase.add(leftLowWall);
  const leftLowCap = makeBox(0.38, 0.06, 1.74, mats.limestonePillar);
  leftLowCap.position.set(leftColX, 0.75, -0.20);
  groups.groundBase.add(leftLowCap);

  // =========================================================================
  // 4. INTEGRATED SOLID-STONE MANGERS / FEEDING TROUGHS (Luke 2:7)
  //    Monolithic carved pale-limestone troughs built directly from pillar
  //    to pillar as the low stone divider wall itself (matching archaeological
  //    four-room pillared house evidence & the reference video).
  // =========================================================================
  const buildMonolithicStoneManger = ({
    name, x, z, length, width, totalH, basinDepth, rimThick, strawHeight, addWisps = false,
  }) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, 0, z);

    const baseH = totalH - basinDepth; // solid monolithic stone body below hollow basin
    const innerW = width - rimThick * 2;
    const innerL = length - rimThick * 2;

    // Subtle wider carved stone footing seated flush into the earthen floor
    const footing = makeBox(width + 0.05, 0.07, length + 0.02, mats.mangerStone);
    footing.position.y = 0.035;
    g.add(footing);

    // Solid monolithic lower limestone mass extending continuously from floor to basin floor
    const solidLower = makeBox(width, baseH, length, mats.mangerStone);
    solidLower.position.y = baseH / 2;
    g.add(solidLower);

    // Thick continuous carved limestone side walls (Middle Room side & Animal Pen side)
    const wallY = baseH + basinDepth / 2;
    const sideLeft = makeBox(rimThick, basinDepth, length, mats.mangerStone);
    sideLeft.position.set(-width / 2 + rimThick / 2, wallY, 0);
    g.add(sideLeft);

    const sideRight = makeBox(rimThick, basinDepth, length, mats.mangerStone);
    sideRight.position.set(width / 2 - rimThick / 2, wallY, 0);
    g.add(sideRight);

    // Thick carved stone end walls mortared directly into the stone pillar faces
    const endFront = makeBox(innerW, basinDepth, rimThick, mats.mangerStone);
    endFront.position.set(0, wallY, length / 2 - rimThick / 2);
    g.add(endFront);

    const endBack = makeBox(innerW, basinDepth, rimThick, mats.mangerStone);
    endBack.position.set(0, wallY, -length / 2 + rimThick / 2);
    g.add(endBack);

    // Slightly worn/rounded solid stone top rim coping (gives chunky hand-hewn stone feel)
    const rimCapH = 0.024;
    const rimCapY = totalH + rimCapH / 2 - 0.004;
    for (const sx of [-width / 2 + rimThick / 2, width / 2 - rimThick / 2]) {
      const lip = makeBox(rimThick - 0.014, rimCapH, length - 0.02, mats.mangerStone);
      lip.position.set(sx, rimCapY, 0);
      g.add(lip);
    }

    // Dark weathered carved stone interior lining inside the deep hollowed basin
    const linerT = 0.01;
    const innerFloor = makeBox(innerW - 0.004, 0.02, innerL - 0.004, mats.mangerInteriorStone, false, true);
    innerFloor.position.y = baseH + 0.01;
    g.add(innerFloor);
    for (const sx of [-innerW / 2 + linerT / 2, innerW / 2 - linerT / 2]) {
      const innerSide = makeBox(linerT, basinDepth - 0.02, innerL - 0.01, mats.mangerInteriorStone, false, true);
      innerSide.position.set(sx, baseH + (basinDepth - 0.02) / 2 + 0.01, 0);
      g.add(innerSide);
    }
    for (const sz of [-innerL / 2 + linerT / 2, innerL / 2 - linerT / 2]) {
      const innerEnd = makeBox(innerW - 0.02, basinDepth - 0.02, linerT, mats.mangerInteriorStone, false, true);
      innerEnd.position.set(0, baseH + (basinDepth - 0.02) / 2 + 0.01, sz);
      g.add(innerEnd);
    }

    // Golden straw bedding resting inside the deep carved stone hollow
    const strawBed = makeBox(innerW - 0.03, strawHeight, innerL - 0.04, mats.straw, false, true);
    strawBed.position.y = baseH + 0.02 + strawHeight / 2;
    g.add(strawBed);

    if (addWisps) {
      const strawWispGeo = new THREE.CylinderGeometry(0.008, 0.006, 0.22, 4);
      const wispY = baseH + 0.02 + strawHeight + 0.006;
      for (let i = 0; i < 28; i++) {
        const wisp = new THREE.Mesh(strawWispGeo, mats.straw);
        const angle = (i * 1.618) % Math.PI;
        const ox = Math.sin(i * 3.1) * (innerW * 0.32);
        const oz = Math.cos(i * 2.3) * (innerL * 0.42);
        wisp.position.set(ox, wispY + (i % 3) * 0.007, oz);
        wisp.rotation.set(Math.PI / 2 + (i % 5 - 2) * 0.09, angle, (i % 3 - 1) * 0.18);
        g.add(wisp);
      }
    }

    return g;
  };

  // Front Monolithic Carved-Stone Manger: integrated flush between Front Pillar (Z=3.08) & Middle Pillar (Z=0.85)
  const mangerGroup = buildMonolithicStoneManger({
    name: 'MangerFeedingTrough',
    x: rightColX,
    z: 1.965,
    length: 1.89, // tucks seamlessly 1cm into both stone pillar shafts (zero gap!)
    width: 0.56,
    totalH: 0.60,
    basinDepth: 0.26,
    rimThick: 0.105,
    strawHeight: 0.135, // straw top at Y = 0.34 + 0.02 + 0.135 = 0.495m inside 0.60m rim
    addWisps: true,
  });
  groups.groundBase.add(mangerGroup);
  groups.mangerHighlight = mangerGroup;

  // Rear Monolithic Carved-Stone Manger: integrated flush between Middle Pillar (Z=0.85) & Rear Pillar (Z=-1.25)
  const rearManger = buildMonolithicStoneManger({
    name: 'RearStoneManger',
    x: rightColX,
    z: -0.20,
    length: 1.77, // spans solidly from middle pillar shaft into rear pillar shaft
    width: 0.54,
    totalH: 0.58,
    basinDepth: 0.24,
    rimThick: 0.10,
    strawHeight: 0.11,
    addWisps: true,
  });
  groups.groundBase.add(rearManger);

  // Solid stone divider curb tying the Rear Pillar (Z=-1.25) cleanly into the Back Storage Wall (Z=-2.18)
  const rightStoneEndCurb = makeBox(0.48, 0.58, 0.80, mats.mangerStone);
  rightStoneEndCurb.position.set(rightColX, 0.29, -1.80);
  groups.groundBase.add(rightStoneEndCurb);

  // -- SLATTED WOODEN PEN FENCE & HINGED SWINGING GATE ACROSS ANIMAL PEN --
  // Fixed right fence section (X: 2.76 .. 4.20) + interactive hinged gate (X: 1.72 .. 2.76)
  const penFence = new THREE.Group();
  const fenceZ = 3.12;
  const gatePivotX = 2.76;
  const gateWidth = 1.04; // extends -X from hinge post (2.76) to front-right pillar (1.72)
  const fenceEndX = innerHalfW - 0.05;
  const fixedLen = fenceEndX - gatePivotX;

  // Stout wooden hinge post separating fixed fence from swinging pen gate
  const hingePost = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.060, 1.16, 8), mats.darkTimber);
  hingePost.position.set(gatePivotX, 0.58, fenceZ);
  hingePost.castShadow = true;
  hingePost.receiveShadow = true;
  penFence.add(hingePost);

  // Fixed right slatted fence panel (hinge post to right outer wall)
  for (const railY of [0.35, 0.85]) {
    const rail = makeBox(fixedLen, 0.06, 0.06, mats.darkTimber);
    rail.position.set((gatePivotX + fenceEndX) / 2, railY, fenceZ);
    penFence.add(rail);
  }
  const fixedSlats = 7;
  for (let i = 0; i < fixedSlats; i++) {
    const sx = gatePivotX + 0.14 + (i / (fixedSlats - 1)) * (fixedLen - 0.24);
    const slatH = 1.02 + Math.sin(i * 2.1) * 0.05;
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, slatH, 6), mats.timber);
    slat.position.set(sx, slatH / 2, fenceZ);
    slat.rotation.z = Math.sin(i * 1.7) * 0.03;
    slat.castShadow = true;
    slat.receiveShadow = true;
    penFence.add(slat);
  }

  // Interactive Hinged Pen Gate (pivots outward into front-right clearance on click!)
  const penGatePivot = new THREE.Group();
  penGatePivot.name = 'AnimalPenGate';
  penGatePivot.position.set(gatePivotX, 0, fenceZ);

  for (const railY of [0.35, 0.85]) {
    const gRail = makeBox(gateWidth, 0.065, 0.065, mats.darkTimber);
    gRail.position.set(-gateWidth / 2, railY, 0);
    penGatePivot.add(gRail);
  }
  // Diagonal timber brace identifying it clearly as a swinging farm gate
  const diagLen = Math.hypot(gateWidth - 0.14, 0.50);
  const gBrace = makeBox(diagLen, 0.05, 0.05, mats.darkTimber);
  gBrace.position.set(-gateWidth / 2, 0.60, 0.032);
  gBrace.rotation.z = Math.atan2(0.50, gateWidth - 0.14);
  penGatePivot.add(gBrace);

  const gateSlats = 6;
  for (let i = 0; i < gateSlats; i++) {
    const gx = -0.10 - (i / (gateSlats - 1)) * (gateWidth - 0.20);
    const slatH = 1.03 + Math.sin((i + 3) * 1.9) * 0.04;
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, slatH, 6), mats.timber);
    slat.position.set(gx, slatH / 2, 0);
    slat.castShadow = true;
    slat.receiveShadow = true;
    penGatePivot.add(slat);
  }
  // Rope latch loop at pillar end of gate
  const latchRope = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 6, 12), mats.straw);
  latchRope.position.set(-gateWidth + 0.04, 0.85, 0.04);
  penGatePivot.add(latchRope);

  penFence.add(penGatePivot);
  groups.groundBase.add(penFence);
  groups.penGatePivot = penGatePivot;

  // =========================================================================
  // 4b. SMALL HOUSEHOLD WATER CISTERN WITH FITTED COVER (Lower Middle Room)
  //     Rock-cut underground rainwater cistern with raised limestone collar,
  //     dark plastered shaft, reflective water surface, and removable timber cover.
  // =========================================================================
  const cisternGroup = new THREE.Group();
  cisternGroup.name = 'MiddleRoomCistern';
  cisternGroup.position.copy(HOUSE_DIMS.cisternCenter);

  // Mortared fieldstone apron stones anchoring the collar into the earthen floor
  const apronCount = 10;
  for (let i = 0; i < apronCount; i++) {
    const a = (i / apronCount) * Math.PI * 2 + 0.14;
    const sw = 0.25 + (i % 3) * 0.03;
    const sh = 0.075 + (i % 2) * 0.015;
    const sd = 0.16 + ((i + 1) % 2) * 0.02;
    const stone = makeBox(sw, sh, sd, mats.fieldstone, true, true);
    stone.position.set(Math.cos(a) * 0.45, sh / 2, Math.sin(a) * 0.45);
    stone.rotation.y = -a + Math.PI / 2;
    cisternGroup.add(stone);
  }

  // Hollow carved limestone cistern curb / wellhead collar (LatheGeometry ring)
  const collarPts = [
    new THREE.Vector2(0.285, 0.0),
    new THREE.Vector2(0.455, 0.0),
    new THREE.Vector2(0.445, 0.14),
    new THREE.Vector2(0.425, 0.205),
    new THREE.Vector2(0.390, 0.220),
    new THREE.Vector2(0.335, 0.220),
    new THREE.Vector2(0.320, 0.185),
    new THREE.Vector2(0.285, 0.185),
    new THREE.Vector2(0.285, 0.0),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPts, 24);
  const collarMesh = new THREE.Mesh(collarGeo, mats.mangerStone);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  cisternGroup.add(collarMesh);

  // Dark damp lime-plastered inner shaft lining
  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x2a2621,
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.BackSide,
  });
  const shaftInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.279, 0.279, 0.175, 22, 1, true),
    shaftMat,
  );
  shaftInner.position.y = 0.092;
  cisternGroup.add(shaftInner);

  // Cool dark subterranean water surface visible when cover is slid aside
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x152c38,
    roughness: 0.14,
    metalness: 0.22,
  });
  const waterDisc = new THREE.Mesh(new THREE.CircleGeometry(0.280, 22), waterMat);
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.032;
  waterDisc.receiveShadow = true;
  cisternGroup.add(waterDisc);

  // Subtle dark depth ring along water perimeter
  const waterRim = new THREE.Mesh(
    new THREE.RingGeometry(0.225, 0.280, 22),
    new THREE.MeshBasicMaterial({ color: 0x0b161d, transparent: true, opacity: 0.55 }),
  );
  waterRim.rotation.x = -Math.PI / 2;
  waterRim.position.y = 0.035;
  cisternGroup.add(waterRim);

  // Fitted circular hand-hewn wooden plank cover with cross-battens & rope handle
  const cisternCover = new THREE.Group();
  cisternCover.name = 'CisternCover';
  cisternCover.position.set(0, 0.222, 0);
  cisternCover.rotation.y = 0.15;

  const lidDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.365, 0.355, 0.044, 22),
    mats.timber,
  );
  lidDisc.position.y = 0.022;
  lidDisc.castShadow = true;
  lidDisc.receiveShadow = true;
  cisternCover.add(lidDisc);

  // Subtle dark plank seam lines across circular lid
  for (const sx of [-0.17, 0.0, 0.17]) {
    const seamLen = 2 * Math.sqrt(Math.max(0.01, 0.355 * 0.355 - sx * sx)) - 0.02;
    const seam = makeBox(0.012, 0.048, seamLen, mats.darkTimber, false, false);
    seam.position.set(sx, 0.022, 0);
    cisternCover.add(seam);
  }

  // Two sturdy dark timber cross-battens holding the circular planks together
  for (const bz of [-0.15, 0.15]) {
    const batten = makeBox(0.56, 0.034, 0.075, mats.darkTimber, true, true);
    batten.position.set(0, 0.056, bz);
    cisternCover.add(batten);
  }

  // Sturdy braided-rope / carved timber lifting handle centered on top of the cover
  const handleLoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.017, 8, 16, Math.PI),
    mats.darkTimber,
  );
  handleLoop.position.set(0, 0.044, 0);
  handleLoop.castShadow = true;
  cisternCover.add(handleLoop);

  cisternGroup.add(cisternCover);

  // Coiled hemp water-drawing rope resting beside the cistern collar
  const ropeCoil = new THREE.Group();
  ropeCoil.position.set(-0.46, 0.018, -0.34);
  for (let r = 0; r < 3; r++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.115 - r * 0.024, 0.014, 7, 16),
      mats.straw,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = r * 0.012;
    ring.castShadow = true;
    ring.receiveShadow = true;
    ropeCoil.add(ring);
  }
  cisternGroup.add(ropeCoil);

  // Small terracotta water-drawing dipper jar resting beside the cistern curb
  const dipperPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.06, 0.005),
    new THREE.Vector2(0.105, 0.09),
    new THREE.Vector2(0.115, 0.17),
    new THREE.Vector2(0.065, 0.24),
    new THREE.Vector2(0.055, 0.29),
    new THREE.Vector2(0.072, 0.315),
    new THREE.Vector2(0.058, 0.318),
  ];
  const dipper = new THREE.Mesh(new THREE.LatheGeometry(dipperPts, 12), mats.terracottaPale);
  dipper.position.set(0.50, 0.0, -0.22);
  dipper.castShadow = true;
  dipper.receiveShadow = true;
  cisternGroup.add(dipper);

  groups.groundBase.add(cisternGroup);
  groups.cisternGroup = cisternGroup;
  groups.cisternCover = cisternCover;

  // =========================================================================
  // 5. GROUND CEILING / UPPER FLOOR DECK (with real framed Ladder Hatch!)
  //    Hatch opening over Left Chore Room: X: -3.72 to -2.52, Z: 1.35 to 3.15
  // =========================================================================
  const hatchX0 = -3.72;
  const hatchX1 = -2.52;
  const hatchZ0 = 1.35;
  const hatchZ1 = 3.15;

  // Transverse round peeled-log rafters (Y: 2.74 to 2.94)
  const rafterY = 2.84;
  for (let z = -4.40; z <= 4.45; z += 0.44) {
    const inHatchZ = z > hatchZ0 - 0.06 && z < hatchZ1 + 0.06;
    if (!inHatchZ) {
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.095, innerHalfW * 2 + 0.3, 8),
        mats.timber,
      );
      log.rotation.z = Math.PI / 2;
      log.position.set(0, rafterY, z);
      log.castShadow = true;
      log.receiveShadow = true;
      groups.upperStructure.add(log);
    } else {
      // Split rafters neatly left and right of ladder hatch
      const leftLen = hatchX0 - (-innerHalfW - 0.15);
      if (leftLen > 0.1) {
        const lLog = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, leftLen, 8), mats.timber);
        lLog.rotation.z = Math.PI / 2;
        lLog.position.set(-innerHalfW - 0.15 + leftLen / 2, rafterY, z);
        lLog.castShadow = true;
        groups.upperStructure.add(lLog);
      }
      const rightLen = (innerHalfW + 0.15) - hatchX1;
      const rLog = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.09, rightLen, 8), mats.timber);
      rLog.rotation.z = Math.PI / 2;
      rLog.position.set(hatchX1 + rightLen / 2, rafterY, z);
      rLog.castShadow = true;
      groups.upperStructure.add(rLog);
    }
  }

  // Helper to add a horizontal slab (reed underside + mud-plaster deck)
  const addFloorSlab = (parent, x0, x1, z0, z1, baseY, thickness, topMat) => {
    const w = x1 - x0;
    const d = z1 - z0;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;

    const reedLayer = makeBox(w, 0.04, d, mats.reedMat, false, true);
    reedLayer.position.set(cx, baseY + 0.02, cz);
    parent.add(reedLayer);

    const mudDeck = makeBox(w, thickness - 0.04, d, topMat, true, true);
    mudDeck.position.set(cx, baseY + 0.04 + (thickness - 0.04) / 2, cz);
    parent.add(mudDeck);
  };

  // 4 slabs surrounding the ladder hatch opening in Upper Floor Deck (Y: 2.94 -> 3.12)
  const deckBaseY = 2.94;
  const deckThick = upperFloorY - deckBaseY; // 0.18
  // Back slab (full width behind hatch)
  addFloorSlab(groups.upperStructure, -innerHalfW - 0.02, innerHalfW + 0.02, -innerHalfD - 0.02, hatchZ0, deckBaseY, deckThick, mats.upperFloorDeck);
  // Front slab (full width in front of hatch)
  addFloorSlab(groups.upperStructure, -innerHalfW - 0.02, innerHalfW + 0.02, hatchZ1, innerHalfD + 0.02, deckBaseY, deckThick, mats.upperFloorDeck);
  // Left strip beside hatch
  addFloorSlab(groups.upperStructure, -innerHalfW - 0.02, hatchX0, hatchZ0, hatchZ1, deckBaseY, deckThick, mats.upperFloorDeck);
  // Right slab beside hatch
  addFloorSlab(groups.upperStructure, hatchX1, innerHalfW + 0.02, hatchZ0, hatchZ1, deckBaseY, deckThick, mats.upperFloorDeck);

  // Timber curb frame around ladder hatch on the upper floor
  const curbY = upperFloorY + 0.05;
  const curbFront = makeBox(hatchX1 - hatchX0 + 0.16, 0.10, 0.09, mats.darkTimber);
  curbFront.position.set((hatchX0 + hatchX1) / 2, curbY, hatchZ1 + 0.04);
  groups.upperStructure.add(curbFront);

  const curbBack = makeBox(hatchX1 - hatchX0 + 0.16, 0.10, 0.09, mats.darkTimber);
  curbBack.position.set((hatchX0 + hatchX1) / 2, curbY, hatchZ0 - 0.04);
  groups.upperStructure.add(curbBack);

  const curbRight = makeBox(0.09, 0.10, hatchZ1 - hatchZ0, mats.darkTimber);
  curbRight.position.set(hatchX1 + 0.04, curbY, (hatchZ0 + hatchZ1) / 2);
  groups.upperStructure.add(curbRight);

  const curbLeft = makeBox(0.09, 0.10, hatchZ1 - hatchZ0, mats.darkTimber);
  curbLeft.position.set(hatchX0 - 0.04, curbY, (hatchZ0 + hatchZ1) / 2);
  groups.upperStructure.add(curbLeft);

  // -- INTERIOR WOODEN LADDER (ascending from Left Chore Room into Upper Kataluma!) --
  const mainLadder = createWoodenLadder(3.65, 0.64, 11, mats);
  mainLadder.position.set((hatchX0 + hatchX1) / 2, 0, 3.10);
  mainLadder.rotation.x = -0.34; // leans backward toward hatchZ0 so you climb up and step onto Z < 1.35!
  groups.groundBase.add(mainLadder);

  // =========================================================================
  // 6. UPPER FLOOR — THE KATALUMA (Main Family Living & Guest Lodging Room)
  //    Floor Y = 3.12m, Ceiling under beams Y = 5.52m, Roof deck Y = 6.14m
  // =========================================================================
  const upTopY = roofFloorY; // 6.14

  // -- UPPER BACK WALL --
  buildWallAlongX(groups.upperStructure, {
    xStart: -halfW, xEnd: halfW, yStart: upperFloorY, yEnd: upTopY,
    zCenter: backWallZ, thickness: wallT, material: mats.plasterWall,
    openings: [
      { x0: -2.15, x1: -1.35, y0: 4.30, y1: 5.05 },
      { x0: 1.35, x1: 2.15, y0: 4.30, y1: 5.05 },
    ],
  });
  addWindowFrame(groups.upperStructure, { x: -1.75, y: 4.675, z: backWallZ, w: 0.80, h: 0.75, depth: wallT, axis: 'X', mats });
  addWindowFrame(groups.upperStructure, { x: 1.75, y: 4.675, z: backWallZ, w: 0.80, h: 0.75, depth: wallT, axis: 'X', mats });

  // -- UPPER LEFT WALL (with 2 recessed windows, matching Harvard mockup) --
  buildWallAlongZ(groups.upperStructure, {
    zStart: -innerHalfD, zEnd: innerHalfD, yStart: upperFloorY, yEnd: upTopY,
    xCenter: leftWallX, thickness: wallT, material: mats.plasterWall,
    openings: [
      { z0: -1.55, z1: -0.78, y0: 4.32, y1: 5.05 },
      { z0: 1.55, z1: 2.32, y0: 4.32, y1: 5.05 },
    ],
  });
  addWindowFrame(groups.upperStructure, { x: leftWallX, y: 4.685, z: -1.165, w: 0.77, h: 0.73, depth: wallT, axis: 'Z', mats });
  addWindowFrame(groups.upperStructure, { x: leftWallX, y: 4.685, z: 1.935, w: 0.77, h: 0.73, depth: wallT, axis: 'Z', mats });

  // Mudbrick cutaway edge cap for upper-left wall when Front Wall is hidden
  const leftCutCapUpper = makeBox(wallT - 0.02, upTopY - upperFloorY, 0.04, mats.mudbrickCut, false, true);
  leftCutCapUpper.position.set(leftWallX, (upTopY + upperFloorY) / 2, innerHalfD + 0.01);
  groups.upperStructure.add(leftCutCapUpper);

  // -- UPPER RIGHT WALL (toggleable with Right Cutaway) --
  buildWallAlongZ(groups.rightWallUpper, {
    zStart: -innerHalfD, zEnd: innerHalfD, yStart: upperFloorY, yEnd: upTopY,
    xCenter: rightWallX, thickness: wallT, material: mats.plasterWall,
    openings: [
      { z0: -1.55, z1: -0.78, y0: 4.32, y1: 5.05 },
      { z0: 1.55, z1: 2.32, y0: 4.32, y1: 5.05 },
    ],
  });
  addWindowFrame(groups.rightWallUpper, { x: rightWallX, y: 4.685, z: -1.165, w: 0.77, h: 0.73, depth: wallT, axis: 'Z', mats });
  addWindowFrame(groups.rightWallUpper, { x: rightWallX, y: 4.685, z: 1.935, w: 0.77, h: 0.73, depth: wallT, axis: 'Z', mats });

  // -- UPPER FRONT WALL (toggleable with Front Cutaway) --
  buildWallAlongX(groups.frontWallUpper, {
    xStart: -halfW, xEnd: halfW, yStart: upperFloorY, yEnd: upTopY,
    zCenter: frontWallZ, thickness: wallT, material: mats.plasterWall,
    openings: [
      { x0: -2.85, x1: -2.05, y0: 4.30, y1: 5.05 },
      { x0: -0.45, x1: 0.45, y0: 4.30, y1: 5.08 },
      { x0: 2.05, x1: 2.85, y0: 4.30, y1: 5.05 },
    ],
  });
  addWindowFrame(groups.frontWallUpper, { x: -2.45, y: 4.675, z: frontWallZ, w: 0.80, h: 0.75, depth: wallT, axis: 'X', mats });
  addWindowFrame(groups.frontWallUpper, { x: 0.0, y: 4.69, z: frontWallZ, w: 0.90, h: 0.78, depth: wallT, axis: 'X', mats });
  addWindowFrame(groups.frontWallUpper, { x: 2.45, y: 4.675, z: frontWallZ, w: 0.80, h: 0.75, depth: wallT, axis: 'X', mats });

  // -- SLENDER TIMBER POSTS IN UPPER KATALUMA (aligned above ground-floor stone pillars!) --
  const upPostH = 2.44;
  for (const colX of [leftColX, rightColX]) {
    for (const pz of [2.55, -1.35]) {
      // Stone pad beneath timber post
      const pad = makeBox(0.32, 0.12, 0.32, mats.limestonePillar);
      pad.position.set(colX, upperFloorY + 0.06, pz);
      groups.upperStructure.add(pad);

      // Timber post
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, upPostH - 0.12, 10),
        mats.timber,
      );
      post.position.set(colX, upperFloorY + 0.12 + (upPostH - 0.12) / 2, pz);
      post.castShadow = true;
      post.receiveShadow = true;
      groups.upperStructure.add(post);

      // Carved wood bracket corbel at top of post
      const bracket = makeBox(0.22, 0.14, 0.54, mats.darkTimber);
      bracket.position.set(colX, upperFloorY + upPostH - 0.04, pz);
      groups.upperStructure.add(bracket);
    }

    // Upper longitudinal roof support beam
    const upBeam = makeBox(0.24, 0.22, innerHalfD * 2 + 0.15, mats.darkTimber);
    upBeam.position.set(colX, upperFloorY + upPostH + 0.11, 0);
    groups.upperStructure.add(upBeam);
  }

  // -- SECOND WOODEN LADDER (Kataluma up to the Flat Roof, back-left corner) --
  const roofHatchX0 = -3.65;
  const roofHatchX1 = -2.75;
  const roofHatchZ0 = -4.25;
  const roofHatchZ1 = -2.95;

  const roofLadder = createWoodenLadder(3.45, 0.58, 10, mats);
  roofLadder.position.set((roofHatchX0 + roofHatchX1) / 2, upperFloorY, -2.95);
  roofLadder.rotation.x = -0.32;
  groups.upperStructure.add(roofLadder);

  // =========================================================================
  // 7. FLAT WALKABLE ROOF & BIBLICAL PARAPET (Deuteronomy 22:8)
  // =========================================================================
  const roofRafterY = 5.84;
  for (let z = -4.45; z <= 4.45; z += 0.48) {
    const inRoofHatch = z > roofHatchZ0 - 0.06 && z < roofHatchZ1 + 0.06;
    if (!inRoofHatch) {
      // Extending slightly past outer walls for authentic Levantine projecting log ends!
      const log = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.085, outerW + 0.36, 8),
        mats.timber,
      );
      log.rotation.z = Math.PI / 2;
      log.position.set(0, roofRafterY, z);
      log.castShadow = true;
      log.receiveShadow = true;
      groups.roofStructure.add(log);
    } else {
      const rightLen = (halfW + 0.18) - roofHatchX1;
      const rLog = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, rightLen, 8), mats.timber);
      rLog.rotation.z = Math.PI / 2;
      rLog.position.set(roofHatchX1 + rightLen / 2, roofRafterY, z);
      rLog.castShadow = true;
      groups.roofStructure.add(rLog);
    }
  }

  // 4 roof slabs surrounding the roof hatch opening (Y: 5.94 -> 6.14)
  const rDeckBaseY = 5.94;
  const rDeckThick = roofFloorY - rDeckBaseY; // 0.20
  addFloorSlab(groups.roofStructure, -halfW, halfW, -halfD, roofHatchZ0, rDeckBaseY, rDeckThick, mats.plasterWall);
  addFloorSlab(groups.roofStructure, -halfW, halfW, roofHatchZ1, halfD, rDeckBaseY, rDeckThick, mats.plasterWall);
  addFloorSlab(groups.roofStructure, -halfW, roofHatchX0, roofHatchZ0, roofHatchZ1, rDeckBaseY, rDeckThick, mats.plasterWall);
  addFloorSlab(groups.roofStructure, roofHatchX1, halfW, roofHatchZ0, roofHatchZ1, rDeckBaseY, rDeckThick, mats.plasterWall);

  // Raised roof hatch curb & propped wooden hatch cover
  const rhCurbH = 0.24;
  const rhFront = makeBox(roofHatchX1 - roofHatchX0 + 0.16, rhCurbH, 0.10, mats.plasterWall);
  rhFront.position.set((roofHatchX0 + roofHatchX1) / 2, roofFloorY + rhCurbH / 2, roofHatchZ1 + 0.05);
  groups.roofStructure.add(rhFront);
  const rhBack = makeBox(roofHatchX1 - roofHatchX0 + 0.16, rhCurbH, 0.10, mats.plasterWall);
  rhBack.position.set((roofHatchX0 + roofHatchX1) / 2, roofFloorY + rhCurbH / 2, roofHatchZ0 - 0.05);
  groups.roofStructure.add(rhBack);
  const rhLeft = makeBox(0.10, rhCurbH, roofHatchZ1 - roofHatchZ0, mats.plasterWall);
  rhLeft.position.set(roofHatchX0 - 0.05, roofFloorY + rhCurbH / 2, (roofHatchZ0 + roofHatchZ1) / 2);
  groups.roofStructure.add(rhLeft);
  const rhRight = makeBox(0.10, rhCurbH, roofHatchZ1 - roofHatchZ0, mats.plasterWall);
  rhRight.position.set(roofHatchX1 + 0.05, roofFloorY + rhCurbH / 2, (roofHatchZ0 + roofHatchZ1) / 2);
  groups.roofStructure.add(rhRight);

  // Interactive hinged wooden roof hatch cover (starts propped open; click to close/open)
  const roofHatchPivot = new THREE.Group();
  roofHatchPivot.name = 'RoofHatchCover';
  roofHatchPivot.position.set(roofHatchX1 + 0.06, roofFloorY + rhCurbH + 0.02, (roofHatchZ0 + roofHatchZ1) / 2);
  roofHatchPivot.rotation.z = -2.18; // propped open beside the roof curb by default

  const hatchW = (roofHatchX1 - roofHatchX0) + 0.14;
  const hatchD = (roofHatchZ1 - roofHatchZ0) + 0.12;
  const hatchSlab = makeBox(hatchW, 0.055, hatchD, mats.timber);
  hatchSlab.position.set(-hatchW / 2, 0.028, 0);
  roofHatchPivot.add(hatchSlab);

  for (const bz of [-0.42, 0.42]) {
    const hb = makeBox(hatchW - 0.08, 0.04, 0.08, mats.darkTimber);
    hb.position.set(-hatchW / 2, 0.065, bz);
    roofHatchPivot.add(hb);
  }
  const hatchHandle = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.014, 6, 12, Math.PI),
    mats.darkTimber,
  );
  hatchHandle.position.set(-hatchW + 0.18, 0.055, 0);
  roofHatchPivot.add(hatchHandle);

  groups.roofStructure.add(roofHatchPivot);
  groups.roofHatchPivot = roofHatchPivot;

  // -- DEUTERONOMY 22:8 ROOF PARAPET WALLS --
  const paraT = 0.36;
  const paraH = parapetTopY - roofFloorY; // 0.72
  const paraY = roofFloorY + paraH / 2;

  // Back parapet
  const paraBack = makeBox(outerW, paraH, paraT, mats.plasterWall);
  paraBack.position.set(0, paraY, -halfD + paraT / 2);
  groups.roofStructure.add(paraBack);

  // Left parapet
  const paraLeft = makeBox(paraT, paraH, outerD - paraT * 2, mats.plasterWall);
  paraLeft.position.set(-halfW + paraT / 2, paraY, 0);
  groups.roofStructure.add(paraLeft);

  // Front parapet (tracks front cutaway)
  const paraFront = makeBox(outerW, paraH, paraT, mats.plasterWall);
  paraFront.position.set(0, paraY, halfD - paraT / 2);
  groups.roofFrontParapet.add(paraFront);

  // Right parapet (tracks right cutaway)
  const paraRight = makeBox(paraT, paraH, outerD - paraT * 2, mats.plasterWall);
  paraRight.position.set(halfW - paraT / 2, paraY, 0);
  groups.roofRightParapet.add(paraRight);

  // Carved stone rainwater drain spout projecting out the back wall at roof deck level
  const spout = makeBox(0.22, 0.14, 0.65, mats.limestonePillar);
  spout.position.set(2.8, roofFloorY + 0.06, -halfD - 0.22);
  groups.roofStructure.add(spout);

  // Rooftop props: rolled reed mat, drying grain basket, stone roof roller (authentic Levantine roof roller!)
  const roofRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.68, 12), mats.limestonePillar);
  roofRoller.rotation.z = Math.PI / 2;
  roofRoller.position.set(2.4, roofFloorY + 0.14, -2.5);
  roofRoller.castShadow = true;
  roofRoller.receiveShadow = true;
  groups.roofStructure.add(roofRoller);

  const roofMatRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.55, 12), mats.reedMat);
  roofMatRoll.rotation.z = Math.PI / 2;
  roofMatRoll.rotation.y = 0.28;
  roofMatRoll.position.set(1.8, roofFloorY + 0.16, 2.2);
  roofMatRoll.castShadow = true;
  groups.roofStructure.add(roofMatRoll);

  return { root, groups };
}
