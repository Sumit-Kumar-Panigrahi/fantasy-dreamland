import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { getDreamTextureSet } from '../assets/proceduralTextures';
import { useThreeDispose } from '../utils/useThreeDispose';
import { isObjectVisible } from '../utils/threePerf';

function createCuppedPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.24, 0.16, 0.28, 0.56, 0, 0.86);
  shape.bezierCurveTo(-0.28, 0.56, -0.24, 0.16, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, Math.pow(y, 1.55) * 0.28 - Math.abs(x) * 0.22);
  }
  geo.computeVertexNormals();
  return geo;
}

function createNotchedLilyPadGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.absarc(0, 0, 0.96, 0.18, Math.PI * 2 - 0.18, false);
  shape.lineTo(0, 0);
  const geo = new THREE.ShapeGeometry(shape, 24);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createButterflyWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.35, 0.58, 0.98, 0.72, 1.05, 0.22);
  shape.bezierCurveTo(1.06, -0.05, 0.72, -0.18, 0.42, -0.16);
  shape.bezierCurveTo(0.75, -0.32, 0.68, -0.78, 0.26, -0.72);
  shape.bezierCurveTo(0.1, -0.68, 0.04, -0.35, 0, -0.18);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 8);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createSculptedDiyaGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.01),
    new THREE.Vector2(0.18, 0.06),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.21, 0.14),
    new THREE.Vector2(0.14, 0.06),
    new THREE.Vector2(0.0, 0.05),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

function createGrassBladeGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.04, 0);
  shape.quadraticCurveTo(-0.02, 0.28, 0.02, 0.55);
  shape.quadraticCurveTo(0.03, 0.28, 0.04, 0);
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i);
    pos.setZ(i, y * y * 0.35);
  }
  geo.computeVertexNormals();
  return geo;
}

function createLotusWhorlGeometry(petalGeo, count, tilt, scale, y, offset) {
  const parts = [];
  const mat = new THREE.Matrix4();
  const tr = new THREE.Matrix4();
  const rotY = new THREE.Matrix4();
  const rotX = new THREE.Matrix4();
  const sc = new THREE.Matrix4();

  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + offset;
    const clone = petalGeo.clone();
    mat
      .copy(tr.makeTranslation(0, y, 0))
      .multiply(rotY.makeRotationY(angle))
      .multiply(rotX.makeRotationX(tilt))
      .multiply(sc.makeScale(scale, scale, scale));
    clone.applyMatrix4(mat);
    parts.push(clone);
  }

  const merged = mergeGeometries(parts, false) || parts[0].clone();
  parts.forEach((p) => p.dispose());
  return merged;
}

let sharedGeo = null;
function getSharedFloraGeometries() {
  if (!sharedGeo) {
    const petal = createCuppedPetalGeometry();
    sharedGeo = {
      petal,
      lotusOuter: createLotusWhorlGeometry(petal, 8, 1.05, 1.0, 0.04, 0),
      lotusMid: createLotusWhorlGeometry(petal, 6, 0.68, 0.86, 0.08, 0.35),
      lotusInner: createLotusWhorlGeometry(petal, 5, 0.36, 0.68, 0.11, 0.7),
      lilyPad: createNotchedLilyPadGeometry(),
      wing: createButterflyWingGeometry(),
      diya: createSculptedDiyaGeometry(),
      grassBlade: createGrassBladeGeometry(),
    };
  }
  return sharedGeo;
}

/**
 * Natural irregular shoreline river stones & boulders.
 */
