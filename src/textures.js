import * as THREE from 'three';

// Deterministic pseudo-random helper for repeatable procedural textures
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function configureTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates warm ochre / limestone mud-plaster wall texture with subtle trowel marks,
 * straw flecks, and natural Judean weathering.
 */
function createPlasterTextures(seed = 101) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rng = mulberry32(seed);

  cCtx.fillStyle = '#c9b08e';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  // Broad plaster tonal blotches
  for (let i = 0; i < 180; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 24 + rng() * 68;
    const shade = rng() > 0.5 ? 'rgba(222, 202, 170, 0.14)' : 'rgba(155, 126, 92, 0.14)';
    cCtx.fillStyle = shade;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bv = Math.floor(110 + rng() * 40);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle horizontal mudbrick courses barely showing through plaster
  for (let row = 0; row < 12; row++) {
    const y = (row / 12) * size;
    cCtx.strokeStyle = 'rgba(130, 102, 72, 0.12)';
    cCtx.lineWidth = 2;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(92, 92, 92, 0.25)';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  // Fine plaster grain + chopped straw flecks
  for (let i = 0; i < 2400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 2 + rng() * 6;
    const ang = rng() * Math.PI;
    cCtx.strokeStyle = rng() > 0.7 ? 'rgba(232, 212, 165, 0.25)' : 'rgba(118, 92, 64, 0.16)';
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cCtx.stroke();

    const bv = Math.floor(105 + rng() * 55);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.22)`;
    bCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTexture(col, 2, 1.5, true),
    bumpMap: configureTexture(bump, 2, 1.5, false),
  };
}

/**
 * Generates Judean rough fieldstone masonry texture (foundations, low partition walls,
 * animal pen barrier).
 */
function createFieldstoneTextures(seed = 202) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rng = mulberry32(seed);

  // Recessed mortar background
  cCtx.fillStyle = '#8b7a64';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#383838';
  bCtx.fillRect(0, 0, size, size);

  const rows = 7;
  const rowH = size / rows;
  const stonePalette = ['#c6b79f', '#b8a88e', '#cfc1a9', '#a99a82', '#c1b096', '#b5a289'];

  for (let r = 0; r < rows; r++) {
    let x = -20;
    const yBase = r * rowH;
    while (x < size + 20) {
      const w = 52 + rng() * 58;
      const h = rowH * (0.76 + rng() * 0.18);
      const yOff = (rowH - h) * 0.5 + (rng() - 0.5) * 4;
      const tone = stonePalette[Math.floor(rng() * stonePalette.length)];

      // Draw slightly irregular rounded stone polygon
      const drawStone = (ctx, fill, stroke, lw) => {
        ctx.beginPath();
        const pad = 3.5;
        const x0 = x + pad;
        const y0 = yBase + yOff + pad;
        const sw = w - pad * 2;
        const sh = h - pad * 2;
        const rad = 7 + rng() * 6;
        ctx.roundRect(x0, y0, sw, sh, rad);
        ctx.fillStyle = fill;
        ctx.fill();
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.stroke();
        }
      };

      drawStone(cCtx, tone, 'rgba(72, 60, 48, 0.45)', 2);
      // Slight chisel highlight
      cCtx.fillStyle = 'rgba(255, 248, 232, 0.12)';
      cCtx.fillRect(x + 8, yBase + yOff + 6, w - 18, Math.max(4, h * 0.25));

      const bv = Math.floor(175 + rng() * 55);
      drawStone(bCtx, `rgb(${bv},${bv},${bv})`, '#484848', 3);

      x += w;
    }
  }

  // Stone pitting / speckle
  for (let i = 0; i < 2000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    cCtx.fillStyle = rng() > 0.5 ? 'rgba(85,72,58,0.16)' : 'rgba(245,235,215,0.14)';
    cCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTexture(col, 2.5, 1, true),
    bumpMap: configureTexture(bump, 2.5, 1, false),
  };
}

/**
 * Generates dressed/hewn pale Judean limestone texture for pillars and carved stone manger.
 */
function createLimestoneTextures(seed = 303) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rng = mulberry32(seed);

  cCtx.fillStyle = '#d4c5aa';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, size, size);

  // Subtle horizontal bedding strata
  for (let i = 0; i < 65; i++) {
    const y = rng() * size;
    const h = 4 + rng() * 16;
    cCtx.fillStyle = rng() > 0.5 ? 'rgba(235, 224, 200, 0.22)' : 'rgba(165, 148, 122, 0.18)';
    cCtx.fillRect(0, y, size, h);
    const bv = Math.floor(125 + rng() * 30);
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.2)`;
    bCtx.fillRect(0, y, size, h);
  }

  // Diagonal chisel marks
  for (let i = 0; i < 900; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const l = 6 + rng() * 14;
    cCtx.strokeStyle = 'rgba(128, 112, 92, 0.16)';
    cCtx.lineWidth = 1.2;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + l * 0.7, y + l * 0.4);
    cCtx.stroke();

    bCtx.strokeStyle = 'rgba(110, 110, 110, 0.35)';
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + l * 0.7, y + l * 0.4);
    bCtx.stroke();
  }

  return {
    map: configureTexture(col, 1, 2, true),
    bumpMap: configureTexture(bump, 1, 2, false),
  };
}

