import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DREAM_CONFIG } from '../../data/dreamContent';
import { GodRayShader, VrindavanYamunaShader } from '../shaders/dreamShaders';
import { useThreeDispose } from '../utils/useThreeDispose';
import { isObjectVisible } from '../utils/threePerf';
import KrishnaSanctuaryPhoto from '../components/KrishnaSanctuaryPhoto';
import VrindavanTemple from '../components/VrindavanTemple';
import {
  getVrindavanTerrainY,
  VRINDAVAN_WATER_POOL_Y,
  VRINDAVAN_YAMUNA_Y,
} from '../utils/vrindavanTerrain';
import {
  VrindavanFlowerShrubs,
  VrindavanKadambaTree,
  VrindavanLushGrass,
  VrindavanPeacock3D,
  VrindavanShoreStones,
  VrindavanTerrainBanks,
  VrindavanWaterways,
} from '../components/VrindavanNature';
import { ButterflySwarm3D, FloatingDiya3D, Lotus3D } from '../components/DreamFlora';

function createMoonHaloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 246, 212, 0.92)');
  grad.addColorStop(0.32, 'rgba(255, 228, 166, 0.44)');
  grad.addColorStop(0.68, 'rgba(164, 198, 245, 0.14)');
  grad.addColorStop(1, 'rgba(164, 198, 245, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Scene 02 — THE DIVINE WORLD OF VRINDAVAN (grounded landscape z = -16 to -104)
 * Uses ONE single master `useFrame` loop to drive water shimmer, sunbeams, and GPU wind sway.
 */
export default function Scene02Vrindavan({ lowPowerMode = false }) {
  const groupRef = useRef();
  const grassTimeUniform = useRef({ value: 0 });

  const waterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(VrindavanYamunaShader.uniforms),
        vertexShader: VrindavanYamunaShader.vertexShader,
        fragmentShader: VrindavanYamunaShader.fragmentShader,
        transparent: true,
      }),
    []
  );

  const rayMat = useMemo(() => {
    const uniforms = THREE.UniformsUtils.clone(GodRayShader.uniforms);
    uniforms.uColor.value.set('#ffe2a2');
    uniforms.uIntensity.value = 0.1;
    return new THREE.ShaderMaterial({
      uniforms,
      vertexShader: GodRayShader.vertexShader,
      fragmentShader: GodRayShader.fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, []);

  const moonHaloTex = useMemo(() => createMoonHaloTexture(), []);

  useThreeDispose([waterMat, rayMat, moonHaloTex]);

  useFrame(({ clock }) => {
    if (!groupRef.current || !isObjectVisible(groupRef.current)) return;
    const t = clock.elapsedTime;
    waterMat.uniforms.uTime.value = t;
    rayMat.uniforms.uTime.value = t;
    grassTimeUniform.current.value = t;
  });

  const kadambaTrees = useMemo(
    () => [
      { x: -10.5, z: -34.2, scale: 1.04, seed: 0.4 },
      { x: 10.6, z: -35.0, scale: 1.06, seed: 1.3 },
      { x: -11.2, z: -46.5, scale: 1.12, seed: 2.1 },
      { x: 11.4, z: -47.2, scale: 1.1, seed: 3.0 },
      { x: -15.0, z: -78.0, scale: 1.25, seed: 3.9 },
      { x: -6.8, z: -80.5, scale: 1.16, seed: 4.5 },
      { x: 6.4, z: -81.0, scale: 1.2, seed: 5.2 },
      { x: 15.8, z: -79.0, scale: 1.22, seed: 5.9 },
    ],
    []
  );

  const pondLotuses = useMemo(
    () => [
      { pos: [-5.0, VRINDAVAN_WATER_POOL_Y + 0.03, -35.3], scale: 0.76, color: '#f3a1c2' },
      { pos: [-5.95, VRINDAVAN_WATER_POOL_Y + 0.03, -36.8], scale: 0.84, color: '#fff5f8' },
      { pos: [-4.95, VRINDAVAN_WATER_POOL_Y + 0.03, -38.0], scale: 0.72, color: '#f5b0cd' },
      { pos: [5.0, VRINDAVAN_WATER_POOL_Y + 0.03, -35.4], scale: 0.82, color: '#f4a5c6' },
      { pos: [6.0, VRINDAVAN_WATER_POOL_Y + 0.03, -36.9], scale: 0.78, color: '#fff4f8' },
      { pos: [5.05, VRINDAVAN_WATER_POOL_Y + 0.03, -38.1], scale: 0.74, color: '#f29bc0' },
      { pos: [-4.2, VRINDAVAN_YAMUNA_Y + 0.03, -59.6], scale: 0.8, color: '#f6b3ce' },
      { pos: [4.4, VRINDAVAN_YAMUNA_Y + 0.03, -60.2], scale: 0.82, color: '#fff4f8' },
    ],
    []
  );

  const floatingDiyas = useMemo(
    () => [
      [-5.4, VRINDAVAN_WATER_POOL_Y + 0.02, -36.2],
      [5.4, VRINDAVAN_WATER_POOL_Y + 0.02, -36.4],
      [-5.65, VRINDAVAN_WATER_POOL_Y + 0.02, -37.7],
      [5.75, VRINDAVAN_WATER_POOL_Y + 0.02, -37.8],
      [-3.1, VRINDAVAN_YAMUNA_Y + 0.02, -60.5],
      [3.3, VRINDAVAN_YAMUNA_Y + 0.02, -60.9],
    ],
    []
  );

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Warm Golden-Hour Key & Soft Royal-Blue Sanctuary Balance */}
      <pointLight position={[0, 4.7, -42.4]} intensity={2.35} distance={34} color="#ffdc96" />
      <pointLight position={[0, 2.35, -44.8]} intensity={1.85} distance={20} color="#74aae8" />
      <pointLight position={[0, 0.4, -37.5]} intensity={1.05} distance={18} color="#ffd58b" />

      {/* Warm Full Moon & Celestial Halo Behind Background Yamuna Hills */}
      <group position={[7.5, 8.8, -84.0]}>
        <mesh>
          <sphereGeometry args={[1.65, 22, 18]} />
          <meshBasicMaterial color="#fff3cf" fog={false} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, -0.25]}>
          <planeGeometry args={[9.0, 9.0]} />
          <meshBasicMaterial
            map={moonHaloTex}
            transparent
            fog={false}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Curved Bordered Ornamental Lotus Pools & Meandering Background Yamuna River */}
      <VrindavanWaterways waterMat={waterMat} />

      {/* Grounded Lush Garden Meadow, Pool Coping Stones, GPU Wind Grass & 3D Flowering Shrubs */}
      <VrindavanTerrainBanks />
      <VrindavanShoreStones />
      <VrindavanLushGrass count={lowPowerMode ? 150 : 250} timeUniform={grassTimeUniform.current} />
      <VrindavanFlowerShrubs />

      {/* Carved Sandstone Temple Mandap, Courtyard Promenade, Rear Ghats & Far Horizon Skyline */}
      <VrindavanTemple />

      {/* Exact Supplied 2D Transparent Lord Krishna Photograph Prominent Inside the Temple Pavilion */}
      <KrishnaSanctuaryPhoto
        imageSrc={DREAM_CONFIG.krishna.imageSrc || '/images/krishna-transparent.png'}
        position={[0, 0, -46.8]}
        floorY={-1.27}
        lowPowerMode={lowPowerMode}
      />

      {/* Sculpted 3D Kadamba Trees Grounded Along Banks & Far River Hills */}
      {kadambaTrees.map((tree, idx) => (
        <VrindavanKadambaTree
          key={idx}
          position={[tree.x, getVrindavanTerrainY(tree.x, tree.z), tree.z]}
          scale={tree.scale}
          seed={tree.seed}
        />
      ))}

      {/* Sculpted Peacocks Perched Flush on Poolside Boulders */}
      <VrindavanPeacock3D position={[3.35, -1.56, -39.3]} rotationY={-0.78} scale={0.84} />
      <VrindavanPeacock3D position={[-3.35, -1.56, -39.3]} rotationY={0.74} scale={0.8} />

      {/* Gentle Golden-Hour Sunbeams */}
      {[
        [-5.6, 5.1, -39.8, 0.24],
        [5.4, 5.2, -40.5, -0.22],
      ].map(([x, y, z, rotZ], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0.16, 0, rotZ]}>
          <coneGeometry args={[2.8, 12.5, 18, 1, true]} />
          <primitive object={rayMat} attach="material" />
        </mesh>
      ))}

      {pondLotuses.map((lotus, idx) => (
        <Lotus3D
          key={idx}
          position={lotus.pos}
          scale={lotus.scale}
          color={lotus.color}
          emissiveIntensity={0.18}
        />
      ))}

      {floatingDiyas.map((pos, i) => (
        <FloatingDiya3D key={i} position={pos} />
      ))}

      <ButterflySwarm3D center={[0, -0.5, -36.5]} count={lowPowerMode ? 5 : 8} spread={11} />
    </group>
  );
}
