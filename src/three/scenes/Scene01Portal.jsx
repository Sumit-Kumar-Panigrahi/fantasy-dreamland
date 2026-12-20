import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DREAM_CONFIG } from '../../data/dreamContent';
import { getDreamTextureSet } from '../assets/proceduralTextures';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import { GodRayShader, PortalVortexShader } from '../shaders/dreamShaders';
import { CloudCluster3D, GoldenLantern3D } from '../components/DreamFlora';
import { VrindavanKadambaTree } from '../components/VrindavanNature';
import { useThreeDispose } from '../utils/useThreeDispose';
import { checkMediaAvailable, isObjectVisible } from '../utils/threePerf';

/**
 * Scene 01 — THE PORTAL OF DREAMS (centered at z = 0)
 * Grounded celestial marble sanctuary terrace, fluted marble columns, engraved gold filigree
 * portal arch, gentle golden threshold beams, and flanking garden Kadamba trees (zero floating islands).
 */
export default function Scene01Portal({ portalOpenRef, onEnterClick }) {
  const groupRef = useRef();
  const outerRingRef = useRef();
  const innerRingRef = useRef();
  const medallionGroupRef = useRef();
  const [videoTexture, setVideoTexture] = useState(null);
  const textures = getDreamTextureSet();
  const vrindavanTextures = getVrindavanTextureSet();

  const portalMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(PortalVortexShader.uniforms),
        vertexShader: PortalVortexShader.vertexShader,
        fragmentShader: PortalVortexShader.fragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    []
  );

  const portalRayMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(GodRayShader.uniforms),
        vertexShader: GodRayShader.vertexShader,
        fragmentShader: GodRayShader.fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    []
  );

  const pillarGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.76, 0.0),
      new THREE.Vector2(0.76, 0.35),
      new THREE.Vector2(0.6, 0.55),
      new THREE.Vector2(0.46, 0.8),
      new THREE.Vector2(0.42, 4.2),
      new THREE.Vector2(0.38, 6.8),
      new THREE.Vector2(0.56, 7.1),
      new THREE.Vector2(0.72, 7.35),
      new THREE.Vector2(0.0, 7.35),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const y = pos.getY(i);
      if (y > 0.82 && y < 6.75) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const angle = Math.atan2(z, x);
        const r = Math.hypot(x, z);
        const flute = Math.cos(angle * 16) * 0.02;
        const factor = (r + flute) / (r || 1);
        pos.setX(i, x * factor);
        pos.setZ(i, z * factor);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    let active = true;
    let v1 = null;
    let vTex = null;

    const handleLoaded = () => {
      if (!active || !v1) return;
      if (!vTex) {
        vTex = new THREE.VideoTexture(v1);
        vTex.colorSpace = THREE.SRGBColorSpace;
        setVideoTexture(vTex);
      }
      v1.play().catch(() => {});
    };

    const handleEnded = () => {
      if (!active || !v1) return;
      checkMediaAvailable(DREAM_CONFIG.hero.videos.part2, 'video/').then((hasPart2) => {
        if (!active || !hasPart2 || !v1) return;
        v1.src = DREAM_CONFIG.hero.videos.part2;
        v1.loop = true;
        v1.play().catch(() => {});
      });
    };

    const handleError = () => {
      if (!active) return;
      setVideoTexture(null);
    };

    checkMediaAvailable(DREAM_CONFIG.hero.videos.part1, 'video/').then((hasPart1) => {
      if (!active || !hasPart1) return;
      v1 = document.createElement('video');
      v1.src = DREAM_CONFIG.hero.videos.part1;
      v1.muted = true;
      v1.playsInline = true;
      v1.crossOrigin = 'anonymous';
      v1.preload = 'auto';
      v1.addEventListener('loadeddata', handleLoaded);
      v1.addEventListener('ended', handleEnded);
      v1.addEventListener('error', handleError);
      v1.load();
    });

    return () => {
      active = false;
      document.body.style.cursor = 'auto';
      if (v1) {
        v1.removeEventListener('loadeddata', handleLoaded);
        v1.removeEventListener('ended', handleEnded);
        v1.removeEventListener('error', handleError);
        v1.pause();
        v1.removeAttribute('src');
        v1.load();
      }
      if (vTex) vTex.dispose();
    };
  }, []);

  useThreeDispose([portalMat, portalRayMat, pillarGeo]);

  const medallionAngles = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current || !isObjectVisible(groupRef.current)) return;
    const t = clock.elapsedTime;
    const openAmt = portalOpenRef.current;

    portalMat.uniforms.uTime.value = t;
    portalMat.uniforms.uOpen.value = openAmt;
    portalRayMat.uniforms.uTime.value = t;
    portalRayMat.uniforms.uIntensity.value = 0.14 + openAmt * 0.22;

    const spinBoost = 1 + openAmt * 2.4;
    if (outerRingRef.current) outerRingRef.current.rotation.z = t * 0.05 * spinBoost;
    if (innerRingRef.current) innerRingRef.current.rotation.z = -t * 0.1 * spinBoost;
    if (medallionGroupRef.current) medallionGroupRef.current.rotation.z = t * 0.035 * spinBoost;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <pointLight position={[0, 2.2, 5.5]} intensity={2.2} distance={28} color="#fff1d1" />
      <pointLight position={[0, 1.5, -2.5]} intensity={1.6} distance={24} color="#dbe8fa" />

      {/* Grounded Lush Sanctuary Courtyard Lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.05, 0]}>
        <planeGeometry args={[86, 52]} />
        <meshStandardMaterial
          color="#6aa362"
          map={vrindavanTextures?.meadowGroundMap}
          normalMap={vrindavanTextures?.meadowGroundNormal}
          normalScale={[0.45, 0.45]}
          roughness={0.86}
        />
      </mesh>

      {/* Soft Distant Horizon Clouds */}
      <CloudCluster3D position={[-13, 2.4, -10]} scale={1.45} tint="#fffafc" />
      <CloudCluster3D position={[13.5, 2.8, -11]} scale={1.45} tint="#f2f6fd" />

      {/* Grounded Flanking Sanctuary Garden Kadamba Trees */}
      <VrindavanKadambaTree position={[-12.5, -5.05, -3.5]} scale={1.08} seed={0.8} />
      <VrindavanKadambaTree position={[12.8, -5.05, -4.2]} scale={1.1} seed={2.2} />

      {/* Grand Grounded Marble & Engraved Gold Portal Sanctuary */}
      <group position={[0, 1.1, 0]}>
        {/* Stepped Wide Marble Entry Platform & Stairs */}
        <mesh position={[0, -5.85, 0]}>
          <boxGeometry args={[18.5, 0.6, 12.5]} />
          <meshStandardMaterial
            color="#faf2f6"
            map={textures?.marbleMap}
            normalMap={textures?.marbleNormal}
            normalScale={[0.42, 0.42]}
            roughnessMap={textures?.marbleRoughness}
            roughness={0.35}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, -5.42, 0]}>
          <boxGeometry args={[15.5, 0.42, 10.2]} />
          <meshStandardMaterial
            color="#fff9fc"
            map={textures?.marbleMap}
            normalMap={textures?.marbleNormal}
            normalScale={[0.35, 0.35]}
            roughnessMap={textures?.marbleRoughness}
            roughness={0.28}
            metalness={0.1}
          />
        </mesh>
        {[0, 1, 2].map((s) => (
          <mesh key={s} position={[0, -5.92 + s * 0.22, 6.2 - s * 0.6]}>
            <boxGeometry args={[6.8 - s * 0.5, 0.22, 0.9]} />
            <meshStandardMaterial
              color="#faf2f6"
              map={textures?.marbleMap}
              normalMap={textures?.marbleNormal}
              roughness={0.32}
            />
          </mesh>
        ))}

        {/* Fluted Classical Marble Columns */}
        {[-6.1, 6.1].map((x, idx) => (
          <group key={idx} position={[x, -5.2, 0.35]}>
            <mesh geometry={pillarGeo}>
              <meshStandardMaterial
                color="#fdf6f9"
                map={textures?.marbleMap}
                normalMap={textures?.marbleNormal}
                normalScale={[0.42, 0.42]}
                roughnessMap={textures?.marbleRoughness}
                roughness={0.32}
                metalness={0.08}
              />
            </mesh>
            <mesh position={[0, 7.45, 0]}>
              <cylinderGeometry args={[0.76, 0.56, 0.24, 18]} />
              <meshStandardMaterial
                color="#e4bf74"
                normalMap={textures?.goldNormal}
                roughnessMap={textures?.goldRoughness}
                metalness={0.86}
                roughness={0.26}
              />
            </mesh>
            <GoldenLantern3D position={[x < 0 ? 0.55 : -0.55, 6.85, 0.35]} />
          </group>
        ))}

        {/* Engraved Gold Portal Arch */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[5.42, 0.38, 24, 84]} />
          <meshStandardMaterial
            color="#e5c177"
            normalMap={textures?.goldNormal}
            normalScale={[0.5, 0.5]}
            roughnessMap={textures?.goldRoughness}
            roughness={0.26}
            metalness={0.88}
            emissive="#c4943f"
            emissiveIntensity={0.14}
          />
        </mesh>

        {/* Secondary Celestial Filigree Ring */}
        <mesh ref={innerRingRef}>
          <torusGeometry args={[4.82, 0.12, 14, 72]} />
          <meshStandardMaterial
            color="#f6e4b8"
            roughness={0.2}
            metalness={0.9}
            emissive="#ffe29c"
            emissiveIntensity={0.28}
          />
        </mesh>

        {/* Engraved Golden Disc Medallions Flush on Portal Frame */}
        <group ref={medallionGroupRef}>
          {medallionAngles.map((angle, i) => (
            <mesh
              key={i}
              position={[Math.cos(angle) * 5.42, Math.sin(angle) * 5.42, 0.34]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.14, 0.14, 0.08, 12]} />
              <meshBasicMaterial color="#fff1c4" toneMapped={false} />
            </mesh>
          ))}
        </group>

        {/* Volumetric Threshold Light Rays */}
        <mesh position={[0, 0.3, 4.2]} rotation={[Math.PI * 0.48, 0, 0]}>
          <coneGeometry args={[5.6, 11.5, 20, 1, true]} />
          <primitive object={portalRayMat} attach="material" />
        </mesh>

        {/* Interactive Luminous Portal Mirror */}
        <mesh
          onClick={onEnterClick}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <circleGeometry args={[4.7, 48]} />
          <primitive object={portalMat} attach="material" />
        </mesh>

        {videoTexture && (
          <mesh position={[0, 0, -0.14]}>
            <circleGeometry args={[4.55, 40]} />
            <meshBasicMaterial map={videoTexture} transparent opacity={0.48} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}
