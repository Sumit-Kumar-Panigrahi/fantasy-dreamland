import * as THREE from 'three';
export { checkMediaAvailable } from '../../utils/mediaAvailability';

/**
 * Checks whether an Object3D and all of its ancestors are visible in the scene graph.
 * Prevents hidden R3F scene branches from burning CPU updating instanced matrices or shaders.
 */
export function isObjectVisible(obj) {
  let curr = obj;
  while (curr) {
    if (!curr.visible) return false;
    curr = curr.parent;
  }
  return true;
}

/**
 * Frame-rate-independent exponential smoothing helper.
 */
export function dampValue(current, target, speed, delta) {
  const dt = Math.min(delta, 0.05);
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-speed * dt));
}


