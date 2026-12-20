import * as THREE from 'three';

/**
 * Optimized procedural PBR & botanical texture suite for the Divine Vrindavan Temple Garden:
 * - Warm carved Rajasthani/Braj sandstone bricks & lotus relief
 * - Royal sapphire & gold floor inlay medallion border
 * - Deep furrowed Kadamba tree bark
 * - Seamless lush botanical lawn turf & 3D leafy canopy surface maps (no square cutout planes)
 * - Iridescent peacock train plumage
 */

function makeCanvas(size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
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

function fbm(x, y, octaves = 3) {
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

/**
 * 1. Warm Golden-Beige Sandstone PBR with natural Ashlar stone blocks
 */
function createSandstonePBR() {
  const size = 128;
  const col = makeCanvas(size);
  const rough = makeCanvas(size);
  const height = new Float32Array(size * size);
  const imgC = col.ctx.createImageData(size, size);
  const imgR = rough.ctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    const uY = y / size;
    const rowJoint = Math.exp(-Math.pow(Math.min(uY % 0.25, 0.25 - (uY % 0.25)) * 100, 2));
    const strata = Math.sin(uY * Math.PI * 14 + fbm(0, uY * 5, 2) * 2.2) * 0.08;

    for (let x = 0; x < size; x += 1) {
      const uX = x / size;
      const blockOffset = Math.floor(uY * 4) % 2 === 0 ? 0 : 0.25;
      const colCoord = (uX + blockOffset) % 0.5;
      const colJoint = Math.exp(-Math.pow(Math.min(colCoord, 0.5 - colCoord) * 115, 2));
      const mortar = Math.min(1, rowJoint + colJoint);

      const n = fbm(uX * 12, uY * 12, 3);
      const grain = hash2(x, y) * 0.08;
      const h = Math.max(0, Math.min(1, n * 0.72 + strata + grain - mortar * 0.4));

      const idx = (y * size + x) * 4;
      height[y * size + x] = h;

      const shadowTone = 1 - mortar * 0.24;
      imgC.data[idx] = Math.round((214 + h * 34) * shadowTone);
      imgC.data[idx + 1] = Math.round((186 + h * 34) * shadowTone);
      imgC.data[idx + 2] = Math.round((146 + h * 30) * shadowTone);
      imgC.data[idx + 3] = 255;

      const rVal = Math.round(145 + (1 - h) * 76);
      imgR.data[idx] = rVal;
      imgR.data[idx + 1] = rVal;
      imgR.data[idx + 2] = rVal;
      imgR.data[idx + 3] = 255;
    }
  }

  col.ctx.putImageData(imgC, 0, 0);
  rough.ctx.putImageData(imgR, 0, 0);
  const normal = heightToNormalCanvas(height, size, 2.8);

  return {
    sandstoneMap: finalizeTexture(col.canvas, { repeatX: 3, repeatY: 3, isColor: true }),
    sandstoneNormal: finalizeTexture(normal, { repeatX: 3, repeatY: 3, isColor: false }),
    sandstoneRoughness: finalizeTexture(rough.canvas, { repeatX: 3, repeatY: 3, isColor: false }),
  };
}

/**
 * 2. Traditional Carved Indian Lotus & Arch Frieze Normal Map
 */
function createCarvedTempleReliefNormal() {
  const size = 128;
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const petalPhase = (u * 8) % 1;
      const archCurve = 1 - Math.abs(petalPhase - 0.5) * 2;
      const lotusFrieze = Math.max(0, Math.sin(v * Math.PI * 4) * archCurve);
      const beadRow =
        Math.pow(Math.max(0, Math.cos(u * Math.PI * 24)), 2) *
        Math.exp(-Math.pow((v - 0.5) * 14, 2));
      const lattice = Math.sin(u * Math.PI * 16) * Math.sin(v * Math.PI * 16) * 0.22 + 0.22;
      height[y * size + x] = Math.min(1, 0.25 + lotusFrieze * 0.45 + beadRow * 0.4 + lattice * 0.2);
    }
  }
  const normal = heightToNormalCanvas(height, size, 3.0);
  return finalizeTexture(normal, { repeatX: 4, repeatY: 2, isColor: false });
}