/**
 * Generates warm weathered cedar/cypress timber texture for beams, posts, doors, ladders, loom.
 */
function createWoodTextures(seed = 404, baseHex = '#7c5838') {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rng = mulberry32(seed);

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const y = rng() * size;
    const h = 1 + rng() * 4;
    cCtx.fillStyle = rng() > 0.45 ? 'rgba(54, 34, 18, 0.22)' : 'rgba(166, 126, 84, 0.16)';
    cCtx.fillRect(0, y, size, h);
    const bv = rng() > 0.5 ? 100 : 155;
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.28)`;
    bCtx.fillRect(0, y, size, h);
  }

  // Subtle knots
  for (let i = 0; i < 6; i++) {
    const x = rng() * size;
    const y = rng() * size;
    cCtx.strokeStyle = 'rgba(42, 24, 12, 0.35)';
    cCtx.lineWidth = 2;
    cCtx.beginPath();
    cCtx.ellipse(x, y, 16 + rng() * 14, 5 + rng() * 4, 0, 0, Math.PI * 2);
    cCtx.stroke();
  }

  return {
    map: configureTexture(col, 1, 1, true),
    bumpMap: configureTexture(bump, 1, 1, false),
  };
}

/**
 * Generates packed earthen / tamped clay floor texture with pebbles and dust variation.
 */
function createEarthFloorTextures(seed = 505) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rng = mulberry32(seed);

  cCtx.fillStyle = '#9c8364';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 15 + rng() * 55;
    cCtx.fillStyle = rng() > 0.5 ? 'rgba(132, 108, 80, 0.16)' : 'rgba(182, 158, 125, 0.15)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  for (let i = 0; i < 2200; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 1 + rng() * 2.5;
    cCtx.fillStyle = rng() > 0.5 ? 'rgba(72, 56, 40, 0.22)' : 'rgba(216, 196, 164, 0.2)';
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    const bv = Math.floor(95 + rng() * 70);
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  return {
    map: configureTexture(col, 3, 3, true),
    bumpMap: configureTexture(bump, 3, 3, false),
  };
}

/**
 * Generates woven reed/brush matting texture (for ceiling underside and floor mats).
 */
function createReedMatTexture(seed = 606) {
  const size = 256;
  const col = makeCanvas(size, size);
  const ctx = col.getContext('2d');
  const rng = mulberry32(seed);

  ctx.fillStyle = '#b4945c';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 6) {
    const shade = 155 + Math.floor(rng() * 35);
    ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.82)}, ${Math.floor(shade * 0.52)})`;
    ctx.fillRect(0, y, size, 4);
    ctx.fillStyle = 'rgba(75, 52, 24, 0.35)';
    ctx.fillRect(0, y + 4, size, 2);
  }

  // Cross-twine ties
  for (let x = 16; x < size; x += 32) {
    ctx.fillStyle = 'rgba(82, 58, 30, 0.55)';
    ctx.fillRect(x, 0, 3, size);
  }

  return configureTexture(col, 4, 4, true);
}

/**
 * Generates striped Judean woven textile / rug texture.
 */
