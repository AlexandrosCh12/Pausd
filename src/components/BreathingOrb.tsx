import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../constants/theme';

interface BreathingOrbProps {
  phaseLabel: string;
  duration: number;
  secondsLeft: number;
  /** When false, only the countdown is shown on the orb (e.g. session screen). */
  showPhaseLabel?: boolean;
  paused?: boolean;
}

export default function BreathingOrb({
  phaseLabel,
  duration,
  secondsLeft,
  showPhaseLabel = true,
  paused = false,
}: BreathingOrbProps): React.JSX.Element {
  const orbScale = useRef(new Animated.Value(1)).current;
  const ring1Scale = useRef(new Animated.Value(1)).current;
  const ring2Scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (paused) return;
    const label = phaseLabel.toLowerCase();
    let target = 1;
    if (label.includes('inhale')) target = 1.15;
    else if (label.includes('exhale')) target = 0.88;

    const d = duration * 1000;
    const easing = Easing.inOut(Easing.ease);

    Animated.parallel([
      Animated.timing(orbScale, {
        toValue: target,
        duration: d,
        easing,
        useNativeDriver: true,
      }),
      Animated.timing(ring1Scale, {
        toValue: target * 0.95,
        duration: d,
        easing,
        useNativeDriver: true,
      }),
      Animated.timing(ring2Scale, {
        toValue: target * 1.05,
        duration: d,
        easing,
        useNativeDriver: true,
      }),
    ]).start();
  }, [duration, phaseLabel, paused, orbScale, ring1Scale, ring2Scale]);

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.ring, styles.ringOuter, { transform: [{ scale: ring2Scale }] }]} />
      <Animated.View style={[styles.ring, styles.ringMiddle, { transform: [{ scale: ring1Scale }] }]} />
      <Animated.View style={[styles.orb, { transform: [{ scale: orbScale }] }]}>
        <Text style={styles.seconds}>{secondsLeft}</Text>
        {showPhaseLabel ? <Text style={styles.label}>{phaseLabel}</Text> : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', height: 280 },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: colors.accentBorder },
  ringOuter: { width: 230, height: 230 },
  ringMiddle: { width: 190, height: 190 },
  orb: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: colors.accentBg,
    borderWidth: 1,
    borderColor: colors.accentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seconds: { color: colors.textPrimary, fontSize: 40, fontWeight: '700' },
  label: { color: colors.textSecondary, marginTop: spacing.xs },
});