/**
 * 3. Royal Blue & Warm Gold Temple Inlay Border Texture
 */
function createRoyalInlayMap() {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);

  ctx.fillStyle = '#1b4790';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 32; i += 1) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(65, 118, 204, 0.22)' : 'rgba(18, 42, 92, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, (i / 32) * size);
    ctx.bezierCurveTo(
      size * 0.35,
      (i / 32) * size + 6,
      size * 0.7,
      (i / 32) * size - 6,
      size,
      (i / 32) * size
    );
    ctx.stroke();
  }

  ctx.strokeStyle = '#ebc263';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 9, size - 4, size - 18);

  for (let i = 0; i < 8; i += 1) {
    const cx = (i + 0.5) * (size / 8);
    const cy = size * 0.5;
    ctx.fillStyle = '#f3d078';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 21);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 21);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#f9eee2';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeTexture(canvas, { repeatX: 6, repeatY: 1, isColor: true });
}

/**
 * 4. Furrowed Sacred Kadamba Bark PBR
 */
function createKadambaBarkPBR() {
  const size = 128;
  const col = makeCanvas(size);
  const height = new Float32Array(size * size);
  const img = col.ctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const furrow = fbm((x / size) * 16, (y / size) * 3.8, 3);
      const grain = hash2(x, y) * 0.08;
      const h = Math.min(1, furrow + grain);
      height[y * size + x] = h;

      const moss = Math.max(0, 0.42 - h) * 1.4;
      const idx = (y * size + x) * 4;
      img.data[idx] = Math.round(78 + h * 54 - moss * 26);
      img.data[idx + 1] = Math.round(62 + h * 42 + moss * 28);
      img.data[idx + 2] = Math.round(48 + h * 34 - moss * 12);
      img.data[idx + 3] = 255;
    }
  }
  col.ctx.putImageData(img, 0, 0);
  const normal = heightToNormalCanvas(height, size, 3.6);

  return {
    kadambaBarkMap: finalizeTexture(col.canvas, { repeatX: 2, repeatY: 3, isColor: true }),
    kadambaBarkNormal: finalizeTexture(normal, { repeatX: 2, repeatY: 3, isColor: false }),
  };
}

/**
 * 5. Seamless Rich Lush Garden Lawn & Mossy Turf PBR (for terrain banks)
 */
function createMeadowGroundPBR() {
  const size = 128;
  const col = makeCanvas(size);
  const height = new Float32Array(size * size);
  const img = col.ctx.createImageData(size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const macro = fbm((x / size) * 6, (y / size) * 6, 3);
      const micro = hash2(x, y);
      const bladeTone = fbm((x / size) * 20, (y / size) * 20, 2);
      const h = Math.min(1, macro * 0.5 + bladeTone * 0.35 + micro * 0.15);
      height[y * size + x] = h;

      const idx = (y * size + x) * 4;
      // Rich natural green-emerald meadow palette blended cleanly with vertex tint
      img.data[idx] = Math.round(142 + h * 58);
      img.data[idx + 1] = Math.round(176 + h * 56);
      img.data[idx + 2] = Math.round(126 + h * 46);
      img.data[idx + 3] = 255;
    }
  }

  col.ctx.putImageData(img, 0, 0);
  const normal = heightToNormalCanvas(height, size, 2.2);

  return {
    meadowGroundMap: finalizeTexture(col.canvas, { repeatX: 16, repeatY: 16, isColor: true }),
    meadowGroundNormal: finalizeTexture(normal, { repeatX: 16, repeatY: 16, isColor: false }),
  };
}

/**
 * 6. Seamless Botanical 3D Crown Leaf Surface PBR (no alpha-card edges on trees or shrubs)
 */
