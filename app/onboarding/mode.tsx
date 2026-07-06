/** ModeScreen — onboarding step 1 of 2: lets the user pick adult or teen mode before continuing to ready. */

import React from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '@/src/constants/theme';
import { useUserStore } from '@/src/store/useUserStore';
import type { Mode } from '@/src/types';

/** Onboarding step 1: select adult or teen mode. */
export default function ModeScreen(): React.JSX.Element {
  const router = useRouter();
  const setMode = useUserStore((state) => state.setMode);
  const [mode, setLocalMode] = React.useState<Mode>('adult');

  const onSelectMode = (opt: Mode): void => {
    setLocalMode(opt);
  };

  const onContinue = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMode(mode);
    router.push('/onboarding/ready');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.dotsRow}>
        <View style={[styles.dot, styles.dotActive]} />
        <View style={[styles.dot, styles.dotInactive]} />
      </View>
      <Text style={styles.progress}>Step 1 of 2</Text>
      <Text style={styles.title}>Who&apos;s using Pausd?</Text>
      <View style={styles.grid}>
        {(['adult', 'teen'] as Mode[]).map((opt) => (
          <TouchableOpacity
            key={opt}
            activeOpacity={0.7}
            style={[styles.card, mode === opt && styles.active]}
            onPress={() => onSelectMode(opt)}
          >
            <Text style={styles.cardTitle}>{opt === 'adult' ? 'Adult' : 'Teen'}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity activeOpacity={0.7} style={styles.button} onPress={onContinue}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.companionBg, padding: spacing.xl },
  dotsRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  dot: { height: 3, borderRadius: 2 },
  dotActive: { width: 26, backgroundColor: colors.companionAccent },
  dotInactive: { width: 18, backgroundColor: 'rgba(0,0,0,0.12)' },
  progress: { color: colors.companionTextMuted, fontSize: 9, textTransform: 'uppercase', letterSpacing: 1.1 },
  title: { color: colors.companionText, marginTop: spacing.lg, fontSize: 22, fontWeight: '700' },
  grid: { marginTop: spacing.xl, gap: spacing.md },
  card: {
    backgroundColor: colors.companionBgCard,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  active: {
    backgroundColor: colors.companionAccentBg,
    borderWidth: 0.5,
    borderColor: 'rgba(120,84,200,0.3)',
  },
  cardTitle: { color: colors.companionText, fontSize: 18, fontWeight: '600' },
  button: {
    marginTop: 'auto',
    backgroundColor: colors.companionAccent,
    borderRadius: radius.full,
    padding: spacing.lg,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
