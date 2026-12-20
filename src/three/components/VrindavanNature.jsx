import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import {
  getLotusPoolDist,
  getVrindavanTerrainY,
  getYamunaCenterZ,
  VRINDAVAN_WATER_POOL_Y,
  VRINDAVAN_YAMUNA_Y,
} from '../utils/vrindavanTerrain';
import { useThreeDispose } from '../utils/useThreeDispose';

function createDisplacedIcosahedron(radius, detail, stretch = [1, 1, 1], amp = 0.14, seed = 0) {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n =
      Math.sin(x * 2.4 + y * 1.9 + seed) * amp +
      Math.cos(z * 2.7 - x * 1.8 + seed * 0.7) * (amp * 0.72) +
      Math.sin(y * 3.8 + z * 2.9 - seed) * (amp * 0.35);
    const sc = 1 + n;
    pos.setXYZ(i, x * sc * stretch[0], y * sc * stretch[1], z * sc * stretch[2]);
  }
  geo.computeVertexNormals();
  return geo;
}

function createGrassClumpGeometry() {
  const parts = [];
  const angles = [0, 2.09, 4.19];
  const tilts = [0.16, 0.24, 0.19];
  const scales = [1.0, 0.88, 0.94];
  const m = new THREE.Matrix4();
  const tr = new THREE.Matrix4();
  const ry = new THREE.Matrix4();
  const rx = new THREE.Matrix4();

  angles.forEach((ang, idx) => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.032, 0);
    shape.quadraticCurveTo(-0.02, 0.22, 0.008, 0.48 * scales[idx]);
    shape.quadraticCurveTo(0.025, 0.22, 0.032, 0);
    shape.closePath();

    const g = new THREE.ShapeGeometry(shape, 4);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const y = pos.getY(i);
      pos.setZ(i, y * y * 0.34);
    }
    m.copy(ry.makeRotationY(ang))
      .multiply(tr.makeTranslation(Math.sin(ang) * 0.035, 0, Math.cos(ang) * 0.035))
      .multiply(rx.makeRotationX(tilts[idx]));
    g.applyMatrix4(m);
    parts.push(g);
  });

  const merged = mergeGeometries(parts, false) || parts[0].clone();
  parts.forEach((p) => p.dispose());
  merged.computeVertexNormals();
  return merged;
}

function createFlowerBlossomGeometry() {
  const parts = [];
  const mat = new THREE.Matrix4();
  const ry = new THREE.Matrix4();
  const rx = new THREE.Matrix4();

  for (let i = 0; i < 5; i += 1) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.045, 0.03, 0.055, 0.095, 0, 0.13);
    s.bezierCurveTo(-0.055, 0.095, -0.045, 0.03, 0, 0);
    const g = new THREE.ShapeGeometry(s, 3);
    mat.copy(ry.makeRotationY((i / 5) * Math.PI * 2)).multiply(rx.makeRotationX(0.92));
    g.applyMatrix4(mat);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false) || parts[0].clone();
  parts.forEach((p) => p.dispose());
  merged.computeVertexNormals();
  return merged;
}

