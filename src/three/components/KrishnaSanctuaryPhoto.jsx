import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { DivineAuraShader } from '../shaders/dreamShaders';
import { useThreeDispose } from '../utils/useThreeDispose';
import { isObjectVisible } from '../utils/threePerf';

const PLANE_HEIGHT = 6.22;
const DEFAULT_ASPECT = 1024 / 682;
const BOTTOM_PAD_FRAC = 97.5 / 682;
const SUBJECT_OFFSET_X_FRAC = 7.5 / 1024;

function createRadialShadowTexture(r, g, b, centerAlpha) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${centerAlpha})`);
  grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(centerAlpha * 0.4).toFixed(3)})`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Exact 2D transparent Lord Krishna photograph placed inside the Vrindavan pavilion.
 * Preserves the original photograph proportions and pixels unchanged while adding a
 * subtle divine aura behind the silhouette, soft pedestal shadows, and camera-facing yaw.
 */
export default function KrishnaSanctuaryPhoto({
  imageSrc,
  position = [0, 0, -46.8],
  floorY = -1.27,
  lowPowerMode = false,
}) {
  const sanctuaryRef = useRef();
  const [photoState, setPhotoState] = useState({
    texture: null,
    aspect: DEFAULT_ASPECT,
  });

  useEffect(() => {
    if (!imageSrc) {
      setPhotoState({ texture: null, aspect: DEFAULT_ASPECT });
      return undefined;
    }

    let disposed = false;
    let activeTex = null;
    const loader = new THREE.TextureLoader();

    loader.load(
      imageSrc,
      (loaded) => {
        if (disposed) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 8;
        loaded.minFilter = THREE.LinearMipmapLinearFilter;
        loaded.magFilter = THREE.LinearFilter;
        loaded.generateMipmaps = true;
        loaded.needsUpdate = true;
        activeTex = loaded;

        const imgW = loaded.image?.width || 1024;
        const imgH = loaded.image?.height || 682;
        setPhotoState({
          texture: loaded,
          aspect: imgW / Math.max(1, imgH),
        });
      },
      undefined,
      () => {
        // Fail silently without crashing scene if image unavailable
      }
    );

    return () => {
      disposed = true;
      if (activeTex) activeTex.dispose();
    };
  }, [imageSrc]);

  const { auraMat, contactShadowTex, backdropShadowTex } = useMemo(() => {
    const dAuraMat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(DivineAuraShader.uniforms),
      vertexShader: DivineAuraShader.vertexShader,
      fragmentShader: DivineAuraShader.fragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
    });

    return {
      auraMat: dAuraMat,
      contactShadowTex: createRadialShadowTexture(48, 30, 42, 0.42),
      backdropShadowTex: createRadialShadowTexture(42, 32, 54, 0.24),
    };
  }, []);

  useThreeDispose([auraMat, contactShadowTex, backdropShadowTex]);

  useFrame(({ camera, clock }) => {
    if (!sanctuaryRef.current || !isObjectVisible(sanctuaryRef.current)) return;
    auraMat.uniforms.uTime.value = clock.elapsedTime;

    const dz = camera.position.z - position[2];
    if (dz > 0.5) {
      const dx = camera.position.x - position[0];
      sanctuaryRef.current.rotation.y = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.35, 0.35);
    }
  });

  const planeWidth = PLANE_HEIGHT * photoState.aspect;
  const planeCenterY = floorY + 0.01 + (0.5 - BOTTOM_PAD_FRAC) * PLANE_HEIGHT;
  const planeOffsetX = -SUBJECT_OFFSET_X_FRAC * planeWidth;

  return (
    <group position={position}>
      {/* Soft Ground Contact Shadow Beneath Golden Pedestal */}
      <mesh
        position={[0, floorY + 0.008, 0.02]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={0}
      >
        <planeGeometry args={[3.15, 1.55]} />
        <meshBasicMaterial
          map={contactShadowTex}
          transparent
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
          toneMapped={false}
        />
      </mesh>

      {/* Camera-Facing Sanctuary Plane & Behind-Figure Divine Aura */}
      <group ref={sanctuaryRef}>
        {/* Subtle Soft Depth Shadow Behind the Photograph */}
        <mesh position={[0, floorY + 2.15, -0.26]} renderOrder={0}>
          <planeGeometry args={[3.35, 4.65]} />
          <meshBasicMaterial
            map={backdropShadowTex}
            transparent
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {/* Subtle Golden & Celestial-Blue Divine Aura Behind Krishna */}
        <mesh position={[0, floorY + 3.45, -0.38]} renderOrder={1}>
          <circleGeometry args={[2.7, 48]} />
          <primitive object={auraMat} attach="material" />
        </mesh>

        {/* Exact Transparent 2D Krishna Photograph (Unmodified Pixels & Proportions) */}
        {photoState.texture && (
          <mesh position={[planeOffsetX, planeCenterY, 0]} renderOrder={2}>
            <planeGeometry args={[planeWidth, PLANE_HEIGHT]} />
            <meshBasicMaterial
              map={photoState.texture}
              transparent
              alphaTest={0.08}
              depthWrite
              toneMapped={false}
              side={THREE.FrontSide}
            />
          </mesh>
        )}
      </group>

      {/* Gentle Glowing Golden Particles Framing the Sanctuary */}
      <Sparkles
        count={lowPowerMode ? 14 : 26}
        scale={[8.6, 5.8, 4.8]}
        position={[0, floorY + 2.9, 0.35]}
        size={2.3}
        speed={0.22}
        color="#ffebb3"
        opacity={0.62}
      />
    </group>
  );
}
