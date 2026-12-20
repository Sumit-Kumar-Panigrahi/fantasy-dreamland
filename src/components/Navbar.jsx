import React, { useEffect, useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import { DREAM_CONFIG } from '../data/dreamContent';
import { SparkleStar } from './DreamMotifs';

export default function Navbar({ isMuted, onToggleSound }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = DREAM_CONFIG.sections.map((s) => s.id);
    const elements = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
    if (elements.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className={`dream-nav-wrapper ${scrolled ? 'is-scrolled' : ''}`}>
      <nav className="dream-nav" aria-label="Primary navigation">
        <a
          href="#hero"
          className="dream-nav__brand"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
        >
          <SparkleStar size={16} color="#b38941" />
          <span>{DREAM_CONFIG.siteTitle}</span>
        </a>

        <ul className="dream-nav__links">
          {DREAM_CONFIG.sections.map((sec) => (
            <li key={sec.id}>
              <a
                href={`#${sec.id}`}
                className={`dream-nav__link ${activeId === sec.id ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(sec.id);
                }}
              >
                {sec.shortLabel}
              </a>
            </li>
          ))}
        </ul>

        <div className="dream-hud-controls">
          {typeof onToggleSound === 'function' && (
            <button
              type="button"
              className="dream-hud-sound-btn"
              onClick={onToggleSound}
              aria-label={isMuted ? 'Enable ambient dream sound' : 'Mute ambient sound'}
              aria-pressed={!isMuted}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              <span className="dream-hud-sound-label">{isMuted ? 'Sound Off' : 'Sound On'}</span>
            </button>
          )}

          <button
            type="button"
            className="dream-nav__toggle"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="dream-nav__drawer dream-glass" role="dialog" aria-label="Section menu">
          {DREAM_CONFIG.sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`dream-nav__drawer-link ${activeId === sec.id ? 'is-active' : ''}`}
              onClick={() => handleNavClick(sec.id)}
            >
              <span>{sec.label}</span>
              <SparkleStar size={12} color="#cca45d" />
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
