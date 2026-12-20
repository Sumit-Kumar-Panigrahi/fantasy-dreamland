import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, RotateCcw, Sparkles, Utensils } from 'lucide-react';
import { DREAM_CONFIG } from '../data/dreamContent';
import { dreamAudio } from '../audio/DreamAudioEngine';
import AmbientParticles from './AmbientParticles';
import { ButterflyMotif, LotusFlower, SparkleStar } from './DreamMotifs';

const WISH_BURST_PARTICLES = [
  { id: 1, x: -135, y: -95, color: '#e9a6c3', size: 10 },
  { id: 2, x: -90, y: -145, color: '#d9b571', size: 12 },
  { id: 3, x: -35, y: -165, color: '#c5b2ea', size: 9 },
  { id: 4, x: 38, y: -162, color: '#e9a6c3', size: 11 },
  { id: 5, x: 96, y: -140, color: '#d9b571', size: 12 },
  { id: 6, x: 140, y: -90, color: '#a8cbe8', size: 10 },
  { id: 7, x: -155, y: -35, color: '#c5b2ea', size: 8 },
  { id: 8, x: 155, y: -30, color: '#d9b571', size: 9 },
  { id: 9, x: -65, y: -110, color: '#fff3d6', size: 7 },
  { id: 10, x: 68, y: -108, color: '#fff3d6', size: 7 },
];

const CANDLE_POSITIONS = [
  { id: 'left', x: 125, y: 66, height: 34, color: '#f7d8e5' },
  { id: 'center', x: 160, y: 58, height: 42, color: '#f4dfba' },
  { id: 'right', x: 195, y: 66, height: 34, color: '#e5daf8' },
];