function createFoliageCanopyPBR() {
  const size = 128;
  const { canvas, ctx } = makeCanvas(size);
  ctx.fillStyle = '#336b43';
  ctx.fillRect(0, 0, size, size);

  const leafTones = ['#285939', '#357146', '#46874e', '#589b5a', '#2e633f'];
  for (let i = 0; i < 165; i += 1) {
    const cx = hash2(i, 3) * size;
    const cy = hash2(i, 9) * size;
    const rx = 5 + hash2(i, 15) * 8;
    const ry = 3 + hash2(i, 21) * 4;
    const ang = hash2(i, 27) * Math.PI * 2;
    const col = leafTones[i % leafTones.length];

    // Wrap leaves seamlessly across edges
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = cx + ox;
        const py = cy + oy;
        if (px < -16 || px > size + 16 || py < -16 || py > size + 16) continue;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(ang);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  const data = ctx.getImageData(0, 0, size, size).data;
  const height = new Float32Array(size * size);
  for (let i = 0; i < size * size; i += 1) {
    height[i] = data[i * 4 + 1] / 255;
  }
  const normal = heightToNormalCanvas(height, size, 3.0);

  return {
    foliageCanopyMap: finalizeTexture(canvas, { repeatX: 2, repeatY: 2, isColor: true }),
    foliageCanopyNormal: finalizeTexture(normal, { repeatX: 2, repeatY: 2, isColor: false }),
  };
}

/**
 * 7. Iridescent Peacock Train Plumage Texture (256x256, peacock green, gold, royal blue eyes)
 */
function createPeacockTrainTexture() {
  const size = 256;
  const { canvas, ctx } = makeCanvas(size);
  ctx.clearRect(0, 0, size, size);

  for (let i = 0; i < 120; i += 1) {
    const t = i / 120;
    const spread = (t - 0.5) * 170;
    const topX = 128 + spread * 0.28;
    const topY = 12 + Math.abs(spread) * 0.08;
    const endX = 128 + spread;
    const endY = 236 - Math.abs(spread) * 0.22 - hash2(i, 2) * 18;

    const grad = ctx.createLinearGradient(topX, topY, endX, endY);
    grad.addColorStop(0, '#1e5c52');
    grad.addColorStop(0.5, i % 3 === 0 ? '#2b8269' : '#4a9e6c');
    grad.addColorStop(1, '#c2a148');

    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo((topX + endX) * 0.5 + Math.sin(i) * 4, (topY + endY) * 0.52, endX, endY);
    ctx.stroke();
  }

  const eyes = [
    [128, 75, 1.0], [107, 88, 0.92], [149, 88, 0.92],
    [89, 116, 0.94], [128, 119, 1.05], [167, 116, 0.94],
    [76, 152, 0.9], [110, 158, 0.98], [146, 158, 0.98], [180, 152, 0.9],
    [93, 194, 0.92], [128, 199, 1.04], [163, 194, 0.92],
    [112, 226, 0.88], [144, 226, 0.88],
  ];

  eyes.forEach(([ex, ey, sc]) => {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(sc, sc);

    ctx.fillStyle = '#257964';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9.5, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f5cb5f';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.2, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1fa4a0';
    ctx.beginPath();
    ctx.ellipse(0, 1, 5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#143374';
    ctx.beginPath();
    ctx.ellipse(0, 2, 3.2, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  return finalizeTexture(canvas, { clamp: true, isColor: true });
}

let cachedVrindavanSet = null;
export function getVrindavanTextureSet() {
  if (!cachedVrindavanSet && typeof document !== 'undefined') {
    cachedVrindavanSet = {
      ...createSandstonePBR(),
      carvedReliefNormal: createCarvedTempleReliefNormal(),
      royalInlayMap: createRoyalInlayMap(),
      ...createKadambaBarkPBR(),
      ...createMeadowGroundPBR(),
      ...createFoliageCanopyPBR(),
      peacockTrainMap: createPeacockTrainTexture(),
    };
  }
  return cachedVrindavanSet;
}
