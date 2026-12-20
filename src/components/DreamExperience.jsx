import React, { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DREAM_CONFIG } from '../data/dreamContent';
import { dreamAudio } from '../audio/DreamAudioEngine';
import CustomCursor from './CustomCursor';
import DreamHUD from './DreamHUD';
import LoadingDream from './LoadingDream';
// Preserved 2D Fantasy Dreamland fallback components for devices without WebGL
import Navbar from './Navbar';
import Hero from './Hero';
import KrishnaSection from './KrishnaSection';
import StorySection from './StorySection';
import BirthdaySection from './BirthdaySection';
import LetterSection from './LetterSection';
import Finale from './Finale';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const DreamWorldCanvas = lazy(() => import('../three/DreamWorldCanvas'));

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const CHAPTER_ROUTE_MAP = {
  portal: { progress: 0.02, fallbackId: 'hero' },
  hero: { progress: 0.02, fallbackId: 'hero' },
  vrindavan: { progress: 0.24, fallbackId: 'krishna' },
  krishna: { progress: 0.24, fallbackId: 'krishna' },
  dreamland: { progress: 0.48, fallbackId: 'story' },
  story: { progress: 0.48, fallbackId: 'story' },
  'our-story': { progress: 0.48, fallbackId: 'story' },
  birthday: { progress: 0.7, fallbackId: 'birthday' },
  letter: { progress: 0.83, fallbackId: 'letter' },
  sirius: { progress: 0.96, fallbackId: 'finale' },
  finale: { progress: 0.96, fallbackId: 'finale' },
};

function resolveInitialRoute() {
  if (typeof window === 'undefined') return null;
  const hashSlug = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  return CHAPTER_ROUTE_MAP[hashSlug] || CHAPTER_ROUTE_MAP[pathSlug] || null;
}

function Fallback2DExperience() {
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const route = resolveInitialRoute();
    if (route?.fallbackId) {
      const target = document.getElementById(route.fallbackId);
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
      }
    }
    return () => dreamAudio.dispose();
  }, []);

  const handleToggleSound = useCallback(async () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    await dreamAudio.setMuted(nextMuted, DREAM_CONFIG.audio.ambientSrc);
  }, [isMuted]);

  return (
    <div className="dream-app">
      <Navbar isMuted={isMuted} onToggleSound={handleToggleSound} />
      <main className="dream-main">
        <Hero isMuted={isMuted} onToggleSound={handleToggleSound} />
        <KrishnaSection />
        <StorySection />
        <BirthdaySection onAudioUnmuted={() => setIsMuted(false)} />
        <LetterSection />
        <Finale />
      </main>
    </div>
  );
}

