import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DREAM_CONFIG } from '../data/dreamContent';
import AmbientParticles from './AmbientParticles';
import { LotusFlower, SparkleStar } from './DreamMotifs';

/**
 * 2D Fallback section displaying the Birthday Wishes, the 8 chronological chapters
 * of Our Story, Moments to Remember, and 8 Things I Appreciate About You.
 */
export default function StorySection() {
  const [flippedIndices, setFlippedIndices] = useState([]);
  const { eyebrow, heading, subtitle, chapters, momentsEyebrow, momentsHeading, momentsSubtitle, moments } =
    DREAM_CONFIG.story;

  const toggleCard = (idx) => {
    setFlippedIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  return (
    <section id="story" className="dream-section story-section">
      <AmbientParticles variant="dream" count={7} />

      <div className="dream-container story-container">
        {/* Birthday Wishes Band */}
        <motion.div
          className="story-header"
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75 }}
        >
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {DREAM_CONFIG.wishes.eyebrow}
          </span>
          <h2 className="section-heading">{DREAM_CONFIG.wishes.heading}</h2>

          <div className="story-wishes-grid">
            {DREAM_CONFIG.wishes.items.map((wish, idx) => (
              <div key={idx} className="story-wish-card dream-glass">
                <SparkleStar size={12} color="#b38941" />
                <p>{wish}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Chronological 8-Chapter Story */}
        <div className="story-block">
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {eyebrow}
          </span>
          <h2 className="section-heading">{heading}</h2>
          <p className="section-lead story-lead">{subtitle}</p>

          <div className="story-timeline">
            {chapters.map((chapter) => (
              <motion.article
                key={chapter.id}
                className="story-chapter dream-glass"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55 }}
              >
                <span className="story-chapter__dot" aria-hidden="true">
                  <SparkleStar size={10} color="#b38941" />
                </span>
                <h3 className="story-chapter__title">{chapter.title}</h3>
                <p className="story-chapter__text">{chapter.text}</p>
              </motion.article>
            ))}
          </div>
        </div>

        {/* Moments to Remember */}
        <div className="story-block">
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {momentsEyebrow}
          </span>
          <h3 className="story-subheading">{momentsHeading}</h3>
          <p className="story-lead">{momentsSubtitle}</p>

          <div className="story-moments-row">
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

        {/* 8 Things I Appreciate About You */}
        <div className="story-block">
          <h3 className="story-subheading">{DREAM_CONFIG.appreciation.heading}</h3>
          <p className="story-lead">{DREAM_CONFIG.appreciation.subtitle}</p>

          <div className="story-reasons-grid">
            {DREAM_CONFIG.appreciation.items.map((item, idx) => {
              const isFlipped = flippedIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`hud-reason-card ${isFlipped ? 'is-flipped' : ''}`}
                  onClick={() => toggleCard(idx)}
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
        </div>
      </div>
    </section>
  );
}
