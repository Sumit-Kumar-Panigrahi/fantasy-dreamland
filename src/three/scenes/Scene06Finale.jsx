import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import { CloudCluster3D } from '../components/DreamFlora';
import { RoyalPalaceTerrace3D } from './Scene03Dreamland';
import { VrindavanKadambaTree } from '../components/VrindavanNature';
import { dampValue, isObjectVisible } from '../utils/threePerf';

const FIREWORK_COLORS = [
  new THREE.Color('#ffe08c'),
  new THREE.Color('#f7bfd8'),
  new THREE.Color('#d7c8fb'),
  new THREE.Color('#bfe0ff'),
  new THREE.Color('#fff5dc'),
];

const PARTICLES_PER_BURST = 32;
const BURST_SLOTS = 4;

/**
 * Multi-stage 3D Fireworks illuminated over the Starlight Garden Palace.
 */
function Fireworks3D({ scrollProgressRef, onFireworkBurst }) {
  const burstMeshRef = useRef();
  const cometMeshRef = useRef();
  const flashLightRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const velVec = useMemo(() => new THREE.Vector3(), []);
  const totalParticles = PARTICLES_PER_BURST * BURST_SLOTS;

  const bursts = useMemo(
    () =>
      Array.from({ length: BURST_SLOTS }, (_, slot) => {
        const dirs = Array.from({ length: PARTICLES_PER_BURST }, (__, i) => {
          const theta = (i / PARTICLES_PER_BURST) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
          const phi = Math.acos(2 * Math.random() - 1);
          const speed = 3.2 + Math.random() * 2.8;
          return new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed,
            Math.sin(phi) * Math.sin(theta) * speed
          );
        });
        return {
          origin: new THREE.Vector3((slot - 1.5) * 9, 9 + (slot % 2) * 3.5, -248 - slot * 5),
          color: FIREWORK_COLORS[slot % FIREWORK_COLORS.length],
          timer: -0.9 - slot * 0.95,
          duration: 3.1,
          dirs,
        };
      }),
    []
  );

  useEffect(() => {
    if (!burstMeshRef.current) return;
    let idx = 0;
    bursts.forEach((b) => {
      b.dirs.forEach(() => {
        burstMeshRef.current.setColorAt(idx, b.color);
        idx += 1;
      });
    });
    if (burstMeshRef.current.instanceColor) {
      burstMeshRef.current.instanceColor.needsUpdate = true;
    }
  }, [bursts]);

  useFrame((_, delta) => {
    if (!burstMeshRef.current || !cometMeshRef.current) return;
    const dt = Math.min(delta, 0.05);
    const isActive = (scrollProgressRef?.current ?? 0) >= 0.84;
    if (!isActive || !isObjectVisible(burstMeshRef.current)) {
      burstMeshRef.current.visible = false;
      cometMeshRef.current.visible = false;
      if (flashLightRef.current) flashLightRef.current.intensity = 0;
      return;
    }
    burstMeshRef.current.visible = true;
    cometMeshRef.current.visible = true;

    let idx = 0;
    let peakFlash = 0;
    let colorDirty = false;

    bursts.forEach((b, slotIdx) => {
      const prevTimer = b.timer;
      b.timer += dt;
      if (prevTimer <= 0 && b.timer > 0) {
        onFireworkBurst?.();
        if (flashLightRef.current) {
          flashLightRef.current.position.copy(b.origin);
          flashLightRef.current.color.copy(b.color);
          peakFlash = 2.6;
        }
      }
      if (b.timer > b.duration) {
        b.timer = -0.85;
        b.origin.set((Math.random() - 0.5) * 26, 7.5 + Math.random() * 6, -244 - Math.random() * 14);
        b.color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
        colorDirty = true;
      }

      if (b.timer < 0) {
        const launchT = 1 + b.timer / 0.85;
        dummy.position.set(b.origin.x, b.origin.y - 10 * (1 - launchT), b.origin.z);
        dummy.quaternion.identity();
        dummy.scale.set(0.13, 0.55, 0.13);
        dummy.updateMatrix();
      } else {
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
      }
      cometMeshRef.current.setMatrixAt(slotIdx, dummy.matrix);

      const age = Math.max(0, b.timer);
      const lifeRatio = age / b.duration;
      const radius = b.timer > 0 ? Math.max(0.001, (1 - lifeRatio) * 0.18) : 0.0001;

      b.dirs.forEach((dir) => {
        dummy.position.set(
          b.origin.x + dir.x * age,
          b.origin.y + dir.y * age - 1.15 * age * age,
          b.origin.z + dir.z * age
        );
        velVec.set(dir.x, dir.y - 2.3 * age, dir.z);
        if (velVec.lengthSq() > 0.001) {
          velVec.normalize();
          dummy.quaternion.setFromUnitVectors(upVec, velVec);
        }
        dummy.scale.set(radius, radius * 2.8, radius);
        dummy.updateMatrix();
        burstMeshRef.current.setMatrixAt(idx, dummy.matrix);
        if (colorDirty || prevTimer <= -0.84) {
          burstMeshRef.current.setColorAt(idx, b.color);
        }
        idx += 1;
      });
    });

    if (flashLightRef.current) {
      flashLightRef.current.intensity = dampValue(
        flashLightRef.current.intensity,
        peakFlash,
        6.5,
        delta
      );
    }

    cometMeshRef.current.instanceMatrix.needsUpdate = true;
    burstMeshRef.current.instanceMatrix.needsUpdate = true;
    if (colorDirty && burstMeshRef.current.instanceColor) {
      burstMeshRef.current.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group>
      <pointLight ref={flashLightRef} intensity={0} distance={48} />
      <instancedMesh ref={cometMeshRef} args={[undefined, undefined, BURST_SLOTS]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#fff3c4" toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={burstMeshRef} args={[undefined, undefined, totalParticles]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/**
 * Scene 06 — THE GRAND FINALE (grounded Starlight Celebration Garden, z = -230..-265)
 * ZERO floating island rocks or artificial waterfalls.
 */
export default function Scene06Finale({ scrollProgressRef, onFireworkBurst }) {
  const groupRef = useRef();
  const vrindavanTextures = getVrindavanTextureSet();

  return (
    <group ref={groupRef}>
      {/* Grounded Lush Palace Lawn Garden */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -242]}>
        <planeGeometry args={[98, 72]} />
        <meshStandardMaterial
          color="#508754"
          map={vrindavanTextures?.meadowGroundMap}
          normalMap={vrindavanTextures?.meadowGroundNormal}
          normalScale={[0.45, 0.45]}
          roughness={0.86}
        />
      </mesh>

      <RoyalPalaceTerrace3D position={[0, -0.4, -242]} scale={1.32} />

      <VrindavanKadambaTree position={[-14.5, -0.4, -238]} scale={1.15} seed={1.7} />
      <VrindavanKadambaTree position={[14.8, -0.4, -239]} scale={1.18} seed={3.4} />

      <CloudCluster3D position={[-14, 3.2, -246]} scale={1.9} tint="#fff9fc" />
      <CloudCluster3D position={[14, 3.6, -246]} scale={1.9} tint="#f3ebfb" />

      <Fireworks3D scrollProgressRef={scrollProgressRef} onFireworkBurst={onFireworkBurst} />
    </group>
  );
}
