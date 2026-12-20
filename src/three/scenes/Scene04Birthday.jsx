import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getDreamTextureSet } from '../assets/proceduralTextures';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import { CandleFlameShader } from '../shaders/dreamShaders';
import { ButterflySwarm3D, GarlandSwag3D } from '../components/DreamFlora';
import { useThreeDispose } from '../utils/useThreeDispose';
import { dampValue, isObjectVisible } from '../utils/threePerf';

const CANDLE_COORDS = [
  [0, 2.28, 0],
  [-0.45, 2.25, 0.28],
  [0.45, 2.25, 0.28],
  [-0.32, 2.25, -0.38],
  [0.32, 2.25, -0.38],
];

// Front-right wedge sector facing the Birthday camera (+X, +Z after -PI/2 X-rotation)
const SLICE_START = -Math.PI * 0.44;
const SLICE_END = -Math.PI * 0.18;
const SLICE_MID = (SLICE_START + SLICE_END) * 0.5;
const SLICE_CENTROID_X = Math.cos(SLICE_MID) * 0.92;
const SLICE_CENTROID_Z = -Math.sin(SLICE_MID) * 0.92;

function isOutsideSliceSector(angle) {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a < SLICE_START - 0.08 || a > SLICE_END + 0.08;
}

function createSectorExtrudeGeo(radius, height, startAngle, endAngle, curveSegments = 28) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(Math.cos(startAngle) * radius, Math.sin(startAngle) * radius);
  shape.absarc(0, 0, radius, startAngle, endAngle, false);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createWavyIcingSkirt(radius, yPos, waveAmp, lobes = 16, skipSlice = false) {
  const pts = [];
  const steps = 64;
  if (!skipSlice) {
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const dip = Math.sin(a * lobes) * waveAmp;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, yPos + dip, Math.sin(a) * radius));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    return new THREE.TubeGeometry(curve, 80, 0.055, 8, true);
  }

  // Note: world (x, z) uses -sin(theta) for z, so skip sector in world azimuths [ -SLICE_END, -SLICE_START ]
  const cutA0 = -SLICE_END;
  const cutA1 = -SLICE_START;
  const arcStart = cutA1 + 0.03;
  const arcSpan = Math.PI * 2 - (cutA1 - cutA0) - 0.06;
  for (let i = 0; i <= 52; i += 1) {
    const a = arcStart + (i / 52) * arcSpan;
    const dip = Math.sin(a * lobes) * waveAmp;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, yPos + dip, Math.sin(a) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false);
  return new THREE.TubeGeometry(curve, 64, 0.055, 8, false);
}

const BALLOON_CONFIGS = [
  { pos: [-4.4, 2.8, -1.5], color: '#f6bfd8', speed: 1.0 },
  { pos: [-3.8, 3.4, 1.8], color: '#dfd0fb', speed: 1.2 },
  { pos: [4.2, 3.1, -1.2], color: '#f7e1b2', speed: 0.9 },
  { pos: [3.9, 3.5, 1.9], color: '#cde2fa', speed: 1.15 },
];

function createCandleHaloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
  grad.addColorStop(0, 'rgba(255, 248, 210, 0.95)');
  grad.addColorStop(0.28, 'rgba(255, 206, 112, 0.62)');
  grad.addColorStop(0.65, 'rgba(255, 162, 72, 0.18)');
  grad.addColorStop(1, 'rgba(255, 148, 60, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Scene 04 — THE BIRTHDAY WONDERLAND (centered at z = -176)
 */
export default function Scene04Birthday({
  candlesBlown,
  onBlowCandles,
  cakeCut = false,
  onCutCake,
}) {
  const sceneGroupRef = useRef();
  const wholeBodyRef = useRef();
  const slicedBodyRef = useRef();
  const sliceRef = useRef();
  const knifeRef = useRef();
  const flameRefs = useRef([]);
  const smokeRefs = useRef([]);
  const balloonRefs = useRef([]);
  const cakeLightRef = useRef();
  const candleClusterLightRef = useRef();
  const burstRef = useRef();
  const blowAgeRef = useRef(-1);
  const cutAgeRef = useRef(-1);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const textures = getDreamTextureSet();
  const vrindavanTextures = getVrindavanTextureSet();

  const {
    standGeo,
    balloonGeo,
    ribbonGeo,
    drip1Geo,
    drip2Geo,
    drip1CutGeo,
    drip2CutGeo,
    tier1CutGeo,
    tier2CutGeo,
    sliceTier1Geo,
    sliceTier2Geo,
    rosetteGeo,
    flameGeo,
    flameMats,
    candleHaloTex,
  } = useMemo(() => {
    const sPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.05, 0.0),
      new THREE.Vector2(0.95, 0.12),
      new THREE.Vector2(0.42, 0.22),
      new THREE.Vector2(0.32, 0.38),
      new THREE.Vector2(0.62, 0.45),
      new THREE.Vector2(2.12, 0.48),
      new THREE.Vector2(2.15, 0.56),
      new THREE.Vector2(0.0, 0.56),
    ];
    const bPts = [
      new THREE.Vector2(0.0, -0.78),
      new THREE.Vector2(0.08, -0.72),
      new THREE.Vector2(0.38, -0.42),
      new THREE.Vector2(0.66, 0.02),
      new THREE.Vector2(0.68, 0.35),
      new THREE.Vector2(0.48, 0.65),
      new THREE.Vector2(0.0, 0.78),
    ];
    const rosPts = [
      new THREE.Vector2(0.11, 0.0),
      new THREE.Vector2(0.1, 0.05),
      new THREE.Vector2(0.06, 0.1),
      new THREE.Vector2(0.02, 0.14),
      new THREE.Vector2(0.0, 0.15),
    ];
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.78, 0),
      new THREE.Vector3(0.08, -1.4, 0.05),
      new THREE.Vector3(-0.07, -2.0, -0.05),
      new THREE.Vector3(0.04, -2.6, 0.02),
    ]);
    const fPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.048, 0.055),
      new THREE.Vector2(0.064, 0.13),
      new THREE.Vector2(0.044, 0.22),
      new THREE.Vector2(0.015, 0.305),
      new THREE.Vector2(0.0, 0.345),
    ];
    const mats = CANDLE_COORDS.map((_, idx) => {
      const mat = new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(CandleFlameShader.uniforms),
        vertexShader: CandleFlameShader.vertexShader,
        fragmentShader: CandleFlameShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      });
      mat.uniforms.uSeed.value = idx * 2.17;
      return mat;
    });

    const t1Cut = createSectorExtrudeGeo(1.78, 0.78, SLICE_END, SLICE_START + Math.PI * 2, 30);
    const t2Cut = createSectorExtrudeGeo(1.31, 0.64, SLICE_END, SLICE_START + Math.PI * 2, 26);

    const s1Wedge = createSectorExtrudeGeo(1.78, 0.78, SLICE_START, SLICE_END, 14);
    s1Wedge.translate(-SLICE_CENTROID_X, 0, -SLICE_CENTROID_Z);
    const s2Wedge = createSectorExtrudeGeo(1.31, 0.64, SLICE_START, SLICE_END, 14);
    s2Wedge.translate(-SLICE_CENTROID_X, 0, -SLICE_CENTROID_Z);

    return {
      standGeo: new THREE.LatheGeometry(sPts, 36),
      balloonGeo: new THREE.LatheGeometry(bPts, 24),
      ribbonGeo: new THREE.TubeGeometry(rCurve, 14, 0.015, 6, false),
      drip1Geo: createWavyIcingSkirt(1.76, 1.31, 0.075, 16, false),
      drip2Geo: createWavyIcingSkirt(1.29, 1.88, 0.06, 12, false),
      drip1CutGeo: createWavyIcingSkirt(1.76, 1.31, 0.075, 16, true),
      drip2CutGeo: createWavyIcingSkirt(1.29, 1.88, 0.06, 12, true),
      tier1CutGeo: t1Cut,
      tier2CutGeo: t2Cut,
      sliceTier1Geo: s1Wedge,
      sliceTier2Geo: s2Wedge,
      rosetteGeo: new THREE.LatheGeometry(rosPts, 14),
      flameGeo: new THREE.LatheGeometry(fPts, 16),
      flameMats: mats,
      candleHaloTex: createCandleHaloTexture(),
    };
  }, []);

  useThreeDispose([
    standGeo,
    balloonGeo,
    ribbonGeo,
    drip1Geo,
    drip2Geo,
    drip1CutGeo,
    drip2CutGeo,
    tier1CutGeo,
    tier2CutGeo,
    sliceTier1Geo,
    sliceTier2Geo,
    rosetteGeo,
    flameGeo,
    candleHaloTex,
    ...flameMats,
  ]);

  const { tierPearlsAll, tierPearlsCut } = useMemo(() => {
    const ring = (radius, y, count) =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return { pos: [Math.cos(a) * radius, y, Math.sin(a) * radius], a: -a };
      });
    const allItems = [...ring(1.82, 0.56, 28), ...ring(1.34, 1.26, 22), ...ring(0.9, 1.86, 16)];
    return {
      tierPearlsAll: allItems.map((it) => it.pos),
      tierPearlsCut: allItems
        .filter((it, idx) => idx >= 50 || isOutsideSliceSector(it.a))
        .map((it) => it.pos),
    };
  }, []);

  const topRosettes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return [Math.cos(a) * 0.72, 2.38, Math.sin(a) * 0.72];
      }),
    []
  );

  const burstData = useMemo(() => {
    const palette = [
      new THREE.Color('#ffe08c'),
      new THREE.Color('#f7bfd8'),
      new THREE.Color('#dfd0fb'),
      new THREE.Color('#fff5fb'),
      new THREE.Color('#cde4fa'),
    ];
    return Array.from({ length: 100 }, () => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.65;
      const speed = 2.6 + Math.random() * 4.4;
      return {
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed + 2.2,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        scale: 0.08 + Math.random() * 0.1,
        spin: (Math.random() - 0.5) * 8,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    });
  }, []);

  useEffect(() => {
    if (!burstRef.current) return;
    burstData.forEach((p, i) => {
      burstRef.current.setColorAt(i, p.color);
    });
    if (burstRef.current.instanceColor) burstRef.current.instanceColor.needsUpdate = true;
  }, [burstData]);

  useEffect(() => {
    if (candlesBlown) {
      blowAgeRef.current = 0;
    } else {
      blowAgeRef.current = -1;
    }
  }, [candlesBlown]);

  useEffect(() => {
    if (cakeCut) {
      blowAgeRef.current = 0;
      cutAgeRef.current = 0;
    } else {
      cutAgeRef.current = -1;
    }
  }, [cakeCut]);

  useEffect(
    () => () => {
      document.body.style.cursor = 'auto';
    },
    []
  );

  useFrame(({ clock }, delta) => {
    if (!sceneGroupRef.current || !isObjectVisible(sceneGroupRef.current)) return;
    const dtStep = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    if (candlesBlown && blowAgeRef.current >= 0) {
      blowAgeRef.current += dtStep;
    }
    if (cakeCut && cutAgeRef.current >= 0) {
      cutAgeRef.current += dtStep;
    }
    const elapsedSinceBlow = Math.max(0, blowAgeRef.current);
    const cutAge = Math.max(0, cutAgeRef.current);
    const cakeOpen = cakeCut && cutAge >= 0.42;

    if (wholeBodyRef.current) wholeBodyRef.current.visible = !cakeOpen;
    if (slicedBodyRef.current) slicedBodyRef.current.visible = cakeOpen;

    // Animated golden knife cutting downward cleanly into the front-right wedge, then lifting away
    if (knifeRef.current) {
      if (cakeCut && cutAge < 1.35) {
        knifeRef.current.visible = true;
        if (cutAge < 0.45) {
          const k = cutAge / 0.45;
          const ease = k * k * (3 - 2 * k);
          knifeRef.current.position.y = THREE.MathUtils.lerp(3.1, 1.12, ease);
          knifeRef.current.rotation.z = THREE.MathUtils.lerp(0.28, -0.06, ease);
          knifeRef.current.scale.setScalar(1);
        } else {
          const lift = Math.min(1, (cutAge - 0.45) / 0.7);
          knifeRef.current.position.y = THREE.MathUtils.lerp(1.12, 3.35, lift);
          knifeRef.current.rotation.z = THREE.MathUtils.lerp(-0.06, 0.25, lift);
          knifeRef.current.scale.setScalar(Math.max(0.001, 1 - lift));
        }
      } else {
        knifeRef.current.visible = false;
      }
    }

    flameMats.forEach((mat) => {
      mat.uniforms.uTime.value = t;
    });

    flameRefs.current.forEach((flame, idx) => {
      if (!flame) return;
      flame.visible = !candlesBlown;
      if (!candlesBlown) {
        const pulse = 1 + Math.sin(t * 7.2 + idx * 1.85) * 0.055;
        flame.scale.set(pulse, 1 + Math.cos(t * 5.8 + idx) * 0.065, pulse);
      }
    });

    smokeRefs.current.forEach((smoke, idx) => {
      if (!smoke) return;
      if (candlesBlown && elapsedSinceBlow < 3.4) {
        smoke.visible = true;
        const progress = elapsedSinceBlow / 3.4;
        smoke.position.y = 0.45 + progress * 1.65;
        smoke.position.x = Math.sin(t * 2.5 + idx) * 0.12;
        smoke.scale.setScalar(0.8 + progress * 1.45);
        if (smoke.material) {
          smoke.material.opacity = Math.max(0, (1 - progress) * 0.46);
        }
      } else {
        smoke.visible = false;
      }
    });

    if (cakeLightRef.current) {
      cakeLightRef.current.intensity = dampValue(
        cakeLightRef.current.intensity,
        candlesBlown ? 0.55 : 2.85 + Math.sin(t * 2.4) * 0.14,
        4.5,
        delta
      );
    }
    if (candleClusterLightRef.current) {
      const candleFlicker = 3.6 + Math.sin(t * 6.8) * 0.28 + Math.cos(t * 11.4) * 0.14;
      candleClusterLightRef.current.intensity = dampValue(
        candleClusterLightRef.current.intensity,
        candlesBlown ? 0 : candleFlicker,
        6.5,
        delta
      );
    }

    if (sliceRef.current) {
      const showSlice = cakeOpen;
      const targetX = showSlice ? 1.08 : SLICE_CENTROID_X;
      const targetY = showSlice ? 1.48 : 0.55;
      const targetZ = showSlice ? 2.65 : SLICE_CENTROID_Z;
      const targetScale = showSlice ? 0.82 : 0.001;
      const targetRotX = showSlice ? 0.18 : 0;
      const targetRotY = showSlice ? -0.22 : 0;

      sliceRef.current.visible = showSlice || sliceRef.current.scale.x > 0.03;
      sliceRef.current.position.x = dampValue(sliceRef.current.position.x, targetX, 5.2, delta);
      sliceRef.current.position.y = dampValue(sliceRef.current.position.y, targetY, 5.2, delta);
      sliceRef.current.position.z = dampValue(sliceRef.current.position.z, targetZ, 5.2, delta);
      sliceRef.current.rotation.x = dampValue(sliceRef.current.rotation.x, targetRotX, 5.2, delta);
      sliceRef.current.rotation.y = dampValue(sliceRef.current.rotation.y, targetRotY, 5.2, delta);
      const nextSc = dampValue(sliceRef.current.scale.x, targetScale, 6.2, delta);
      sliceRef.current.scale.setScalar(nextSc);
    }

    balloonRefs.current.forEach((b, i) => {
      if (!b) return;
      const cfg = BALLOON_CONFIGS[i];
      b.position.y = cfg.pos[1] + Math.sin(t * cfg.speed + i) * 0.22;
      b.rotation.z = Math.sin(t * 0.7 + i) * 0.06;
    });

    if (burstRef.current) {
      if ((candlesBlown || cakeCut) && elapsedSinceBlow < 4.2) {
        burstRef.current.visible = true;
        const dt = elapsedSinceBlow;
        const fade = Math.max(0, 1 - dt / 4.2);
        burstData.forEach((p, i) => {
          dummy.position.set(p.vx * dt, 2.4 + p.vy * dt - 2.6 * dt * dt, p.vz * dt);
          dummy.rotation.set(dt * p.spin, dt * p.spin * 0.7, 0);
          dummy.scale.set(p.scale * fade, p.scale * 0.25 * fade, p.scale * 1.4 * fade);
          dummy.updateMatrix();
          burstRef.current.setMatrixAt(i, dummy.matrix);
        });
        burstRef.current.instanceMatrix.needsUpdate = true;
      } else {
        burstRef.current.visible = false;
      }
    }
  });

  return (
    <group ref={sceneGroupRef} position={[0, -0.4, -176]}>
      <pointLight
        ref={cakeLightRef}
        position={[0, 3.2, 0.8]}
        intensity={2.9}
        distance={18}
        color="#ffdc94"
      />
      <pointLight
        ref={candleClusterLightRef}
        position={[0, 1.98, 0.15]}
        intensity={3.6}
        distance={10}
        decay={1.8}
        color="#ffb556"
      />
      <pointLight position={[0, 5.5, 4]} intensity={1.3} distance={24} color="#fbe5f0" />

      {/* Continuous Grounded Garden Earth Beneath Birthday Pavilion */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.72, 0]}>
        <planeGeometry args={[68, 48]} />
        <meshStandardMaterial
          color="#5f9758"
          map={vrindavanTextures?.meadowGroundMap}
          normalMap={vrindavanTextures?.meadowGroundNormal}
          normalScale={[0.45, 0.45]}
          roughness={0.86}
        />
      </mesh>

      {/* Circular Carrara Marble Pavilion Platform Grounded into Lawn */}
      <mesh position={[0, -1.52, 0]}>
        <cylinderGeometry args={[7.4, 7.9, 0.65, 36]} />
        <meshStandardMaterial
          color="#fbf2f7"
          map={textures?.marbleMap}
          normalMap={textures?.marbleNormal}
          normalScale={[0.4, 0.4]}
          roughnessMap={textures?.marbleRoughness}
          roughness={0.32}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, -1.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[7.25, 0.14, 12, 48]} />
        <meshStandardMaterial
          color="#e6c377"
          normalMap={textures?.goldNormal}
          roughnessMap={textures?.goldRoughness}
          metalness={0.86}
          roughness={0.24}
        />
      </mesh>

      {[0, 1, 2, 3].map((i) => {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[6.1, 1.4, 0]}>
              <cylinderGeometry args={[0.13, 0.17, 5.4, 12]} />
              <meshStandardMaterial
                color="#f6e9f2"
                map={textures?.marbleMap}
                normalMap={textures?.marbleNormal}
                roughness={0.32}
              />
            </mesh>
            <mesh position={[3.05, 4.1, 0]}>
              <torusGeometry args={[3.05, 0.06, 8, 28, Math.PI]} />
              <meshStandardMaterial color="#e7c378" metalness={0.84} roughness={0.22} />
            </mesh>
            <GarlandSwag3D start={[0.2, 4.1, 0]} end={[5.9, 4.1, 0]} sag={0.7} flowerCount={8} />
          </group>
        );
      })}

      {BALLOON_CONFIGS.map((b, i) => (
        <group
          key={i}
          ref={(el) => {
            balloonRefs.current[i] = el;
          }}
          position={b.pos}
        >
          <mesh geometry={balloonGeo} castShadow>
            <meshStandardMaterial
              color={b.color}
              roughness={0.15}
              metalness={0.18}
              envMapIntensity={1.45}
            />
          </mesh>
          <mesh geometry={ribbonGeo}>
            <meshStandardMaterial color="#e6c47a" metalness={0.7} roughness={0.28} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Interactive 3D Birthday Cake */}
      <group
        position={[0, -1.18, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (!candlesBlown) onBlowCandles();
          else if (!cakeCut) onCutCake?.();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh geometry={standGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color="#e7c378"
            normalMap={textures?.goldNormal}
            roughnessMap={textures?.goldRoughness}
            metalness={0.86}
            roughness={0.22}
          />
        </mesh>

        {/* Whole Uncut Cake Body (Tiers 1 & 2 + Drips + Full Pearl Ring) */}
        <group ref={wholeBodyRef}>
          <mesh position={[0, 0.94, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.75, 1.82, 0.78, 36]} />
            <meshStandardMaterial
              color="#ede1fb"
              normalMap={textures?.paperNormal}
              normalScale={[0.25, 0.25]}
              roughness={0.38}
              metalness={0.06}
            />
          </mesh>
          <mesh geometry={drip1Geo}>
            <meshStandardMaterial color="#fff9fc" roughness={0.22} metalness={0.08} />
          </mesh>

          <mesh position={[0, 1.58, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.28, 1.34, 0.64, 32]} />
            <meshStandardMaterial
              color="#fae0ec"
              normalMap={textures?.paperNormal}
              normalScale={[0.2, 0.2]}
              roughness={0.34}
              metalness={0.08}
            />
          </mesh>
          <mesh geometry={drip2Geo}>
            <meshStandardMaterial color="#fff9fc" roughness={0.22} metalness={0.08} />
          </mesh>

          {tierPearlsAll.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshStandardMaterial color="#fff6e8" roughness={0.16} metalness={0.28} />
            </mesh>
          ))}
        </group>

        {/* Sliced Cake Body with Removed Front-Right V-Wedge & Exposed Sponge/Cream Layers */}
        <group ref={slicedBodyRef} visible={false}>
          <mesh geometry={tier1CutGeo} position={[0, 0.55, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color="#ede1fb"
              normalMap={textures?.paperNormal}
              normalScale={[0.25, 0.25]}
              roughness={0.38}
              metalness={0.06}
            />
          </mesh>
          <mesh geometry={drip1CutGeo}>
            <meshStandardMaterial color="#fff9fc" roughness={0.22} metalness={0.08} />
          </mesh>

          <mesh geometry={tier2CutGeo} position={[0, 1.26, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              color="#fae0ec"
              normalMap={textures?.paperNormal}
              normalScale={[0.2, 0.2]}
              roughness={0.34}
              metalness={0.08}
            />
          </mesh>
          <mesh geometry={drip2CutGeo}>
            <meshStandardMaterial color="#fff9fc" roughness={0.22} metalness={0.08} />
          </mesh>

          {/* Exposed Vanilla Sponge + Berry Cream Layer Cross-Sections on Both Cut Walls */}
          {[
            { ang: SLICE_START, inward: SLICE_START + Math.PI * 0.5 },
            { ang: SLICE_END, inward: SLICE_END - Math.PI * 0.5 },
          ].map(({ ang, inward }, wIdx) => {
            const nx = Math.cos(inward) * 0.006;
            const nz = -Math.sin(inward) * 0.006;
            return (
              <group key={wIdx} position={[nx, 0, nz]} rotation={[0, ang, 0]}>
                {/* Tier 1 sponge + center berry filling */}
                <mesh position={[0.88, 0.94, 0]}>
                  <boxGeometry args={[1.72, 0.68, 0.014]} />
                  <meshStandardMaterial color="#ffecc8" roughness={0.74} />
                </mesh>
                <mesh position={[0.88, 0.94, 0]}>
                  <boxGeometry args={[1.73, 0.14, 0.022]} />
                  <meshStandardMaterial color="#f6aac9" roughness={0.44} />
                </mesh>
                {/* Tier 2 sponge + berry filling */}
                <mesh position={[0.64, 1.58, 0]}>
                  <boxGeometry args={[1.25, 0.56, 0.014]} />
                  <meshStandardMaterial color="#ffecc8" roughness={0.74} />
                </mesh>
                <mesh position={[0.64, 1.58, 0]}>
                  <boxGeometry args={[1.26, 0.12, 0.022]} />
                  <meshStandardMaterial color="#f6aac9" roughness={0.44} />
                </mesh>
              </group>
            );
          })}

          {tierPearlsCut.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshStandardMaterial color="#fff6e8" roughness={0.16} metalness={0.28} />
            </mesh>
          ))}
        </group>

        {/* Tier 3 (Top Pearl Mirror Glaze + Candles) */}
        <mesh position={[0, 2.12, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.84, 0.9, 0.52, 28]} />
          <meshStandardMaterial color="#fff9fc" roughness={0.18} metalness={0.1} />
        </mesh>

        {/* Fluted Whipped-Cream Rosettes Around Top Rim */}
        {topRosettes.map((pos, idx) => (
          <mesh key={idx} geometry={rosetteGeo} position={pos}>
            <meshStandardMaterial color="#fff7fa" roughness={0.28} metalness={0.06} />
          </mesh>
        ))}

        {/* 5 Realistic Paraffin Wax Candles with Warm Glow & Radial Halos */}
        {CANDLE_COORDS.map(([cx, cy, cz], idx) => (
          <group key={idx} position={[cx, cy, cz]}>
            <mesh position={[0, 0.25, 0]}>
              <cylinderGeometry args={[0.048, 0.052, 0.5, 12]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#fff2d2' : '#fad4e4'}
                emissive="#ffba5c"
                emissiveIntensity={candlesBlown ? 0.02 : 0.44}
                roughness={0.28}
                metalness={0.06}
              />
            </mesh>
            <mesh position={[0, 0.49, 0]}>
              <torusGeometry args={[0.045, 0.018, 8, 16]} />
              <meshStandardMaterial
                color="#fff8e8"
                emissive="#ffd48c"
                emissiveIntensity={candlesBlown ? 0 : 0.5}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, 0.52, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.06, 6]} />
              <meshStandardMaterial
                color="#3c2b33"
                emissive="#ff8c2b"
                emissiveIntensity={candlesBlown ? 0.15 : 0.9}
              />
            </mesh>
            <group
              ref={(el) => {
                flameRefs.current[idx] = el;
              }}
              position={[0, 0.54, 0]}
            >
              <mesh geometry={flameGeo} material={flameMats[idx]} renderOrder={3} />
              <sprite position={[0, 0.16, 0]} scale={[0.56, 0.72, 1]} renderOrder={2}>
                <spriteMaterial
                  map={candleHaloTex}
                  transparent
                  opacity={0.78}
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                  toneMapped={false}
                />
              </sprite>
            </group>
            <mesh
              ref={(el) => {
                smokeRefs.current[idx] = el;
              }}
              position={[0, 0.45, 0]}
              visible={false}
            >
              <sphereGeometry args={[0.075, 8, 8]} />
              <meshBasicMaterial color="#ece5f5" transparent opacity={0.45} depthWrite={false} />
            </mesh>
          </group>
        ))}

        {/* Animated Golden-Handled Cake Knife Slicing Down Into Front-Right Wedge */}
        <group
          ref={knifeRef}
          position={[Math.cos(SLICE_MID) * 1.35, 3.1, -Math.sin(SLICE_MID) * 1.35]}
          rotation={[0, SLICE_MID, 0]}
          visible={false}
        >
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.65, 0.2, 0.024]} />
            <meshStandardMaterial color="#eef2f6" metalness={0.92} roughness={0.14} />
          </mesh>
          <mesh position={[1.05, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.065, 0.62, 12]} />
            <meshStandardMaterial color="#e7c378" metalness={0.86} roughness={0.22} />
          </mesh>
        </group>

        {/* Solid Multi-Layered Served Cake Slice on Gold-Trimmed Porcelain Plate */}
        <group
          ref={sliceRef}
          position={[SLICE_CENTROID_X, 0.55, SLICE_CENTROID_Z]}
          scale={0.001}
          visible={false}
        >
          <mesh position={[0, -0.05, 0]} receiveShadow>
            <cylinderGeometry args={[1.18, 0.92, 0.07, 28]} />
            <meshStandardMaterial color="#fffdfb" roughness={0.16} metalness={0.12} />
          </mesh>
          <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.12, 0.022, 10, 32]} />
            <meshStandardMaterial color="#e5c174" metalness={0.86} roughness={0.22} />
          </mesh>

          <group scale={0.72}>
            <mesh geometry={sliceTier1Geo} position={[0, 0, 0]}>
              <meshStandardMaterial color="#ede1fb" roughness={0.36} metalness={0.06} />
            </mesh>
            <mesh geometry={sliceTier2Geo} position={[0, 0.71, 0]}>
              <meshStandardMaterial color="#fae0ec" roughness={0.32} metalness={0.08} />
            </mesh>
            <mesh position={[0, 1.38, 0]} geometry={rosetteGeo}>
              <meshStandardMaterial color="#fff7fa" roughness={0.28} />
            </mesh>

            {/* Exposed Sponge & Berry Filling Walls on the Extracted Cake Wedge */}
            {[
              { ang: SLICE_START, outward: SLICE_START - Math.PI * 0.5 },
              { ang: SLICE_END, outward: SLICE_END + Math.PI * 0.5 },
            ].map(({ ang, outward }, wIdx) => {
              const cx = -SLICE_CENTROID_X + Math.cos(outward) * 0.007;
              const cz = -SLICE_CENTROID_Z - Math.sin(outward) * 0.007;
              return (
                <group key={wIdx} position={[cx, 0, cz]} rotation={[0, ang, 0]}>
                  <mesh position={[0.88, 0.39, 0]}>
                    <boxGeometry args={[1.72, 0.68, 0.014]} />
                    <meshStandardMaterial color="#ffecc8" roughness={0.74} />
                  </mesh>
                  <mesh position={[0.88, 0.39, 0]}>
                    <boxGeometry args={[1.73, 0.14, 0.022]} />
                    <meshStandardMaterial color="#f6aac9" roughness={0.44} />
                  </mesh>
                  <mesh position={[0.64, 1.03, 0]}>
                    <boxGeometry args={[1.25, 0.56, 0.014]} />
                    <meshStandardMaterial color="#ffecc8" roughness={0.74} />
                  </mesh>
                  <mesh position={[0.64, 1.03, 0]}>
                    <boxGeometry args={[1.26, 0.12, 0.022]} />
                    <meshStandardMaterial color="#f6aac9" roughness={0.44} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </group>
      </group>

      <instancedMesh ref={burstRef} args={[undefined, undefined, 100]} visible={false}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <ButterflySwarm3D center={[0, 2.2, 0]} count={14} spread={10} />
    </group>
  );
}
