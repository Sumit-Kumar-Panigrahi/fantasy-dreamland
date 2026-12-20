import React from 'react';

/**
 * Refined, stationery-grade SVG motifs for Fantasy Dreamland:
 * LotusFlower, PeacockFeather, BansuriFlute, ButterflyMotif, SparkleStar.
 */

export function LotusFlower({ className = '', size = 120, variant = 'blush' }) {
  const palette =
    variant === 'pearl'
      ? { outer: '#fdf8fb', mid: '#f8e6ee', inner: '#f3d4e3', center: '#e5be73' }
      : { outer: '#fae4ee', mid: '#f5cde0', inner: '#eec0d7', center: '#d9b571' };

  return (
    <svg
      width={size}
      height={size * 0.72}
      viewBox="0 0 140 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`lotusOuter-${variant}`} x1="70" y1="15" x2="70" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor={palette.outer} stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={`lotusInner-${variant}`} x1="70" y1="8" x2="70" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="100%" stopColor={palette.inner} stopOpacity="0.94" />
        </linearGradient>
      </defs>
      {/* Back side petals */}
      <path
        d="M70 84C42 84 18 68 12 46C30 46 50 58 70 84Z"
        fill={`url(#lotusOuter-${variant})`}
        stroke="#cca45d"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <path
        d="M70 84C98 84 122 68 128 46C110 46 90 58 70 84Z"
        fill={`url(#lotusOuter-${variant})`}
        stroke="#cca45d"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      {/* Mid petals */}
      <path
        d="M70 84C46 76 32 54 32 30C49 38 62 56 70 84Z"
        fill={palette.mid}
        fillOpacity="0.88"
        stroke="#cca45d"
        strokeOpacity="0.5"
        strokeWidth="0.9"
      />
      <path
        d="M70 84C94 76 108 54 108 30C91 38 78 56 70 84Z"
        fill={palette.mid}
        fillOpacity="0.88"
        stroke="#cca45d"
        strokeOpacity="0.5"
        strokeWidth="0.9"
      />
      {/* Center crowning petal */}
      <path
        d="M70 84C54 66 53 36 70 12C87 36 86 66 70 84Z"
        fill={`url(#lotusInner-${variant})`}
        stroke="#cca45d"
        strokeOpacity="0.65"
        strokeWidth="1.05"
      />
      {/* Delicate gold stamen */}
      <circle cx="70" cy="48" r="2.1" fill={palette.center} />
      <circle cx="64.5" cy="52" r="1.5" fill={palette.center} fillOpacity="0.8" />
      <circle cx="75.5" cy="52" r="1.5" fill={palette.center} fillOpacity="0.8" />
      {/* Soft lily pad reflection */}
      <ellipse cx="70" cy="87" rx="46" ry="5.5" fill="#d9ece8" fillOpacity="0.55" />
    </svg>
  );
}

