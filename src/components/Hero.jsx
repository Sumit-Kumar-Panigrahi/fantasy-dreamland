import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, Volume2, VolumeX } from 'lucide-react';
import { DREAM_CONFIG } from '../data/dreamContent';
import { checkMediaAvailable } from '../utils/mediaAvailability';
import AmbientParticles from './AmbientParticles';
import { ButterflyMotif, SparkleStar } from './DreamMotifs';

export default function Hero({ isMuted: globalMuted, onToggleSound }) {
  const part1Ref = useRef(null);
  const part2Ref = useRef(null);

  const [activeClip, setActiveClip] = useState(1);
  const [part1Available, setPart1Available] = useState(false);
  const [part2Available, setPart2Available] = useState(false);
  const [part1Failed, setPart1Failed] = useState(false);
  const [part2Failed, setPart2Failed] = useState(false);
  const [localMuted, setLocalMuted] = useState(true);
  const transitionStartedRef = useRef(false);

  const isMuted = typeof globalMuted === 'boolean' ? globalMuted : localMuted;

  useEffect(() => {
    let active = true;
    checkMediaAvailable(DREAM_CONFIG.hero.videos.part1, 'video/').then((ok) => {
      if (active) setPart1Available(ok);
    });
    checkMediaAvailable(DREAM_CONFIG.hero.videos.part2, 'video/').then((ok) => {
      if (active) setPart2Available(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const showPart1 = part1Available && !part1Failed;
  const showPart2 = part2Available && !part2Failed;
  const videosUnavailable = !showPart1 && !showPart2;

  useEffect(() => {
    if (part1Ref.current) part1Ref.current.muted = isMuted;
    if (part2Ref.current) part2Ref.current.muted = isMuted;
  }, [isMuted]);

  const startPart2 = useCallback(() => {
    if (transitionStartedRef.current || !showPart2) return;
    transitionStartedRef.current = true;

    const v2 = part2Ref.current;
    if (!v2) {
      setActiveClip(2);
      return;
    }

    v2.muted = isMuted;
    try {
      if (v2.currentTime > 0.2) v2.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata loads
    }

    const playPromise = v2.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setActiveClip(2))
        .catch(() => {
          v2.muted = true;
          v2.play()
            .then(() => setActiveClip(2))
            .catch(() => setPart2Failed(true));
        });
    } else {
      setActiveClip(2);
    }
  }, [isMuted, showPart2]);

  const handlePart1TimeUpdate = () => {
    const v1 = part1Ref.current;
    if (!v1 || transitionStartedRef.current || !showPart2) return;
    if (v1.duration && Number.isFinite(v1.duration) && v1.duration > 0.35) {
      if (v1.duration - v1.currentTime <= 0.14) {
        startPart2();
      }
    }
  };

  const handleToggleSoundClick = () => {
    if (onToggleSound) {
      onToggleSound();
    } else {
      setLocalMuted((prev) => !prev);
    }
    const activeVideo = activeClip === 1 && showPart1 ? part1Ref.current : part2Ref.current;
    if (activeVideo && isMuted && activeVideo.paused) {
      activeVideo.play().catch(() => {});
    }
  };

  const scrollToBlessings = () => {
    const nextSection = document.getElementById('krishna');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="hero" className="hero-section">
      {/* Bright Fantasy Dreamland backdrop (seamless fallback if optional videos are absent) */}
      <div className="hero-dream-backdrop" aria-hidden="true">
        <div className="hero-aurora hero-aurora--blush" />
        <div className="hero-aurora hero-aurora--lavender" />
        <div className="hero-aurora hero-aurora--powder" />
        <div className="hero-aurora hero-aurora--gold" />
      </div>

      {/* Seamless dual-video layer (only mounted when video assets verify as video/*) */}
      {!videosUnavailable && (
        <div className="hero-video-stage" aria-hidden="true">
          {showPart2 && (
            <video
              ref={part2Ref}
              className={`hero-video hero-video--part2 ${
                activeClip === 2 || !showPart1 ? 'is-visible' : ''
              }`}
              src={DREAM_CONFIG.hero.videos.part2}
              muted={isMuted}
              playsInline
              loop
              preload="auto"
              onError={() => setPart2Failed(true)}
            />
          )}

          {showPart1 && (
            <video
              ref={part1Ref}
              className={`hero-video hero-video--part1 ${
                activeClip === 1 ? 'is-visible' : 'is-fading-out'
              }`}
              src={DREAM_CONFIG.hero.videos.part1}
              autoPlay
              muted={isMuted}
              playsInline
              preload="auto"
              onTimeUpdate={handlePart1TimeUpdate}
              onEnded={startPart2}
              onError={() => {
                setPart1Failed(true);
                if (showPart2) startPart2();
              }}
            />
          )}
        </div>
      )}

      <div className="hero-veil" aria-hidden="true" />
      <AmbientParticles variant="dream" count={7} />

      <motion.div
        className="hero-butterfly hero-butterfly--left"
        animate={{ y: [0, -10, 0], rotate: [-4, 3, -4] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ButterflyMotif size={46} tint="blush" />
      </motion.div>
      <motion.div
        className="hero-butterfly hero-butterfly--right"
        animate={{ y: [0, -12, 0], rotate: [5, -3, 5] }}
        transition={{ duration: 7, delay: 1, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
      >
        <ButterflyMotif size={38} tint="gold" />
      </motion.div>

      <div className="hero-content">
        <motion.div
          className="hero-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {DREAM_CONFIG.hero.eyebrow}
          </span>

          <h1 className="hero-title">{DREAM_CONFIG.hero.title}</h1>
          <p className="hero-headline">{DREAM_CONFIG.hero.headline}</p>
          <p className="hero-subtitle">{DREAM_CONFIG.hero.subtitle}</p>

          <div className="hero-actions">
            <button type="button" className="dream-btn hero-cta" onClick={scrollToBlessings}>
              <span>{DREAM_CONFIG.hero.ctaLabel}</span>
              <ArrowDown size={16} />
            </button>
          </div>
        </motion.div>
      </div>

      <button
        type="button"
        className="hero-sound-toggle dream-glass"
        onClick={handleToggleSoundClick}
        aria-label={isMuted ? 'Enable ambient dream sound' : 'Mute ambient dream sound'}
        aria-pressed={!isMuted}
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
      </button>
    </section>
  );
}
