import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { CelestialSkyShader } from './shaders/dreamShaders';
import { useThreeDispose } from './utils/useThreeDispose';
import { PetalField3D } from './components/DreamFlora';
import Scene01Portal from './scenes/Scene01Portal';
import Scene02Vrindavan from './scenes/Scene02Vrindavan';
import Scene03Dreamland from './scenes/Scene03Dreamland';
import Scene04Birthday from './scenes/Scene04Birthday';
import Scene05Letter from './scenes/Scene05Letter';
import Scene06Finale from './scenes/Scene06Finale';

const CAMERA_POINTS = [
  new THREE.Vector3(0, 1.4, 15.5), // Portal front
  new THREE.Vector3(0, 1.2, 6.2), // Portal threshold
  new THREE.Vector3(0, 1.5, -17.0), // Entering Vrindavan sandstone promenade
  new THREE.Vector3(0, 1.55, -32.6), // Vrindavan hero framing walkway, lotus pools, temple mandap & complete Krishna
  new THREE.Vector3(0, 1.75, -38.8), // Closer devotional view past lamps & peacocks
  new THREE.Vector3(0, 2.2, -59.5), // Crossing Yamuna River into Our Story Garden
  new THREE.Vector3(0, 1.75, -76.0), // Our Story Garden entry
  new THREE.Vector3(-0.6, 1.85, -92.0), // Garden Colonnade walk 1
  new THREE.Vector3(0.6, 1.7, -109.0), // Garden Colonnade walk 2
  new THREE.Vector3(-0.5, 1.8, -126.0), // Garden Colonnade walk 3
  new THREE.Vector3(0.5, 1.85, -142.0), // Garden Colonnade walk 4
  new THREE.Vector3(0, 1.7, -156.0), // Approaching Birthday Garden
  new THREE.Vector3(0, 2.0, -167.4), // Birthday Cake
  new THREE.Vector3(0, 1.5, -193.6), // Floating Letter
  new THREE.Vector3(0, 5.2, -217.5), // Grand Finale Panorama
];

const LOOKAT_POINTS = [
  new THREE.Vector3(0, 1.1, 0),
  new THREE.Vector3(0, 1.1, -4),
  new THREE.Vector3(0, 1.5, -46.8),
  new THREE.Vector3(0, 1.65, -46.8),
  new THREE.Vector3(0, 1.55, -52.0),
  new THREE.Vector3(0, 1.2, -88.0),
  new THREE.Vector3(0, 1.25, -94.0),
  new THREE.Vector3(0.2, 1.35, -110.0),
  new THREE.Vector3(-0.2, 1.25, -126.0),
  new THREE.Vector3(0.2, 1.3, -142.0),
  new THREE.Vector3(0, 1.3, -158.0),
  new THREE.Vector3(0, 0.45, -172.0),
  new THREE.Vector3(0, 0.25, -176.0),
  new THREE.Vector3(0, 0.55, -202.0),
  new THREE.Vector3(0, 3.2, -242.0),
];

const SPLINE_ANCHORS = [
  [0.0, 0.0],
  [0.02, 0.015],
  [0.08, 1 / 14],
  [0.14, 2 / 14],
  [0.24, 3 / 14],
  [0.29, 4 / 14],
  [0.34, 5.6 / 14],
  [0.48, 8 / 14],
  [0.62, 11 / 14],
  [0.7, 12 / 14],
  [0.77, 12.5 / 14],
  [0.83, 13 / 14],
  [0.89, 13.5 / 14],
  [0.96, 1.0],
  [1.0, 1.0],
];

// Monotonic piecewise mapping that pins every chapter (Portal, Vrindavan, Our Story,
// Birthday Cake, Letter, Finale) to the exact camera + lookAt spline control point.
function mapScrollToSplineT(p) {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  for (let i = 0; i < SPLINE_ANCHORS.length - 1; i += 1) {
    const [p0, t0] = SPLINE_ANCHORS[i];
    const [p1, t1] = SPLINE_ANCHORS[i + 1];
    if (clamped >= p0 && clamped <= p1) {
      const span = Math.max(0.0001, p1 - p0);
      const u = THREE.MathUtils.clamp((clamped - p0) / span, 0, 1);
      const smooth = u * u * (3 - 2 * u);
      return THREE.MathUtils.lerp(t0, t1, smooth);
    }
  }
  return clamped;
}

