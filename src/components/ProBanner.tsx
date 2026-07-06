/**
 * Promotional banner prompting the user to unlock Pausd Pro; used where
 * Pro features are gated (e.g. technique list, settings).
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing, typography } from '../constants/theme';

/** `onPress`: navigates to or opens the paywall/purchase flow. */
export default function ProBanner({ onPress }: { onPress: () => void }): React.JSX.Element {
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={styles.wrap}>
      <View>
        <Text style={styles.title}>Unlock Pausd Pro</Text>
        <Text style={styles.body}>More techniques and custom breathing.</Text>
      </View>
      <Text style={styles.cta}>$4.99</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.accentBg,
    borderColor: colors.accentBorder,
    borderWidth: 0.5,
    borderRadius: radius.lg,
    padding: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { color: colors.textPrimary, ...(typography.sectionHeading as object) },
  body: { color: colors.textSecondary, marginTop: spacing.xs, ...(typography.body as object) },
  cta: { color: colors.accent },
});
