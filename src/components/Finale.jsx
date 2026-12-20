import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Heart } from 'lucide-react';
import { DREAM_CONFIG } from '../data/dreamContent';
import AmbientParticles from './AmbientParticles';
import { ButterflyMotif, LotusFlower, SparkleStar } from './DreamMotifs';

const PASTEL_PALETTE = [
  'rgba(217, 165, 82, 0.92)',
  'rgba(232, 146, 184, 0.9)',
  'rgba(176, 149, 232, 0.88)',
  'rgba(130, 178, 224, 0.88)',
  'rgba(246, 212, 148, 0.95)',
];

function PastelFireworksCanvas() {
  const canvasRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animFrame = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let particles = [];
    let sparkles = [];
    let nextBurstTime = 0;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sparkles = Array.from({ length: 26 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2,
        vy: -0.18 - Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const spawnBurst = () => {
      if (!width || !height) return;
      const cx = width * (0.16 + Math.random() * 0.68);
      const cy = height * (0.16 + Math.random() * 0.38);
      const baseColor = PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];
      const count = 26 + Math.floor(Math.random() * 14);

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = 1.15 + Math.random() * 2.1;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 2.1,
          color: i % 3 === 0 ? 'rgba(255, 250, 236, 0.95)' : baseColor,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.008,
        });
      }
    };

    let lastTime = performance.now();
    const tick = (now) => {
      if (!isVisible || document.hidden) {
        animFrame = 0;
        return;
      }

      const dtFactor = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const s of sparkles) {
        s.y += s.vy * dtFactor;
        s.phase += 0.03 * dtFactor;
        if (s.y < -10) {
          s.y = height + 10;
          s.x = Math.random() * width;
        }
        const twinkle = 0.35 + 0.55 * Math.sin(s.phase);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(217, 181, 113, ${Math.max(0.15, twinkle)})`;
        ctx.fill();
      }

      if (now >= nextBurstTime) {
        spawnBurst();
        nextBurstTime = now + 1150 + Math.random() * 950;
      }

      particles = particles.filter((p) => p.alpha > 0.03);
      for (const p of particles) {
        p.x += p.vx * dtFactor;
        p.y += p.vy * dtFactor;
        p.vx *= Math.pow(0.982, dtFactor);
        p.vy = p.vy * Math.pow(0.982, dtFactor) + 0.022 * dtFactor;
        p.alpha -= p.decay * dtFactor;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.restore();
      }

      animFrame = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!animFrame && isVisible && !document.hidden) {
        lastTime = performance.now();
        animFrame = requestAnimationFrame(tick);
      }
    };

    resize();
    spawnBurst();
    nextBurstTime = performance.now() + 900;
    ensureLoop();

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) ensureLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    document.addEventListener('visibilitychange', ensureLoop);
    window.addEventListener('resize', resize);
    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', ensureLoop);
      observer.disconnect();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return <canvas ref={canvasRef} className="finale-canvas" aria-hidden="true" />;
}

export default function Finale() {
  const [starRevealed, setStarRevealed] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [secretConfirmed, setSecretConfirmed] = useState(false);

  const {
    eyebrow,
    heading,
    birthdayLine,
    message,
    starHeading,
    starInitialLine,
    galaxyMessage,
    ctaLabel,
    footerNote,
  } = DREAM_CONFIG.finale;

  const scrollToBeginning = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="finale" className="dream-section finale-section">
      <PastelFireworksCanvas />
      <AmbientParticles variant="dream" count={8} />

      <div className="dream-container finale-container">
        <motion.div
          className="finale-card dream-glass"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="finale-butterflies" aria-hidden="true">
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [-4, 4, -4] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ButterflyMotif size={36} tint="blush" />
            </motion.div>
            <LotusFlower size={66} variant="pearl" />
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [4, -4, 4] }}
              transition={{ duration: 6, delay: 0.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ButterflyMotif size={36} tint="lavender" />
            </motion.div>
          </div>

          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {eyebrow}
          </span>

          <h2 className="section-heading finale-heading">{heading}</h2>
          <p className="finale-subgreet">{birthdayLine}</p>

          <p className="section-lead finale-message">{message}</p>

          <div className="finale-sirius-box">
            <button
              type="button"
              className="dream-btn dream-btn--subtle"
              onClick={() => setStarRevealed((v) => !v)}
            >
              <SparkleStar size={14} color="#b38941" />
              <span>{starHeading}</span>
            </button>
            <p className="finale-sirius-line">
              {starRevealed ? galaxyMessage : starInitialLine}
            </p>
          </div>

          <div className="finale-actions">
            <button type="button" className="dream-btn" onClick={scrollToBeginning}>
              <ArrowUp size={16} />
              <span>{ctaLabel}</span>
            </button>
            <button
              type="button"
              className="dream-btn dream-btn--subtle"
              onClick={() => setSecretOpen((v) => !v)}
            >
              <Heart size={15} />
              <span>{DREAM_CONFIG.secret.heading}</span>
            </button>
          </div>

          {secretOpen && (
            <div className="finale-secret-panel">
              <p className="finale-secret-text">{DREAM_CONFIG.secret.message}</p>
              <p className="finale-secret-question">{DREAM_CONFIG.secret.question}</p>
              {!secretConfirmed ? (
                <button
                  type="button"
                  className="dream-btn"
                  onClick={() => setSecretConfirmed(true)}
                >
                  <span>Yes, of course</span>
                </button>
              ) : (
                <p className="finale-secret-confirmed">{DREAM_CONFIG.secret.yesToast}</p>
              )}
            </div>
          )}
        </motion.div>

        <footer className="finale-footer">
          <SparkleStar size={12} color="#cca45d" />
          <span>{footerNote}</span>
          <SparkleStar size={12} color="#cca45d" />
        </footer>
      </div>
    </section>
  );
}
