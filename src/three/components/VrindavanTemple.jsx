import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getDreamTextureSet } from '../assets/proceduralTextures';
import { getVrindavanTextureSet } from '../assets/vrindavanTextures';
import { getVrindavanTerrainY, getYamunaCenterZ } from '../utils/vrindavanTerrain';
import { useThreeDispose } from '../utils/useThreeDispose';

/**
 * Traditional 7-lobe Indian scalloped cusped temple arch (Mehrab / Torana),
 * keeping the central apex completely open above Krishna's crown and double peacock feathers.
 */
function createCuspedArchGeometry({ width = 8.4, height = 1.9, archApex = 1.48, depth = 0.3 }) {
  const halfW = width * 0.5;
  const openW = width * 0.44;
  const shape = new THREE.Shape();

  shape.moveTo(-halfW, 0);
  shape.lineTo(-halfW, height);
  shape.lineTo(halfW, height);
  shape.lineTo(halfW, 0);
  shape.lineTo(openW, 0);

  const cusps = 7;
  const stepsPerCusp = 7;
  const totalSteps = cusps * stepsPerCusp;
  for (let i = 0; i <= totalSteps; i += 1) {
    const t = i / totalSteps;
    const theta = t * Math.PI;
    const baseX = Math.cos(theta) * openW;
    const baseY = Math.pow(Math.sin(theta), 0.72) * archApex;

    const cuspLocal = Math.sin(t * cusps * Math.PI);
    const cuspDepth = 0.13 * Math.abs(cuspLocal) * (0.55 + 0.45 * Math.sin(theta));
    const nx = -Math.cos(theta);
    const ny = -Math.sin(theta);

    shape.lineTo(baseX + nx * cuspDepth, Math.max(0.02, baseY + ny * cuspDepth));
  }

  shape.lineTo(-halfW, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

function DelicateCornerGarland({ start, end, sag = 0.32, count = 8 }) {
  const { cordGeo, blooms } = useMemo(() => {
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
    const palette = ['#fff7eb', '#f4a4c4', '#f2c85c', '#fffaf2'];
    const list = Array.from({ length: count }, (_, i) => {
      const p = curve.getPointAt((i + 0.5) / count);
      return {
        pos: [p.x, p.y, p.z],
        color: palette[i % palette.length],
        size: i % 3 === 1 ? 0.065 : 0.054,
      };
    });
    return {
      cordGeo: new THREE.TubeGeometry(curve, 12, 0.016, 6, false),
      blooms: list,
    };
  }, [start, end, sag, count]);

  useThreeDispose(cordGeo);

  return (
    <group>
      <mesh geometry={cordGeo}>
        <meshStandardMaterial color="#3c6d4c" roughness={0.65} />
      </mesh>
      {blooms.map((b, idx) => (
        <mesh key={idx} position={b.pos}>
          <icosahedronGeometry args={[b.size, 1]} />
          <meshStandardMaterial color={b.color} roughness={0.42} />
        </mesh>
      ))}
    </group>
  );
}

function TempleBrassBell({ position, goldNormal, goldRoughness }) {
  const bellGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.04, 0.02),
      new THREE.Vector2(0.065, 0.11),
      new THREE.Vector2(0.09, 0.22),
      new THREE.Vector2(0.14, 0.34),
      new THREE.Vector2(0.21, 0.42),
      new THREE.Vector2(0.23, 0.44),
      new THREE.Vector2(0.18, 0.44),
    ];
    return new THREE.LatheGeometry(
      pts.map((p) => new THREE.Vector2(p.x, 0.44 - p.y)),
      16
    );
  }, []);

  useThreeDispose(bellGeo);

  return (
    <group position={position}>
      <mesh position={[0, -0.22, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
        <meshStandardMaterial color="#cfa043" metalness={0.86} roughness={0.26} />
      </mesh>
      <group position={[0, -0.44, 0]}>
        <mesh geometry={bellGeo} position={[0, -0.44, 0]}>
          <meshStandardMaterial
            color="#dfaf4e"
            normalMap={goldNormal}
            roughnessMap={goldRoughness}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <sphereGeometry args={[0.036, 8, 8]} />
          <meshStandardMaterial color="#b9832c" metalness={0.85} roughness={0.28} />
        </mesh>
      </group>
    </group>
  );
}

function HangingSanctuaryLamp({ position, goldNormal, goldRoughness }) {
  return (
    <group position={position}>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.48, 6]} />
        <meshStandardMaterial color="#d2a346" metalness={0.86} roughness={0.24} />
      </mesh>
      <group position={[0, -0.51, 0]}>
        <mesh position={[0, 0.04, 0]}>
          <coneGeometry args={[0.19, 0.13, 10]} />
          <meshStandardMaterial
            color="#e2b65c"
            normalMap={goldNormal}
            roughnessMap={goldRoughness}
            metalness={0.88}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.13, 0.11, 0.22, 10]} />
          <meshBasicMaterial color="#ffe5a3" toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.28, 0]}>
          <coneGeometry args={[0.12, 0.11, 10]} />
          <meshStandardMaterial color="#d8a84b" metalness={0.88} roughness={0.24} />
        </mesh>
      </group>
    </group>
  );
}

