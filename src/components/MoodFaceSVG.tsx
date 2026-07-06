/**
 * Simple SVG face icon used to render a single mood score (1-5) selector,
 * e.g. within mood check-in pickers on crisis/companion/completion screens.
 */
import React from 'react';

import Svg, { Circle, Line, Path } from 'react-native-svg';

import { colors } from '@/src/constants/theme';

export type MoodFaceVariant = 'crisis' | 'companion' | 'completion';

interface MoodFaceSVGProps {
  score: number; // mood rating 1 (worst) through 5 (best); selects which mouth path to draw
  active: boolean; // whether this face is the currently selected mood
  variant?: MoodFaceVariant; // controls color palette based on which screen/mode renders it
}

const VARIANT_STROKES: Record<
  MoodFaceVariant,
  { active: string; inactive: string; inactiveOpacity: number }
> = {
  crisis: { active: colors.crisisAccent, inactive: colors.crisisText, inactiveOpacity: 0.22 },
  companion: {
    active: colors.companionAccent,
    inactive: colors.companionText,
    inactiveOpacity: 0.18,
  },
  completion: { active: colors.crisisAccent, inactive: colors.crisisText, inactiveOpacity: 0.2 },
};

/** Renders a mood score (1–5) as a simple face icon for crisis, companion, or completion UI. */
export default function MoodFaceSVG({
  score,
  active,
  variant = 'crisis',
}: MoodFaceSVGProps): React.JSX.Element {
  const palette = VARIANT_STROKES[variant];
  const stroke = active ? palette.active : palette.inactive;
  const strokeWidth = active ? 1.7 : 1.3;
  const opacity = active ? 1 : palette.inactiveOpacity;
  const eyeY = score === 5 ? 11.5 : 12; // score 5 raises the eyes slightly to suit the wider happy mouth curve

  return (
    <Svg width={28} height={28} viewBox="0 0 28 28" fill="none" opacity={opacity}>
      <Circle cx={14} cy={14} r={12} stroke={stroke} strokeWidth={strokeWidth} />
      <Circle cx={10} cy={eyeY} r={1} fill={stroke} />
      <Circle cx={18} cy={eyeY} r={1} fill={stroke} />

      {score === 1 && (
        <>
          <Path d="M10 9.5l2 1.5" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path d="M18 9.5l-2 1.5" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Path
            d="M9 19c1-2 9-2 10 0"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {score === 2 && (
        <Path
          d="M9.5 18.5c1.5-1.5 7.5-1.5 9 0"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
      )}

      {score === 3 && (
        <Line
          x1={9.5}
          y1={18}
          x2={18.5}
          y2={18}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      )}

      {score === 4 && (
        <Path
          d="M9.5 17c1.5 2 7.5 2 9 0"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
      )}

      {score === 5 && (
        <Path
          d="M9 16.5c1.5 3 9 3 10 0"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />
      )}
    </Svg>
  );
}
