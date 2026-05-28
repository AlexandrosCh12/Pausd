import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { advancePreEventProtocol, decodePreEventPayload } from '@/src/utils/preEventChain';
import React from 'react';
import { Alert, Animated, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BreathingOrb from '@/src/components/BreathingOrb';
import { techniques } from '@/src/constants/breathing';
import { colors, radius, spacing } from '@/src/constants/theme';
import { useStreakStore } from '@/src/store/useStreakStore';

const FADE_MS = 300;
const SESSION_BG = colors.sessionBg;

const phaseLabelColors: Record<string, string> = {
  Inhale: colors.sessionAccent,
  'Inhale again': colors.sessionAccent,
  Hold: 'rgba(120,84,200,0.5)',
  Exhale: '#8B7FC8',
};

function phaseSubLabel(label: string): string {
  if (label === 'Hold') return 'hold it';
  if (label === 'Exhale') return 'let it all out';
  return 'slowly and deeply';
}

function bgColorForPhase(label: string): string {
  if (label === 'Hold') return '#09080F';
  if (label === 'Exhale') return '#08080F';
  return SESSION_BG;
}

export default function SessionScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ techniqueId?: string; pe?: string | string[] }>();
  const techniqueId =
    typeof params.techniqueId === 'string' ? params.techniqueId : params.techniqueId?.[0];
  const peRaw = typeof params.pe === 'string' ? params.pe : params.pe?.[0];
  const checkInToday = useStreakStore((state) => state.checkInToday);
  const technique = techniques.find((item) => item.id === techniqueId) ?? techniques[0];
  const preEventPayload = React.useMemo(() => decodePreEventPayload(peRaw), [peRaw]);
  const preEventAdvancedRef = React.useRef(false);
  const phases = technique.phases.length > 0 ? technique.phases : [{ label: 'Inhale', duration: 4 }, { label: 'Exhale', duration: 4 }];

  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const [currentPhaseIndex, setCurrentPhaseIndex] = React.useState(0);
  const [secondsLeft, setSecondsLeft] = React.useState(phases[0]?.duration ?? 1);
  const [currentRound, setCurrentRound] = React.useState(1);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    preEventAdvancedRef.current = false;
  }, [peRaw, techniqueId]);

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
  const barProgress = React.useRef(new Animated.Value(0)).current;
  const barAnimRef = React.useRef<Animated.CompositeAnimation | null>(null);
  const [barRowWidth, setBarRowWidth] = React.useState(0);
  const phaseLabelOpacity = React.useRef(new Animated.Value(1)).current;
  const [displayLabel, setDisplayLabel] = React.useState(phases[0]?.label ?? 'Inhale');
  const prevPhaseIndex = React.useRef(0);
  const secondsLeftRef = React.useRef(secondsLeft);
  const barPhaseRef = React.useRef(-1);

  secondsLeftRef.current = secondsLeft;

  const phaseDurationSec = phases[currentPhaseIndex]?.duration ?? 1;
  const segmentWidth = barRowWidth > 0 ? barRowWidth / phases.length : 0;

  const fadeSwapLabel = React.useCallback(
    (newLabel: string) => {
      Animated.timing(phaseLabelOpacity, { toValue: 0, duration: FADE_MS / 2, useNativeDriver: true }).start(({ finished }) => {
        if (finished) {
          setDisplayLabel(newLabel);
          Animated.timing(phaseLabelOpacity, { toValue: 1, duration: FADE_MS / 2, useNativeDriver: true }).start();
        }
      });
    },
    [phaseLabelOpacity],
  );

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

  React.useEffect(() => {
    Animated.timing(bgAnim, {
      toValue: currentPhaseIndex,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [bgAnim, currentPhaseIndex]);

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
    const durationMs = isNewPhase ? phaseDurationSec * 1000 : Math.max(120, secondsLeftRef.current * 1000);
    const anim = Animated.timing(barProgress, { toValue: 1, duration: durationMs, useNativeDriver: false });
    barAnimRef.current = anim;
    anim.start();
    return () => {
      anim.stop();
    };
  }, [barProgress, currentPhaseIndex, done, isPlaying, phaseDurationSec, segmentWidth]);

  const endSession = () =>
    Alert.alert('End session?', 'Your progress for this session will stop.', [
      { text: 'Cancel' },
      { text: 'End', style: 'destructive', onPress: () => router.back() },
    ]);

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
              const w = e.nativeEvent.layout.width;
              if (w > 0) setBarRowWidth(w);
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
                  {isActive ? (
                    <Animated.View style={[styles.phaseFill, { width: fillWidth }]} />
                  ) : null}
                </View>
              );
            })}
          </View>
          <View style={styles.actions}>
            <TouchableOpacity activeOpacity={0.7} style={styles.button} onPress={() => setIsPlaying((prev) => !prev)}>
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
