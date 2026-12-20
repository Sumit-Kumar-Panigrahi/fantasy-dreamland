import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MailOpen, RotateCcw } from 'lucide-react';
import { DREAM_CONFIG, getPersonalizedLetterText } from '../data/dreamContent';
import AmbientParticles from './AmbientParticles';
import { ButterflyMotif, PeacockFeather, SparkleStar } from './DreamMotifs';

export default function LetterSection() {
  const [isOpen, setIsOpen] = useState(false);
  const [visibleWordCount, setVisibleWordCount] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const { eyebrow, heading, subtitle, closedPrompt, closeLabel, footerNote } = DREAM_CONFIG.letter;
  const { salutation, paragraphs, signatureLead, signatureName } = useMemo(
    () => getPersonalizedLetterText(DREAM_CONFIG),
    []
  );

  const paragraphTokens = useMemo(() => {
    let cursor = 0;
    return paragraphs.map((para) =>
      para.split(/\s+/).map((word) => {
        const token = { word, idx: cursor };
        cursor += 1;
        return token;
      })
    );
  }, [paragraphs]);

  const totalWords = useMemo(
    () => paragraphTokens.reduce((sum, list) => sum + list.length, 0),
    [paragraphTokens]
  );

  useEffect(() => {
    if (!isOpen) {
      setVisibleWordCount(0);
      return undefined;
    }

    if (prefersReducedMotion) {
      setVisibleWordCount(totalWords);
      return undefined;
    }

    let current = 0;
    let intervalId = null;

    const startDelay = setTimeout(() => {
      intervalId = setInterval(() => {
        current += 1;
        setVisibleWordCount(current);
        if (current >= totalWords) {
          clearInterval(intervalId);
        }
      }, 32);
    }, 280);

    return () => {
      clearTimeout(startDelay);
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOpen, totalWords, prefersReducedMotion]);

  const revealComplete = visibleWordCount >= totalWords;

  return (
    <section id="letter" className="dream-section letter-section">
      <AmbientParticles variant="petals" count={6} />

      <div className="dream-container letter-container">
        <motion.div
          className="letter-header"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {eyebrow}
          </span>
          <h2 className="section-heading">{heading}</h2>
          <p className="section-lead letter-sublead">{subtitle}</p>
        </motion.div>

        <div className="letter-stage">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.button
                key="closed-envelope"
                type="button"
                className="envelope-closed"
                onClick={() => setIsOpen(true)}
                aria-label={`Open birthday note for ${DREAM_CONFIG.recipientName}`}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 0.96 }}
                whileHover={{ y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="envelope-flap" aria-hidden="true" />
                <span className="envelope-pocket-left" aria-hidden="true" />
                <span className="envelope-pocket-right" aria-hidden="true" />

                <span className="envelope-corner-feather" aria-hidden="true">
                  <PeacockFeather size={44} />
                </span>

                <span className="envelope-addressee">
                  <span className="envelope-addressee__to">For {DREAM_CONFIG.recipientName}</span>
                  <span className="envelope-addressee__from">
                    {signatureLead} {signatureName}
                  </span>
                </span>

                <span className="wax-seal" aria-hidden="true">
                  <span className="wax-seal__ring">
                    <MailOpen size={20} strokeWidth={1.6} />
                  </span>
                </span>

                <span className="envelope-prompt">{closedPrompt}</span>
              </motion.button>
            ) : (
              <motion.article
                key="open-letter"
                className="letter-card dream-glass"
                initial={{ opacity: 0, y: 36, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.96 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                aria-label="A Little Personal Note"
              >
                <div className="letter-card__ornament" aria-hidden="true">
                  <ButterflyMotif size={36} tint="gold" />
                </div>

                <div className="letter-card__salutation">{salutation}</div>

                <div className="letter-card__paragraphs">
                  {paragraphTokens.map((tokens, pIdx) => (
                    <p key={pIdx} className="letter-card__body">
                      {tokens.map((t) => (
                        <span
                          key={t.idx}
                          className={`letter-word ${t.idx < visibleWordCount ? 'is-revealed' : ''}`}
                        >
                          {t.word}{' '}
                        </span>
                      ))}
                    </p>
                  ))}
                </div>

                <motion.div
                  className="letter-card__signature"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{
                    opacity: revealComplete ? 1 : 0,
                    y: revealComplete ? 0 : 8,
                  }}
                  transition={{ duration: 0.6 }}
                >
                  <span>{signatureLead}</span>
                  <span className="letter-card__name">{signatureName}</span>
                  <span className="letter-card__foot">{footerNote}</span>
                </motion.div>

                <div className="letter-card__footer">
                  {!revealComplete && (
                    <button
                      type="button"
                      className="dream-btn dream-btn--subtle"
                      onClick={() => setVisibleWordCount(totalWords)}
                    >
                      <span>Read Complete Note</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="dream-btn dream-btn--subtle"
                    onClick={() => setIsOpen(false)}
                  >
                    <RotateCcw size={13} />
                    <span>{closeLabel}</span>
                  </button>
                </div>
              </motion.article>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
