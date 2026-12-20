import { useEffect, useRef } from 'react';

const activeCounts = new WeakMap();

/**
 * React 19 StrictMode & Suspense-safe Three.js disposal hook.
 * Waits 2 animation frames after cleanup (instead of a brittle ms timeout) so StrictMode
 * remounts or slow synchronous scene construction never dispose live geometries, textures,
 * or ShaderMaterials prematurely, while still freeing genuine unmounts cleanly.
 */
export function useThreeDispose(resources) {
  const list = (Array.isArray(resources) ? resources : [resources]).filter(Boolean);
  const stableRef = useRef(list);

  const changed =
    stableRef.current.length !== list.length ||
    list.some((item, idx) => item !== stableRef.current[idx]);
  if (changed) {
    stableRef.current = list;
  }

  const stableList = stableRef.current;

  useEffect(() => {
    stableList.forEach((res) => {
      activeCounts.set(res, (activeCounts.get(res) || 0) + 1);
    });

    return () => {
      stableList.forEach((res) => {
        const next = Math.max(0, (activeCounts.get(res) || 1) - 1);
        activeCounts.set(res, next);
      });

      const schedule =
        typeof requestAnimationFrame === 'function'
          ? (cb) => requestAnimationFrame(() => requestAnimationFrame(cb))
          : (cb) => setTimeout(cb, 120);

      schedule(() => {
        stableList.forEach((res) => {
          if ((activeCounts.get(res) || 0) <= 0 && typeof res.dispose === 'function') {
            res.dispose();
          }
        });
      });
    };
  }, [stableList]);
}
