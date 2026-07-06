/**
 * Generic tappable settings list row with an optional leading icon and
 * trailing accessory (e.g. chevron or value text).
 *
 * NOTE: this appears to duplicate the similar SettingsRow defined locally
 * inside SettingsModal.tsx; the two are not the same component/import.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, spacing } from '../constants/theme';

interface Props {
  label: string;
  icon?: React.ReactNode;
  right?: React.ReactNode; // trailing content, e.g. chevron, value text, or a control
  onPress?: () => void;
}

export default function SettingsRow({ label, icon, right, onPress }: Props): React.JSX.Element {
  const disabled = onPress === undefined; // row renders non-interactive when no handler is given
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} disabled={disabled} style={styles.row}>
      <View style={styles.left}>{icon}<Text style={styles.label}>{label}</Text></View>
      {right}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  label: { color: colors.textPrimary, fontSize: 12 },
});
