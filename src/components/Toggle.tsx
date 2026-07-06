/**
 * Custom on/off switch styled to match the app theme; used in settings rows
 * (e.g. notifications, streak protection) in place of the native Switch.
 */
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { colors, radius } from '@/src/constants/theme';

export interface ToggleProps {
  value: boolean;
  onValueChange: (next: boolean) => void;
}

/** Normalizes persisted or string boolean values for the switch. */
function switchValue(value: boolean): boolean {
  const raw = value as unknown;
  if (typeof raw === 'string') return raw === 'true';
  return Boolean(raw);
}

/** Custom on/off switch used in settings rows. */
export default function Toggle({ value, onValueChange }: ToggleProps): React.JSX.Element {
  const on = switchValue(value);

  const handlePress = (): void => {
    onValueChange(!on);
  };

  return (
    <TouchableOpacity
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      activeOpacity={0.7}
      onPress={handlePress}
      style={[styles.track, on && styles.trackOn]}
    >
      <View style={[styles.thumb, on && styles.thumbOn]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 44,
    height: 26,
    borderRadius: radius.full,
    backgroundColor: colors.cardBorder,
    padding: 3,
  },
  trackOn: { backgroundColor: colors.accentBorder },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.textPrimary },
  thumbOn: { marginLeft: 18, backgroundColor: colors.accent },
});
