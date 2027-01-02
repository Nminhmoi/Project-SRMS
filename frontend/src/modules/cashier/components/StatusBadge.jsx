import React from 'react';

const TONE_MAP = {
  green: 'pos-badge pos-badge-green',
  amber: 'pos-badge pos-badge-amber',
  red: 'pos-badge pos-badge-red',
};

export default function StatusBadge({ tone = 'amber', icon, label }) {
  return (
    <span className={TONE_MAP[tone] || TONE_MAP.amber}>
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
    </span>
  );
}
