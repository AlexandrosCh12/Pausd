/**
 * IntentionScreen — final "Focus" step in the pre-event protocol chain; asks the user
 * to hold a single clear intention for a target duration before continuing.
 */
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { advancePreEventProtocol, decodePreEventPayload } from '@/src/utils/preEventChain';

/** Timed intention-setting step; only reachable via the pre-event protocol chain. */
export default function IntentionScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ pe?: string }>();
  const peRaw = typeof params.pe === 'string' ? params.pe : params.pe?.[0];
  const payload = React.useMemo(() => decodePreEventPayload(peRaw), [peRaw]);
  const currentStep = payload ? payload.steps[payload.i] : undefined;
  const targetSec = currentStep?.sec ?? 120; // default dwell time when no protocol-specified duration

  const [elapsed, setElapsed] = React.useState(0); // seconds spent on this screen
  const [ready, setReady] = React.useState(false); // becomes true once elapsed >= targetSec, unlocking continue

  React.useEffect(() => {
    const t = setInterval(() => {
      setElapsed((e) => {
        const n = e + 1;
        if (n >= targetSec) setReady(true);
        return n;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [targetSec]);

  const fmt = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const onContinue = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // If part of a protocol chain, advance to the next step; otherwise just go back.
    if (payload) advancePreEventProtocol(router, payload);
    else router.back();
  };

  const onBack = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <TouchableOpacity hitSlop={12} onPress={onBack} style={styles.backBtn} accessibilityRole="button">
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
      <View style={styles.center}>
        <Text style={styles.label}>INTENTION</Text>
        <Text style={styles.title}>Set one clear intention for what happens next.</Text>
        <Text style={styles.timer}>{fmt(elapsed)}</Text>
        <Text style={styles.hint}>{ready ? 'When you are ready, continue.' : 'Stay with it.'}</Text>
      </View>
      <TouchableOpacity
        activeOpacity={0.85}
        style={[styles.cta, !ready && styles.ctaDisabled]}
        disabled={!ready}
        onPress={onContinue}
      >
        <Text style={styles.ctaText}>{payload ? 'Continue →' : "I'm ready →"}</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.xl },
  backBtn: { alignSelf: 'flex-start', marginBottom: spacing.md },
  backText: { color: colors.textSecondary, fontSize: 15 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.sm },
  label: {
    ...typography.label,
    fontSize: 8,
    color: colors.accent,
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 18 * 1.4,
    marginBottom: spacing.xl,
  },
  timer: { color: colors.textPrimary, fontSize: 36, fontWeight: '700', marginBottom: spacing.md },
  hint: { color: colors.textSecondary, fontSize: 12, textAlign: 'center' },
  cta: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { color: colors.buttonOnAccent, fontWeight: '600', fontSize: 15 },
});
