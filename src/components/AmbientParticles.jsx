import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const DEFAULT_PETALS = [
  { id: 1, left: '6%', size: 12, delay: 0, duration: 15, drift: 26, color: 'rgba(245, 207, 224, 0.7)' },
  { id: 2, left: '16%', size: 10, delay: 3, duration: 18, drift: -22, color: 'rgba(220, 208, 244, 0.72)' },
  { id: 3, left: '28%', size: 14, delay: 6, duration: 16, drift: 30, color: 'rgba(255, 246, 250, 0.85)' },
  { id: 4, left: '42%', size: 11, delay: 1.5, duration: 19, drift: -28, color: 'rgba(245, 207, 224, 0.65)' },
  { id: 5, left: '57%', size: 13, delay: 4.5, duration: 14, drift: 24, color: 'rgba(203, 224, 246, 0.72)' },
  { id: 6, left: '70%', size: 10, delay: 2, duration: 17, drift: -20, color: 'rgba(246, 235, 212, 0.85)' },
  { id: 7, left: '83%', size: 14, delay: 5, duration: 16, drift: 18, color: 'rgba(245, 207, 224, 0.7)' },
  { id: 8, left: '93%', size: 11, delay: 7, duration: 18, drift: -26, color: 'rgba(220, 208, 244, 0.75)' },
];

const DEFAULT_STARS = [
  { id: 's1', top: '14%', left: '12%', size: 7, delay: 0.2 },
  { id: 's2', top: '26%', left: '84%', size: 9, delay: 1.4 },
  { id: 's3', top: '48%', left: '8%', size: 6, delay: 2.1 },
  { id: 's4', top: '62%', left: '90%', size: 8, delay: 0.9 },
  { id: 's5', top: '78%', left: '22%', size: 7, delay: 1.8 },
  { id: 's6', top: '86%', left: '74%', size: 9, delay: 2.6 },
];

/**
 * Lightweight, GPU-only drifting petals & luminous starlight layer.
 * Respects `prefers-reduced-motion` and stays pointer-events: none.
 */
export default function AmbientParticles({ variant = 'petals', count = 8 }) {
  const prefersReducedMotion = useReducedMotion();
  const petals = DEFAULT_PETALS.slice(0, count);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    >
      {petals.map((petal) => (
        <motion.span
          key={petal.id}
          initial={{ y: '-8%', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: ['0%', '108%'],
            x: [0, petal.drift, -petal.drift * 0.6, petal.drift * 0.4],
            rotate: [0, 140, 260],
            opacity: [0, 0.85, 0.85, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{
            position: 'absolute',
            top: '-5%',
            left: petal.left,
            width: petal.size,
            height: petal.size * 1.35,
            borderRadius: '65% 35% 70% 30% / 60% 40% 60% 40%',
            background: `radial-gradient(circle at 35% 30%, #ffffff, ${petal.color})`,
            boxShadow: '0 2px 10px rgba(217, 181, 113, 0.18)',
          }}
        />
      ))}

      {variant === 'dream' &&
        DEFAULT_STARS.map((star) => (
          <motion.span
            key={star.id}
            animate={{
              opacity: [0.2, 0.9, 0.2],
              scale: [0.85, 1.25, 0.85],
            }}
            transition={{
              duration: 4.5,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              position: 'absolute',
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(255,253,245,0.95) 0%, rgba(217,181,113,0.45) 55%, transparent 100%)',
            }}
          />
        ))}
    </div>
  );
}

