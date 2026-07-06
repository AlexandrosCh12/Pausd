/**
 * Icon set representing individual breathing techniques (box, 4-7-8,
 * physiological sigh, 5-5, and a generic fallback). `color` sets the stroke.
 */
import React from 'react';
import Svg, { Line, Path, Rect } from 'react-native-svg';

const S = 28;

/** Box breathing icon: nested squares evoking the 4-phase equal-count pattern. */
export function IconBoxBreathing({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 28 28" fill="none">
      <Rect x={6} y={6} width={16} height={16} rx={1.5} stroke={color} strokeWidth={1.6} />
      <Rect x={10} y={10} width={8} height={8} rx={1} stroke={color} strokeWidth={1.4} />
    </Svg>
  );
}

/** 4-7-8 breathing icon: circular lung-like shape. */
export function Icon478Breathing({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 28 28" fill="none">
      <Path
        d="M22 14c0 5.5-4.5 10-10 10a10 10 0 0 1-10-10h6a4 4 0 0 0 4 4 4 4 0 0 0 4-4h6Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Physiological sigh icon: two wavy breath lines above a flat exhale line. */
export function IconPhysiologicalSigh({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 28 28" fill="none">
      <Path d="M4 12c2.5-3 5-3 7 0s4.5 3 7 0 5.5-3 8 0" stroke={color} strokeWidth={1.4} strokeLinecap="round" fill="none" />
      <Path d="M4 18c2.5-3 5-3 7 0s4.5 3 7 0 5.5-3 8 0" stroke={color} strokeWidth={1.4} strokeLinecap="round" fill="none" />
      <Line x1={4} y1={22} x2={24} y2={22} stroke={color} strokeWidth={1.4} strokeLinecap="round" />
    </Svg>
  );
}

/** 5-5 breathing icon: single symmetric wave for the equal inhale/exhale count. */
export function Icon55Breathing({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 28 28" fill="none">
      <Path
        d="M3 14c2.2-5 5.3-8 8.5-8s6.3 3 8.5 8 5.3 8 8.5 8"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  );
}

/** Fallback icon used for techniques without a dedicated icon, or while locked behind Pro. */
export function IconGenericTechnique({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 28 28" fill="none">
      <Path
        d="M14 6v16M10 10h8M10 18h8"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}