function createCurvedPondGeometry() {
  const shape = new THREE.Shape();
  const steps = 40;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const wobble = 1 - 0.11 * Math.sin(a * 3) - 0.06 * Math.cos(a * 2);
    const px = Math.cos(a) * 2.24 * wobble;
    const py = Math.sin(a) * 2.84 * wobble;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 1);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createCurvedRiverGeometry() {
  const geo = new THREE.PlaneGeometry(92, 16, 48, 8);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const zOffset = pos.getZ(i);
    pos.setZ(i, getYamunaCenterZ(x) + zOffset);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Curved meandering background Yamuna River & irregular lotus pools (NO flat rectangular water planes).
 */
export function VrindavanWaterways({ waterMat }) {
  const { riverGeo, pondGeo } = useMemo(
    () => ({
      riverGeo: createCurvedRiverGeometry(),
      pondGeo: createCurvedPondGeometry(),
    }),
    []
  );

  useThreeDispose([riverGeo, pondGeo]);

  return (
    <group>
      {/* Left & Right organic curvilinear garden lotus pools */}
      <mesh geometry={pondGeo} position={[-5.45, VRINDAVAN_WATER_POOL_Y, -36.8]}>
        <primitive object={waterMat} attach="material" />
      </mesh>
      <mesh geometry={pondGeo} position={[5.45, VRINDAVAN_WATER_POOL_Y, -36.8]}>
        <primitive object={waterMat} attach="material" />
      </mesh>

      {/* Meandering background Yamuna River curved neatly along riverbanks */}
      <mesh geometry={riverGeo} position={[0, VRINDAVAN_YAMUNA_Y, 0]}>
        <primitive object={waterMat} attach="material" />
      </mesh>
    </group>
  );
}

/**
 * Continuous textured lush garden earth, pool beds, curved Yamuna banks, and far Vrindavan hills (`z = -16..-104`).
 */
export function VrindavanTerrainBanks() {
  const vrindavanTextures = getVrindavanTextureSet();

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(96, 88, 92, 84);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -60);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cPoolSandBed = new THREE.Color('#778671');
    const cDeepMoss = new THREE.Color('#3b7346');
    const cGardenLawn = new THREE.Color('#64a05b');
    const cSunlitMeadow = new THREE.Color('#7fb968');
    const cFarHill = new THREE.Color('#568d53');
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getVrindavanTerrainY(x, z);
      pos.setY(i, y);

      const poolDist = getLotusPoolDist(x, z);
      const microNoise = (Math.sin(x * 0.85 + z * 0.72) * 0.5 + 0.5) * 0.35;

      if (poolDist < 1.04 || y < -2.02) {
        tmpCol.copy(cPoolSandBed).lerp(cDeepMoss, THREE.MathUtils.clamp((poolDist - 0.7) * 2.5, 0, 1));
      } else if (z < getYamunaCenterZ(x) - 5.5) {
        const t = THREE.MathUtils.clamp((y + 1.8) / 2.2 + microNoise * 0.5, 0, 1);
        tmpCol.copy(cDeepMoss).lerp(cFarHill, t);
      } else {
        const sunMix = THREE.MathUtils.clamp((y + 1.7) / 1.15 + microNoise, 0, 1);
        tmpCol.copy(cGardenLawn).lerp(cSunlitMeadow, sunMix * 0.68);
        if (Math.abs(x) < 2.35 && z > -42.5) {
          tmpCol.lerp(cDeepMoss, 0.25);
        }
      }

      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, []);

  useThreeDispose(terrainGeo);

  return (
    <mesh geometry={terrainGeo}>
      <meshStandardMaterial
        vertexColors
        map={vrindavanTextures?.meadowGroundMap}
        normalMap={vrindavanTextures?.meadowGroundNormal}
        normalScale={[0.45, 0.45]}
        roughness={0.88}
        metalness={0.02}
      />
    </mesh>
  );
}

/**
 * Natural irregular sandstone coping stones hugging the curved pond edges & peacock perches.
 */
