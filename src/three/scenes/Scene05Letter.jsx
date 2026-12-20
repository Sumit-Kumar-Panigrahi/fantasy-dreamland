import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getDreamTextureSet } from '../assets/proceduralTextures';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import { DreamWaterShader } from '../shaders/dreamShaders';
import { FloatingDiya3D, Lotus3D, RiverStones3D } from '../components/DreamFlora';
import { useThreeDispose } from '../utils/useThreeDispose';
import { dampValue, isObjectVisible } from '../utils/threePerf';

/**
 * Scene 05 — A LETTER FROM RITESH (centered at z = -202)
 * Tactile beveled cotton-rag stationery envelope with embossed gold foil frame,
 * folded pocket flaps, and sculpted wax seal floating above a tranquil lotus pond.
 */
export default function Scene05Letter({ letterOpen, onToggleLetter }) {
  const groupRef = useRef();
  const envelopeRef = useRef();
  const flapRef = useRef();
  const sheetRef = useRef();
  const textures = getDreamTextureSet();
  const vrindavanTextures = getVrindavanTextureSet();

  const pondMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(DreamWaterShader.uniforms),
        vertexShader: DreamWaterShader.vertexShader,
        fragmentShader: DreamWaterShader.fragmentShader,
        transparent: true,
      }),
    []
  );

  const { envelopeBodyGeo, flapGeometry, leftPocketGeo, rightPocketGeo } = useMemo(() => {
    const bodyShape = new THREE.Shape();
    bodyShape.moveTo(-1.88, -1.16);
    bodyShape.lineTo(1.88, -1.16);
    bodyShape.lineTo(1.88, 1.16);
    bodyShape.lineTo(-1.88, 1.16);
    bodyShape.closePath();

    const bodyExt = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    bodyExt.center();

    const fShape = new THREE.Shape();
    fShape.moveTo(-1.88, 0);
    fShape.lineTo(1.88, 0);
    fShape.lineTo(0, -1.16);
    fShape.closePath();

    const lShape = new THREE.Shape();
    lShape.moveTo(-1.88, -1.16);
    lShape.lineTo(-1.88, 1.16);
    lShape.lineTo(0, -0.05);
    lShape.closePath();

    const rShape = new THREE.Shape();
    rShape.moveTo(1.88, -1.16);
    rShape.lineTo(1.88, 1.16);
    rShape.lineTo(0, -0.05);
    rShape.closePath();

    return {
      envelopeBodyGeo: bodyExt,
      flapGeometry: new THREE.ShapeGeometry(fShape),
      leftPocketGeo: new THREE.ShapeGeometry(lShape),
      rightPocketGeo: new THREE.ShapeGeometry(rShape),
    };
  }, []);

  useThreeDispose([pondMat, envelopeBodyGeo, flapGeometry, leftPocketGeo, rightPocketGeo]);

  useEffect(
    () => () => {
      document.body.style.cursor = 'auto';
    },
    []
  );

  useFrame(({ clock }, delta) => {
    if (!groupRef.current || !isObjectVisible(groupRef.current)) return;
    const t = clock.elapsedTime;
    pondMat.uniforms.uTime.value = t;

    if (envelopeRef.current) {
      envelopeRef.current.position.y = dampValue(
        envelopeRef.current.position.y,
        1.15 + Math.sin(t * 1.15) * 0.15 - (letterOpen ? 0.55 : 0),
        6.5,
        delta
      );
      envelopeRef.current.rotation.y = Math.sin(t * 0.5) * 0.08;
    }

    if (flapRef.current) {
      const targetRot = letterOpen ? -Math.PI * 0.72 : 0;
      flapRef.current.rotation.x = dampValue(flapRef.current.rotation.x, targetRot, 5.2, delta);
    }

    if (sheetRef.current) {
      const targetY = letterOpen ? 1.35 : 0.02;
      sheetRef.current.position.y = dampValue(sheetRef.current.position.y, targetY, 5.2, delta);
    }
  });

  const pondStones = useMemo(
    () => [
      [-6.5, -1.6, 2.2, 1.2, 0.5, 0.9, 0.4],
      [-7.2, -1.62, 1.2, 0.85, 0.4, 0.75, 1.2],
      [6.6, -1.6, 2.0, 1.15, 0.48, 0.88, 2.1],
      [7.1, -1.62, 0.9, 0.8, 0.36, 0.7, 0.8],
    ],
    []
  );

  return (
    <group ref={groupRef} position={[0, -0.5, -202]}>
      <pointLight position={[0, 4.5, 4]} intensity={2.1} distance={22} color="#fff1d8" />
      <pointLight position={[0, 1.5, 1]} intensity={1.3} distance={15} color="#f5d9eb" />

      {/* Grounded Lush Meadow Clearing Surrounding the Tranquil Lotus Pond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.72, 0]}>
        <planeGeometry args={[68, 46]} />
        <meshStandardMaterial
          color="#5d9457"
          map={vrindavanTextures?.meadowGroundMap}
          normalMap={vrindavanTextures?.meadowGroundNormal}
          normalScale={[0.45, 0.45]}
          roughness={0.86}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <circleGeometry args={[10.5, 36]} />
        <primitive object={pondMat} attach="material" />
      </mesh>
      <RiverStones3D stones={pondStones} />

      <Lotus3D position={[-3.4, -1.58, 1.8]} scale={0.85} color="#f8c8de" />
      <Lotus3D position={[3.6, -1.58, 1.5]} scale={0.82} color="#fff0f6" />
      <Lotus3D position={[-4.2, -1.58, -2.0]} scale={0.9} color="#e5d7fa" />
      <Lotus3D position={[4.1, -1.58, -2.2]} scale={0.86} color="#f7cade" />
      <FloatingDiya3D position={[-2.1, -1.56, 2.8]} seed={1.2} />
      <FloatingDiya3D position={[2.2, -1.56, 2.6]} seed={2.5} />

      {/* Floating Tactile Beveled Cotton-Rag Envelope */}
      <group
        ref={envelopeRef}
        position={[0, 1.15, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleLetter();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh geometry={envelopeBodyGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color="#fff8f5"
            normalMap={textures?.paperNormal}
            normalScale={[0.25, 0.25]}
            roughness={0.72}
          />
        </mesh>

        <mesh geometry={leftPocketGeo} position={[0, 0, 0.085]}>
          <meshStandardMaterial
            color="#fdf0f4"
            normalMap={textures?.paperNormal}
            normalScale={[0.2, 0.2]}
            roughness={0.68}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
        <mesh geometry={rightPocketGeo} position={[0, 0, 0.1]}>
          <meshStandardMaterial
            color="#fcf3f6"
            normalMap={textures?.paperNormal}
            normalScale={[0.2, 0.2]}
            roughness={0.68}
            polygonOffset
            polygonOffsetFactor={-2}
          />
        </mesh>

        {[
          { pos: [0, 1.05, 0.12], size: [3.55, 0.032, 0.015] },
          { pos: [0, -1.05, 0.12], size: [3.55, 0.032, 0.015] },
          { pos: [-1.76, 0, 0.12], size: [0.032, 2.12, 0.015] },
          { pos: [1.76, 0, 0.12], size: [0.032, 2.12, 0.015] },
        ].map((bar, idx) => (
          <mesh key={idx} position={bar.pos}>
            <boxGeometry args={bar.size} />
            <meshStandardMaterial
              color="#dfbd77"
              normalMap={textures?.goldNormal}
              roughnessMap={textures?.goldRoughness}
              metalness={0.86}
              roughness={0.24}
            />
          </mesh>
        ))}

        <mesh ref={sheetRef} position={[0, 0.02, 0.02]}>
          <boxGeometry args={[3.35, 2.15, 0.04]} />
          <meshStandardMaterial
            color="#fffdf9"
            normalMap={textures?.paperNormal}
            normalScale={[0.2, 0.2]}
            roughness={0.65}
          />
        </mesh>

        <group ref={flapRef} position={[0, 1.175, 0.145]}>
          <mesh geometry={flapGeometry} castShadow>
            <meshStandardMaterial
              color="#faeef3"
              normalMap={textures?.paperNormal}
              normalScale={[0.2, 0.2]}
              roughness={0.65}
              side={THREE.DoubleSide}
              polygonOffset
              polygonOffsetFactor={-3}
            />
          </mesh>
          <group position={[0, -1.05, 0.065]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.29, 0.31, 0.07, 20]} />
              <meshStandardMaterial
                color="#d4954c"
                normalMap={textures?.goldNormal}
                metalness={0.75}
                roughness={0.26}
              />
            </mesh>
            <mesh position={[0, 0, 0.032]}>
              <torusGeometry args={[0.25, 0.042, 10, 20]} />
              <meshStandardMaterial color="#c48238" metalness={0.72} roughness={0.28} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
