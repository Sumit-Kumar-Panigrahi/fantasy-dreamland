import React, { useEffect, useRef, useState } from 'react';

/**
 * Subtle golden starlight cursor for fine-pointer desktop devices only.
 * Runs RAF only while converging toward the pointer target and goes completely idle at rest.
 */
export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const cursorRef = useRef(null);
  const posRef = useRef({ x: -100, y: -100, tx: -100, ty: -100 });

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!finePointer.matches || reducedMotion.matches) {
      setEnabled(false);
      return undefined;
    }

    setEnabled(true);
    let rafId = 0;

    const tick = () => {
      rafId = 0;
      const p = posRef.current;
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      p.x += dx * 0.24;
      p.y += dy * 0.24;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      }
      if (!document.hidden && (Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15)) {
        rafId = requestAnimationFrame(tick);
      } else {
        p.x = p.tx;
        p.y = p.ty;
      }
    };

    const onMove = (e) => {
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;
      if (posRef.current.x < -50) {
        posRef.current.x = e.clientX;
        posRef.current.y = e.clientY;
      }

      if (cursorRef.current) {
        const isInteractive = Boolean(
          e.target?.closest?.('button, a, [role="button"], canvas')
        );
        cursorRef.current.classList.toggle('is-interactive', isInteractive);
      }
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div ref={cursorRef} className="dream-cursor" aria-hidden="true">
      <span className="dream-cursor__ring" />
      <span className="dream-cursor__dot" />
    </div>
  );
}
