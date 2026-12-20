import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Flame,
  Heart,
  MailOpen,
  Menu,
  Mic,
  MicOff,
  Music,
  RotateCcw,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DREAM_CONFIG, getPersonalizedLetterText } from '../data/dreamContent';
import { dreamAudio } from '../audio/DreamAudioEngine';
import { LotusFlower, SparkleStar } from './DreamMotifs';

function StorybookModal({ onClose }) {
  const { eyebrow, heading, subtitle, chapters, momentsEyebrow, momentsHeading, momentsSubtitle, moments } =
    DREAM_CONFIG.story;

  return (
    <motion.div
      className="hud-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      role="dialog"
      aria-modal="true"
      aria-label="Our Story — Eight Chapters & Birthday Wishes"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="hud-story-modal dream-glass"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.97 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="hud-modal-head">
          <div>
            <span className="section-eyebrow hud-eyebrow-compact">
              <SparkleStar size={11} color="#b38941" />
              {eyebrow}
            </span>
            <h2 className="hud-modal-title">{heading}</h2>
            <p className="hud-modal-subtitle">{subtitle}</p>
          </div>
          <button
            type="button"
            className="hud-modal-close"
            onClick={onClose}
            aria-label="Close storybook"
          >
            <X size={18} />
          </button>
        </div>

        <div className="hud-story-scroll">
          {/* Chronological 8-Chapter Timeline */}
          <div className="hud-story-timeline">
            {chapters.map((chapter) => (
              <article key={chapter.id} className="hud-story-chapter">
                <span className="hud-story-chapter__dot" aria-hidden="true">
                  <SparkleStar size={10} color="#b38941" />
                </span>
                <h3 className="hud-story-chapter__title">{chapter.title}</h3>
                <p className="hud-story-chapter__text">{chapter.text}</p>
              </article>
            ))}
          </div>

          {/* Birthday Wishes */}
          <div className="hud-story-block">
            <span className="section-eyebrow hud-eyebrow-compact">
              <SparkleStar size={11} color="#b38941" />
              {DREAM_CONFIG.wishes.eyebrow}
            </span>
            <h3 className="hud-story-block__heading">{DREAM_CONFIG.wishes.heading}</h3>
            <div className="hud-wishes-grid">
              {DREAM_CONFIG.wishes.items.map((wish, idx) => (
                <p key={idx} className="hud-wish-pill">
                  <SparkleStar size={11} color="#b38941" />
                  <span>{wish}</span>
                </p>
              ))}
            </div>
          </div>

          {/* Moments to Remember */}
          <div className="hud-story-block">
            <span className="section-eyebrow hud-eyebrow-compact">
              <SparkleStar size={11} color="#b38941" />
              {momentsEyebrow}
            </span>
            <h3 className="hud-story-block__heading">{momentsHeading}</h3>
            <p className="hud-modal-subtitle">{momentsSubtitle}</p>
            <div className="hud-moments-row">
              {moments.map((item) => (
                <figure key={item.id} className="hud-moment-frame">
                  <div className="hud-moment-frame__art" aria-label={item.label}>
                    <LotusFlower size={54} variant="blush" />
                    <span className="hud-moment-frame__tag">{item.label}</span>
                  </div>
                  <figcaption className="hud-moment-frame__caption">{item.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SecretModal({ onClose, onConfirmMemory }) {
  const { heading, message, question } = DREAM_CONFIG.secret;

  return (
    <motion.div
      className="hud-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
      role="dialog"
      aria-modal="true"
      aria-label="Hidden birthday surprise"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="hud-secret-modal dream-glass"
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="hud-secret-crest" aria-hidden="true">
          <SparkleStar size={24} color="#b38941" />
        </div>
        <h2 className="hud-modal-title">{heading}</h2>
        <p className="hud-secret-message">{message}</p>
        <p className="hud-secret-question">{question}</p>
        <div className="hud-btn-row">
          <button type="button" className="dream-btn" onClick={onConfirmMemory}>
            <Sparkles size={15} />
            <span>Yes!</span>
          </button>
          <button
            type="button"
            className="dream-btn dream-btn--subtle"
            onClick={onConfirmMemory}
          >
            <span>YES, OF COURSE!</span>
          </button>
          <button type="button" className="dream-btn dream-btn--subtle" onClick={onClose}>
            <span>Close</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function FinaleSequence({ onRestart, onOpenSecret }) {
  const [step, setStep] = useState(1);
  const [starRevealed, setStarRevealed] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(2), 750);
    const t2 = setTimeout(() => setStep(3), 1650);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const handleToggleStar = () => {
    setStarRevealed((prev) => !prev);
    dreamAudio.playBlessingChime();
  };

  return (
    <motion.div
      className="hud-center-card hud-finale-card"
      initial={{ opacity: 0, y: 26 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="section-eyebrow">
        <SparkleStar size={12} color="#b38941" />
        {DREAM_CONFIG.finale.eyebrow}
      </span>

      <h2 className="hud-finale-title">{DREAM_CONFIG.finale.title}</h2>
      <p className="hud-finale-subgreet">{DREAM_CONFIG.finale.birthdayLine}</p>

      <div className="hud-finale-lines">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: step >= 2 ? 1 : 0, y: step >= 2 ? 0 : 10 }}
          transition={{ duration: 0.7 }}
        >
          {DREAM_CONFIG.finale.message}
        </motion.p>

        <motion.div
          className="hud-sirius-star-box"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: step >= 3 ? 1 : 0, y: step >= 3 ? 0 : 10 }}
          transition={{ duration: 0.7 }}
        >
          <button
            type="button"
            className={`hud-sirius-btn ${starRevealed ? 'is-active' : ''}`}
            onClick={handleToggleStar}
            aria-expanded={starRevealed}
          >
            <SparkleStar size={18} color="#b38941" />
            <span>{DREAM_CONFIG.finale.starHeading}</span>
          </button>
          <p className="hud-finale-lines__accent">
            {starRevealed
              ? DREAM_CONFIG.finale.galaxyMessage
              : DREAM_CONFIG.finale.starInitialLine}
          </p>
          {!starRevealed && (
            <span className="hud-sirius-hint">{DREAM_CONFIG.finale.starPrompt}</span>
          )}
        </motion.div>
      </div>

      <motion.div
        className="hud-btn-row"
        initial={{ opacity: 0 }}
        animate={{ opacity: step >= 3 ? 1 : 0 }}
        transition={{ duration: 0.6 }}
      >
        <button type="button" className="dream-btn" onClick={onRestart}>
          <ArrowUp size={16} />
          <span>{DREAM_CONFIG.finale.ctaLabel}</span>
        </button>
        <button type="button" className="dream-btn dream-btn--subtle" onClick={onOpenSecret}>
          <Heart size={15} />
          <span>{DREAM_CONFIG.secret.heading}</span>
        </button>
      </motion.div>

      <p className="hud-finale-credit">{DREAM_CONFIG.finale.footerNote}</p>
    </motion.div>
  );
}

function LetterOverlayCard({ onClose }) {
  const [activeTab, setActiveTab] = useState('note');
  const [flippedIndices, setFlippedIndices] = useState([]);

  const { salutation, paragraphs, signatureLead, signatureName } = useMemo(
    () => getPersonalizedLetterText(DREAM_CONFIG),
    []
  );

  const paragraphTokens = useMemo(() => {
    let cursor = 0;
    return paragraphs.map((para) => {
      const words = para.split(/\s+/).map((w) => {
        const entry = { w, idx: cursor };
        cursor += 1;
        return entry;
      });
      return words;
    });
  }, [paragraphs]);

  const totalTokens = useMemo(
    () => paragraphTokens.reduce((sum, list) => sum + list.length, 0),
    [paragraphTokens]
  );

  const [revealedCount, setRevealedCount] = useState(0);

  useEffect(() => {
    let idx = 0;
    const timer = setInterval(() => {
      idx += 1;
      setRevealedCount(idx);
      if (idx >= totalTokens) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [totalTokens]);

  const done = revealedCount >= totalTokens;
  const allFlipped = flippedIndices.length === DREAM_CONFIG.appreciation.items.length;

  const toggleReason = (i) => {
    setFlippedIndices((prev) =>
      prev.includes(i) ? prev.filter((item) => item !== i) : [...prev, i]
    );
  };

  return (
    <motion.article
      className="hud-letter-card dream-glass"
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.96 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-label="A Little Personal Note for Sirius"
    >
      <div className="hud-letter-tabs" role="tablist" aria-label="Letter sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'note'}
          className={`hud-letter-tab ${activeTab === 'note' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('note')}
        >
          {DREAM_CONFIG.letter.heading}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'reasons'}
          className={`hud-letter-tab ${activeTab === 'reasons' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('reasons')}
        >
          {DREAM_CONFIG.appreciation.heading}
        </button>
      </div>

      {activeTab === 'note' ? (
        <>
          <p className="hud-letter-subtitle">{DREAM_CONFIG.letter.subtitle}</p>
          <p className="hud-letter-salutation">{salutation}</p>

          {paragraphTokens.map((tokens, pIdx) => (
            <p key={pIdx} className="hud-letter-para">
              {tokens.map((item) => (
                <span
                  key={item.idx}
                  className={`letter-word ${item.idx < revealedCount ? 'is-revealed' : ''}`}
                >
                  {item.w}{' '}
                </span>
              ))}
            </p>
          ))}

          <motion.div
            className="hud-letter-signature"
            initial={{ opacity: 0 }}
            animate={{ opacity: done ? 1 : 0 }}
            transition={{ duration: 0.45 }}
          >
            <span>{signatureLead}</span>
            <strong>{signatureName}</strong>
            <span className="hud-letter-footer-note">{DREAM_CONFIG.letter.footerNote}</span>
          </motion.div>
        </>
      ) : (
        <div className="hud-reasons-panel">
          <p className="hud-letter-subtitle">
            {DREAM_CONFIG.appreciation.subtitle}
          </p>
          <div className="hud-reasons-grid">
            {DREAM_CONFIG.appreciation.items.map((item, idx) => {
              const isFlipped = flippedIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`hud-reason-card ${isFlipped ? 'is-flipped' : ''}`}
                  onClick={() => toggleReason(idx)}
                  aria-pressed={isFlipped}
                >
                  {!isFlipped ? (
                    <span className="hud-reason-card__front">
                      <SparkleStar size={14} color="#b38941" />
                      <span>0{idx + 1}</span>
                    </span>
                  ) : (
                    <span className="hud-reason-card__back">{item}</span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="hud-letter-thankyou">{DREAM_CONFIG.birthday.thankYou}</p>
        </div>
      )}

      <div className="hud-letter-actions">
        {activeTab === 'note' && !done && (
          <button
            type="button"
            className="dream-btn dream-btn--subtle"
            onClick={() => setRevealedCount(totalTokens)}
          >
            <span>Read Complete Note</span>
          </button>
        )}
        {activeTab === 'reasons' && (
          <button
            type="button"
            className="dream-btn dream-btn--subtle"
            onClick={() =>
              setFlippedIndices(
                allFlipped ? [] : DREAM_CONFIG.appreciation.items.map((_, i) => i)
              )
            }
          >
            <span>{allFlipped ? 'Reset Cards' : 'Reveal All 8'}</span>
          </button>
        )}
        <button type="button" className="dream-btn dream-btn--subtle" onClick={onClose}>
          <RotateCcw size={13} />
          <span>{DREAM_CONFIG.letter.closeLabel}</span>
        </button>
      </div>
    </motion.article>
  );
}

function DreamHUD({
  activeZone,
  dreamlandRealmIdx,
  isMuted,
  onToggleSound,
  onNavigateChapter,
  onEnterDream,
  candlesBlown,
  onBlowCandles,
  cakeCut,
  onCutCake,
  onRelightCandles,
  melodyPlaying,
  melodyLineIdx,
  onToggleMelody,
  micActive,
  micError,
  micLevel,
  onToggleMic,
  letterOpen,
  onToggleLetter,
  onRestartDream,
  lightTransitionActive,
  onFireworkBurst,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [manualChapterOffset, setManualChapterOffset] = useState(null);
  const [wishesOpen, setWishesOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = React.useRef(0);

  useEffect(() => {
    return () => clearTimeout(toastTimerRef.current);
  }, []);

  useEffect(() => {
    setManualChapterOffset(null);
  }, [dreamlandRealmIdx]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setStoryModalOpen(false);
        setSecretOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg) => {
    clearTimeout(toastTimerRef.current);
    setToastMsg(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  const handleConfirmSecret = () => {
    setSecretOpen(false);
    dreamAudio.playBirthdayCelebration();
    onFireworkBurst?.();
    showToast(DREAM_CONFIG.secret.yesToast);
  };

  const activeRealm =
    DREAM_CONFIG.dreamland.realms[dreamlandRealmIdx] || DREAM_CONFIG.dreamland.realms[0];
  const activeChapterIdx =
    manualChapterOffset !== null
      ? manualChapterOffset
      : Math.min(DREAM_CONFIG.story.chapters.length - 1, dreamlandRealmIdx);
  const activeChapter = DREAM_CONFIG.story.chapters[activeChapterIdx];

  return (
    <div className="dream-hud">
      {/* Golden Light Flood Transition Overlay */}
      <AnimatePresence>
        {lightTransitionActive && (
          <motion.div
            className="dream-light-flood"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.92, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, times: [0, 0.4, 1], ease: 'easeInOut' }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Subtle Floating Celebration Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="hud-toast dream-glass"
            role="status"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <SparkleStar size={13} color="#b38941" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Floating Chapter Navigation & Sound Control */}
      <header className="dream-hud-header">
        <nav className="dream-nav dream-hud-nav" aria-label="3D Chapter Navigation">
          <button
            type="button"
            className="dream-nav__brand dream-hud-brand-btn"
            onClick={() => onNavigateChapter(0)}
          >
            <SparkleStar size={16} color="#b38941" />
            <span>{DREAM_CONFIG.siteTitle}</span>
          </button>

          <ul className="dream-nav__links">
            {DREAM_CONFIG.chapters.map((ch) => (
              <li key={ch.id}>
                <button
                  type="button"
                  className={`dream-nav__link dream-hud-pill ${activeZone === ch.id ? 'is-active' : ''}`}
                  onClick={() => onNavigateChapter(ch.targetProgress)}
                >
                  {ch.shortLabel}
                </button>
              </li>
            ))}
          </ul>

          <div className="dream-hud-controls">
            <button
              type="button"
              className="dream-hud-sound-btn"
              onClick={onToggleSound}
              aria-label={isMuted ? 'Enable ambient dream audio' : 'Mute dream audio'}
              aria-pressed={!isMuted}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <span className="dream-hud-sound-label">{isMuted ? 'Sound Off' : 'Sound On'}</span>
            </button>

            <button
              type="button"
              className="dream-nav__toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close chapter menu' : 'Open chapter menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div className="dream-nav__drawer dream-glass">
            {DREAM_CONFIG.chapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`dream-nav__drawer-link ${activeZone === ch.id ? 'is-active' : ''}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigateChapter(ch.targetProgress);
                }}
              >
                <span>{ch.label}</span>
                <SparkleStar size={12} color="#cca45d" />
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Subtle corner star button leading to the hidden written surprise */}
      <button
        type="button"
        className="hud-secret-trigger"
        onClick={() => setSecretOpen(true)}
        aria-label="Open hidden birthday surprise"
        title="One Little Secret"
      >
        <SparkleStar size={14} color="#cca45d" />
      </button>

      {/* Scene-Driven Editorial Story Overlays */}
      <div className="dream-hud-stage">
        <AnimatePresence mode="sync">
          {/* SCENE 01 — PORTAL OF DREAMS */}
          {activeZone === 'portal' && (
            <motion.div
              key="hud-portal"
              className="hud-center-card hud-portal-card"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="section-eyebrow">
                <SparkleStar size={12} color="#b38941" />
                {DREAM_CONFIG.hero.eyebrow}
              </span>
              <h1 className="hud-portal-title">{DREAM_CONFIG.hero.title}</h1>
              <p className="hud-portal-headline">{DREAM_CONFIG.hero.headline}</p>
              <p className="hud-portal-subtitle">{DREAM_CONFIG.hero.subtitle}</p>

              <div className="hud-portal-actions">
                <button type="button" className="dream-btn" onClick={onEnterDream}>
                  <Sparkles size={16} />
                  <span>{DREAM_CONFIG.hero.ctaLabel}</span>
                </button>
              </div>

              <span className="hud-scroll-hint">
                <ArrowDown size={13} />
                <span>{DREAM_CONFIG.hero.footerNote} • scroll gently to journey forward</span>
              </span>
            </motion.div>
          )}

          {/* SCENE 02 — VRINDAVAN (serene low-profile caption keeping Krishna unobstructed) */}
          {activeZone === 'vrindavan' && (
            <motion.div
              key="hud-vrindavan"
              className="hud-bottom-whisper dream-glass"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.4 }}
            >
              <span className="section-eyebrow hud-eyebrow-compact">
                <SparkleStar size={11} color="#b38941" />
                {DREAM_CONFIG.krishna.eyebrow}
              </span>
              <p className="hud-whisper-quote">{DREAM_CONFIG.krishna.divineMessage}</p>
            </motion.div>
          )}

          {/* SCENE 03 — DREAMLAND REALMS + CHRONOLOGICAL FRIENDSHIP STORY */}
          {activeZone === 'dreamland' && (
            <motion.div
              key="hud-dreamland-story"
              className="hud-bottom-whisper hud-story-whisper dream-glass"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
            >
              <div className="hud-story-whisper__meta">
                <span className="section-eyebrow hud-eyebrow-compact">
                  <SparkleStar size={11} color="#b38941" />
                  {activeRealm.title} • {DREAM_CONFIG.story.heading} ({activeChapterIdx + 1}/8)
                </span>
                <div className="hud-story-whisper__nav">
                  <button
                    type="button"
                    className="hud-mini-icon-btn"
                    onClick={() =>
                      setManualChapterOffset((c) =>
                        ((c !== null ? c : activeChapterIdx) - 1 + 8) % 8
                      )
                    }
                    aria-label="Previous story chapter"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className="hud-mini-icon-btn"
                    onClick={() =>
                      setManualChapterOffset((c) =>
                        ((c !== null ? c : activeChapterIdx) + 1) % 8
                      )
                    }
                    aria-label="Next story chapter"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              <h2 className="hud-realm-title">{activeChapter.title}</h2>
              <p className="hud-story-excerpt">{activeChapter.text}</p>

              <div className="hud-story-whisper__actions">
                <button
                  type="button"
                  className="dream-btn dream-btn--subtle hud-compact-btn"
                  onClick={() => setStoryModalOpen(true)}
                >
                  <BookOpen size={14} />
                  <span>Read Full Story (All 8 Chapters) &amp; Wishes</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* SCENE 04 — BIRTHDAY WONDERLAND & BIRTHDAY WISHES */}
          {activeZone === 'birthday' && (
            <motion.div
              key="hud-birthday"
              className="hud-birthday-wrap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="hud-top-caption dream-glass">
                <span className="section-eyebrow hud-eyebrow-compact">
                  <SparkleStar size={11} color="#b38941" />
                  {DREAM_CONFIG.birthday.eyebrow} • {DREAM_CONFIG.birthday.cakeHeading}
                </span>
                <h2 className="hud-birthday-heading">{DREAM_CONFIG.birthday.heading}</h2>
              </div>

              <div className="hud-bottom-whisper hud-birthday-controls dream-glass">
                {!candlesBlown ? (
                  <>
                    <p className="hud-realm-caption">
                      {melodyPlaying && melodyLineIdx >= 0
                        ? DREAM_CONFIG.birthday.melodyLines[melodyLineIdx]
                        : `${DREAM_CONFIG.birthday.subtext} ${DREAM_CONFIG.birthday.melodyLead}.`}
                    </p>
                    <div className="hud-btn-row">
                      <button type="button" className="dream-btn" onClick={onBlowCandles}>
                        <Flame size={15} />
                        <span>{DREAM_CONFIG.birthday.buttonLabel}</span>
                      </button>
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={onToggleMelody}
                      >
                        <Music size={14} />
                        <span>{melodyPlaying ? 'Stop Melody' : 'Play Birthday Melody'}</span>
                      </button>
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={onToggleMic}
                      >
                        {micActive ? <MicOff size={15} /> : <Mic size={15} />}
                        <span>
                          {micActive
                            ? DREAM_CONFIG.birthday.micListeningLabel
                            : DREAM_CONFIG.birthday.micLabel}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={() => setWishesOpen((v) => !v)}
                        aria-expanded={wishesOpen}
                      >
                        <Sparkles size={14} />
                        <span>{wishesOpen ? 'Hide Wishes' : 'Birthday Wishes'}</span>
                      </button>
                    </div>
                    {wishesOpen && (
                      <div className="hud-inline-wishes">
                        {DREAM_CONFIG.wishes.items.map((wish, i) => (
                          <p key={i} className="hud-inline-wish">
                            <SparkleStar size={10} color="#b38941" />
                            <span>{wish}</span>
                          </p>
                        ))}
                      </div>
                    )}
                    {micActive && (
                      <div className="hud-mic-meter" aria-label="Microphone breath level">
                        <div
                          className="hud-mic-meter__fill"
                          style={{ width: `${Math.min(100, Math.round(micLevel * 100))}%` }}
                        />
                      </div>
                    )}
                    {micError && <p className="hud-mic-error">{micError}</p>}
                  </>
                ) : !cakeCut ? (
                  <>
                    <p className="hud-whisper-quote">
                      {DREAM_CONFIG.birthday.wishGrantedMessage}
                    </p>
                    <p className="hud-realm-caption">
                      {DREAM_CONFIG.birthday.cakeSliceEyebrow} — {DREAM_CONFIG.birthday.cakeSliceHeading}
                    </p>
                    <div className="hud-btn-row">
                      <button type="button" className="dream-btn" onClick={onCutCake}>
                        <Utensils size={14} />
                        <span>Cut the Cake</span>
                      </button>
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={onToggleMelody}
                      >
                        <Music size={14} />
                        <span>{melodyPlaying ? 'Stop Melody' : 'Play Birthday Melody'}</span>
                      </button>
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={onRelightCandles}
                      >
                        <RotateCcw size={13} />
                        <span>{DREAM_CONFIG.birthday.relightLabel}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="hud-whisper-quote">
                      {DREAM_CONFIG.birthday.cakeSliceTitle}
                    </p>
                    <p className="hud-cake-sweet-note">
                      {DREAM_CONFIG.birthday.cakeSliceNote}
                    </p>
                    <p className="hud-realm-caption">{DREAM_CONFIG.birthday.thankYou}</p>
                    <div className="hud-btn-row">
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={onToggleMelody}
                      >
                        <Music size={14} />
                        <span>{melodyPlaying ? 'Stop Melody' : 'Play Birthday Melody'}</span>
                      </button>
                      <button
                        type="button"
                        className="dream-btn dream-btn--subtle"
                        onClick={onRelightCandles}
                      >
                        <RotateCcw size={13} />
                        <span>{DREAM_CONFIG.birthday.relightLabel}</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* SCENE 05 — A LITTLE PERSONAL NOTE & 8 APPRECIATIONS */}
          {activeZone === 'letter' && (
            <motion.div
              key="hud-letter"
              className="hud-letter-wrap"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              {!letterOpen ? (
                <div className="hud-bottom-whisper dream-glass">
                  <span className="section-eyebrow hud-eyebrow-compact">
                    <SparkleStar size={11} color="#b38941" />
                    {DREAM_CONFIG.letter.eyebrow}
                  </span>
                  <h2 className="hud-realm-title">{DREAM_CONFIG.letter.heading}</h2>
                  <p className="hud-realm-caption">
                    {DREAM_CONFIG.letter.subtitle} {DREAM_CONFIG.letter.closedPrompt}.
                  </p>
                  <button type="button" className="dream-btn" onClick={onToggleLetter}>
                    <MailOpen size={15} />
                    <span>Open Letter</span>
                  </button>
                </div>
              ) : (
                <LetterOverlayCard onClose={onToggleLetter} />
              )}
            </motion.div>
          )}

          {/* SCENE 06 — THE GRAND FINALE (YOU ARE MY SIRIUS) */}
          {activeZone === 'finale' && (
            <FinaleSequence
              key="hud-finale"
              onRestart={onRestartDream}
              onOpenSecret={() => setSecretOpen(true)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Expandable Editorial Modals (Storybook & One Little Secret) */}
      <AnimatePresence>
        {storyModalOpen && (
          <StorybookModal key="story-modal" onClose={() => setStoryModalOpen(false)} />
        )}
        {secretOpen && (
          <SecretModal
            key="secret-modal"
            onClose={() => setSecretOpen(false)}
            onConfirmMemory={handleConfirmSecret}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default React.memo(DreamHUD);
