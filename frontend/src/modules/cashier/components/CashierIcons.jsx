import React from 'react';

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function BrandReceiptIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} {...base}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M6 8h12M6 12h4M6 16h2M14 12h4v4h-4z" />
    </svg>
  );
}

export function ReceiptIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M8 7h8M8 11h8M8 15h4" />
    </svg>
  );
}

export function ChartIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M3 3v18h18" />
      <path d="M7 16v-5M12 16V8M17 16v-3" />
    </svg>
  );
}

export function BellIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

export function SearchIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} {...base}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function AlertIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} {...base}>
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

export function CardIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} {...base}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  );
}

export function PrinterIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  );
}

export function CashIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} {...base}>
      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

export function QrPlaceholder() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" fill="currentColor" aria-label="QR chuyển khoản mẫu">
      <rect x="4" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="12" y="12" width="12" height="12" />
      <rect x="68" y="4" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="76" y="12" width="12" height="12" />
      <rect x="4" y="68" width="28" height="28" rx="3" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="12" y="76" width="12" height="12" />
      <rect x="42" y="8" width="8" height="8" />
      <rect x="52" y="16" width="8" height="8" />
      <rect x="42" y="34" width="16" height="8" />
      <rect x="8" y="44" width="14" height="8" />
      <rect x="28" y="44" width="8" height="16" />
      <rect x="46" y="48" width="12" height="12" />
      <rect x="68" y="44" width="8" height="18" />
      <rect x="82" y="44" width="12" height="8" />
      <rect x="44" y="72" width="10" height="10" />
      <rect x="62" y="70" width="14" height="8" />
      <rect x="82" y="66" width="10" height="22" />
      <rect x="58" y="84" width="16" height="10" />
    </svg>
  );
}
