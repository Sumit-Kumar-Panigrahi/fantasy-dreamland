import * as THREE from 'three';

/**
 * Photorealistic Procedural PBR Texture Suite for "A Dream Beyond Wishes".
 * Generates tangent-space Normal Maps (via Sobel filter), Roughness Maps,
 * Engraved Gold Filigree Relief, Organic Bark, Botanical Leaf/Blossom Alpha Cards,
 * and Underwater Caustics.
 */

function makeCanvas(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeat = 1, isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function hash2(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, octaves = 4) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    val += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

/**
 * Converts a scalar height buffer [0..1] (size x size) into a tileable
 * RGB Tangent-Space Normal Map canvas using a 3x3 Sobel gradient operator.
 */
function heightToNormalCanvas(heightBuf, size, strength = 2.6) {
  const { canvas, ctx } = makeCanvas(size);
  const img = ctx.createImageData(size, size);

  const sample = (x, y) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heightBuf[wy * size + wx];
  };

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;

      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      img.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      img.data[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function createBotanicalLeafClusterCanvas(blossomTint = null) {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);

  const leafColors = blossomTint
    ? [blossomTint, '#fff5fa', '#f3c2d8']
    : ['#6ca088', '#83b49b', '#9ac7b0'];

  for (let i = 0; i < 42; i += 1) {
    const angle = (i / 42) * Math.PI * 2 + hash2(i, 3) * 0.7;
    const dist = 16 + hash2(i, 9) * 76;
    const cx = 128 + Math.cos(angle) * dist;
    const cy = 128 + Math.sin(angle) * dist;
    const rx = blossomTint ? 16 + hash2(i, 15) * 14 : 18 + hash2(i, 15) * 18;
    const ry = blossomTint ? 13 + hash2(i, 21) * 10 : 9 + hash2(i, 21) * 8;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle + (hash2(i, 27) - 0.5) * 0.9);

    const grad = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, 1, 0, 0, rx);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.28, leafColors[i % leafColors.length]);
    grad.addColorStop(1, blossomTint ? '#d495b5' : '#4a7a64');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return canvas;
}