export default function BirthdaySection({ onAudioUnmuted }) {
  const [wishMade, setWishMade] = useState(false);
  const [cakeCut, setCakeCut] = useState(false);
  const [melodyPlaying, setMelodyPlaying] = useState(false);
  const [melodyLineIdx, setMelodyLineIdx] = useState(-1);
  const [celebrationTick, setCelebrationTick] = useState(0);

  const {
    eyebrow,
    heading,
    cakeHeading,
    subtext,
    melodyLead,
    melodyLines,
    buttonLabel,
    relightLabel,
    wishGrantedMessage,
    cakeSliceHeading,
    cakeSliceTitle,
    cakeSliceNote,
    thankYou,
  } = DREAM_CONFIG.birthday;

  useEffect(
    () => () => {
      dreamAudio.stopBirthdayMelody();
    },
    []
  );

  const handleMakeWish = () => {
    if (wishMade) return;
    setWishMade(true);
    setCelebrationTick((t) => t + 1);
    dreamAudio.playBirthdayCelebration();
  };

  const handleCutCake = () => {
    if (!wishMade || cakeCut) return;
    setCakeCut(true);
    setCelebrationTick((t) => t + 1);
    dreamAudio.playBirthdayCelebration();
  };

  const handleToggleMelody = async () => {
    if (melodyPlaying) {
      dreamAudio.stopBirthdayMelody();
      setMelodyPlaying(false);
      setMelodyLineIdx(-1);
      return;
    }
    setMelodyPlaying(true);
    onAudioUnmuted?.();
    await dreamAudio.playBirthdayMelody({
      ambientSrc: DREAM_CONFIG.audio.ambientSrc,
      onLineChange: (idx) => setMelodyLineIdx(idx),
      onComplete: () => {
        setMelodyPlaying(false);
        setMelodyLineIdx(-1);
      },
    });
  };

  const handleRelight = () => {
    setWishMade(false);
    setCakeCut(false);
  };

  return (
    <section id="birthday" className="dream-section birthday-section">
      <AmbientParticles variant="dream" count={8} />

      <div className="dream-container birthday-container">
        <motion.div
          className="birthday-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {eyebrow} • {cakeHeading}
          </span>
          <h2 className="section-heading">{heading}</h2>
          <p className="section-lead birthday-subtext">
            {melodyPlaying && melodyLineIdx >= 0
              ? melodyLines[melodyLineIdx]
              : `${subtext} ${melodyLead}.`}
          </p>
        </motion.div>

        {/* Wonderland Stage */}
        <motion.div
          className="birthday-stage dream-glass"
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div
            className="wonderland-butterfly wonderland-butterfly--1"
            animate={
              wishMade
                ? { x: [0, 16, -8, 0], y: [0, -24, -12, 0], rotate: [0, 8, -4, 0] }
                : { y: [0, -10, 0] }
            }
            transition={{ duration: wishMade ? 2.4 : 4.6, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <ButterflyMotif size={48} tint="blush" />
          </motion.div>

          <motion.div
            className="wonderland-butterfly wonderland-butterfly--2"
            animate={
              wishMade
                ? { x: [0, -18, 10, 0], y: [0, -26, -10, 0], rotate: [0, -10, 5, 0] }
                : { y: [0, -12, 0] }
            }
            transition={{ duration: wishMade ? 2.6 : 5.2, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <ButterflyMotif size={42} tint="lavender" />
          </motion.div>

          <div className="wonderland-floral wonderland-floral--left" aria-hidden="true">
            <LotusFlower size={82} variant="blush" />
          </div>
          <div className="wonderland-floral wonderland-floral--right" aria-hidden="true">
            <LotusFlower size={82} variant="pearl" />
          </div>

          <AnimatePresence>
            {(wishMade || cakeCut) && (
              <div key={celebrationTick} className="wish-burst-layer" aria-hidden="true">
                {WISH_BURST_PARTICLES.map((p) => (
                  <motion.span
                    key={p.id}
                    initial={{ x: 0, y: -40, scale: 0.2, opacity: 0 }}
                    animate={{
                      x: p.x,
                      y: p.y,
                      scale: [0.2, 1.25, 0.7],
                      opacity: [0, 1, 0],
                    }}
                    transition={{ duration: 1.85, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      position: 'absolute',
                      top: '45%',
                      left: '50%',
                      width: p.size,
                      height: p.size,
                      borderRadius: '50%',
                      background: p.color,
                      boxShadow: `0 0 12px ${p.color}`,
                    }}
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          {/* Illustrated Fantasy Birthday Cake */}
          <div className="cake-wrapper">
            <div className={`cake-glow ${wishMade ? 'is-dimmed' : ''}`} aria-hidden="true" />

            <svg
              viewBox="0 0 320 270"
              className="cake-svg"
              role="img"
              aria-label={
                cakeCut
                  ? 'Illustrated pastel birthday cake with a freshly sliced serving'
                  : wishMade
                    ? 'Illustrated pastel birthday cake with gently blown out candles'
                    : 'Illustrated pastel birthday cake with three glowing candles'
              }
            >
              <defs>
                <linearGradient id="cakeTierTop" x1="160" y1="95" x2="160" y2="148" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fffafc" />
                  <stop offset="100%" stopColor="#f9dfea" />
                </linearGradient>
                <linearGradient id="cakeTierBottom" x1="160" y1="145" x2="160" y2="212" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fdf6fb" />
                  <stop offset="100%" stopColor="#eadcf8" />
                </linearGradient>
                <linearGradient id="cakeGoldStand" x1="70" y1="215" x2="250" y2="245" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f2dfb8" />
                  <stop offset="50%" stopColor="#d9b571" />
                  <stop offset="100%" stopColor="#edd6a9" />
                </linearGradient>
                <radialGradient id="flameGlow" cx="50%" cy="55%" r="50%">
                  <stop offset="0%" stopColor="#fffdf2" />
                  <stop offset="45%" stopColor="#ffd77d" />
                  <stop offset="100%" stopColor="#f29b59" stopOpacity="0" />
                </radialGradient>
              </defs>

              <ellipse cx="160" cy="248" rx="68" ry="9" fill="#e5d5e6" fillOpacity="0.45" />
              <path
                d="M142 216 L178 216 L186 242 C172 246 148 246 134 242 Z"
                fill="url(#cakeGoldStand)"
                stroke="#b38941"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
              <ellipse
                cx="160"
                cy="214"
                rx="102"
                ry="12"
                fill="#fffdf9"
                stroke="#d9b571"
                strokeWidth="1.3"
              />

              <rect
                x="78"
                y="146"
                width="164"
                height="66"
                rx="14"
                fill="url(#cakeTierBottom)"
                stroke="#cca45d"
                strokeOpacity="0.45"
                strokeWidth="1.1"
              />
              <path
                d="M78 156 Q92 170 106 156 Q120 170 133 156 Q146 170 160 156 Q174 170 187 156 Q200 170 214 156 Q228 170 242 156 L242 148 Q242 142 234 142 L86 142 Q78 142 78 148 Z"
                fill="#ffffff"
                fillOpacity="0.92"
              />
              <path
                d="M84 185 Q122 199 160 185 Q198 199 236 185"
                fill="none"
                stroke="#d9b571"
                strokeWidth="1.3"
                strokeDasharray="3 3"
              />
              {[96, 128, 160, 192, 224].map((cx) => (
                <circle key={cx} cx={cx} cy="204" r="2.6" fill="#f7e8cb" stroke="#cca45d" strokeWidth="0.6" />
              ))}

              <rect
                x="104"
                y="96"
                width="112"
                height="52"
                rx="12"
                fill="url(#cakeTierTop)"
                stroke="#cca45d"
                strokeOpacity="0.45"
                strokeWidth="1.1"
              />
              <path
                d="M104 106 Q116 118 128 106 Q140 120 152 106 Q160 116 168 106 Q180 120 192 106 Q204 118 216 106 L216 98 Q216 92 208 92 L112 92 Q104 92 104 98 Z"
                fill="#fffdfd"
              />
              <circle cx="136" cy="130" r="6" fill="#f2bfd4" stroke="#ffffff" strokeWidth="1" />
              <circle cx="160" cy="128" r="7" fill="#e9d2a6" stroke="#ffffff" strokeWidth="1" />
              <circle cx="184" cy="130" r="6" fill="#d9caf4" stroke="#ffffff" strokeWidth="1" />

              {CANDLE_POSITIONS.map((candle) => {
                const topY = 95 - candle.height;
                return (
                  <g key={candle.id}>
                    <rect
                      x={candle.x - 4.5}
                      y={topY}
                      width="9"
                      height={candle.height}
                      rx="3.5"
                      fill={candle.color}
                      stroke="#cca45d"
                      strokeOpacity="0.55"
                      strokeWidth="0.9"
                    />
                    <path
                      d={`M${candle.x - 4} ${topY + 10} L${candle.x + 4} ${topY + 15} M${candle.x - 4} ${topY + 21} L${candle.x + 4} ${topY + 26}`}
                      stroke="#d9b571"
                      strokeOpacity="0.65"
                      strokeWidth="0.8"
                    />
                    <line
                      x1={candle.x}
                      y1={topY}
                      x2={candle.x}
                      y2={topY - 6}
                      stroke="#6d5668"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />

                    {!wishMade ? (
                      <g>
                        <circle cx={candle.x} cy={topY - 14} r="15" fill="url(#flameGlow)" />
                        <g
                          style={{
                            transformOrigin: `${candle.x}px ${topY - 6}px`,
                            animation: 'candleFlicker 1.9s ease-in-out infinite',
                          }}
                        >
                          <path
                            d={`M${candle.x} ${topY - 24} C${candle.x + 5.5} ${topY - 16}, ${candle.x + 5} ${topY - 8}, ${candle.x} ${topY - 6} C${candle.x - 5} ${topY - 8}, ${candle.x - 5.5} ${topY - 16}, ${candle.x} ${topY - 24}Z`}
                            fill="#ffcf6e"
                          />
                          <path
                            d={`M${candle.x} ${topY - 19} C${candle.x + 2.6} ${topY - 14}, ${candle.x + 2.4} ${topY - 9}, ${candle.x} ${topY - 7} C${candle.x - 2.4} ${topY - 9}, ${candle.x - 2.6} ${topY - 14}, ${candle.x} ${topY - 19}Z`}
                            fill="#fffceb"
                          />
                        </g>
                      </g>
                    ) : (
                      <motion.path
                        d={`M${candle.x} ${topY - 7} Q${candle.x - 6} ${topY - 20}, ${candle.x + 3} ${topY - 32} T${candle.x - 2} ${topY - 52}`}
                        fill="none"
                        stroke="rgba(165, 146, 174, 0.55)"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        initial={{ pathLength: 0, opacity: 0.9, y: 4 }}
                        animate={{ pathLength: 1, opacity: [0.85, 0.5, 0], y: -14 }}
                        transition={{ duration: 2.2, ease: 'easeOut' }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Cut V-Notch & Served Slice on Plate when cut */}
              {cakeCut && (
                <g>
                  {/* Removed wedge notch on cake body showing vanilla & berry layers */}
                  <polygon
                    points="178,108 214,98 214,142 184,146"
                    fill="#ffecc8"
                    stroke="#cca45d"
                    strokeWidth="0.9"
                  />
                  <polygon points="180,122 214,116 214,124 182,129" fill="#f4a6c6" />
                  <polygon
                    points="182,150 238,144 238,208 188,214"
                    fill="#ffecc8"
                    stroke="#cca45d"
                    strokeWidth="0.9"
                  />
                  <polygon points="185,176 238,171 238,181 186,186" fill="#f4a6c6" />

                  <motion.g
                    initial={{ opacity: 0, x: -32, y: -22 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ellipse cx="264" cy="242" rx="38" ry="9" fill="#fffdfb" stroke="#d9b571" strokeWidth="1.2" />
                    <polygon points="244,238 282,238 276,204 248,212" fill="#ffecc8" stroke="#cca45d" strokeWidth="0.9" />
                    <polygon points="246,222 279,220 280,226 245,228" fill="#f4a6c6" />
                    <polygon points="248,212 276,204 281,210 248,218" fill="#fff9fc" />
                  </motion.g>
                </g>
              )}
            </svg>
          </div>

          <div className="birthday-controls">
            <AnimatePresence mode="wait">
              {!wishMade ? (
                <motion.div
                  key="make-wish-btn"
                  className="hud-btn-row"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                >
                  <button
                    type="button"
                    className="dream-btn birthday-wish-btn"
                    onClick={handleMakeWish}
                  >
                    <Sparkles size={16} />
                    <span>{buttonLabel}</span>
                  </button>
                  <button
                    type="button"
                    className="dream-btn dream-btn--subtle"
                    onClick={handleToggleMelody}
                  >
                    <Music size={15} />
                    <span>{melodyPlaying ? 'Stop Melody' : 'Play Birthday Melody'}</span>
                  </button>
                </motion.div>
              ) : !cakeCut ? (
                <motion.div
                  key="cut-cake-box"
                  className="wish-granted"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  role="status"
                  aria-live="polite"
                >
                  <p className="wish-granted__message">
                    <SparkleStar size={16} color="#b38941" />
                    <span>{wishGrantedMessage}</span>
                    <SparkleStar size={16} color="#b38941" />
                  </p>
                  <p className="birthday-subtext">{cakeSliceHeading}</p>
                  <div className="hud-btn-row">
                    <button type="button" className="dream-btn" onClick={handleCutCake}>
                      <Utensils size={15} />
                      <span>Cut the Cake</span>
                    </button>
                    <button
                      type="button"
                      className="dream-btn dream-btn--subtle wish-relight-btn"
                      onClick={handleRelight}
                    >
                      <RotateCcw size={13} />
                      <span>{relightLabel}</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="wish-granted-box"
                  className="wish-granted"
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  role="status"
                  aria-live="polite"
                >
                  <p className="wish-granted__message">
                    <SparkleStar size={16} color="#b38941" />
                    <span>{cakeSliceTitle}</span>
                    <SparkleStar size={16} color="#b38941" />
                  </p>
                  <p className="birthday-subtext">{cakeSliceNote}</p>
                  <p className="birthday-subtext">{thankYou}</p>
                  <button
                    type="button"
                    className="dream-btn dream-btn--subtle wish-relight-btn"
                    onClick={handleRelight}
                  >
                    <RotateCcw size={13} />
                    <span>{relightLabel}</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