export function RiverStones3D({ stones = [] }) {
  const textures = getDreamTextureSet();

  return (
    <group>
      {stones.map(([x, y, z, sx, sy, sz, rot], idx) => (
        <mesh
          key={idx}
          position={[x, y, z]}
          scale={[sx, sy, sz]}
          rotation={[0, rot, 0]}
          receiveShadow
        >
          <dodecahedronGeometry args={[0.5, 1]} />
          <meshStandardMaterial
            color="#cbbeb4"
            map={textures?.stoneMap}
            normalMap={textures?.stoneNormal}
            normalScale={[0.55, 0.55]}
            roughness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Natural Pond Lotus resting on water surface (zero idle CPU loops).
 */
export function Lotus3D({
  position = [0, 0, 0],
  scale = 1,
  color = '#f6c3da',
  emissiveIntensity = 0.16,
}) {
  const geo = getSharedFloraGeometries();

  return (
    <group position={position} scale={scale}>
      <mesh geometry={geo.lilyPad} position={[0, -0.02, 0]}>
        <meshStandardMaterial color="#4e8f68" roughness={0.62} metalness={0.04} />
      </mesh>

      <mesh geometry={geo.lotusOuter}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emissiveIntensity}
          roughness={0.34}
          metalness={0.06}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geo.lotusMid}>
        <meshStandardMaterial
          color="#fdebf3"
          emissive={color}
          emissiveIntensity={emissiveIntensity * 0.9}
          roughness={0.32}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geo.lotusInner}>
        <meshStandardMaterial
          color="#fff9fc"
          emissive={color}
          emissiveIntensity={emissiveIntensity * 0.8}
          roughness={0.28}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh position={[0, 0.25, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial
          color="#f7cf70"
          emissive="#f5c962"
          emissiveIntensity={0.62}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
}

/**
 * Brass Pond Diya resting gently on water.
 */
export function FloatingDiya3D({ position = [0, 0, 0] }) {
  const textures = getDreamTextureSet();
  const geo = getSharedFloraGeometries();

  return (
    <group position={position}>
      <mesh geometry={geo.diya}>
        <meshStandardMaterial
          color="#dfa958"
          normalMap={textures?.goldNormal}
          normalScale={[0.25, 0.25]}
          roughnessMap={textures?.goldRoughness}
          metalness={0.72}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[0, 0.2, 0]} scale={[0.55, 1.3, 0.55]}>
        <coneGeometry args={[0.085, 0.18, 10]} />
        <meshBasicMaterial color="#ffe492" toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Soft distant horizon sky clouds.
 */
export function CloudCluster3D({ position = [0, 0, 0], scale = 1, tint = '#ffffff' }) {
  const textures = getDreamTextureSet();
  const puffs = useMemo(
    () => [
      [0, 0, 0, 4.4],
      [-2.1, -0.45, 0.4, 3.2],
      [2.2, -0.35, -0.35, 3.3],
      [-0.85, 0.75, -0.45, 3.0],
      [0.95, 0.65, 0.45, 2.9],
    ],
    []
  );

  return (
    <group position={position} scale={scale}>
      {puffs.map(([x, y, z, s], idx) => (
        <sprite key={idx} position={[x, y, z]} scale={[s * 1.4, s, 1]}>
          <spriteMaterial
            map={textures?.cloudSprite}
            color={tint}
            transparent
            opacity={0.72}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

/**
 * Gentle instanced pastel garden butterflies.
 */
export function ButterflySwarm3D({ center = [0, 0, 0], count = 10, spread = 12 }) {
  const leftWingRef = useRef();
  const rightWingRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geo = getSharedFloraGeometries();

  const butterflies = useMemo(() => {
    const palette = [
      new THREE.Color('#f7c6db'),
      new THREE.Color('#dfd0fb'),
      new THREE.Color('#f7e2b5'),
      new THREE.Color('#cde2fa'),
    ];
    return Array.from({ length: count }, (_, i) => ({
      offset: [
        (Math.random() - 0.5) * spread,
        (Math.random() - 0.5) * (spread * 0.35),
        (Math.random() - 0.5) * spread,
      ],
      speed: 0.45 + Math.random() * 0.45,
      flapSpeed: 8.5 + Math.random() * 3.5,
      phase: i * 1.7,
      scale: 0.24 + Math.random() * 0.14,
      color: palette[i % palette.length],
    }));
  }, [count, spread]);

  useEffect(() => {
    if (!leftWingRef.current || !rightWingRef.current) return;
    butterflies.forEach((b, i) => {
      leftWingRef.current.setColorAt(i, b.color);
      rightWingRef.current.setColorAt(i, b.color);
    });
    if (leftWingRef.current.instanceColor) leftWingRef.current.instanceColor.needsUpdate = true;
    if (rightWingRef.current.instanceColor) rightWingRef.current.instanceColor.needsUpdate = true;
  }, [butterflies]);

  useFrame(({ clock }) => {
    if (!leftWingRef.current || !rightWingRef.current || !isObjectVisible(leftWingRef.current)) return;
    const t = clock.elapsedTime;

    butterflies.forEach((b, i) => {
      const x = center[0] + b.offset[0] + Math.sin(t * b.speed + b.phase) * 1.4;
      const y = center[1] + b.offset[1] + Math.cos(t * b.speed * 1.15 + b.phase) * 0.65;
      const z = center[2] + b.offset[2] + Math.cos(t * b.speed * 0.8 + b.phase) * 1.4;
      const heading = Math.sin(t * b.speed + b.phase) * 0.55;
      const flap = Math.sin(t * b.flapSpeed + b.phase) * 0.78;

      dummy.position.set(x, y, z);
      dummy.rotation.set(0.18, heading, flap);
      dummy.scale.setScalar(b.scale);
      dummy.updateMatrix();
      leftWingRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, y, z);
      dummy.rotation.set(0.18, heading, -flap);
      dummy.scale.set(-b.scale, b.scale, b.scale);
      dummy.updateMatrix();
      rightWingRef.current.setMatrixAt(i, dummy.matrix);
    });

    leftWingRef.current.instanceMatrix.needsUpdate = true;
    rightWingRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={leftWingRef} args={[geo.wing, undefined, count]}>
        <meshStandardMaterial
          roughness={0.32}
          metalness={0.16}
          emissive="#ffffff"
          emissiveIntensity={0.2}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
      <instancedMesh ref={rightWingRef} args={[geo.wing, undefined, count]}>
        <meshStandardMaterial
          roughness={0.32}
          metalness={0.16}
          emissive="#ffffff"
          emissiveIntensity={0.2}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * Ambient GPU-animated drifting flower petals across the journey (zero per-frame CPU matrix rebuilds).
 */
export function PetalField3D({
  count = 64,
  zStart = 20,
  zEnd = -245,
  xSpread = 28,
  ySpread = 16,
}) {
  const meshRef = useRef();
  const timeUniformRef = useRef({ value: 0 });
  const baseGeo = getSharedFloraGeometries().petal;

  const { petalGeo, petalMat } = useMemo(() => {
    const geo = baseGeo.clone();
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.35 + Math.random() * 0.48;
    }
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute('aSpeed', new THREE.InstancedBufferAttribute(speeds, 1));

    const mat = new THREE.MeshStandardMaterial({
      roughness: 0.42,
      emissive: '#fff6ee',
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const uTime = timeUniformRef.current;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uTime;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aPhase;\nattribute float aSpeed;\nuniform float uTime;'
        )
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            mvPosition = instanceMatrix * mvPosition;
          #endif
          float cycle = mod(uTime * aSpeed + aPhase, 10.0);
          mvPosition.y += -cycle * 0.45 + 2.5;
          mvPosition.x += sin(uTime * 0.6 + aPhase) * 0.85;
          mvPosition.z += cos(uTime * 0.5 + aPhase) * 0.55;
          mvPosition = modelViewMatrix * mvPosition;
          gl_Position = projectionMatrix * mvPosition;`
        );
    };
    mat.customProgramCacheKey = () => 'dream_petals_gpu_v1';
    return { petalGeo: geo, petalMat: mat };
  }, [baseGeo, count]);

  useThreeDispose([petalGeo, petalMat]);

  const particles = useMemo(() => {
    const colors = [
      new THREE.Color('#fae1ec'),
      new THREE.Color('#e9dffb'),
      new THREE.Color('#fff5db'),
      new THREE.Color('#ffe8f0'),
    ];
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * xSpread,
      y: (Math.random() - 0.35) * ySpread,
      z: zEnd + Math.random() * (zStart - zEnd),
      phase: (i * 1.37) % (Math.PI * 2),
      scale: 0.14 + Math.random() * 0.12,
      color: colors[i % colors.length],
    }));
  }, [count, zStart, zEnd, xSpread, ySpread]);

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    particles.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.phase, p.phase * 0.6, p.phase * 0.4);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, p.color);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [particles]);

  useFrame(({ clock }) => {
    if (!meshRef.current || !isObjectVisible(meshRef.current)) return;
    timeUniformRef.current.value = clock.elapsedTime;
  });

  return <instancedMesh ref={meshRef} args={[petalGeo, petalMat, count]} />;
}

/**
 * Curved hanging jasmine & lotus flower garland swag.
 */
export function GarlandSwag3D({
  start = [-3, 0, 0],
  end = [3, 0, 0],
  sag = 0.85,
  flowerCount = 9,
}) {
  const { tubeGeo, flowers } = useMemo(() => {
    const mid = [
      (start[0] + end[0]) * 0.5,
      (start[1] + end[1]) * 0.5 - sag,
      (start[2] + end[2]) * 0.5,
    ];
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...start),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end),
    ]);
    const pts = Array.from({ length: flowerCount }, (_, i) => {
      const t = (i + 0.5) / flowerCount;
      const p = curve.getPointAt(t);
      return {
        pos: [p.x, p.y, p.z],
        color: i % 3 === 0 ? '#f7bfd8' : i % 3 === 1 ? '#fff7fa' : '#f5d282',
      };
    });
    return {
      tubeGeo: new THREE.TubeGeometry(curve, 16, 0.042, 6, false),
      flowers: pts,
    };
  }, [start, end, sag, flowerCount]);

  useThreeDispose(tubeGeo);

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#fbf4f7" roughness={0.6} />
      </mesh>
      {flowers.map((f, idx) => (
        <mesh key={idx} position={f.pos}>
          <sphereGeometry args={[0.095, 8, 8]} />
          <meshStandardMaterial color={f.color} roughness={0.38} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Ornate hanging brass sanctuary lantern.
 */
export function GoldenLantern3D({ position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.56, 6]} />
        <meshStandardMaterial color="#dfc07b" metalness={0.84} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <coneGeometry args={[0.24, 0.14, 10]} />
        <meshStandardMaterial color="#e5c174" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.16, 0.13, 0.24, 10]} />
        <meshBasicMaterial color="#ffe9ae" toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.3, 0]}>
        <coneGeometry args={[0.15, 0.12, 10]} />
        <meshStandardMaterial color="#e5c174" metalness={0.86} roughness={0.22} />
      </mesh>
    </group>
  );
}