export function createDreamTextureSet() {
  // 1. Carrara Rose-Pearl Marble (Color + Normal + Roughness)
  const mSize = 128;
  const marbleCol = makeCanvas(mSize);
  const marbleRough = makeCanvas(mSize);
  const mHeight = new Float32Array(mSize * mSize);
  const imgM = marbleCol.ctx.createImageData(mSize, mSize);
  const imgMR = marbleRough.ctx.createImageData(mSize, mSize);

  for (let y = 0; y < mSize; y += 1) {
    for (let x = 0; x < mSize; x += 1) {
      const u = (x / mSize) * 4.5;
      const v = (y / mSize) * 4.5;
      const n = fbm(u, v, 4);
      const vein = Math.pow(Math.abs(Math.sin((u + n * 2.4) * Math.PI * 0.85)), 0.34);
      const idx = (y * mSize + x) * 4;
      mHeight[y * mSize + x] = vein * 0.6 + n * 0.4;

      imgM.data[idx] = Math.round(233 + vein * 22);
      imgM.data[idx + 1] = Math.round(220 + vein * 30);
      imgM.data[idx + 2] = Math.round(226 + vein * 26);
      imgM.data[idx + 3] = 255;

      // Polished veins glossier than matte body
      const rVal = Math.round(45 + (1 - vein) * 85);
      imgMR.data[idx] = rVal;
      imgMR.data[idx + 1] = rVal;
      imgMR.data[idx + 2] = rVal;
      imgMR.data[idx + 3] = 255;
    }
  }
  marbleCol.ctx.putImageData(imgM, 0, 0);
  marbleRough.ctx.putImageData(imgMR, 0, 0);
  const marbleNormalCanvas = heightToNormalCanvas(mHeight, mSize, 1.8);

  // 2. Porous Vrindavan Sandstone (Color + Normal + Roughness)
  const sSize = 128;
  const stoneCol = makeCanvas(sSize);
  const stoneRough = makeCanvas(sSize);
  const sHeight = new Float32Array(sSize * sSize);
  const imgS = stoneCol.ctx.createImageData(sSize, sSize);
  const imgSR = stoneRough.ctx.createImageData(sSize, sSize);

  for (let y = 0; y < sSize; y += 1) {
    for (let x = 0; x < sSize; x += 1) {
      const n = fbm((x / sSize) * 11, (y / sSize) * 11, 4);
      const grain = hash2(x, y) * 0.16;
      const t = Math.min(1, n * 0.84 + grain);
      const idx = (y * sSize + x) * 4;
      sHeight[y * sSize + x] = t;

      imgS.data[idx] = Math.round(229 + t * 25);
      imgS.data[idx + 1] = Math.round(207 + t * 29);
      imgS.data[idx + 2] = Math.round(189 + t * 31);
      imgS.data[idx + 3] = 255;

      const rVal = Math.round(135 + (1 - t) * 75);
      imgSR.data[idx] = rVal;
      imgSR.data[idx + 1] = rVal;
      imgSR.data[idx + 2] = rVal;
      imgSR.data[idx + 3] = 255;
    }
  }
  stoneCol.ctx.putImageData(imgS, 0, 0);
  stoneRough.ctx.putImageData(imgSR, 0, 0);
  const stoneNormalCanvas = heightToNormalCanvas(sHeight, sSize, 3.2);

  // 3. Engraved Goldsmith Filigree Normal & Roughness Map
  const gSize = 128;
  const gHeight = new Float32Array(gSize * gSize);
  const goldRough = makeCanvas(gSize);
  const imgGR = goldRough.ctx.createImageData(gSize, gSize);

  for (let y = 0; y < gSize; y += 1) {
    for (let x = 0; x < gSize; x += 1) {
      const u = (x / gSize) * Math.PI * 8;
      const v = (y / gSize) * Math.PI * 4;
      const scroll = Math.sin(u + Math.sin(v) * 1.4) * Math.cos(v * 2.0);
      const brush = hash2(y, 17) * 0.12;
      const h = Math.max(0, scroll * 0.5 + 0.5) * 0.85 + brush;
      gHeight[y * gSize + x] = h;

      const idx = (y * gSize + x) * 4;
      const rVal = Math.round(38 + (1 - h) * 65);
      imgGR.data[idx] = rVal;
      imgGR.data[idx + 1] = rVal;
      imgGR.data[idx + 2] = rVal;
      imgGR.data[idx + 3] = 255;
    }
  }
  goldRough.ctx.putImageData(imgGR, 0, 0);
  const goldNormalCanvas = heightToNormalCanvas(gHeight, gSize, 2.8);

  // 4. Organic Tree Bark (Color + Normal)
  const bSize = 128;
  const barkCol = makeCanvas(bSize);
  const bHeight = new Float32Array(bSize * bSize);
  const imgB = barkCol.ctx.createImageData(bSize, bSize);

  for (let y = 0; y < bSize; y += 1) {
    for (let x = 0; x < bSize; x += 1) {
      const ridge = fbm((x / bSize) * 18, (y / bSize) * 4, 4);
      const fine = hash2(x, y) * 0.1;
      const h = Math.min(1, ridge + fine);
      bHeight[y * bSize + x] = h;
      const idx = (y * bSize + x) * 4;
      imgB.data[idx] = Math.round(98 + h * 46);
      imgB.data[idx + 1] = Math.round(78 + h * 38);
      imgB.data[idx + 2] = Math.round(70 + h * 34);
      imgB.data[idx + 3] = 255;
    }
  }
  barkCol.ctx.putImageData(imgB, 0, 0);
  const barkNormalCanvas = heightToNormalCanvas(bHeight, bSize, 3.8);

  // 5. Cotton-Rag Stationery Paper & Buttercream Normal Map
  const pSize = 128;
  const pHeight = new Float32Array(pSize * pSize);
  for (let y = 0; y < pSize; y += 1) {
    for (let x = 0; x < pSize; x += 1) {
      pHeight[y * pSize + x] =
        fbm((x / pSize) * 22, (y / pSize) * 22, 3) * 0.65 + hash2(x, y) * 0.35;
    }
  }
  const paperNormalCanvas = heightToNormalCanvas(pHeight, pSize, 1.8);

  // 6. Soft Volumetric Cloud Puff Sprite
  const cloudSprite = makeCanvas(128);
  const imgC = cloudSprite.ctx.createImageData(128, 128);
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const dx = (x - 64) / 64;
      const dy = (y - 64) / 64;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const n = fbm((x / 128) * 4.5 + 1.2, (y / 128) * 4.5 + 0.7, 3);
      const mask = Math.max(0, 1 - dist / (0.78 + n * 0.24));
      const soft = Math.pow(mask, 1.85);
      const idx = (y * 128 + x) * 4;
      const shade = Math.round(244 + (1 - dy) * 5.5);
      imgC.data[idx] = Math.min(255, shade);
      imgC.data[idx + 1] = Math.min(255, shade - 4);
      imgC.data[idx + 2] = Math.min(255, shade);
      imgC.data[idx + 3] = Math.round(soft * 215);
    }
  }
  cloudSprite.ctx.putImageData(imgC, 0, 0);

  // 7. Mossy Meadow Texture
  const meadowCol = makeCanvas(128);
  const imgMe = meadowCol.ctx.createImageData(128, 128);
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const n = fbm((x / 128) * 8, (y / 128) * 8, 3);
      const idx = (y * 128 + x) * 4;
      imgMe.data[idx] = Math.round(176 + n * 44);
      imgMe.data[idx + 1] = Math.round(208 + n * 32);
      imgMe.data[idx + 2] = Math.round(188 + n * 36);
      imgMe.data[idx + 3] = 255;
    }
  }
  meadowCol.ctx.putImageData(imgMe, 0, 0);

  // 8. Botanical Leaf & Blossom Alpha Cards
  const leafClusterCanvas = createBotanicalLeafClusterCanvas(null);
  const blossomPinkCanvas = createBotanicalLeafClusterCanvas('#f5bfd8');
  const blossomLavenderCanvas = createBotanicalLeafClusterCanvas('#dfd0f8');

  return {
    marbleMap: finalizeTexture(marbleCol.canvas, { repeat: 2, isColor: true }),
    marbleNormal: finalizeTexture(marbleNormalCanvas, { repeat: 2, isColor: false }),
    marbleRoughness: finalizeTexture(marbleRough.canvas, { repeat: 2, isColor: false }),
    stoneMap: finalizeTexture(stoneCol.canvas, { repeat: 3, isColor: true }),
    stoneNormal: finalizeTexture(stoneNormalCanvas, { repeat: 3, isColor: false }),
    stoneRoughness: finalizeTexture(stoneRough.canvas, { repeat: 3, isColor: false }),
    goldNormal: finalizeTexture(goldNormalCanvas, { repeat: 4, isColor: false }),
    goldRoughness: finalizeTexture(goldRough.canvas, { repeat: 4, isColor: false }),
    barkMap: finalizeTexture(barkCol.canvas, { repeat: 2, isColor: true }),
    barkNormal: finalizeTexture(barkNormalCanvas, { repeat: 2, isColor: false }),
    paperNormal: finalizeTexture(paperNormalCanvas, { repeat: 3, isColor: false }),
    cloudSprite: finalizeTexture(cloudSprite.canvas, { clamp: true, isColor: true }),
    meadowMap: finalizeTexture(meadowCol.canvas, { repeat: 3, isColor: true }),
    leafClusterMap: finalizeTexture(leafClusterCanvas, { clamp: true, isColor: true }),
    blossomPinkMap: finalizeTexture(blossomPinkCanvas, { clamp: true, isColor: true }),
    blossomLavenderMap: finalizeTexture(blossomLavenderCanvas, { clamp: true, isColor: true }),
  };
}

let cachedSet = null;
export function getDreamTextureSet() {
  if (!cachedSet && typeof document !== 'undefined') {
    cachedSet = createDreamTextureSet();
  }
  return cachedSet;
}
