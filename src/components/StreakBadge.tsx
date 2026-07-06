/**
 * Small pill badge showing the user's current daily streak count.
 */
import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../constants/theme';

/** `streak`: number of consecutive active days to display. */
export default function StreakBadge({ streak }: { streak: number }): React.JSX.Element {
  return (
    <View style={styles.wrap}>
      <Feather name="zap" color={colors.accentPink} size={16} />
      <Text style={styles.text}>{streak} day streak</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderColor: colors.accentBorder, backgroundColor: colors.accentBg, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  text: { color: colors.textPrimary },
});
