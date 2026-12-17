import * as THREE from 'three';

/**
 * Builds an iconic Judean Awassi sheep (creamy woolly fleece + dark warm-brown face, ears, legs)
 * either standing or resting peacefully on the straw.
 */
function createSheep({ mats, resting = false, scale = 1.0 }) {
  const root = new THREE.Group();

  // Fluffy layered fleece torso made from organic clustered spheres
  const body = new THREE.Group();
  const torsoMain = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mats.woolCream);
  torsoMain.scale.set(0.95, 0.92, 1.48);
  torsoMain.castShadow = true;
  torsoMain.receiveShadow = true;
  body.add(torsoMain);

  const woolPuffs = [
    [0.14, 0.11, 0.12, 0.16],
    [-0.14, 0.10, 0.14, 0.16],
    [0.15, 0.08, -0.15, 0.17],
    [-0.15, 0.09, -0.14, 0.16],
    [0.0, 0.16, 0.02, 0.17],
    [0.0, 0.12, -0.26, 0.18],
    [0.0, 0.10, 0.25, 0.16],
  ];
  for (const [px, py, pz, pr] of woolPuffs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(pr, 9, 8), mats.woolCream);
    puff.position.set(px, py, pz);
    puff.castShadow = true;
    body.add(puff);
  }

  // Fat tail (characteristic of Levantine Awassi sheep)
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 7), mats.woolCream);
  tail.scale.set(0.9, 1.25, 0.7);
  tail.position.set(0, -0.02, -0.42);
  body.add(tail);

  // Articulated neck & head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.14, 0.36);

  const neckWool = new THREE.Mesh(new THREE.SphereGeometry(0.15, 9, 8), mats.woolCream);
  neckWool.position.set(0, 0.02, 0.02);
  headPivot.add(neckWool);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mats.woolDark);
  skull.scale.set(0.85, 0.9, 1.38);
  skull.position.set(0, 0.05, 0.14);
  skull.castShadow = true;
  headPivot.add(skull);

  // Fluffy fleece crown atop head
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 7), mats.woolCream);
  crown.scale.set(0.9, 0.65, 0.9);
  crown.position.set(0, 0.14, 0.10);
  headPivot.add(crown);

  // Drooping ears
  const earGeo = new THREE.SphereGeometry(0.05, 7, 6);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, mats.woolDark);
    ear.scale.set(1.4, 0.48, 0.75);
    ear.position.set(s * 0.12, 0.07, 0.09);
    ear.rotation.z = s * -0.55;
    headPivot.add(ear);
  }

  body.add(headPivot);

  if (resting) {
    body.position.y = 0.25;
    // Tucked legs beneath resting fleece
    for (const [lx, lz] of [[-0.18, 0.24], [0.18, 0.24], [-0.18, -0.22], [0.18, -0.22]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.22, 6), mats.woolDark);
      leg.rotation.x = Math.PI / 2;
      leg.position.set(lx, 0.06, lz);
      root.add(leg);
    }
  } else {
    body.position.y = 0.56;
    // Four slender standing legs
    const legGeo = new THREE.CylinderGeometry(0.038, 0.028, 0.44, 7);
    for (const [lx, lz] of [[-0.14, 0.22], [0.14, 0.22], [-0.14, -0.22], [0.14, -0.22]]) {
      const leg = new THREE.Mesh(legGeo, mats.woolDark);
      leg.position.set(lx, 0.22, lz);
      leg.castShadow = true;
      root.add(leg);
    }
  }

  root.add(body);
  root.scale.setScalar(scale);

  return {
    group: root,
    body,
    headPivot,
    baseBodyY: body.position.y,
    baseHeadRotX: headPivot.rotation.x,
    baseHeadRotY: headPivot.rotation.y,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Builds a Judean household goat with slender build, swept horns, and chin beard.
 */
function createGoat({ mats, coatMat, resting = false, scale = 0.95 }) {
  const root = new THREE.Group();
  const body = new THREE.Group();

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), coatMat);
  torso.scale.set(0.82, 0.90, 1.55);
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  // Perky upturned goat tail
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), coatMat);
  tail.position.set(0, 0.12, -0.35);
  tail.rotation.x = -0.6;
  body.add(tail);

  // Neck & horned head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.16, 0.30);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.28, 8), coatMat);
  neck.position.set(0, 0.10, 0.05);
  neck.rotation.x = 0.45;
  neck.castShadow = true;
  headPivot.add(neck);

  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 8), coatMat);
  snout.rotation.x = Math.PI / 2 + 0.18;
  snout.position.set(0, 0.21, 0.21);
  snout.castShadow = true;
  headPivot.add(snout);

  // Beard tuft
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.10, 6), mats.woolDark);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.12, 0.27);
  headPivot.add(beard);

  // Swept-back curved horns
  const hornGeo = new THREE.CylinderGeometry(0.012, 0.024, 0.22, 6);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(hornGeo, mats.woolDark);
    horn.position.set(s * 0.055, 0.33, 0.07);
    horn.rotation.set(-0.78, 0, s * -0.25);
    headPivot.add(horn);

    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 5), coatMat);
    ear.scale.set(1.5, 0.42, 0.65);
    ear.position.set(s * 0.11, 0.22, 0.11);
    ear.rotation.z = s * -0.4;
    headPivot.add(ear);
  }

  body.add(headPivot);

  if (resting) {
    body.position.y = 0.21;
  } else {
    body.position.y = 0.54;
    const legGeo = new THREE.CylinderGeometry(0.032, 0.022, 0.46, 7);
    for (const [lx, lz] of [[-0.12, 0.20], [0.12, 0.20], [-0.12, -0.21], [0.12, -0.21]]) {
      const leg = new THREE.Mesh(legGeo, mats.woolDark);
      leg.position.set(lx, 0.23, lz);
      leg.castShadow = true;
      root.add(leg);
    }
  }

  root.add(body);
  root.scale.setScalar(scale);

  return {
    group: root,
    body,
    headPivot,
    baseBodyY: body.position.y,
    baseHeadRotX: headPivot.rotation.x,
    baseHeadRotY: headPivot.rotation.y,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Populates the Right Ground-Floor Animal Pen with sheep and goats
 * positioned naturally around the stone feeding trough (manger).
 */
export function populateAnimals(groups, mats) {
  const anims = [];
  const pen = groups.animalsGroup;

  // 1. Standing Awassi Sheep reaching gently over the lowered carved stone manger!
  const sheep1 = createSheep({ mats, resting: false, scale: 1.02 });
  sheep1.group.position.set(2.18, 0.03, 1.96);
  sheep1.group.rotation.y = -Math.PI * 0.52; // facing straight toward the stone manger at X=1.45, Z=1.92
  sheep1.headPivot.rotation.x = 0.32;
  sheep1.baseHeadRotX = 0.32;
  pen.add(sheep1.group);
  anims.push(sheep1);

  // 2. Resting woolly sheep curled peacefully on the straw near back-right of pen
  const sheep2 = createSheep({ mats, resting: true, scale: 0.96 });
  sheep2.group.position.set(3.38, 0.03, 1.05);
  sheep2.group.rotation.y = -2.25;
  pen.add(sheep2.group);
  anims.push(sheep2);

  // 3. Smaller young lamb resting near front-right corner of pen
  const lamb = createSheep({ mats, resting: true, scale: 0.66 });
  lamb.group.position.set(3.48, 0.03, 2.42);
  lamb.group.rotation.y = -1.75;
  pen.add(lamb.group);
  anims.push(lamb);

  // 4. Brown Judean Goat reaching into the lowered secondary feed trough further back
  const goat1 = createGoat({ mats, coatMat: mats.goatBrown, resting: false, scale: 0.94 });
  goat1.group.position.set(2.16, 0.03, -0.22);
  goat1.group.rotation.y = -Math.PI * 0.48;
  goat1.headPivot.rotation.x = 0.34;
  goat1.baseHeadRotX = 0.34;
  pen.add(goat1.group);
  anims.push(goat1);

  // 5. Pale cream-brown goat resting near the rear of the animal pen
  const goat2 = createGoat({ mats, coatMat: mats.goatCream, resting: true, scale: 0.88 });
  goat2.group.position.set(3.30, 0.03, -1.35);
  goat2.group.rotation.y = -0.65;
  pen.add(goat2.group);
  anims.push(goat2);

  return { animals: anims };
}