const SKY_KEYFRAMES = [
  { p: 0.0, top: '#4a75ba', mid: '#97bee8', horizon: '#fce9c8', fog: '#dbe6f4' },
  { p: 0.14, top: '#255094', mid: '#6f9cd6', horizon: '#f7daa6', fog: '#cddaea' },
  { p: 0.24, top: '#234c8f', mid: '#729fd8', horizon: '#f8dcb0', fog: '#d2deed' },
  { p: 0.32, top: '#2f5d9f', mid: '#7fa9dd', horizon: '#f6d8b4', fog: '#d6e0ee' },
  { p: 0.48, top: '#3c68ad', mid: '#8cb3e2', horizon: '#fae2c0', fog: '#dde5f1' },
  { p: 0.7, top: '#6d77c8', mid: '#c4b8ea', horizon: '#fde9d4', fog: '#eae2f3' },
  { p: 0.83, top: '#5362ad', mid: '#9f9fdc', horizon: '#fae2cf', fog: '#e3def1' },
  { p: 1.0, top: '#2a3d7e', mid: '#6b72b8', horizon: '#f9d7a8', fog: '#d4cde8' },
];

const _lerpTargetColor = new THREE.Color();

function sampleSkyPalette(progress, targetTop, targetMid, targetHorizon, targetFog) {
  let prev = SKY_KEYFRAMES[0];
  let next = SKY_KEYFRAMES[SKY_KEYFRAMES.length - 1];
  for (let i = 0; i < SKY_KEYFRAMES.length - 1; i += 1) {
    if (progress >= SKY_KEYFRAMES[i].p && progress <= SKY_KEYFRAMES[i + 1].p) {
      prev = SKY_KEYFRAMES[i];
      next = SKY_KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, next.p - prev.p);
  const alpha = THREE.MathUtils.clamp((progress - prev.p) / span, 0, 1);

  targetTop.set(prev.top).lerp(_lerpTargetColor.set(next.top), alpha);
  targetMid.set(prev.mid).lerp(_lerpTargetColor.set(next.mid), alpha);
  targetHorizon.set(prev.horizon).lerp(_lerpTargetColor.set(next.horizon), alpha);
  targetFog.set(prev.fog).lerp(_lerpTargetColor.set(next.fog), alpha);
}

/**
 * Core R3F Scene Controller using demand-based rendering + smart invalidation:
 * - Renders smoothly at 60 FPS during active scroll, camera damping, or fireworks
 * - Drops cleanly to low-power ambient updates at rest and 0 FPS when hidden/offscreen
 */
function DreamWorldRig({
  scrollProgressRef,
  portalOpenRef,
  mouseRef,
  candlesBlown,
  onBlowCandles,
  cakeCut,
  onCutCake,
  letterOpen,
  onToggleLetter,
  onEnterClick,
  onFireworkBurst,
  onActiveZoneChange,
  onDreamlandRealmChange,
  isRenderingActive,
  lowPowerMode,
}) {
  const { camera, scene, size, gl, invalidate } = useThree();
  const initialProgress = THREE.MathUtils.clamp(
    Number.isFinite(scrollProgressRef.current) ? scrollProgressRef.current : 0,
    0,
    1
  );
  const smoothedProgressRef = useRef(initialProgress);
  const smoothedLookProgressRef = useRef(initialProgress);
  const smoothedMouseRef = useRef({ x: 0, y: 0 });
  const lastZoneRef = useRef('portal');
  const lastRealmRef = useRef(0);
  const skyMeshRef = useRef();
  const compiledRef = useRef(false);
  const transitionUntilRef = useRef(0);

  const s1Ref = useRef();
  const s2Ref = useRef();
  const s3Ref = useRef();
  const s4Ref = useRef();
  const s5Ref = useRef();
  const s6Ref = useRef();

  const camCurve = useMemo(() => new THREE.CatmullRomCurve3(CAMERA_POINTS, false, 'catmullrom', 0.4), []);
  const lookCurve = useMemo(() => new THREE.CatmullRomCurve3(LOOKAT_POINTS, false, 'catmullrom', 0.4), []);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpTop = useMemo(() => new THREE.Color(), []);
  const tmpMid = useMemo(() => new THREE.Color(), []);
  const tmpHorizon = useMemo(() => new THREE.Color(), []);
  const tmpFog = useMemo(() => new THREE.Color(), []);

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.clone(CelestialSkyShader.uniforms),
        vertexShader: CelestialSkyShader.vertexShader,
        fragmentShader: CelestialSkyShader.fragmentShader,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    []
  );

  useThreeDispose(skyMat);

  useEffect(() => {
    if (compiledRef.current || !gl || !scene || !camera) return;
    compiledRef.current = true;
    const refs = [s1Ref, s2Ref, s3Ref, s4Ref, s5Ref, s6Ref];
    refs.forEach((r) => {
      if (r.current) r.current.visible = true;
    });
    if (typeof gl.compileAsync === 'function') {
      gl.compileAsync(scene, camera)
        .then(() => invalidate())
        .catch(() => invalidate());
    } else {
      invalidate();
    }
  }, [gl, scene, camera, invalidate]);

  // Wake R3F immediately on scroll, pointer, or state changes
  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });
    return () => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('resize', wake);
    };
  }, [invalidate]);

  useEffect(() => {
    transitionUntilRef.current = performance.now() + 3800;
    invalidate();
  }, [candlesBlown, cakeCut, letterOpen, invalidate]);

  // Gentle ambient idle heartbeat (~18 FPS) only while page/viewport is visible
  useEffect(() => {
    if (!isRenderingActive) return undefined;
    const intervalMs = lowPowerMode ? 80 : 55;
    const id = window.setInterval(() => {
      invalidate();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isRenderingActive, lowPowerMode, invalidate]);

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 0.58) camera.fov = 66;
    else if (aspect < 0.78) camera.fov = 62;
    else if (aspect < 1.05) camera.fov = 52;
    else camera.fov = 46;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  useFrame(({ clock }, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    const dt = Math.min(Math.max(delta, 0.001), 0.045);
    const rawTarget = Number.isFinite(scrollProgressRef.current) ? scrollProgressRef.current : 0;
    const targetP = THREE.MathUtils.clamp(rawTarget, 0, 1);

    const smoothFactor = 1 - Math.exp(-dt * 9.5);
    smoothedProgressRef.current = THREE.MathUtils.lerp(
      smoothedProgressRef.current,
      targetP,
      smoothFactor
    );
    smoothedLookProgressRef.current = THREE.MathUtils.lerp(
      smoothedLookProgressRef.current,
      smoothedProgressRef.current,
      1 - Math.exp(-dt * 12.5)
    );
    const p = THREE.MathUtils.clamp(smoothedProgressRef.current, 0, 1);
    const pLook = THREE.MathUtils.clamp(smoothedLookProgressRef.current, 0, 1);
    const tCam = mapScrollToSplineT(p);
    const tLook = mapScrollToSplineT(pLook);

    const mouseFactor = 1 - Math.exp(-dt * 6.5);
    smoothedMouseRef.current.x = THREE.MathUtils.lerp(
      smoothedMouseRef.current.x,
      mouseRef.current.x,
      mouseFactor
    );
    smoothedMouseRef.current.y = THREE.MathUtils.lerp(
      smoothedMouseRef.current.y,
      mouseRef.current.y,
      mouseFactor
    );

    const targetOpen = p > 0.05 ? Math.min(1, (p - 0.05) / 0.08) : portalOpenRef.current;
    portalOpenRef.current = THREE.MathUtils.lerp(portalOpenRef.current, targetOpen, 1 - Math.exp(-dt * 4.5));

    camCurve.getPoint(tCam, tmpPos);
    lookCurve.getPoint(tLook, tmpLook);

    tmpPos.x += smoothedMouseRef.current.x * 0.48;
    tmpPos.y += smoothedMouseRef.current.y * 0.28;

    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);

    if (skyMeshRef.current) {
      skyMeshRef.current.position.copy(camera.position);
    }

    skyMat.uniforms.uTime.value = clock.elapsedTime;
    sampleSkyPalette(p, tmpTop, tmpMid, tmpHorizon, tmpFog);
    skyMat.uniforms.uTopColor.value.copy(tmpTop);
    skyMat.uniforms.uMidColor.value.copy(tmpMid);
    skyMat.uniforms.uHorizonColor.value.copy(tmpHorizon);
    if (scene.background?.isColor) {
      scene.background.copy(tmpMid);
    }

    if (scene.fog) {
      const fogDelta = (p - 0.23) / 0.09;
      const vrindavanFogWeight = p > 0.12 && p < 0.36 ? Math.exp(-(fogDelta * fogDelta)) : 0;
      scene.fog.color.copy(tmpFog);
      scene.fog.near = THREE.MathUtils.lerp(24, 34, vrindavanFogWeight);
      scene.fog.far = THREE.MathUtils.lerp(98, 96, vrindavanFogWeight);
    }

    let zone = 'portal';
    if (p >= 0.89) zone = 'finale';
    else if (p >= 0.77) zone = 'letter';
    else if (p >= 0.62) zone = 'birthday';
    else if (p >= 0.34) zone = 'dreamland';
    else if (p >= 0.14) zone = 'vrindavan';

    if (zone !== lastZoneRef.current) {
      lastZoneRef.current = zone;
      onActiveZoneChange?.(zone);
    }

    if (zone === 'dreamland') {
      const localP = (p - 0.34) / (0.62 - 0.34);
      const realmIdx = Math.min(5, Math.max(0, Math.floor(localP * 6)));
      if (realmIdx !== lastRealmRef.current) {
        lastRealmRef.current = realmIdx;
        onDreamlandRealmChange?.(realmIdx);
      }
    }

    // Strict visibility isolation ensures only adjacent world sections render
    if (s1Ref.current) s1Ref.current.visible = p < 0.19;
    if (s2Ref.current) s2Ref.current.visible = p >= 0.08 && p < 0.37;
    if (s3Ref.current) s3Ref.current.visible = p >= 0.325 && p < 0.66;
    if (s4Ref.current) s4Ref.current.visible = p >= 0.57 && p < 0.84;
    if (s5Ref.current) s5Ref.current.visible = p >= 0.72 && p < 0.94;
    if (s6Ref.current) s6Ref.current.visible = p >= 0.83;

    // Request next 60 FPS frame immediately while camera, mouse, fireworks, or interactive transitions are active
    const isMoving =
      Math.abs(smoothedProgressRef.current - targetP) > 0.00035 ||
      Math.abs(smoothedLookProgressRef.current - smoothedProgressRef.current) > 0.00035 ||
      Math.abs(smoothedMouseRef.current.x - mouseRef.current.x) > 0.003 ||
      Math.abs(smoothedMouseRef.current.y - mouseRef.current.y) > 0.003 ||
      performance.now() < transitionUntilRef.current ||
      p >= 0.84;
    if (isMoving) {
      invalidate();
    }
  });

  return (
    <>
      <color attach="background" args={['#97bee8']} />
      <fog attach="fog" args={['#dbe6f4', 24, 98]} />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#fff4db"
          scale={[30, 12, 1]}
          position={[0, 15, -10]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.9}
          color="#ffebc2"
          scale={8}
          position={[14, 12, 8]}
        />
        <Lightformer
          form="rect"
          intensity={1.0}
          color="#d9e7fb"
          scale={[24, 10, 1]}
          position={[16, 4, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Clean Golden-Hour Key + Sky/Green Earth Fill (no expensive shadow passes) */}
      <ambientLight intensity={0.62} color="#fffaf2" />
      <hemisphereLight args={['#dceaff', '#b4c9a8', 0.72]} />
      <directionalLight position={[18, 26, 16]} intensity={1.28} color="#ffefc9" />

      <mesh ref={skyMeshRef} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[145, 22, 16]} />
        <primitive object={skyMat} attach="material" />
      </mesh>

      <PetalField3D count={lowPowerMode ? 36 : 64} />

      <group ref={s1Ref}>
        <Scene01Portal portalOpenRef={portalOpenRef} onEnterClick={onEnterClick} />
      </group>
      <group ref={s2Ref}>
        <Scene02Vrindavan lowPowerMode={lowPowerMode} />
      </group>
      <group ref={s3Ref}>
        <Scene03Dreamland />
      </group>
      <group ref={s4Ref}>
        <Scene04Birthday
          candlesBlown={candlesBlown}
          onBlowCandles={onBlowCandles}
          cakeCut={cakeCut}
          onCutCake={onCutCake}
        />
      </group>
      <group ref={s5Ref}>
        <Scene05Letter letterOpen={letterOpen} onToggleLetter={onToggleLetter} />
      </group>
      <group ref={s6Ref}>
        <Scene06Finale
          scrollProgressRef={scrollProgressRef}
          onFireworkBurst={onFireworkBurst}
        />
      </group>
    </>
  );
}