export default function DreamExperience() {
  const [webglSupported] = useState(() => supportsWebGL());
  const [webglFailed, setWebglFailed] = useState(false);
  const [lowPowerMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    const isSmall = window.innerWidth < 768;
    const lowCores = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
    return isSmall || lowCores;
  });

  const [loaderProgress, setLoaderProgress] = useState(14);
  const [canvasReady, setCanvasReady] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState(true);

  const [activeZone, setActiveZone] = useState('portal');
  const [dreamlandRealmIdx, setDreamlandRealmIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [cakeCut, setCakeCut] = useState(false);
  const [melodyPlaying, setMelodyPlaying] = useState(false);
  const [melodyLineIdx, setMelodyLineIdx] = useState(-1);
  const [letterOpen, setLetterOpen] = useState(false);
  const [lightTransitionActive, setLightTransitionActive] = useState(false);

  // Microphone breath detection state
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [micLevel, setMicLevel] = useState(0);
  const micResourcesRef = useRef({ stream: null, ctx: null, raf: 0, lastUiTick: 0 });

  const scrollTrackRef = useRef(null);
  const scrollProgressRef = useRef(0);
  const scrollTweenRef = useRef(null);
  const lastProgrammaticYRef = useRef(null);
  const portalOpenRef = useRef(0);
  const mouseRef = useRef({ x: 0, y: 0 });
  const lastFireworkSoundRef = useRef(0);
  const blessingPlayedRef = useRef(false);
  const transitionTimerRef = useRef(0);
  const navTimerRef = useRef(0);
  const contextLossTimerRef = useRef(0);
  const lastAudioProgressRef = useRef(-1);

  const handleCanvasReady = useCallback(() => {
    setCanvasReady(true);
  }, []);

  const handleWebGLContextLost = useCallback(() => {
    clearTimeout(contextLossTimerRef.current);
    contextLossTimerRef.current = window.setTimeout(() => {
      setWebglFailed(true);
    }, 1500);
  }, []);

  const handleWebGLContextRestored = useCallback(() => {
    clearTimeout(contextLossTimerRef.current);
    setWebglFailed(false);
  }, []);

  // Smooth loading progress up to 100% once WebGL scene mounts (with safety fallback timeout)
  useEffect(() => {
    if (!webglSupported) {
      setLoaderVisible(false);
      return undefined;
    }

    const timer = setInterval(() => {
      setLoaderProgress((prev) => {
        if (canvasReady) return Math.min(100, prev + 24);
        return Math.min(86, prev + 9);
      });
    }, 80);

    const safetyTimer = setTimeout(() => {
      setCanvasReady(true);
    }, 6000);

    return () => {
      clearInterval(timer);
      clearTimeout(safetyTimer);
    };
  }, [canvasReady, webglSupported]);

  useEffect(() => {
    if (canvasReady && loaderProgress >= 100) {
      const doneTimer = setTimeout(() => setLoaderVisible(false), 320);
      return () => clearTimeout(doneTimer);
    }
    return undefined;
  }, [canvasReady, loaderProgress]);

  // GSAP ScrollTrigger driving continuous 3D camera journey progress (0 -> 1)
  useEffect(() => {
    if (!webglSupported || !scrollTrackRef.current) return undefined;

    const trigger = ScrollTrigger.create({
      trigger: scrollTrackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const nextP = Number.isFinite(self.progress) ? self.progress : 0;
        scrollProgressRef.current = nextP;
        if (Math.abs(nextP - lastAudioProgressRef.current) > 0.015) {
          lastAudioProgressRef.current = nextP;
          dreamAudio.updateEnvironmentMix(nextP);
        }
      },
    });

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    window.addEventListener('resize', onResize);

    const initialRoute = resolveInitialRoute();
    if (initialRoute) {
      requestAnimationFrame(() => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (maxScroll > 0) {
          scrollProgressRef.current = initialRoute.progress;
          window.scrollTo({ top: initialRoute.progress * maxScroll, behavior: 'instant' });
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      clearTimeout(resizeTimer);
      trigger.kill();
      window.removeEventListener('resize', onResize);
    };
  }, [webglSupported]);

  // Subtle mouse / touch parallax normalized [-1, 1]
  useEffect(() => {
    const onPointerMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const stopMicListening = useCallback(() => {
    const { stream, ctx, raf } = micResourcesRef.current;
    if (raf) cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach((track) => track.stop());
    if (ctx) ctx.close().catch(() => {});
    micResourcesRef.current = { stream: null, ctx: null, raf: 0, lastUiTick: 0 };
    setMicActive(false);
    setMicLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(transitionTimerRef.current);
      clearTimeout(navTimerRef.current);
      clearTimeout(contextLossTimerRef.current);
      stopMicListening();
      dreamAudio.dispose();
    };
  }, [stopMicListening]);

  // Zone transitions: close mic/melody cleanly when leaving birthday, reset cursor, chime Vrindavan
  useEffect(() => {
    document.body.style.cursor = 'auto';
    if (activeZone !== 'birthday') {
      if (micActive) stopMicListening();
      if (melodyPlaying) {
        dreamAudio.stopBirthdayMelody();
        setMelodyPlaying(false);
        setMelodyLineIdx(-1);
      }
    }
    if (activeZone === 'vrindavan' && !blessingPlayedRef.current) {
      blessingPlayedRef.current = true;
      dreamAudio.playBlessingChime();
    }
  }, [activeZone, micActive, melodyPlaying, stopMicListening]);

  const scrollToProgress = useCallback((targetProgress) => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;

    if (scrollTweenRef.current) {
      scrollTweenRef.current.kill();
    }

    const targetY = Math.max(0, Math.min(maxScroll, targetProgress * maxScroll));
    const distanceRatio = Math.abs(targetY - window.scrollY) / Math.max(1, maxScroll);
    const duration = Math.max(0.75, Math.min(2.1, 0.75 + distanceRatio * 1.75));
    const proxy = { y: window.scrollY };
    lastProgrammaticYRef.current = window.scrollY;

    scrollTweenRef.current = gsap.to(proxy, {
      y: targetY,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (
          lastProgrammaticYRef.current !== null &&
          Math.abs(window.scrollY - lastProgrammaticYRef.current) > 12
        ) {
          scrollTweenRef.current?.kill();
          scrollTweenRef.current = null;
          lastProgrammaticYRef.current = null;
          return;
        }
        lastProgrammaticYRef.current = proxy.y;
        window.scrollTo({ top: proxy.y, behavior: 'instant' });
      },
      onComplete: () => {
        scrollTweenRef.current = null;
        lastProgrammaticYRef.current = null;
      },
    });
  }, []);

  // Cancel programmatic chapter glide immediately on wheel, touch, or keyboard navigation
  useEffect(() => {
    const cancelTween = () => {
      if (scrollTweenRef.current) {
        scrollTweenRef.current.kill();
        scrollTweenRef.current = null;
        lastProgrammaticYRef.current = null;
      }
    };
    const onKeyDown = (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End', ' '].includes(e.key)) {
        cancelTween();
      }
    };
    window.addEventListener('wheel', cancelTween, { passive: true });
    window.addEventListener('touchstart', cancelTween, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelTween);
      window.removeEventListener('touchstart', cancelTween);
      window.removeEventListener('keydown', onKeyDown);
      cancelTween();
    };
  }, []);

  const triggerLightTransition = useCallback(() => {
    clearTimeout(transitionTimerRef.current);
    setLightTransitionActive(true);
    transitionTimerRef.current = setTimeout(() => setLightTransitionActive(false), 1450);
  }, []);

  const handleEnterDream = useCallback(() => {
    portalOpenRef.current = 1;
    dreamAudio.playPortalOpen();
    triggerLightTransition();
    clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      scrollToProgress(0.24);
    }, 320);
  }, [scrollToProgress, triggerLightTransition]);

  const handleRestartDream = useCallback(() => {
    triggerLightTransition();
    clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      scrollToProgress(0);
    }, 300);
  }, [scrollToProgress, triggerLightTransition]);

  const handleToggleSound = useCallback(async () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      setMelodyPlaying(false);
      setMelodyLineIdx(-1);
    }
    await dreamAudio.setMuted(nextMuted, DREAM_CONFIG.audio.ambientSrc);
  }, [isMuted]);

  const handleToggleMelody = useCallback(async () => {
    if (melodyPlaying) {
      dreamAudio.stopBirthdayMelody();
      setMelodyPlaying(false);
      setMelodyLineIdx(-1);
      return;
    }
    setMelodyPlaying(true);
    setIsMuted(false);
    await dreamAudio.playBirthdayMelody({
      ambientSrc: DREAM_CONFIG.audio.ambientSrc,
      onLineChange: (lineIdx) => setMelodyLineIdx(lineIdx),
      onComplete: () => {
        setMelodyPlaying(false);
        setMelodyLineIdx(-1);
      },
    });
  }, [melodyPlaying]);

  const handleBlowCandles = useCallback(() => {
    if (candlesBlown) return;
    setCandlesBlown(true);
    stopMicListening();
    dreamAudio.playBirthdayCelebration();
  }, [candlesBlown, stopMicListening]);

  const handleCutCake = useCallback(() => {
    if (!candlesBlown || cakeCut) return;
    setCakeCut(true);
    dreamAudio.playBirthdayCelebration();
  }, [candlesBlown, cakeCut]);

  const handleRelightCandles = useCallback(() => {
    setCandlesBlown(false);
    setCakeCut(false);
  }, []);

  const handleToggleMic = useCallback(async () => {
    if (micActive) {
      stopMicListening();
      return;
    }
    setMicError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone is not supported in this browser — click Blow Out Candles instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let sustainedBlowFrames = 0;

      setMicActive(true);

      const monitorBreath = () => {
        if (document.hidden) {
          stopMicListening();
          return;
        }
        analyser.getByteFrequencyData(data);
        let sum = 0;
        const binCount = Math.min(28, data.length);
        for (let i = 0; i < binCount; i += 1) {
          sum += data[i];
        }
        const avg = sum / (binCount * 255);
        const now = performance.now();
        if (now - micResourcesRef.current.lastUiTick > 75) {
          micResourcesRef.current.lastUiTick = now;
          setMicLevel(avg * 2.2);
        }

        if (avg > 0.23) {
          sustainedBlowFrames += 1;
          if (sustainedBlowFrames >= 4) {
            handleBlowCandles();
            return;
          }
        } else {
          sustainedBlowFrames = Math.max(0, sustainedBlowFrames - 1);
        }

        micResourcesRef.current.raf = requestAnimationFrame(monitorBreath);
      };

      micResourcesRef.current = {
        stream,
        ctx,
        raf: requestAnimationFrame(monitorBreath),
        lastUiTick: 0,
      };
    } catch {
      setMicError('Microphone access was declined — click Blow Out Candles or tap the cake!');
      stopMicListening();
    }
  }, [micActive, handleBlowCandles, stopMicListening]);

  const handleToggleLetter = useCallback(() => {
    setLetterOpen((prev) => {
      const next = !prev;
      if (next) dreamAudio.playLetterOpen();
      return next;
    });
  }, []);

  const handleFireworkBurst = useCallback(() => {
    const now = performance.now();
    if (now - lastFireworkSoundRef.current > 650) {
      lastFireworkSoundRef.current = now;
      dreamAudio.playFireworkPop();
    }
  }, []);

  if (!webglSupported || webglFailed) {
    return <Fallback2DExperience />;
  }

  return (
    <WebGLErrorBoundary fallback={<Fallback2DExperience />}>
      <div className="dream-experience">
        <CustomCursor />
        <LoadingDream progress={loaderProgress} visible={loaderVisible} />

        {/* Continuous Fixed 3D Universe Canvas */}
        <Suspense fallback={null}>
          <DreamWorldCanvas
            scrollProgressRef={scrollProgressRef}
            portalOpenRef={portalOpenRef}
            mouseRef={mouseRef}
            candlesBlown={candlesBlown}
            onBlowCandles={handleBlowCandles}
            cakeCut={cakeCut}
            onCutCake={handleCutCake}
            letterOpen={letterOpen}
            onToggleLetter={handleToggleLetter}
            onEnterClick={handleEnterDream}
            onFireworkBurst={handleFireworkBurst}
            onActiveZoneChange={setActiveZone}
            onDreamlandRealmChange={setDreamlandRealmIdx}
            onCanvasReady={handleCanvasReady}
            onWebGLContextLost={handleWebGLContextLost}
            onWebGLContextRestored={handleWebGLContextRestored}
            lowPowerMode={lowPowerMode}
          />
        </Suspense>

        {/* Interactive Overlay HUD */}
        <DreamHUD
          activeZone={activeZone}
          dreamlandRealmIdx={dreamlandRealmIdx}
          isMuted={isMuted}
          onToggleSound={handleToggleSound}
          onNavigateChapter={scrollToProgress}
          onEnterDream={handleEnterDream}
          candlesBlown={candlesBlown}
          onBlowCandles={handleBlowCandles}
          cakeCut={cakeCut}
          onCutCake={handleCutCake}
          onRelightCandles={handleRelightCandles}
          melodyPlaying={melodyPlaying}
          melodyLineIdx={melodyLineIdx}
          onToggleMelody={handleToggleMelody}
          micActive={micActive}
          micError={micError}
          micLevel={micLevel}
          onToggleMic={handleToggleMic}
          letterOpen={letterOpen}
          onToggleLetter={handleToggleLetter}
          onRestartDream={handleRestartDream}
          lightTransitionActive={lightTransitionActive}
          onFireworkBurst={handleFireworkBurst}
        />

        {/* Continuous ScrollTrigger Journey Track (native smooth scroll across 6 worlds) */}
        <div ref={scrollTrackRef} className="dream-scroll-track" aria-hidden="true" />
      </div>
    </WebGLErrorBoundary>
  );
}