function DeepaStambha({ position, goldNormal, goldRoughness }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[0.62, 0.28, 0.62]} />
        <meshStandardMaterial color="#e6d1b3" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.06, 0.11, 1.42, 10]} />
        <meshStandardMaterial
          color="#d9a94b"
          normalMap={goldNormal}
          roughnessMap={goldRoughness}
          metalness={0.86}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, 1.46, 0]}>
        <cylinderGeometry args={[0.24, 0.1, 0.12, 12]} />
        <meshStandardMaterial color="#e2b458" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.68, 0]}>
        <cylinderGeometry args={[0.16, 0.08, 0.1, 12]} />
        <meshStandardMaterial color="#e2b458" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.84, 0]}>
        <coneGeometry args={[0.065, 0.18, 8]} />
        <meshBasicMaterial color="#ffe498" toneMapped={false} />
      </mesh>
    </group>
  );
}

function StoneGardenUrn({ position, sandstoneMatProps }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.48, 0.24, 0.48]} />
        <meshStandardMaterial {...sandstoneMatProps} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.24, 0.14, 0.24, 10]} />
        <meshStandardMaterial {...sandstoneMatProps} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <sphereGeometry args={[0.24, 9, 7]} />
        <meshStandardMaterial color="#367447" roughness={0.82} />
      </mesh>
      {[
        [-0.08, 0.62, 0.08, '#f3a1c2'],
        [0.1, 0.6, -0.05, '#fff6ed'],
        [0.02, 0.66, 0.02, '#f5b2ce'],
      ].map(([fx, fy, fz, col], idx) => (
        <mesh key={idx} position={[fx, fy, fz]}>
          <sphereGeometry args={[0.065, 7, 7]} />
          <meshStandardMaterial color={col} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Cohesive Grounded Indian Sandstone Vrindavan Temple Mandap (`floorY = -1.27`, total height tuned for clear hero framing):
 * - Inlaid sandstone courtyard promenade connected to front stairs & wide temple terrace
 * - Carved Jagati stone foundation, Vedika balustrades, fluted Stambha columns & carved brackets
 * - 7-cusp Torana arch clearing Krishna completely, ribbed marble Chhatri dome + golden Kalash
 * - Rear stepped Yamuna Ghat landing + far Yamuna riverbank ghat skyline
 */
export default function VrindavanTemple() {
  const dreamTextures = getDreamTextureSet();
  const vrindavanTextures = getVrindavanTextureSet();

  const { pillarShaftGeo, frontArchGeo, sideArchGeo, chhatriDomeGeo, kalashGeo, pavers } = useMemo(() => {
    // Pillar shaft height = 4.98 (plus plinth 0.34 + capital 0.25 -> top at +4.30 from floorY=-1.27)
    const pPts = [
      new THREE.Vector2(0.45, 0.0),
      new THREE.Vector2(0.43, 0.2),
      new THREE.Vector2(0.35, 0.4),
      new THREE.Vector2(0.29, 0.62),
      new THREE.Vector2(0.27, 3.38),
      new THREE.Vector2(0.34, 3.65),
      new THREE.Vector2(0.26, 3.85),
      new THREE.Vector2(0.3, 4.48),
      new THREE.Vector2(0.46, 4.78),
      new THREE.Vector2(0.5, 4.98),
      new THREE.Vector2(0.0, 4.98),
    ];
    const pGeo = new THREE.LatheGeometry(pPts, 28);
    const pPos = pGeo.attributes.position;
    for (let i = 0; i < pPos.count; i += 1) {
      const y = pPos.getY(i);
      if (y > 0.68 && y < 3.32) {
        const x = pPos.getX(i);
        const z = pPos.getZ(i);
        const ang = Math.atan2(z, x);
        const r = Math.hypot(x, z);
        const flute = Math.cos(ang * 16) * 0.015;
        const sc = (r + flute) / (r || 1);
        pPos.setX(i, x * sc);
        pPos.setZ(i, z * sc);
      }
    }
    pGeo.computeVertexNormals();

    // Open arch apex sits cleanly at +4.18 (clearing Krishna top +4.016!)
    const fArch = createCuspedArchGeometry({ width: 8.3, height: 1.85, archApex: 1.48, depth: 0.32 });
    const sArch = createCuspedArchGeometry({ width: 5.1, height: 1.7, archApex: 1.32, depth: 0.26 });

    // Graceful compact ribbed ivory-cream marble Chhatri dome (height = 2.08 -> kalash tip ~ +7.75)
    const dPts = [
      new THREE.Vector2(3.45, 0.0),
      new THREE.Vector2(3.68, 0.26),
      new THREE.Vector2(3.22, 0.85),
      new THREE.Vector2(2.15, 1.45),
      new THREE.Vector2(0.95, 1.86),
      new THREE.Vector2(0.45, 2.0),
      new THREE.Vector2(0.0, 2.08),
    ];
    const dGeo = new THREE.LatheGeometry(dPts, 32);
    const dPos = dGeo.attributes.position;
    for (let i = 0; i < dPos.count; i += 1) {
      const y = dPos.getY(i);
      if (y > 0.15 && y < 1.9) {
        const x = dPos.getX(i);
        const z = dPos.getZ(i);
        const ang = Math.atan2(z, x);
        const r = Math.hypot(x, z);
        const rib = Math.cos(ang * 24) * 0.036;
        const sc = (r + rib) / (r || 1);
        dPos.setX(i, x * sc);
        dPos.setZ(i, z * sc);
      }
    }
    dGeo.computeVertexNormals();

    const kPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.4, 0.11),
      new THREE.Vector2(0.2, 0.21),
      new THREE.Vector2(0.3, 0.38),
      new THREE.Vector2(0.15, 0.56),
      new THREE.Vector2(0.18, 0.68),
      new THREE.Vector2(0.07, 0.84),
      new THREE.Vector2(0.025, 1.12),
      new THREE.Vector2(0.0, 1.18),
    ];
    const kGeo = new THREE.LatheGeometry(kPts, 16);

    const paverList = [];
    for (let z = -25.2; z >= -39.9; z -= 1.35) {
      paverList.push({
        pos: [0, -1.62, z],
        size: [3.15, 0.14, 1.24],
        col: (Math.round(z) & 1) === 0 ? '#ead7bb' : '#dfc8a6',
      });
    }

    return {
      pillarShaftGeo: pGeo,
      frontArchGeo: fArch,
      sideArchGeo: sArch,
      chhatriDomeGeo: dGeo,
      kalashGeo: kGeo,
      pavers: paverList,
    };
  }, []);

  useThreeDispose([pillarShaftGeo, frontArchGeo, sideArchGeo, chhatriDomeGeo, kalashGeo]);

  const sandstoneMatProps = {
    color: '#eeddc4',
    map: vrindavanTextures?.sandstoneMap,
    normalMap: vrindavanTextures?.sandstoneNormal,
    normalScale: [0.65, 0.65],
    roughnessMap: vrindavanTextures?.sandstoneRoughness,
    roughness: 0.64,
  };

  const carvedSandstoneProps = {
    color: '#ead4b4',
    map: vrindavanTextures?.sandstoneMap,
    normalMap: vrindavanTextures?.carvedReliefNormal,
    normalScale: [0.78, 0.78],
    roughnessMap: vrindavanTextures?.sandstoneRoughness,
    roughness: 0.56,
  };

  const goldTrimProps = {
    color: '#e5b856',
    normalMap: dreamTextures?.goldNormal,
    normalScale: [0.4, 0.4],
    roughnessMap: dreamTextures?.goldRoughness,
    metalness: 0.86,
    roughness: 0.24,
  };

  return (
    <group>
      {/* 1. Inlaid Continuous Sandstone Courtyard Promenade (`z = -24.5..-40.8`) */}
      <mesh position={[0, -1.67, -32.8]}>
        <boxGeometry args={[3.68, 0.18, 16.6]} />
        <meshStandardMaterial color="#b9a487" roughness={0.86} />
      </mesh>
      {pavers.map((pv, idx) => (
        <mesh key={idx} position={pv.pos}>
          <boxGeometry args={pv.size} />
          <meshStandardMaterial
            color={pv.col}
            map={vrindavanTextures?.sandstoneMap}
            normalMap={vrindavanTextures?.sandstoneNormal}
            normalScale={[0.52, 0.52]}
            roughness={0.72}
          />
        </mesh>
      ))}
      {[-1.76, 1.76].map((cx) => (
        <mesh key={cx} position={[cx, -1.58, -32.8]}>
          <boxGeometry args={[0.24, 0.24, 16.6]} />
          <meshStandardMaterial {...carvedSandstoneProps} />
        </mesh>
      ))}

      <StoneGardenUrn position={[-2.12, -1.64, -34.2]} sandstoneMatProps={carvedSandstoneProps} />
      <StoneGardenUrn position={[2.12, -1.64, -34.2]} sandstoneMatProps={carvedSandstoneProps} />
      <StoneGardenUrn position={[-2.12, -1.64, -37.8]} sandstoneMatProps={carvedSandstoneProps} />
      <StoneGardenUrn position={[2.12, -1.64, -37.8]} sandstoneMatProps={carvedSandstoneProps} />

      <DeepaStambha
        position={[-2.5, -1.64, -40.55]}
        goldNormal={dreamTextures?.goldNormal}
        goldRoughness={dreamTextures?.goldRoughness}
      />
      <DeepaStambha
        position={[2.5, -1.64, -40.55]}
        goldNormal={dreamTextures?.goldNormal}
        goldRoughness={dreamTextures?.goldRoughness}
      />

      {/* 2. Grounded Sandstone Temple Terrace, Wide Steps & Balustrades (`floorY = -1.27`) */}
      {[0, 1, 2, 3].map((step) => (
        <mesh key={step} position={[0, -1.6 + step * 0.11, -40.75 - step * 0.48]}>
          <boxGeometry args={[4.5 - step * 0.16, 0.16, 0.62]} />
          <meshStandardMaterial {...sandstoneMatProps} />
        </mesh>
      ))}
      {[-2.3, 2.3].map((sx) => (
        <mesh key={sx} position={[sx, -1.42, -41.35]}>
          <boxGeometry args={[0.36, 0.56, 1.95]} />
          <meshStandardMaterial {...carvedSandstoneProps} />
        </mesh>
      ))}

      {/* Rectangular Jagati Foundation anchored firmly into earth (`y = -1.96..-1.27`) */}
      <mesh position={[0, -1.64, -48.0]}>
        <boxGeometry args={[11.8, 0.64, 12.6]} />
        <meshStandardMaterial {...carvedSandstoneProps} />
      </mesh>
      <mesh position={[0, -1.36, -47.9]}>
        <boxGeometry args={[10.8, 0.18, 11.4]} />
        <meshStandardMaterial {...sandstoneMatProps} />
      </mesh>
      <mesh position={[0, -1.275, -42.22]}>
        <boxGeometry args={[10.84, 0.045, 0.08]} />
        <meshStandardMaterial {...goldTrimProps} />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 3.8, -0.96, -42.32]}>
            <boxGeometry args={[2.95, 0.62, 0.24]} />
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
          <mesh position={[side * 3.8, -0.62, -42.32]}>
            <boxGeometry args={[3.06, 0.1, 0.34]} />
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
          <mesh position={[side * 5.25, -0.96, -47.9]}>
            <boxGeometry args={[0.24, 0.62, 11.1]} />
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
          <mesh position={[side * 5.25, -0.62, -47.9]}>
            <boxGeometry args={[0.34, 0.1, 11.25]} />
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
        </group>
      ))}

      {/* Royal-Blue & Gold Sanctum Floor Medallion (`floorY = -1.27`) */}
      <mesh position={[0, -1.264, -46.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.64, 36]} />
        <meshStandardMaterial
          {...carvedSandstoneProps}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
      <mesh position={[0, -1.263, -46.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.64, 2.38, 36]} />
        <meshStandardMaterial
          map={vrindavanTextures?.royalInlayMap}
          roughness={0.34}
          metalness={0.22}
          polygonOffset
          polygonOffsetFactor={-2}
          polygonOffsetUnits={-2}
        />
      </mesh>
      <mesh position={[0, -1.261, -46.8]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.38, 0.045, 8, 42]} />
        <meshStandardMaterial {...goldTrimProps} />
      </mesh>

      {/* 3. Four Fluted Carved Sandstone Mandap Pillars */}
      {[
        [-4.15, -45.0],
        [4.15, -45.0],
        [-3.95, -50.2],
        [3.95, -50.2],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, -1.27, pz]}>
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.92, 0.34, 0.92]} />
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
          <mesh geometry={pillarShaftGeo} position={[0, 0.34, 0]}>
            <meshStandardMaterial {...sandstoneMatProps} />
          </mesh>
          <mesh position={[0, 3.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.35, 0.028, 8, 22]} />
            <meshStandardMaterial {...goldTrimProps} />
          </mesh>
          <mesh position={[0, 5.25, 0]}>
            <boxGeometry args={[1.08, 0.26, 1.08]} />
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
        </group>
      ))}

      {/* 4. Carved Scalloped Front & Side Torana Arches */}
      <group position={[0, 2.7, -45.0]}>
        <mesh geometry={frontArchGeo}>
          <meshStandardMaterial {...carvedSandstoneProps} />
        </mesh>
        <mesh position={[0, 1.86, 0]}>
          <boxGeometry args={[8.7, 0.09, 0.4]} />
          <meshStandardMaterial {...goldTrimProps} />
        </mesh>
      </group>

      {[-4.05, 4.05].map((sx, idx) => (
        <group key={idx} position={[sx, 2.8, -47.6]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={sideArchGeo}>
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
        </group>
      ))}

      {/* 5. Sculpted Eaves, Entablature, Proportional Ivory Marble Chhatri Dome & Kalash */}
      <group position={[0, 4.44, -47.6]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[9.8, 0.4, 7.4]} />
          <meshStandardMaterial {...carvedSandstoneProps} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[5.05, 6.0, 0.22, 16]} />
          <meshStandardMaterial {...sandstoneMatProps} />
        </mesh>
        <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.82, 0.042, 8, 36]} />
          <meshStandardMaterial {...goldTrimProps} />
        </mesh>
        <mesh geometry={chhatriDomeGeo} position={[0, 0.48, 0]}>
          <meshStandardMaterial
            color="#faf1e4"
            map={dreamTextures?.marbleMap}
            normalMap={dreamTextures?.marbleNormal}
            normalScale={[0.42, 0.42]}
            roughnessMap={dreamTextures?.marbleRoughness}
            roughness={0.34}
          />
        </mesh>
        <mesh position={[0, 2.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.48, 0.07, 8, 24]} />
          <meshStandardMaterial {...goldTrimProps} />
        </mesh>
        <mesh geometry={kalashGeo} position={[0, 2.52, 0]}>
          <meshStandardMaterial {...goldTrimProps} />
        </mesh>
      </group>

      {/* 6. Subtle Corner Flower Garlands, Hanging Sanctuary Lamps & Bells */}
      <DelicateCornerGarland start={[-4.0, 4.05, -44.85]} end={[-1.85, 4.25, -44.85]} sag={0.3} count={8} />
      <DelicateCornerGarland start={[1.85, 4.25, -44.85]} end={[4.0, 4.05, -44.85]} sag={0.3} count={8} />

      <TempleBrassBell
        position={[-3.2, 3.55, -45.0]}
        goldNormal={dreamTextures?.goldNormal}
        goldRoughness={dreamTextures?.goldRoughness}
      />
      <TempleBrassBell
        position={[3.2, 3.55, -45.0]}
        goldNormal={dreamTextures?.goldNormal}
        goldRoughness={dreamTextures?.goldRoughness}
      />

      <HangingSanctuaryLamp
        position={[-3.7, 4.05, -44.45]}
        goldNormal={dreamTextures?.goldNormal}
        goldRoughness={dreamTextures?.goldRoughness}
      />
      <HangingSanctuaryLamp
        position={[3.7, 4.05, -44.45]}
        goldNormal={dreamTextures?.goldNormal}
        goldRoughness={dreamTextures?.goldRoughness}
      />

      {/* 7. Rear Stepped Sandstone Yamuna Ghats Descending Into Meandering River (`z = -53.8..-57.2`) */}
      {[0, 1, 2, 3].map((step) => (
        <mesh key={step} position={[0, -1.44 - step * 0.24, -54.0 - step * 0.9]}>
          <boxGeometry args={[12.4 + step * 1.3, 0.28, 1.02]} />
          <meshStandardMaterial {...sandstoneMatProps} />
        </mesh>
      ))}

      {/* Twin Riverside Ghat Chhatri Kiosks Framing Yamuna Descent */}
      {[-5.9, 5.9].map((gx, idx) => (
        <group key={idx} position={[gx, -1.27, -53.8]}>
          <mesh position={[0, 0.2, 0]}>
            <boxGeometry args={[1.55, 0.4, 1.55]} />
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
          {[
            [-0.55, -0.55],
            [0.55, -0.55],
            [-0.55, 0.55],
            [0.55, 0.55],
          ].map(([cx, cz], pIdx) => (
            <mesh key={pIdx} position={[cx, 1.3, cz]}>
              <cylinderGeometry args={[0.072, 0.09, 1.85, 8]} />
              <meshStandardMaterial {...sandstoneMatProps} />
            </mesh>
          ))}
          <mesh position={[0, 2.28, 0]}>
            <boxGeometry args={[1.65, 0.16, 1.65]} />
            <meshStandardMaterial {...carvedSandstoneProps} />
          </mesh>
          <mesh geometry={chhatriDomeGeo} position={[0, 2.36, 0]} scale={[0.21, 0.42, 0.21]}>
            <meshStandardMaterial color="#faf1e4" map={dreamTextures?.marbleMap} roughness={0.36} />
          </mesh>
          <mesh geometry={kalashGeo} position={[0, 3.22, 0]} scale={0.28}>
            <meshStandardMaterial {...goldTrimProps} />
          </mesh>
        </group>
      ))}

      {/* 8. Far Yamuna Bank Heritage Temple & Ghat Towers Grounded Along Far Bank (`z = yamunaZ - 9.0`) */}
      {[
        { x: 13.5, zOff: -9.0, scale: 1.08 },
        { x: -14.2, zOff: -9.2, scale: 0.98 },
      ].map((item, tIdx) => {
        const bz = getYamunaCenterZ(item.x) + item.zOff;
        const by = getVrindavanTerrainY(item.x, bz) - 0.36;
        return (
          <group key={tIdx} position={[item.x, by, bz]} scale={item.scale}>
            {[0, 1, 2, 3, 4].map((gs) => (
              <mesh key={gs} position={[0, -0.45 + gs * 0.24, 2.3 - gs * 0.48]}>
                <boxGeometry args={[8.4, 0.32, 0.72]} />
                <meshStandardMaterial {...sandstoneMatProps} />
              </mesh>
            ))}
            <mesh position={[0, 1.35, 0]}>
              <boxGeometry args={[7.2, 4.0, 3.3]} />
              <meshStandardMaterial {...sandstoneMatProps} />
            </mesh>
            <mesh position={[0, 3.45, 0]}>
              <boxGeometry args={[7.7, 0.22, 3.7]} />
              <meshStandardMaterial {...carvedSandstoneProps} />
            </mesh>
            {[
              [-1.95, 3.56, 0.25, 0.65],
              [0.0, 3.56, 0.36, 1.05],
              [1.95, 3.56, 0.25, 0.65],
            ].map(([dx, dy, radSc, hSc], dIdx) => (
              <group key={dIdx} position={[dx, dy, 0]}>
                <mesh geometry={chhatriDomeGeo} scale={[radSc, hSc, radSc]}>
                  <meshStandardMaterial color="#faf1e4" map={dreamTextures?.marbleMap} roughness={0.4} />
                </mesh>
                <mesh geometry={kalashGeo} position={[0, 2.05 * hSc, 0]} scale={0.34 + radSc * 0.35}>
                  <meshStandardMaterial {...goldTrimProps} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}
