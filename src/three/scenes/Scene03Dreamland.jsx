import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { getDreamTextureSet } from '../assets/proceduralTextures';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import { useThreeDispose } from '../utils/useThreeDispose';
import { ButterflySwarm3D } from '../components/DreamFlora';
import { VrindavanKadambaTree } from '../components/VrindavanNature';

/**
 * Shared Grounded Royal Pavilion Palace for the Grand Finale (ZERO floating island rocks).
 */
export function RoyalPalaceTerrace3D({ position = [0, 0, 0], scale = 1 }) {
  const textures = getDreamTextureSet();
  const vrindavanTextures = getVrindavanTextureSet();

  const cupolaGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(1.1, 0.0),
      new THREE.Vector2(1.22, 0.25),
      new THREE.Vector2(0.98, 0.85),
      new THREE.Vector2(0.45, 1.45),
      new THREE.Vector2(0.08, 2.05),
      new THREE.Vector2(0.0, 2.25),
    ];
    return new THREE.LatheGeometry(pts, 22);
  }, []);

  useThreeDispose(cupolaGeo);

  return (
    <group position={position} scale={scale}>
      {/* Grounded Carved Palace Plinth Base */}
      <mesh position={[0, 0.4, 0]}>
        <boxGeometry args={[12.8, 1.1, 10.6]} />
        <meshStandardMaterial
          color="#efe0cb"
          map={vrindavanTextures?.sandstoneMap}
          normalMap={vrindavanTextures?.sandstoneNormal}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[10.8, 0.45, 8.8]} />
        <meshStandardMaterial
          color="#fdf5f9"
          map={textures?.marbleMap}
          normalMap={textures?.marbleNormal}
          roughness={0.34}
        />
      </mesh>

      <mesh position={[0, 3.8, 0]}>
        <cylinderGeometry args={[2.1, 2.45, 5.4, 20]} />
        <meshStandardMaterial
          color="#fff8fc"
          map={textures?.marbleMap}
          normalMap={textures?.marbleNormal}
          roughness={0.32}
        />
      </mesh>
      <mesh position={[0, 6.45, 0]} geometry={cupolaGeo} scale={[2.0, 1.55, 2.0]}>
        <meshStandardMaterial color="#e8c8df" roughness={0.22} metalness={0.28} />
      </mesh>
      <mesh position={[0, 6.48, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.22, 0.08, 8, 28]} />
        <meshStandardMaterial color="#e5c174" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 10.05, 0]}>
        <sphereGeometry args={[0.24, 10, 10]} />
        <meshBasicMaterial color="#ffe79e" toneMapped={false} />
      </mesh>

      {[
        [-3.5, 1.5],
        [3.5, 1.5],
        [-3.1, -2.6],
        [3.1, -2.6],
      ].map(([tx, tz], i) => (
        <group key={i} position={[tx, 0, tz]}>
          <mesh position={[0, 2.8, 0]}>
            <cylinderGeometry args={[0.92, 1.12, 4.4, 16]} />
            <meshStandardMaterial
              color="#fcf3f8"
              map={textures?.marbleMap}
              normalMap={textures?.marbleNormal}
              roughness={0.34}
            />
          </mesh>
          <mesh position={[0, 4.95, 0]} geometry={cupolaGeo}>
            <meshStandardMaterial color="#d4c6f2" roughness={0.24} metalness={0.25} />
          </mesh>
          <mesh position={[0, 3.8, 0.94]}>
            <capsuleGeometry args={[0.16, 0.34, 4, 8]} />
            <meshBasicMaterial color="#ffeaaf" toneMapped={false} />
          </mesh>
          <mesh position={[0, 7.25, 0]}>
            <sphereGeometry args={[0.15, 8, 8]} />
            <meshBasicMaterial color="#ffe79e" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Side Sandstone Garden Colonnade Archways flanking Our Story Walkway (center path stays open).
 */
function GardenColonnadeBay({ zPos, sandstoneMatProps, goldTrimProps }) {
  return (
    <group position={[0, -1.65, zPos]}>
      {[-6.8, 6.8].map((px, idx) => (
        <group key={idx} position={[px, 0, 0]}>
          {/* Square stone pedestal */}
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.78, 0.32, 0.78]} />
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
          {/* Sandstone column */}
          <mesh position={[0, 2.15, 0]}>
            <cylinderGeometry args={[0.24, 0.28, 3.7, 14]} />
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
          {/* Stone capital & glowing lantern */}
          <mesh position={[0, 4.08, 0]}>
            <boxGeometry args={[0.82, 0.22, 0.82]} />
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
          <mesh position={[px < 0 ? 0.45 : -0.45, 3.45, 0]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshBasicMaterial color="#ffe6a6" toneMapped={false} />
          </mesh>
          {/* Delicate flanking stone railing between columns */}
          <mesh position={[px < 0 ? -0.95 : 0.95, 0.45, 0]}>
            <boxGeometry args={[1.6, 0.65, 0.22]} />
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
          <mesh position={[0, 4.24, 0]}>
            <boxGeometry args={[0.92, 0.08, 0.92]} />
            <meshStandardMaterial {...goldTrimProps} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Scene 03 — OUR STORY GARDEN SANCTUARY (z = -74 to -162)
 * Replaces the old floating islands / inverted rocks / waterfalls / rectangular ocean with
 * a tranquil, continuous grounded temple garden walkway framed by sandstone colonnades,
 * lush Kadamba groves, blossoming flower mounds, and golden twilight depth.
 * Keeps center behind the Our Story card serene and completely unobstructed.
 */
export default function Scene03Dreamland() {
  const groupRef = useRef();
  const vrindavanTextures = getVrindavanTextureSet();
  const dreamTextures = getDreamTextureSet();

  const { terrainGeo, pavers } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(92, 92, 56, 56);
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -118);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLawn = new THREE.Color('#5c9655');
    const cShade = new THREE.Color('#3b7345');
    const cPathEdge = new THREE.Color('#4f884f');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const absX = Math.abs(x);
      const outerRise = Math.max(0, (absX - 6.8) * 0.14);
      const wave = Math.sin(x * 0.18 + z * 0.15) * 0.18 + Math.cos(z * 0.22) * 0.08;
      const centerFlat = Math.max(0, Math.min(1, (absX - 2.8) / 4.2));
      const y = -1.65 + (outerRise + wave) * centerFlat;
      pos.setY(i, y);

      tmp.copy(cLawn).lerp(cShade, Math.min(1, absX / 20));
      if (absX < 3.0) tmp.lerp(cPathEdge, 0.35);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();

    const pathStones = [];
    for (let z = -76; z >= -160; z -= 1.65) {
      const offsetX = Math.sin((z + 118) * 0.055) * 1.15;
      pathStones.push({
        pos: [offsetX, -1.61, z],
        rotY: Math.cos((z + 118) * 0.055) * 0.08,
        col: (Math.round(z) & 1) === 0 ? '#ead7bb' : '#dfd0b4',
      });
    }

    return { terrainGeo: geo, pavers: pathStones };
  }, []);

  useThreeDispose(terrainGeo);

  const sandstoneMatProps = {
    color: '#eeddc4',
    map: vrindavanTextures?.sandstoneMap,
    normalMap: vrindavanTextures?.sandstoneNormal,
    normalScale: [0.6, 0.6],
    roughness: 0.66,
  };

  const goldTrimProps = {
    color: '#e5b856',
    normalMap: dreamTextures?.goldNormal,
    metalness: 0.85,
    roughness: 0.24,
  };

  const gardenTrees = useMemo(
    () => [
      { x: -11.5, z: -84, sc: 1.05, seed: 1.1 },
      { x: 11.8, z: -87, sc: 1.08, seed: 2.3 },
      { x: -12.4, z: -102, sc: 1.12, seed: 3.4 },
      { x: 12.0, z: -106, sc: 1.06, seed: 4.1 },
      { x: -11.8, z: -122, sc: 1.1, seed: 5.2 },
      { x: 12.4, z: -126, sc: 1.14, seed: 6.0 },
      { x: -11.6, z: -144, sc: 1.08, seed: 0.9 },
      { x: 11.9, z: -146, sc: 1.05, seed: 2.7 },
    ],
    []
  );

  const sideBlossoms = useMemo(
    () => [
      [-4.2, -88, '#367546', '#f4a2c5'],
      [4.4, -90, '#2e6941', '#fff7ef'],
      [-4.5, -104, '#3d7e4d', '#fff7ef'],
      [4.3, -108, '#336f45', '#f4a2c5'],
      [-4.6, -124, '#377647', '#f39bbf'],
      [4.5, -128, '#2f6a42', '#fff7ef'],
      [-4.3, -142, '#3c7c4c', '#fff7ef'],
      [4.4, -148, '#326d44', '#f4a2c5'],
    ],
    []
  );

  return (
    <group ref={groupRef}>
      <pointLight position={[0, 5.5, -100]} intensity={1.7} distance={48} color="#ffebb8" />
      <pointLight position={[0, 5.5, -138]} intensity={1.7} distance={48} color="#ffebb8" />

      {/* Grounded Lush Green Story Garden Lawn */}
      <mesh geometry={terrainGeo}>
        <meshStandardMaterial
          vertexColors
          map={vrindavanTextures?.meadowGroundMap}
          normalMap={vrindavanTextures?.meadowGroundNormal}
          normalScale={[0.45, 0.45]}
          roughness={0.86}
        />
      </mesh>

      {/* Winding Natural Sandstone Garden Walkway */}
      {pavers.map((st, idx) => (
        <mesh key={idx} position={st.pos} rotation={[0, st.rotY, 0]}>
          <boxGeometry args={[3.2, 0.12, 1.38]} />
          <meshStandardMaterial
            color={st.col}
            map={vrindavanTextures?.sandstoneMap}
            normalMap={vrindavanTextures?.sandstoneNormal}
            normalScale={[0.5, 0.5]}
            roughness={0.72}
          />
        </mesh>
      ))}

      {/* Graceful Side Temple Colonnade Pillars Framing Walk (Center Kept Open Behind Story Card) */}
      {[-90, -110, -130, -150].map((zPos) => (
        <GardenColonnadeBay
          key={zPos}
          zPos={zPos}
          sandstoneMatProps={sandstoneMatProps}
          goldTrimProps={goldTrimProps}
        />
      ))}

      {/* Flanking 3D Sacred Kadamba Groves */}
      {gardenTrees.map((t, idx) => (
        <VrindavanKadambaTree key={idx} position={[t.x, -1.52, t.z]} scale={t.sc} seed={t.seed} />
      ))}

      {/* Low Flowering Garden Borders */}
      {sideBlossoms.map(([bx, bz, leafCol, bloomCol], idx) => (
        <group key={idx} position={[bx, -1.42, bz]}>
          <mesh scale={[1.25, 0.72, 1.1]}>
            <dodecahedronGeometry args={[0.55, 1]} />
            <meshStandardMaterial
              color={leafCol}
              map={vrindavanTextures?.foliageCanopyMap}
              roughness={0.82}
            />
          </mesh>
          <mesh position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color={bloomCol} roughness={0.44} />
          </mesh>
          <mesh position={[0.25, 0.3, 0.18]}>
            <sphereGeometry args={[0.11, 8, 8]} />
            <meshStandardMaterial color={bloomCol} roughness={0.44} />
          </mesh>
        </group>
      ))}

      <ButterflySwarm3D center={[0, 0.6, -118]} count={10} spread={14} />
    </group>
  );
}
