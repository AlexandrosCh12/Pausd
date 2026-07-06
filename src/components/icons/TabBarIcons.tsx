/**
 * Icon set for the bottom tab bar (home, breathe, journal, settings).
 * `color` sets the stroke/fill; `focused` (where supported) switches to a
 * bolder/filled style for the active tab.
 */
import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

const S = 24;

/** Home tab icon; renders filled when `focused`, outlined otherwise. */
export function TabHomeIcon({
  color,
  focused,
}: {
  color: string;
  focused?: boolean;
}): React.JSX.Element {
  if (focused) {
    return (
      <Svg width={S} height={S} viewBox="0 0 24 24" fill="none">
        <Path
          d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
          fill={color}
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }
  return (
    <Svg width={S} height={S} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Breathe tab icon (lung/drop shape); `focused` thickens the stroke. */
export function TabBreatheIcon({
  color,
  focused,
}: {
  color: string;
  focused?: boolean;
}): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3c-2.5 3-4 6.2-4 9.5a4 4 0 0 0 8 0C16 9.2 14.5 6 12 3Z"
        stroke={color}
        strokeWidth={focused ? 2.5 : 1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8 18c1.2 1.5 2.8 2.5 4 2.5s2.8-1 4-2.5"
        stroke={color}
        strokeWidth={focused ? 2.5 : 1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Journal tab icon (notebook lines); `focused` thickens the stroke. */
export function TabJournalIcon({
  color,
  focused,
}: {
  color: string;
  focused?: boolean;
}): React.JSX.Element {
  const w = focused ? 2.5 : 1.8;
  return (
    <Svg width={S} height={S} viewBox="0 0 24 24" fill="none">
      <Rect x={5} y={3} width={14} height={18} rx={2} stroke={color} strokeWidth={w} />
      <Line x1={8} y1={8} x2={16} y2={8} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <Line x1={8} y1={11} x2={16} y2={11} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <Line x1={8} y1={14} x2={14} y2={14} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </Svg>
  );
}

/** Settings tab icon (gear); does not support a `focused` state. */
export function TabSettingsIcon({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={S} height={S} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1} />
      <Circle cx={12} cy={5} r={1.25} fill={color} />
      <Circle cx={12} cy={19} r={1.25} fill={color} />
      <Circle cx={5} cy={12} r={1.25} fill={color} />
      <Circle cx={19} cy={12} r={1.25} fill={color} />
    </Svg>
  );
}
