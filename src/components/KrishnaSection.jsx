import React from 'react';
import { motion } from 'framer-motion';
import { DREAM_CONFIG } from '../data/dreamContent';
import AmbientParticles from './AmbientParticles';
import { BansuriFlute, LotusFlower, PeacockFeather, SparkleStar } from './DreamMotifs';

export default function KrishnaSection() {
  const { eyebrow, heading, message, sanctuaryNote, imageSrc, imageAlt, placeholderTitle, placeholderCaption } =
    DREAM_CONFIG.krishna;

  return (
    <section id="krishna" className="dream-section krishna-section">
      {/* Golden morning sunlight & Vrindavan mist */}
      <div className="krishna-sunlight" aria-hidden="true" />
      <AmbientParticles variant="petals" count={6} />

      <div className="dream-container krishna-grid">
        {/* Left: Sacred Arch Frame for Approved Krishna Artwork */}
        <motion.div
          className="krishna-visual"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="krishna-peacock-left" aria-hidden="true">
            <PeacockFeather size={92} />
          </div>
          <div className="krishna-peacock-right" aria-hidden="true">
            <PeacockFeather size={84} />
          </div>

          <div className="krishna-arch-frame dream-glass">
            <div className="krishna-arch-inner">
              {imageSrc ? (
                <>
                  <div className="krishna-artwork-halo" aria-hidden="true" />
                  <img
                    src={imageSrc}
                    alt={imageAlt}
                    className="krishna-artwork"
                    loading="lazy"
                  />
                </>
              ) : (
                <div className="krishna-placeholder" role="img" aria-label={imageAlt}>
                  <div className="krishna-placeholder__halo" aria-hidden="true" />
                  <PeacockFeather size={76} className="krishna-placeholder__feather" />
                  <BansuriFlute width={170} className="krishna-placeholder__flute" />
                  <div className="krishna-placeholder__text">
                    <span className="krishna-placeholder__title">{placeholderTitle}</span>
                    <span className="krishna-placeholder__caption">{placeholderCaption}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Peaceful Lotus Pond Pedestal */}
            <div className="krishna-pond" aria-hidden="true">
              <div className="krishna-pond__ripple krishna-pond__ripple--1" />
              <div className="krishna-pond__ripple krishna-pond__ripple--2" />
              <div className="krishna-pond__lotuses">
                <LotusFlower size={74} variant="pearl" className="krishna-lotus--side" />
                <LotusFlower size={102} variant="blush" className="krishna-lotus--center" />
                <LotusFlower size={74} variant="pearl" className="krishna-lotus--side" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right: Devotional Blessing Message */}
        <motion.div
          className="krishna-copy"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="section-eyebrow">
            <SparkleStar size={12} color="#b38941" />
            {eyebrow}
          </span>

          <h2 className="section-heading">{heading}</h2>

          <p className="section-lead krishna-message">{message}</p>

          <div className="krishna-flute-divider" aria-hidden="true">
            <BansuriFlute width={190} />
          </div>

          <p className="krishna-sanctuary-note">{sanctuaryNote}</p>
        </motion.div>
      </div>
    </section>
  );
}