export function PeacockFeather({ className = '', size = 110 }) {
  return (
    <svg
      width={size}
      height={size * 1.45}
      viewBox="0 0 110 160"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="peacockEyeGlow" cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor="#6c8fc7" stopOpacity="0.88" />
          <stop offset="48%" stopColor="#65a8a6" stopOpacity="0.8" />
          <stop offset="82%" stopColor="#e5c88d" stopOpacity="0.78" />
          <stop offset="100%" stopColor="#d9b571" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="peacockPlume" x1="55" y1="8" x2="55" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#cce7e4" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#dfd5f4" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#f6e7c8" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      {/* Delicate wispy barbules */}
      <path
        d="M55 12C33 22 18 46 21 75C24 102 42 120 55 128C68 120 86 102 89 75C92 46 77 22 55 12Z"
        fill="url(#peacockPlume)"
        stroke="#cca45d"
        strokeOpacity="0.38"
        strokeWidth="0.9"
      />
      {/* Fine radiating feather strands */}
      {[
        'M55 72 C42 54, 30 48, 22 48',
        'M55 78 C38 68, 26 68, 19 72',
        'M55 86 C38 84, 28 90, 24 96',
        'M55 72 C68 54, 80 48, 88 48',
        'M55 78 C72 68, 84 68, 91 72',
        'M55 86 C72 84, 82 90, 86 96',
        'M55 62 C46 42, 42 28, 43 17',
        'M55 62 C64 42, 68 28, 67 17',
      ].map((d, idx) => (
        <path
          key={idx}
          d={d}
          stroke="#7bb2a8"
          strokeOpacity="0.45"
          strokeWidth="0.85"
          strokeLinecap="round"
        />
      ))}
      {/* Golden-teal eye */}
      <ellipse cx="55" cy="54" rx="22" ry="27" fill="url(#peacockEyeGlow)" />
      <ellipse cx="55" cy="53" rx="13.5" ry="17" fill="#dcebf6" fillOpacity="0.7" stroke="#cca45d" strokeWidth="0.9" />
      <ellipse cx="55" cy="52" rx="8.5" ry="11.5" fill="#5e9ca0" fillOpacity="0.82" />
      <path
        d="M55 44C50 44 47 48.5 47 53C47 57.5 50.5 61 55 61C59.5 61 63 57.5 63 53C63 48.5 60 44 55 44ZM55 56C53.2 56 51.8 54.4 51.8 52.5C51.8 50.6 53.2 49 55 49C56.8 49 58.2 50.6 58.2 52.5C58.2 54.4 56.8 56 55 56Z"
        fill="#445c8a"
        fillOpacity="0.86"
      />
      {/* Quill stem */}
      <path
        d="M55 55 C55 92, 54 126, 52 154"
        stroke="#cca45d"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BansuriFlute({ className = '', width = 220 }) {
  return (
    <svg
      width={width}
      height={width * 0.22}
      viewBox="0 0 260 56"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fluteGold" x1="12" y1="28" x2="248" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3dfb7" />
          <stop offset="50%" stopColor="#d9b571" />
          <stop offset="100%" stopColor="#e8cfa0" />
        </linearGradient>
      </defs>
      {/* Flute body */}
      <rect
        x="14"
        y="22"
        width="232"
        height="11"
        rx="5.5"
        fill="url(#fluteGold)"
        stroke="#b38941"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      {/* Decorative silk thread bands */}
      {[42, 92, 168, 224].map((x) => (
        <rect
          key={x}
          x={x}
          y="21.5"
          width="4"
          height="12"
          rx="1.5"
          fill="#ebb3cc"
          fillOpacity="0.85"
        />
      ))}
      {/* Mouth hole & finger holes */}
      <circle cx="58" cy="27.5" r="2.2" fill="#6f4f32" fillOpacity="0.65" />
      {[114, 128, 142, 156, 184, 198].map((cx) => (
        <circle key={cx} cx={cx} cy="27.5" r="2" fill="#6f4f32" fillOpacity="0.58" />
      ))}
      {/* Tiny hanging silk tassel */}
      <path d="M44 33 C40 42, 36 47, 33 52" stroke="#cca45d" strokeWidth="1" />
      <circle cx="33" cy="52" r="2" fill="#ebb3cc" />
      {/* Floating musical sparks */}
      <path d="M128 11 C128 7, 132 5, 134 8 C134 11, 130 13, 128 11Z" fill="#cca45d" fillOpacity="0.65" />
      <circle cx="152" cy="8" r="1.4" fill="#c5b2ea" />
      <circle cx="104" cy="12" r="1.2" fill="#ebb3cc" />
    </svg>
  );
}

export function ButterflyMotif({ className = '', size = 44, tint = 'blush' }) {
  const colors =
    tint === 'lavender'
      ? { top: '#e2d6fa', bottom: '#d4e6fa', vein: '#b59ce0' }
      : tint === 'gold'
        ? { top: '#faeccb', bottom: '#fce7f0', vein: '#cca45d' }
        : { top: '#fbe2ec', bottom: '#eee4fa', vein: '#d39bb6' };

  return (
    <svg
      width={size}
      height={size * 0.85}
      viewBox="0 0 60 52"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <g style={{ transformOrigin: '30px 26px', animation: 'butterflyFlutter 3.2s ease-in-out infinite' }}>
        {/* Left wings */}
        <path
          d="M29 24C21 9 5 5 5 18C5 26 16 29 29 26Z"
          fill={colors.top}
          fillOpacity="0.88"
          stroke={colors.vein}
          strokeWidth="0.9"
        />
        <path
          d="M29 27C19 29 10 36 13 44C17 50 26 42 29 30Z"
          fill={colors.bottom}
          fillOpacity="0.88"
          stroke={colors.vein}
          strokeWidth="0.9"
        />
        {/* Right wings */}
        <path
          d="M31 24C39 9 55 5 55 18C55 26 44 29 31 26Z"
          fill={colors.top}
          fillOpacity="0.88"
          stroke={colors.vein}
          strokeWidth="0.9"
        />
        <path
          d="M31 27C41 29 50 36 47 44C43 50 34 42 31 30Z"
          fill={colors.bottom}
          fillOpacity="0.88"
          stroke={colors.vein}
          strokeWidth="0.9"
        />
      </g>
      {/* Body & antennae */}
      <ellipse cx="30" cy="28" rx="1.6" ry="8" fill="#8b738f" fillOpacity="0.7" />
      <path d="M29 20C27 14 24 12 22 12" stroke="#8b738f" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M31 20C33 14 36 12 38 12" stroke="#8b738f" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

export function SparkleStar({ className = '', size = 18, color = '#cca45d' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2C12.7 7.6 16.4 11.3 22 12C16.4 12.7 12.7 16.4 12 22C11.3 16.4 7.6 12.7 2 12C7.6 11.3 11.3 7.6 12 2Z"
        fill={color}
        fillOpacity="0.75"
      />
    </svg>
  );
}

