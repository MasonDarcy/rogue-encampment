import { memo } from 'react';
import type { Produce } from '../data/types';
import type { Status } from '../lib/season';
import { Icon } from './Icon';

const RIM: Record<Produce['origin'], string> = { local: 'rim-gold', import: 'rim-copper', yearround: 'rim-silver' };
const FIELD: Record<Produce['origin'], string> = { local: 'field-local', import: 'field-import', yearround: 'field-year' };

/** Shared gradients and filters; mounted once so every badge (wheel or sidebar) can reference them. */
export function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <linearGradient id="rim-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e2a2" />
          <stop offset="0.45" stopColor="#c99a3e" />
          <stop offset="0.7" stopColor="#8a6424" />
          <stop offset="1" stopColor="#e2c27a" />
        </linearGradient>
        <linearGradient id="rim-copper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4c4a0" />
          <stop offset="0.45" stopColor="#c0703e" />
          <stop offset="0.7" stopColor="#7e3e1e" />
          <stop offset="1" stopColor="#dc9c72" />
        </linearGradient>
        <linearGradient id="rim-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#b4b8bc" />
          <stop offset="0.7" stopColor="#70767c" />
          <stop offset="1" stopColor="#d8dcdf" />
        </linearGradient>
        <radialGradient id="field-local" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#efe2c4" />
        </radialGradient>
        <radialGradient id="field-import" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f7fbfb" />
          <stop offset="1" stopColor="#d6e4e6" />
        </radialGradient>
        <radialGradient id="field-year" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#f6faef" />
          <stop offset="1" stopColor="#d9e4c8" />
        </radialGradient>
        <radialGradient id="center-disk" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#efe4cc" />
        </radialGradient>
        <radialGradient id="center-disk-dark" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#2e281f" />
          <stop offset="1" stopColor="#1a1611" />
        </radialGradient>
        <filter id="pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="1.6" stdDeviation="1.6" floodColor="#3a2a10" floodOpacity="0.35" />
        </filter>
        <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="10" floodColor="#3a2a10" floodOpacity="0.18" />
        </filter>
      </defs>
    </svg>
  );
}

interface BadgeProps {
  item: Produce;
  r: number;
  status?: Status;
}

/** An enamel pin: metal rim, glossy enamel field, cloisonné icon. Drawn centred on 0,0. */
export const Badge = memo(function Badge({ item, r, status = 'season' }: BadgeProps) {
  const k = (r - 3.2) / 14.5;
  return (
    <g className={`badge s-${status}`}>
      {status === 'peak' && <circle className="peak-halo" r={r + 5} fill="none" stroke={item.colors.main} strokeWidth={2} />}
      <circle r={r + 2.2} fill={`url(#${RIM[item.origin]})`} filter="url(#pin-shadow)" />
      <circle r={r - 0.3} fill={`url(#${FIELD[item.origin]})`} stroke="#00000026" strokeWidth={0.6} />
      <g transform={`scale(${k})`}>
        <Icon art={item.art} colors={item.colors} />
      </g>
      <path
        d={`M${-r * 0.72},${-r * 0.18} A${r * 0.74},${r * 0.74} 0 0 1 ${-r * 0.1},${-r * 0.73}`}
        stroke="#fff"
        strokeWidth={r * 0.1}
        strokeLinecap="round"
        fill="none"
        opacity={0.6}
      />
    </g>
  );
});

export function MiniBadge({ item, size = 32, status }: { item: Produce; size?: number; status?: Status }) {
  return (
    <svg width={size} height={size} viewBox="-22 -22 44 44" aria-hidden className="mini-badge">
      <Badge item={item} r={18} status={status === 'peak' ? 'season' : status} />
    </svg>
  );
}
