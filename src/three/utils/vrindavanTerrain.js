import * as THREE from 'three';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export const VRINDAVAN_WATER_POOL_Y = -1.78;
export const VRINDAVAN_YAMUNA_Y = -2.08;

/**
 * Natural meandering S-curve Yamuna river centerline (`z` along `x`) behind temple ghats.
 */
export function getYamunaCenterZ(x) {
  return -63.5 + Math.sin(x * 0.085) * 2.8 + Math.cos(x * 0.045) * 1.1;
}

/**
 * Organic curvilinear distance to the two side garden lotus pools (`< 1.0` inside irregular pond basin).
 */
export function getLotusPoolDist(x, z) {
  const sideX = Math.abs(x);
  const dx = (sideX - 5.45) / 2.25;
  const dz = (z + 36.8) / 2.85;
  const angle = Math.atan2(dz, dx);
  const base = Math.hypot(dx, dz);
  return base + 0.11 * Math.sin(angle * 3) + 0.06 * Math.cos(angle * 2);
}

/**
 * Continuous grounded Vrindavan terrain elevation (`z = -16` to `-104`).
 * Ensures foreground courtyard pavers, lotus pools, temple mandap terrace, rear ghats,
 * meandering Yamuna River, and distant green hills all connect solidly with zero gaps.
 */
export function getVrindavanTerrainY(x, z) {
  const absX = Math.abs(x);

  // 1. Continuous gentle lush temple garden lawn rising softly outward (`|x| > 7`)
  const outerSlope = smoothstep(7.4, 24.0, absX) * 1.45;
  const wave =
    Math.sin(x * 0.24 + z * 0.18) * 0.12 +
    Math.cos(x * 0.45 - z * 0.34) * 0.07;

  let y = -1.66 + outerSlope + wave * smoothstep(2.4, 9.5, absX);

  // 2. Central sandstone garden promenade (`|x| < 2.2`, `z = -22..-41.6`)
  const pathMask =
    (1 - smoothstep(1.85, 2.85, absX)) *
    smoothstep(-20.0, -24.0, z) *
    (1 - smoothstep(-40.6, -42.5, z));
  y = THREE.MathUtils.lerp(y, -1.65, pathMask);

  // 3. Level carved stone temple mandap foundation footprint (`|x| < 6.1`, `z = -41.5..-53.8`)
  const templeFootprint =
    (1 - smoothstep(5.2, 6.8, absX)) *
    smoothstep(-40.8, -42.2, z) *
    (1 - smoothstep(-53.0, -54.8, z));
  y = THREE.MathUtils.lerp(y, -1.64, templeFootprint);

  // 4. Bordered irregular ornamental lotus pools (`x ~ ±5.45, z ~ -36.8`)
  const poolDist = getLotusPoolDist(x, z);
  const poolCarve = 1 - smoothstep(0.66, 1.06, poolDist);
  y -= poolCarve * 0.44;

  // 5. Curved meandering Yamuna River channel behind temple Ghats
  const yamunaZ = getYamunaCenterZ(x);
  const halfRiverW = 7.4;
  const distFromCenter = Math.abs(z - yamunaZ);
  const riverMask = 1 - smoothstep(halfRiverW - 1.8, halfRiverW + 2.2, distFromCenter);
  y = THREE.MathUtils.lerp(y, -2.56, riverMask);

  // 6. Far Yamuna riverbank & rolling green Vrindavan hills (`z < yamunaZ - 6`)
  const farHillT = 1 - smoothstep(yamunaZ - 16.0, yamunaZ - 5.2, z);
  if (farHillT > 0) {
    const hillWave =
      Math.sin(x * 0.11 + 0.5) * 0.8 +
      Math.cos(x * 0.2 - z * 0.14) * 0.4 +
      smoothstep(8.0, 28.0, absX) * 1.45;
    const farGroundY = -1.55 + farHillT * (1.85 + hillWave);
    y = THREE.MathUtils.lerp(y, farGroundY, farHillT);
  }

  return y;
}