function DreamWorldCanvas({
  scrollProgressRef,
  portalOpenRef,
  mouseRef,
  candlesBlown,
  onBlowCandles,
  cakeCut,
  onCutCake,
  letterOpen,
  onToggleLetter,
  onEnterClick,
  onFireworkBurst,
  onActiveZoneChange,
  onDreamlandRealmChange,
  onCanvasReady,
  onWebGLContextLost,
  onWebGLContextRestored,
  lowPowerMode,
}) {
  const shellRef = useRef(null);
  const cleanupListenersRef = useRef(null);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden
  );
  const [viewportVisible, setViewportVisible] = useState(true);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    let observer = null;
    if (shellRef.current && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          setViewportVisible(Boolean(entry?.isIntersecting ?? true));
        },
        { threshold: 0.01 }
      );
      observer.observe(shellRef.current);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
      cleanupListenersRef.current?.();
      cleanupListenersRef.current = null;
    };
  }, []);

  const isRenderingActive = tabVisible && viewportVisible;

  return (
    <div ref={shellRef} className="dream-canvas-shell">
      <Canvas
        frameloop={isRenderingActive ? 'demand' : 'never'}
        shadows={false}
        dpr={lowPowerMode ? [1, 1.1] : [1, 1.35]}
        camera={{ fov: 46, near: 0.1, far: 250, position: [0, 1.4, 15.5] }}
        gl={{
          antialias: !lowPowerMode,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onCreated={({ gl }) => {
          cleanupListenersRef.current?.();
          const canvas = gl?.domElement;
          if (canvas) {
            const handleLost = (event) => {
              event.preventDefault();
              console.error('WebGL context lost in DreamWorldCanvas');
              onWebGLContextLost?.();
            };
            const handleRestored = () => {
              onWebGLContextRestored?.();
            };
            canvas.addEventListener('webglcontextlost', handleLost, false);
            canvas.addEventListener('webglcontextrestored', handleRestored, false);
            cleanupListenersRef.current = () => {
              canvas.removeEventListener('webglcontextlost', handleLost, false);
              canvas.removeEventListener('webglcontextrestored', handleRestored, false);
            };
          }
          onCanvasReady?.();
        }}
      >
        <Suspense fallback={null}>
          <DreamWorldRig
            scrollProgressRef={scrollProgressRef}
            portalOpenRef={portalOpenRef}
            mouseRef={mouseRef}
            candlesBlown={candlesBlown}
            onBlowCandles={onBlowCandles}
            cakeCut={cakeCut}
            onCutCake={onCutCake}
            letterOpen={letterOpen}
            onToggleLetter={onToggleLetter}
            onEnterClick={onEnterClick}
            onFireworkBurst={onFireworkBurst}
            onActiveZoneChange={onActiveZoneChange}
            onDreamlandRealmChange={onDreamlandRealmChange}
            isRenderingActive={isRenderingActive}
            lowPowerMode={lowPowerMode}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default React.memo(DreamWorldCanvas);
