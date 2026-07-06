/**
 * Row of five selectable mood-face icons (1-5) used for mood check-in input,
 * with a glow highlight on the active selection. See also MoodFaceSVG.tsx
 * for the simpler single-face variant used elsewhere.
 */
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { MoodFaceVariant } from './MoodFaceSVG';

interface MoodFacesProps {
  activeScore: number | null; // currently selected mood score, or null if none chosen yet
  onSelect: (score: number) => void;
  variant?: MoodFaceVariant; // color palette based on which screen/mode renders it
}

const MOOD_SCORES = [1, 2, 3, 4, 5] as const;

// Per-variant stroke/fill colors for active vs. inactive faces, plus the glow color
// shown behind the active selection.
const VARIANT_STROKES: Record<MoodFaceVariant, { active: string; inactive: string; inactiveOpacity: number; glow: string }> = {
  crisis: { active: '#7854C8', inactive: '#FFFFFF', inactiveOpacity: 0.22, glow: 'rgba(120,84,200,0.2)' },
  companion: { active: '#7854C8', inactive: '#1A1A1A', inactiveOpacity: 0.18, glow: 'rgba(120,84,200,0.12)' },
  completion: { active: '#7854C8', inactive: '#FFFFFF', inactiveOpacity: 0.2, glow: 'rgba(120,84,200,0.15)' },
};

/** Builds the SVG mouth curve path for a given mood score (1=deep frown ... 5=big smile). */
function mouthPath(score: number): string {
  const cx = 14;
  const mouthY = 19;
  switch (score) {
    case 1:
      return `M ${cx - 6} ${mouthY - 1} Q ${cx} ${mouthY + 5} ${cx + 6} ${mouthY - 1}`;
    case 2:
      return `M ${cx - 5.5} ${mouthY} Q ${cx} ${mouthY + 3.5} ${cx + 5.5} ${mouthY}`;
    case 3:
      return `M ${cx - 5} ${mouthY + 0.5} L ${cx + 5} ${mouthY + 0.5}`;
    case 4:
      return `M ${cx - 5.5} ${mouthY + 1} Q ${cx} ${mouthY - 3} ${cx + 5.5} ${mouthY + 1}`;
    case 5:
    default:
      return `M ${cx - 6} ${mouthY + 1} Q ${cx} ${mouthY - 5} ${cx + 6} ${mouthY + 1}`;
  }
}

/** Single face icon within the row; `active` toggles color/stroke weight and eyebrow rendering for score 1. */
function MoodFaceSvg({
  score,
  active,
  variant,
}: {
  score: number;
  active: boolean;
  variant: MoodFaceVariant;
}): React.JSX.Element {
  const palette = VARIANT_STROKES[variant];
  const stroke = active ? palette.active : palette.inactive;
  const strokeWidth = active ? 1.8 : 1.3;
  const opacity = active ? 1 : palette.inactiveOpacity;

  return (
    <Svg width={32} height={32} viewBox="0 0 28 28" fill="none" opacity={opacity}>
      <Circle cx={14} cy={14} r={11} stroke={stroke} strokeWidth={strokeWidth} />
      <Circle cx={10} cy={11} r={1.35} fill={stroke} />
      <Circle cx={18} cy={11} r={1.35} fill={stroke} />
      {score === 1 ? (
        <>
          <Path
            d="M 6.5 8.5 Q 9.5 6 11.5 8.5"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 16.5 8.5 Q 18.5 6 21.5 8.5"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : null}
      <Path d={mouthPath(score)} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Renders the 1-5 selectable mood row and highlights `activeScore` with a glow. */
export default function MoodFaces({
  activeScore,
  onSelect,
  variant = 'crisis',
}: MoodFacesProps): React.JSX.Element {
  const palette = VARIANT_STROKES[variant];

  return (
    <View style={styles.row}>
      {MOOD_SCORES.map((score) => {
        const active = activeScore === score;
        return (
          <Pressable key={score} style={styles.item} onPress={() => onSelect(score)}>
            <View style={styles.faceWrap}>
              {active ? (
                <View style={[styles.activeGlow, { backgroundColor: palette.glow }]} />
              ) : null}
              <MoodFaceSvg score={score} active={active} variant={variant} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginBottom: 4,
    width: '100%',
  },
  item: { flex: 1, alignItems: 'center' },
  faceWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeGlow: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
  },
});
