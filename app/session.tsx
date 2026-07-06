/**
 * SessionScreen — guided breathing session with an animated orb and phase timer;
 * used both standalone and as the "Breath" step in a chained pre-event protocol.
 */
import React from 'react';
import { Alert, Animated, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import BreathingOrb from '@/src/components/BreathingOrb';
import { techniques } from '@/src/constants/breathing';
import { colors, radius, spacing } from '@/src/constants/theme';
import { useStreakStore } from '@/src/store/useStreakStore';
import { advancePreEventProtocol, decodePreEventPayload } from '@/src/utils/preEventChain';

const FADE_MS = 300; // crossfade duration (ms) for the phase label text swap
const SESSION_BG = colors.sessionBg;

const phaseLabelColors: Record<string, string> = {
  Inhale: colors.sessionAccent,
  'Inhale again': colors.sessionAccent,
  Hold: 'rgba(120,84,200,0.5)',
  Exhale: '#8B7FC8',
};

/** Short subtitle under the phase label. */
function phaseSubLabel(label: string): string {
  if (label === 'Hold') return 'hold it';
  if (label === 'Exhale') return 'let it all out';
  return 'slowly and deeply';
}

/** Background color interpolated per breathing phase. */
function bgColorForPhase(label: string): string {
  if (label === 'Hold') return '#09080F';
  if (label === 'Exhale') return '#08080F';
  return SESSION_BG;
}

/** Guided breathing session with orb, timer, and optional pre-event chain. */
export default function SessionScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ techniqueId?: string; pe?: string | string[] }>();
  const techniqueId =
    typeof params.techniqueId === 'string' ? params.techniqueId : params.techniqueId?.[0];
  const peRaw = typeof params.pe === 'string' ? params.pe : params.pe?.[0];
  const checkInToday = useStreakStore((state) => state.checkInToday);
  const technique = techniques.find((item) => item.id === techniqueId) ?? techniques[0];
  // Present only when reached via the pre-event protocol chain; null for standalone sessions.
  const preEventPayload = React.useMemo(() => decodePreEventPayload(peRaw), [peRaw]);
  const preEventAdvancedRef = React.useRef(false); // guards against double-advancing the protocol on re-renders
  const phases =
    technique.phases.length > 0
      ? technique.phases
      : [{ label: 'Inhale', duration: 4 }, { label: 'Exhale', duration: 4 }];

  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const [currentPhaseIndex, setCurrentPhaseIndex] = React.useState<number>(0);
  const [secondsLeft, setSecondsLeft] = React.useState<number>(phases[0]?.duration ?? 1);
  const [currentRound, setCurrentRound] = React.useState<number>(1);
  const [isPlaying, setIsPlaying] = React.useState<boolean>(true);
  const [done, setDone] = React.useState<boolean>(false);

  // Reset pre-event advance guard when route params change.
  React.useEffect(() => {
    preEventAdvancedRef.current = false;
  }, [peRaw, techniqueId]);

  // Navigate to completion or next pre-event step when session finishes.
  React.useEffect(() => {
    if (!done) return;
    if (preEventPayload && !preEventAdvancedRef.current) {
      preEventAdvancedRef.current = true;
      advancePreEventProtocol(router, preEventPayload);
      return;
    }
    if (!preEventPayload) {
      router.replace('/completion');
    }
  }, [done, preEventPayload, router]);

  const bgAnim = React.useRef(new Animated.Value(0)).current;
  const barProgress = React.useRef(new Animated.Value(0)).current; // 0-1 fill of the active phase's progress segment
  const barAnimRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const [barRowWidth, setBarRowWidth] = React.useState<number>(0); // measured width of the progress bar row, for segment sizing
  const phaseLabelOpacity = React.useRef(new Animated.Value(1)).current;
  const [displayLabel, setDisplayLabel] = React.useState<string>(phases[0]?.label ?? 'Inhale'); // label shown during crossfade (lags currentPhaseIndex)
  const prevPhaseIndex = React.useRef(0); // last phase index that triggered a label crossfade
  const secondsLeftRef = React.useRef(secondsLeft); // mirrors secondsLeft for use inside effects without retriggering them
  const barPhaseRef = React.useRef(-1); // phase index the progress bar animation was last started for

  secondsLeftRef.current = secondsLeft;

  const phaseDurationSec = phases[currentPhaseIndex]?.duration ?? 1;
  const segmentWidth = barRowWidth > 0 ? barRowWidth / phases.length : 0;

  const fadeSwapLabel = React.useCallback(
    (newLabel: string): void => {
      Animated.timing(phaseLabelOpacity, { toValue: 0, duration: FADE_MS / 2, useNativeDriver: true }).start(
        ({ finished }) => {
          if (finished) {
            setDisplayLabel(newLabel);
            Animated.timing(phaseLabelOpacity, { toValue: 1, duration: FADE_MS / 2, useNativeDriver: true }).start();
          }
        },
      );
    },
    [phaseLabelOpacity],
  );

  // Tick countdown and advance phases each second while playing.
  React.useEffect(() => {
    if (!isPlaying || done) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextPhase = (currentPhaseIndex + 1) % phases.length;
        const wrapped = nextPhase === 0;
        const nextRound = wrapped ? currentRound + 1 : currentRound;
        if (nextRound > technique.rounds) {
          setDone(true);
          setIsPlaying(false);
          // Persist last-session snapshot and record the daily streak check-in on completion.
          void (async () => {
            await AsyncStorage.setItem(
              'pausd-last-session',
              JSON.stringify({
                id: `${Date.now()}`,
                technique: technique.name,
                durationSeconds: phases.reduce((acc, p) => acc + p.duration, 0) * technique.rounds,
                completedAt: new Date().toISOString(),
              }),
            );
            checkInToday();
          })();
          return 0;
        }
        // Medium haptic tap marks each phase transition (inhale/hold/exhale).
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setCurrentPhaseIndex(nextPhase);
        setCurrentRound(nextRound);
        return phases[nextPhase]?.duration ?? 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [checkInToday, currentPhaseIndex, currentRound, done, isPlaying, phases, technique.name, technique.rounds]);

  // Animate background color on phase change.
  React.useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: currentPhaseIndex,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [bgAnim, currentPhaseIndex]);

  // Fade phase label text when the phase index changes.
  React.useEffect(() => {
    if (done) return;
    const label = phases[currentPhaseIndex]?.label ?? 'Inhale';
    if (prevPhaseIndex.current !== currentPhaseIndex) {
      prevPhaseIndex.current = currentPhaseIndex;
      fadeSwapLabel(label);
    }
  }, [currentPhaseIndex, done, fadeSwapLabel, phases]);

  const backgroundColor = bgAnim.interpolate({
    inputRange: phases.map((_, i) => i),
    outputRange: phases.map((p) => bgColorForPhase(p.label)),
  });

  const currentLabel = phases[currentPhaseIndex]?.label ?? 'Inhale';
  const phaseLabelColor = phaseLabelColors[currentLabel] ?? colors.sessionAccent;

  // Animate segment progress bar for the active phase.
  React.useEffect(() => {
    if (done || segmentWidth <= 0) return;
    barAnimRef.current?.stop();
    if (!isPlaying) {
      barProgress.stopAnimation();
      return;
    }
    const isNewPhase = barPhaseRef.current !== currentPhaseIndex;
    if (isNewPhase) {
      barProgress.setValue(0);
      barPhaseRef.current = currentPhaseIndex;
    }
    // New phase animates its full duration; a resumed phase (e.g. after pause) animates only the remaining time.
    const durationMs = isNewPhase ? phaseDurationSec * 1000 : Math.max(120, secondsLeftRef.current * 1000);
    const anim = Animated.timing(barProgress, { toValue: 1, duration: durationMs, useNativeDriver: false });
    barAnimRef.current = anim;
    anim.start();
    return () => {
      anim.stop();
    };
  }, [barProgress, currentPhaseIndex, done, isPlaying, phaseDurationSec, segmentWidth]);

  const endSession = (): void => {
    Alert.alert('End session?', 'Your progress for this session will stop.', [
      { text: 'Cancel' },
      { text: 'End', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const togglePlayPause = (): void => {
    setIsPlaying((prev) => !prev);
  };

  const onProgressLayout = (w: number): void => {
    if (w > 0) setBarRowWidth(w);
  };

  const orbLabel = phases[currentPhaseIndex]?.label ?? 'Inhale';

  return (
    <Animated.View style={{ flex: 1, backgroundColor }}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safe}>
        <View style={styles.centerCol}>
          <Animated.Text
            style={[styles.phaseLabel, { opacity: phaseLabelOpacity, color: phaseLabelColor }]}
          >
            {displayLabel}
          </Animated.Text>
          <Text style={styles.phaseSub}>{phaseSubLabel(displayLabel)}</Text>
          <BreathingOrb
            phaseLabel={orbLabel}
            duration={phases[currentPhaseIndex]?.duration ?? 1}
            secondsLeft={secondsLeft}
            showPhaseLabel={false}
            paused={!isPlaying}
          />
          <View
            style={styles.progress}
            onLayout={(e) => {
              onProgressLayout(e.nativeEvent.layout.width);
            }}
          >
            {phases.map((phase, idx) => {
              const isActive = !done && idx === currentPhaseIndex;
              const fillWidth =
                isActive && segmentWidth > 0
                  ? barProgress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, segmentWidth],
                    })
                  : 0;
              return (
                <View key={`${phase.label}-${idx}`} style={styles.phaseTrack}>
                  {isActive ? <Animated.View style={[styles.phaseFill, { width: fillWidth }]} /> : null}
                </View>
              );
            })}
          </View>
          <View style={styles.actions}>
            <TouchableOpacity activeOpacity={0.7} style={styles.button} onPress={togglePlayPause}>
              <Text style={styles.buttonText}>{isPlaying ? 'Pause' : 'Play'}</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.7} style={[styles.button, styles.end]} onPress={endSession}>
              <Text style={styles.buttonText}>End</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: 'transparent', paddingHorizontal: spacing.xl, justifyContent: 'center' },
  centerCol: { flex: 1, justifyContent: 'center' },
  phaseLabel: {
    fontSize: 40,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
    minHeight: 44,
  },
  phaseSub: {
    fontSize: 11,
    color: 'rgba(120,84,200,0.35)',
    textAlign: 'center',
    marginBottom: 22,
  },
  progress: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.lg },
  phaseTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.crisisBorder,
    overflow: 'hidden',
  },
  phaseFill: { height: '100%', borderRadius: 2, backgroundColor: colors.sessionAccent },
  actions: { flexDirection: 'row', gap: spacing.md },
  button: {
    flex: 1,
    backgroundColor: 'rgba(120,84,200,0.15)',
    borderRadius: radius.lg,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  end: {
    backgroundColor: colors.crisisCard,
    borderRadius: radius.lg,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: colors.crisisText, fontWeight: '700' },
});