export function VrindavanShoreStones() {
  const vrindavanTextures = getVrindavanTextureSet();
  const boulderGeo = useMemo(() => createDisplacedIcosahedron(0.55, 2, [1.0, 0.62, 1.0], 0.14, 1.2), []);

  useThreeDispose(boulderGeo);

  const stones = useMemo(() => {
    const items = [];
    for (const side of [-1, 1]) {
      const cx = side * 5.45;
      const cz = -36.8;
      const count = 14;
      for (let i = 0; i < count; i += 1) {
        const a = (i / count) * Math.PI * 2 + (side > 0 ? 0.12 : -0.12);
        const wobble = 1 - 0.11 * Math.sin(a * 3) - 0.06 * Math.cos(a * 2);
        const rx = 2.26 * wobble;
        const rz = 2.86 * wobble;
        items.push({
          pos: [cx + Math.cos(a) * rx, VRINDAVAN_WATER_POOL_Y - 0.04, cz + Math.sin(a) * rz],
          scale: [0.74 + (i % 3) * 0.12, 0.44, 0.66],
          rot: a + 0.5,
          col: i % 2 === 0 ? '#d8c5a7' : '#bfa98a',
        });
      }
    }

    // Dedicated flat-topped sandstone perch boulders beside courtyard & lotus pond
    [-3.35, 3.35].forEach((px, idx) => {
      items.push({
        pos: [px, -1.78, -39.3],
        scale: [1.18, 0.72, 1.06],
        rot: idx === 0 ? 0.45 : -0.45,
        col: '#cbb69a',
      });
    });

    // Natural riverside bank stones resting half-embedded along the near Yamuna shoreline
    [-8.6, -6.9, 7.1, 8.8].forEach((bx, idx) => {
      const bz = getYamunaCenterZ(bx) + 7.5;
      items.push({
        pos: [bx, getVrindavanTerrainY(bx, bz) + 0.04, bz],
        scale: [1.05, 0.62, 0.9],
        rot: idx * 0.8,
        col: idx % 2 === 0 ? '#c8b394' : '#a8a28c',
      });
    });

    return items;
  }, []);

  return (
    <group>
      {stones.map((st, idx) => (
        <mesh
          key={idx}
          geometry={boulderGeo}
          position={st.pos}
          scale={st.scale}
          rotation={[0, st.rot, 0]}
        >
          <meshStandardMaterial
            color={st.col}
            map={vrindavanTextures?.sandstoneMap}
            normalMap={vrindavanTextures?.sandstoneNormal}
            normalScale={[0.65, 0.65]}
            roughness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Dense natural curved grass clumps driven by ONE shared uniform ref (`timeUniform`) in GPU vertex shader.
 */
export function VrindavanLushGrass({ count = 240, timeUniform }) {
  const meshRef = useRef();

  const { clumpGeo, windMat } = useMemo(() => {
    const baseGeo = createGrassClumpGeometry();
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      phases[i] = i * 0.37;
    }
    baseGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));

    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aPhase;\nuniform float uTime;'
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float bend = transformed.y * transformed.y * 0.42;
          transformed.x += sin(uTime * 1.45 + aPhase) * bend;
          transformed.z += cos(uTime * 1.15 + aPhase * 0.8) * bend * 0.65;`
        );
    };
    mat.customProgramCacheKey = () => 'vrindavan_gpu_grass_v2';

    return { clumpGeo: baseGeo, windMat: mat };
  }, [count, timeUniform]);

  useThreeDispose([clumpGeo, windMat]);

  const blades = useMemo(() => {
    const palette = [
      new THREE.Color('#346e42'),
      new THREE.Color('#42824b'),
      new THREE.Color('#539454'),
      new THREE.Color('#64a35d'),
    ];
    const items = [];
    let tries = 0;
    while (items.length < count && tries < count * 10) {
      tries += 1;
      const side = tries % 2 === 0 ? 1 : -1;
      const x = side * (2.05 + Math.pow(Math.random(), 0.78) * 14.5);
      const z = -26.0 - Math.random() * 27.5;
      if (Math.abs(x) < 6.2 && z < -41.4) continue;
      if (getLotusPoolDist(x, z) < 1.1) continue;
      const y = getVrindavanTerrainY(x, z);
      if (y < VRINDAVAN_WATER_POOL_Y + 0.04) continue;

      items.push({
        x,
        y: y - 0.02,
        z,
        rotY: Math.random() * Math.PI * 2,
        scale: 0.78 + Math.random() * 0.75,
        color: palette[items.length % palette.length],
      });
    }
    return items;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    blades.forEach((b, i) => {
      dummy.position.set(b.x, b.y, b.z);
      dummy.rotation.set(0, b.rotY, 0);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, b.color);
    });
    meshRef.current.count = blades.length;
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [blades]);

  return <instancedMesh ref={meshRef} args={[clumpGeo, windMat, Math.max(1, blades.length)]} />;
}

/**
 * Volumetric 3D Flowering Shrub Mounds & Instanced Blossoms lining pathways and pools (0 crossed 2D planes).
 */
export function VrindavanFlowerShrubs() {
  const vrindavanTextures = getVrindavanTextureSet();
  const blossomRef = useRef();

  const { moundGeo, flowerGeo } = useMemo(
    () => ({
      moundGeo: createDisplacedIcosahedron(0.54, 2, [1.22, 0.76, 1.18], 0.16, 2.4),
      flowerGeo: createFlowerBlossomGeometry(),
    }),
    []
  );

  useThreeDispose([moundGeo, flowerGeo]);

  const shrubs = useMemo(
    () => [
      { pos: [-2.4, -31.8], scale: 0.92, col: '#2f6b44', flowerTint: '#f4a1c4' },
      { pos: [2.42, -32.1], scale: 0.95, col: '#3a7a4a', flowerTint: '#fff7ef' },
      { pos: [-2.35, -35.1], scale: 0.98, col: '#357347', flowerTint: '#fff7ef' },
      { pos: [2.38, -35.4], scale: 0.96, col: '#2d6841', flowerTint: '#f39bbf' },
      { pos: [-2.52, -38.5], scale: 0.94, col: '#3d7f4e', flowerTint: '#f4a1c4' },
      { pos: [2.54, -38.7], scale: 0.94, col: '#316d44', flowerTint: '#fff7ef' },
      { pos: [-8.3, -34.2], scale: 1.22, col: '#357246', flowerTint: '#f39bbf' },
      { pos: [8.35, -34.5], scale: 1.18, col: '#2e6a41', flowerTint: '#fff7ef' },
      { pos: [-8.55, -38.4], scale: 1.25, col: '#3d7e4d', flowerTint: '#fff7ef' },
      { pos: [8.6, -38.6], scale: 1.2, col: '#326d44', flowerTint: '#f4a1c4' },
      { pos: [-6.5, -42.4], scale: 1.15, col: '#2f6b43', flowerTint: '#f39bbf' },
      { pos: [6.55, -42.6], scale: 1.12, col: '#39784a', flowerTint: '#fff7ef' },
    ],
    []
  );

  const blossoms = useMemo(() => {
    const list = [];
    shrubs.forEach((sh, sIdx) => {
      const yBase = getVrindavanTerrainY(sh.pos[0], sh.pos[1]) + 0.34 * sh.scale;
      for (let i = 0; i < 12; i += 1) {
        const theta = (i / 12) * Math.PI * 2 + sIdx * 0.7;
        const phi = 0.25 + (i % 3) * 0.28;
        const r = 0.56 * sh.scale;
        list.push({
          pos: [
            sh.pos[0] + Math.sin(phi) * Math.cos(theta) * 1.16 * r,
            yBase + Math.cos(phi) * 0.76 * r * 0.78,
            sh.pos[1] + Math.sin(phi) * Math.sin(theta) * 1.14 * r,
          ],
          rot: [phi * 0.55, theta, (i % 2 === 0 ? 1 : -1) * 0.25],
          scale: 0.75 + (i % 3) * 0.16,
          color: new THREE.Color(sh.flowerTint),
        });
      }
    });
    return list;
  }, [shrubs]);

  useEffect(() => {
    if (!blossomRef.current) return;
    const dummy = new THREE.Object3D();
    blossoms.forEach((b, i) => {
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.rotation.set(b.rot[0], b.rot[1], b.rot[2]);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      blossomRef.current.setMatrixAt(i, dummy.matrix);
      blossomRef.current.setColorAt(i, b.color);
    });
    blossomRef.current.instanceMatrix.needsUpdate = true;
    if (blossomRef.current.instanceColor) blossomRef.current.instanceColor.needsUpdate = true;
  }, [blossoms]);

  return (
    <group>
      {shrubs.map((sh, idx) => {
        const y = getVrindavanTerrainY(sh.pos[0], sh.pos[1]) + 0.34 * sh.scale;
        return (
          <group key={idx} position={[sh.pos[0], y, sh.pos[1]]} scale={sh.scale}>
            <mesh geometry={moundGeo}>
              <meshStandardMaterial
                color={sh.col}
                map={vrindavanTextures?.foliageCanopyMap}
                normalMap={vrindavanTextures?.foliageCanopyNormal}
                normalScale={[0.7, 0.7]}
                roughness={0.82}
              />
            </mesh>
            <mesh
              geometry={moundGeo}
              position={[0.38, -0.08, 0.26]}
              rotation={[0.2, 1.3, 0]}
              scale={0.72}
            >
              <meshStandardMaterial
                color={sh.col}
                map={vrindavanTextures?.foliageCanopyMap}
                normalMap={vrindavanTextures?.foliageCanopyNormal}
                normalScale={[0.7, 0.7]}
                roughness={0.84}
              />
            </mesh>
          </group>
        );
      })}

      <instancedMesh ref={blossomRef} args={[flowerGeo, undefined, blossoms.length]}>
        <meshStandardMaterial roughness={0.44} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  );
}

/**
 * Natural 3D Sacred Kadamba Tree grounded firmly into the earth (no per-tree useFrame overhead).
 */
export function VrindavanKadambaTree({ position = [0, 0, 0], scale = 1, seed = 0 }) {
  const vrindavanTextures = getVrindavanTextureSet();

  const { trunkGeo, branches, crownClusterGeo } = useMemo(() => {
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.25, 0),
      new THREE.Vector3(0.2, 1.4, 0.08),
      new THREE.Vector3(-0.14, 3.2, -0.08),
      new THREE.Vector3(0.08, 4.75, 0.04),
    ]);
    const rawTrunk = new THREE.TubeGeometry(tCurve, 14, 0.32, 9, false);
    const tPos = rawTrunk.attributes.position;
    for (let i = 0; i < tPos.count; i += 1) {
      const y = tPos.getY(i);
      const t = THREE.MathUtils.clamp((y + 0.25) / 5.0, 0, 1);
      const taper = 1.24 - t * 0.52;
      tPos.setX(i, tPos.getX(i) * taper);
      tPos.setZ(i, tPos.getZ(i) * taper);
    }
    rawTrunk.computeVertexNormals();

    const makeBranch = (pts, rad) =>
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 9, rad, 7, false);

    return {
      trunkGeo: rawTrunk,
      branches: [
        makeBranch(
          [
            new THREE.Vector3(-0.06, 3.0, -0.04),
            new THREE.Vector3(-1.25, 3.95, 0.65),
            new THREE.Vector3(-2.3, 4.65, 1.05),
          ],
          0.14
        ),
        makeBranch(
          [
            new THREE.Vector3(0.06, 3.3, 0.04),
            new THREE.Vector3(1.3, 4.15, -0.58),
            new THREE.Vector3(2.35, 4.85, -0.9),
          ],
          0.14
        ),
        makeBranch(
          [
            new THREE.Vector3(0.02, 3.65, -0.03),
            new THREE.Vector3(-0.62, 4.65, -1.2),
            new THREE.Vector3(-1.18, 5.4, -1.85),
          ],
          0.12
        ),
        makeBranch(
          [
            new THREE.Vector3(-0.02, 3.8, 0.05),
            new THREE.Vector3(0.7, 4.75, 1.1),
            new THREE.Vector3(1.25, 5.45, 1.75),
          ],
          0.12
        ),
      ],
      crownClusterGeo: createDisplacedIcosahedron(1.42, 2, [1.18, 0.82, 1.14], 0.16, seed),
    };
  }, [seed]);

  useThreeDispose([trunkGeo, ...branches, crownClusterGeo]);

  const subCrowns = useMemo(
    () => [
      { pos: [0, 5.65, 0], scale: 1.24, col: '#2f6841' },
      { pos: [-2.15, 4.75, 1.0], scale: 0.96, col: '#3c7a49' },
      { pos: [2.2, 4.95, -0.82], scale: 0.98, col: '#3a7848' },
      { pos: [-1.1, 5.45, -1.7], scale: 0.9, col: '#488950' },
      { pos: [1.18, 5.5, 1.62], scale: 0.92, col: '#4e9154' },
      { pos: [0, 6.45, 0.1], scale: 0.88, col: '#62a35f' },
    ],
    []
  );

  const kadambaPompoms = useMemo(
    () => [
      [-1.75, 4.55, 1.45],
      [1.95, 4.75, -1.1],
      [0.55, 5.45, 1.65],
      [-0.85, 5.55, -1.35],
      [0.05, 6.05, 1.45],
      [-2.45, 5.05, 0.55],
    ],
    []
  );

  const barkMat = {
    map: vrindavanTextures?.kadambaBarkMap,
    normalMap: vrindavanTextures?.kadambaBarkNormal,
    normalScale: [0.95, 0.95],
    roughness: 0.92,
  };

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.34, 0.54, 0.72, 10]} />
        <meshStandardMaterial {...barkMat} />
      </mesh>
      <mesh geometry={trunkGeo}>
        <meshStandardMaterial {...barkMat} />
      </mesh>
      {branches.map((bGeo, idx) => (
        <mesh key={idx} geometry={bGeo}>
          <meshStandardMaterial {...barkMat} />
        </mesh>
      ))}

      <group>
        {subCrowns.map((c, idx) => (
          <mesh key={idx} geometry={crownClusterGeo} position={c.pos} scale={c.scale}>
            <meshStandardMaterial
              color={c.col}
              map={vrindavanTextures?.foliageCanopyMap}
              normalMap={vrindavanTextures?.foliageCanopyNormal}
              normalScale={[0.75, 0.75]}
              roughness={0.8}
            />
          </mesh>
        ))}

        {kadambaPompoms.map((kp, idx) => (
          <mesh key={idx} position={kp}>
            <sphereGeometry args={[0.12, 8, 8]} />
            <meshStandardMaterial
              color="#fbd874"
              emissive="#f5c24b"
              emissiveIntensity={0.2}
              roughness={0.48}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Sculpted Royal-Blue & Emerald Peacock perched gracefully on poolside boulders.
 */
export function VrindavanPeacock3D({ position = [0, 0, 0], rotationY = 0, scale = 1 }) {
  const vrindavanTextures = getVrindavanTextureSet();

  const { bodyGeo, neckGeo, trainGeo } = useMemo(() => {
    const bPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.14, 0.08),
      new THREE.Vector2(0.22, 0.25),
      new THREE.Vector2(0.18, 0.45),
      new THREE.Vector2(0.09, 0.62),
      new THREE.Vector2(0.0, 0.68),
    ];
    const bGeo = new THREE.LatheGeometry(bPts, 16);
    bGeo.rotateX(Math.PI * 0.36);

    const nCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.05, 0.14),
      new THREE.Vector3(0, 0.28, 0.24),
      new THREE.Vector3(0, 0.56, 0.14),
      new THREE.Vector3(0, 0.78, 0.22),
    ]);
    const nGeo = new THREE.TubeGeometry(nCurve, 12, 0.052, 8, false);

    const tGeo = new THREE.PlaneGeometry(1.15, 1.95, 6, 10);
    tGeo.translate(0, -0.975, 0);
    const tPos = tGeo.attributes.position;
    for (let i = 0; i < tPos.count; i += 1) {
      const y = tPos.getY(i);
      const x = tPos.getX(i);
      const distDown = -y / 1.95;
      tPos.setZ(i, -Math.pow(distDown, 1.45) * 0.62 - Math.abs(x) * 0.15);
    }
    tGeo.computeVertexNormals();

    return { bodyGeo: bGeo, neckGeo: nGeo, trainGeo: tGeo };
  }, []);

  useThreeDispose([bodyGeo, neckGeo, trainGeo]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {[-0.07, 0.07].map((lx, idx) => (
        <mesh key={idx} position={[lx, 0.15, 0]}>
          <cylinderGeometry args={[0.014, 0.012, 0.3, 6]} />
          <meshStandardMaterial color="#8c7a66" roughness={0.75} />
        </mesh>
      ))}

      <mesh geometry={bodyGeo} position={[0, 0.36, 0]}>
        <meshStandardMaterial
          color="#16428c"
          roughness={0.32}
          metalness={0.24}
          emissive="#0f3469"
          emissiveIntensity={0.14}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.16, 0.44, -0.02]}
          rotation={[0.45, side * 0.14, side * 0.15]}
          scale={[0.45, 0.7, 1.35]}
        >
          <sphereGeometry args={[0.19, 10, 8]} />
          <meshStandardMaterial
            color="#2b6e5f"
            roughness={0.34}
            metalness={0.28}
            emissive="#1a5248"
            emissiveIntensity={0.12}
          />
        </mesh>
      ))}

      <group position={[0, 0.42, 0.02]}>
        <mesh geometry={neckGeo}>
          <meshStandardMaterial
            color="#194ca1"
            roughness={0.28}
            metalness={0.25}
            emissive="#123d7a"
            emissiveIntensity={0.14}
          />
        </mesh>
        <group position={[0, 0.81, 0.24]}>
          <mesh scale={[0.85, 0.9, 1.15]}>
            <sphereGeometry args={[0.072, 10, 8]} />
            <meshStandardMaterial color="#194ca1" roughness={0.28} metalness={0.24} />
          </mesh>
          <mesh position={[0, -0.01, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.02, 0.09, 8]} />
            <meshStandardMaterial color="#e5d4b6" roughness={0.4} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.056, 0.015, 0.03]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <meshStandardMaterial color="#111827" roughness={0.2} />
            </mesh>
          ))}
          {[-0.28, 0, 0.28].map((ang, idx) => (
            <group key={idx} position={[0, 0.06, -0.01]} rotation={[0.25, 0, ang]}>
              <mesh position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.004, 0.004, 0.18, 4]} />
                <meshStandardMaterial color="#c9b478" roughness={0.4} />
              </mesh>
              <mesh position={[0, 0.18, 0]}>
                <sphereGeometry args={[0.022, 6, 6]} />
                <meshStandardMaterial color="#257a75" emissive="#1c5c63" emissiveIntensity={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      <mesh geometry={trainGeo} position={[0, 0.38, -0.3]} rotation={[-0.34, 0, 0]}>
        <meshStandardMaterial
          map={vrindavanTextures?.peacockTrainMap}
          transparent
          alphaTest={0.24}
          roughness={0.46}
          metalness={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
