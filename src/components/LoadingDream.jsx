import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DREAM_CONFIG } from '../data/dreamContent';
import { SparkleStar } from './DreamMotifs';

export default function LoadingDream({ progress, visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="dream-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-label="Loading A Dream Beyond Wishes"
        >
          <div className="dream-loader__card">
            <div className="dream-loader__crest" aria-hidden="true">
              <SparkleStar size={24} color="#b38941" />
            </div>
            <h2 className="dream-loader__title">{DREAM_CONFIG.siteTitle}</h2>
            <p className="dream-loader__subtitle">Weaving the dreamland sky…</p>

            <div className="dream-loader__track" aria-hidden="true">
              <div
                className="dream-loader__bar"
                style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
              />
            </div>

            <span className="dream-loader__percent">{Math.round(progress)}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