function createWovenRugTexture(seed = 707, palette = ['#8f3b28', '#d9c5a0', '#3d4c5c', '#b8833e']) {
  const size = 256;
  const col = makeCanvas(size, size);
  const ctx = col.getContext('2d');
  const rng = mulberry32(seed);

  ctx.fillStyle = palette[1];
  ctx.fillRect(0, 0, size, size);

  const bands = [
    { y: 0, h: 18, c: palette[0] },
    { y: 22, h: 8, c: palette[2] },
    { y: 36, h: 24, c: palette[3] },
    { y: 66, h: 10, c: palette[0] },
    { y: 112, h: 32, c: palette[0] },
    { y: 122, h: 12, c: palette[2] },
    { y: 180, h: 10, c: palette[0] },
    { y: 196, h: 24, c: palette[3] },
    { y: 226, h: 8, c: palette[2] },
    { y: 238, h: 18, c: palette[0] },
  ];

  for (const b of bands) {
    ctx.fillStyle = b.c;
    ctx.fillRect(0, b.y, size, b.h);
  }

  // Woven thread texture overlay
  for (let y = 0; y < size; y += 3) {
    for (let x = 0; x < size; x += 4) {
      if (rng() > 0.5) {
        ctx.fillStyle = 'rgba(255, 245, 225, 0.08)';
        ctx.fillRect(x, y, 2, 2);
      } else {
        ctx.fillStyle = 'rgba(30, 20, 12, 0.1)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  return configureTexture(col, 1, 1, true);
}

/**
 * Generates golden straw / hay texture for the manger basin & animal pen bedding.
 */
function createStrawTexture(seed = 808) {
  const size = 256;
  const col = makeCanvas(size, size);
  const ctx = col.getContext('2d');
  const rng = mulberry32(seed);

  ctx.fillStyle = '#b99345';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 1400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 10 + rng() * 24;
    const ang = rng() * Math.PI;
    const colors = ['#d9b862', '#c8a14c', '#e6cb7a', '#9c7834', '#b48d3f'];
    ctx.strokeStyle = colors[Math.floor(rng() * colors.length)];
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }

  return configureTexture(col, 2, 2, true);
}

/**
 * Generates exposed sun-dried mudbrick cutaway edge texture.
 */
function createMudbrickCutTexture(seed = 909) {
  const size = 256;
  const col = makeCanvas(size, size);
  const ctx = col.getContext('2d');
  const rng = mulberry32(seed);

  ctx.fillStyle = '#9c7c57';
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let x = -32; x < size + 32; x += 64) {
      const shade = 148 + Math.floor(rng() * 28);
      ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.78)}, ${Math.floor(shade * 0.56)})`;
      ctx.fillRect(x + offset + 2, r * rh + 2, 60, rh - 4);
    }
  }
  return configureTexture(col, 1, 2, true);
}

/**
 * Generates mottled, weathered pale gray-beige carved solid limestone texture
 * for monolithic pillar-integrated stone mangers and cistern collars.
 */
function createCarvedStoneTextures(seed = 319) {
  const size = 512;
  const col = makeCanvas(size, size);
  const bump = makeCanvas(size, size);
  const cCtx = col.getContext('2d');
  const bCtx = bump.getContext('2d');
  const rng = mulberry32(seed);

  // Base cool-warm pale weathered limestone (matches archaeological Judean limestone troughs)
  cCtx.fillStyle = '#c2bdb1';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#888888';
  bCtx.fillRect(0, 0, size, size);

  // Soft cloudy mineral weathering patches (organic mottled stone, zero plank stripes)
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 14 + rng() * 52;
    const bright = rng() > 0.48;
    const grad = cCtx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, bright ? 'rgba(222, 218, 206, 0.22)' : 'rgba(128, 122, 110, 0.22)');
    grad.addColorStop(1, 'rgba(180, 174, 162, 0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x - r, y - r, r * 2, r * 2);

    const bVal = bright ? 152 : 104;
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},0.16)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Fine limestone pitting & hand-chiseled quarry speckles
  for (let i = 0; i < 2400; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const sz = 1 + rng() * 2.4;
    cCtx.fillStyle = rng() > 0.45 ? 'rgba(92, 86, 76, 0.22)' : 'rgba(236, 232, 222, 0.22)';
    cCtx.fillRect(x, y, sz, sz);
    bCtx.fillStyle = rng() > 0.5 ? 'rgba(72,72,72,0.38)' : 'rgba(185,185,185,0.28)';
    bCtx.fillRect(x, y, sz, sz);
  }

  // Subtle carved stone tool marks
  for (let i = 0; i < 260; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const l = 8 + rng() * 16;
    const ang = -0.3 + rng() * 0.6;
    cCtx.strokeStyle = 'rgba(105, 98, 88, 0.14)';
    cCtx.lineWidth = 1.1;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l);
    cCtx.stroke();
  }

  return {
    map: configureTexture(col, 1.5, 1.5, true),
    bumpMap: configureTexture(bump, 1.5, 1.5, false),
  };
}

export function createMaterialLibrary() {
  const plaster = createPlasterTextures(101);
  const fieldstone = createFieldstoneTextures(202);
  const limestone = createLimestoneTextures(303);
  const carvedStone = createCarvedStoneTextures(319);
  const wood = createWoodTextures(404, '#7a5636');
  const darkWood = createWoodTextures(405, '#553a24');
  const earth = createEarthFloorTextures(505);
  const reed = createReedMatTexture(606);
  const rugA = createWovenRugTexture(707, ['#8e3c29', '#d7c39d', '#3e4d5a', '#ba8640']);
  const rugB = createWovenRugTexture(708, ['#5c6848', '#d8c7a8', '#8a4c2d', '#b89456']);
  const straw = createStrawTexture(808);
  const mudbrick = createMudbrickCutTexture(909);

  return {
    plasterWall: new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.04,
      roughness: 0.92,
      metalness: 0.0,
    }),
    plasterInterior: new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.03,
      color: new THREE.Color('#efe0c8'),
      roughness: 0.94,
      metalness: 0.0,
    }),
    mudbrickCut: new THREE.MeshStandardMaterial({
      map: mudbrick,
      roughness: 0.95,
      metalness: 0.0,
    }),
    fieldstone: new THREE.MeshStandardMaterial({
      map: fieldstone.map,
      bumpMap: fieldstone.bumpMap,
      bumpScale: 0.07,
      roughness: 0.92,
      metalness: 0.02,
    }),
    limestonePillar: new THREE.MeshStandardMaterial({
      map: limestone.map,
      bumpMap: limestone.bumpMap,
      bumpScale: 0.05,
      roughness: 0.88,
      metalness: 0.02,
    }),
    mangerStone: new THREE.MeshStandardMaterial({
      map: carvedStone.map,
      bumpMap: carvedStone.bumpMap,
      bumpScale: 0.075,
      color: new THREE.Color('#d2cdc2'),
      roughness: 0.90,
      metalness: 0.02,
    }),
    mangerInteriorStone: new THREE.MeshStandardMaterial({
      map: carvedStone.map,
      bumpMap: carvedStone.bumpMap,
      bumpScale: 0.08,
      color: new THREE.Color('#8e877a'),
      roughness: 0.95,
      metalness: 0.01,
    }),
    timber: new THREE.MeshStandardMaterial({
      map: wood.map,
      bumpMap: wood.bumpMap,
      bumpScale: 0.04,
      roughness: 0.86,
      metalness: 0.02,
    }),
    darkTimber: new THREE.MeshStandardMaterial({
      map: darkWood.map,
      bumpMap: darkWood.bumpMap,
      bumpScale: 0.05,
      roughness: 0.88,
      metalness: 0.02,
    }),
    earthFloor: new THREE.MeshStandardMaterial({
      map: earth.map,
      bumpMap: earth.bumpMap,
      bumpScale: 0.05,
      roughness: 0.96,
      metalness: 0.0,
    }),
    upperFloorDeck: new THREE.MeshStandardMaterial({
      map: plaster.map,
      bumpMap: plaster.bumpMap,
      bumpScale: 0.03,
      color: new THREE.Color('#c2a580'),
      roughness: 0.92,
      metalness: 0.0,
    }),
    reedMat: new THREE.MeshStandardMaterial({
      map: reed,
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    }),
    rugPrimary: new THREE.MeshStandardMaterial({
      map: rugA,
      roughness: 0.94,
      metalness: 0.0,
    }),
    rugSecondary: new THREE.MeshStandardMaterial({
      map: rugB,
      roughness: 0.94,
      metalness: 0.0,
    }),
    straw: new THREE.MeshStandardMaterial({
      map: straw,
      roughness: 0.96,
      metalness: 0.0,
    }),
    terracotta: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b66442'),
      roughness: 0.82,
      metalness: 0.02,
    }),
    terracottaPale: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#cfa07a'),
      roughness: 0.84,
      metalness: 0.02,
    }),
    terracottaDark: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8c4930'),
      roughness: 0.86,
      metalness: 0.02,
    }),
    woolCream: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ece3d0'),
      roughness: 0.96,
      metalness: 0.0,
    }),
    woolDark: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3b322b'),
      roughness: 0.9,
      metalness: 0.0,
    }),
    goatBrown: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#6c4b33'),
      roughness: 0.92,
      metalness: 0.0,
    }),
    goatCream: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d9ccb4'),
      roughness: 0.92,
      metalness: 0.0,
    }),
    linen: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#dfd5c0'),
      roughness: 0.94,
      metalness: 0.0,
    }),
    indigoCloth: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#364961'),
      roughness: 0.92,
      metalness: 0.0,
    }),
    ochreCloth: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b9823c'),
      roughness: 0.92,
      metalness: 0.0,
    }),
    crimsonCloth: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#8b372b'),
      roughness: 0.92,
      metalness: 0.0,
    }),
  };
}
