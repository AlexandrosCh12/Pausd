/**
 * AffirmationScreen — "Mind" step in the pre-event protocol chain; displays an
 * event-specific affirmation quote and requires a minimum dwell time before continuing.
 */
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { colors, radius, spacing, typography } from '@/src/constants/theme';
import { PRE_EVENT_AFFIRMATIONS } from '@/src/constants/preEvent';
import { advancePreEventProtocol, decodePreEventPayload } from '@/src/utils/preEventChain';

/** Timed affirmation step; can be reached standalone or as part of a pre-event protocol (via `pe` param). */
export default function AffirmationScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ pe?: string; eventType?: string }>();
  const peRaw = typeof params.pe === 'string' ? params.pe : params.pe?.[0];
  const eventRaw = typeof params.eventType === 'string' ? params.eventType : params.eventType?.[0];
  // Decoded protocol payload (steps, current index, event type) when chained from pre-event.tsx.
  const payload = React.useMemo(() => decodePreEventPayload(peRaw), [peRaw]);

  const eventKey = eventRaw ?? payload?.eventType ?? 'other';
  const quote = PRE_EVENT_AFFIRMATIONS[eventKey] ?? PRE_EVENT_AFFIRMATIONS.other;

  const currentStep = payload ? payload.steps[payload.i] : undefined;
  // Fall back to 90s default when not part of a protocol step with its own target duration.
  const targetSec = currentStep?.kind === 'a' ? (currentStep.sec ?? 90) : 90;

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

  const onDone = async () => {
    if (!ready) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // If part of a protocol chain, advance to the next step; otherwise this was a standalone visit.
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
        <Text style={styles.label}>AFFIRMATION</Text>
        <Text style={styles.quote}>{quote}</Text>
        <Text style={styles.timer}>{fmt(elapsed)}</Text>
        <View style={styles.ringsWrap}>
          <Svg width={124} height={124} viewBox="0 0 124 124">
            <Circle cx={62} cy={62} r={59} stroke={colors.accent} strokeWidth={1} opacity={0.1} fill="none" />
            <Circle cx={62} cy={62} r={44} stroke={colors.accent} strokeWidth={1} opacity={0.2} fill="none" />
            <Circle cx={62} cy={62} r={29} stroke={colors.accent} strokeWidth={1} opacity={0.35} fill="none" />
          </Svg>
        </View>
        {ready ? (
          <TouchableOpacity onPress={onDone} style={styles.midContinue} accessibilityRole="button">
            <Text style={styles.midContinueText}>Continue</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <TouchableOpacity
        activeOpacity={0.85}
        style={[styles.cta, !ready && styles.ctaDisabled]}
        disabled={!ready}
        onPress={onDone}
      >
        <Text style={styles.ctaText}>I&apos;m ready →</Text>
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
    letterSpacing: 2,
    marginBottom: spacing.md,
  },
  quote: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20 * 1.4,
    marginBottom: spacing.sm,
  },
  timer: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '600',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  midContinue: { marginBottom: spacing.lg },
  midContinueText: { color: colors.accent, fontSize: 14, fontWeight: '600' },
  ringsWrap: { marginVertical: spacing.md, alignItems: 'center', justifyContent: 'center' },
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
