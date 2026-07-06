/**
 * Card shown in crisis mode offering quick actions: call for help, breathe,
 * or use a grounding exercise. Includes a pulsing indicator dot.
 */
import { useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Alert, Animated, Easing, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const ACCENT = '#7854C8';
const BG = 'rgba(192,132,252,0.08)';
const BORDER = 'rgba(192,132,252,0.3)';

function IconChat({ color, size }: { color: string; size: number }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function IconLungs({ color, size }: { color: string; size: number }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3c-2 3-3.5 6-3.5 9a3.5 3.5 0 0 0 7 0C15.5 9 14 6 12 3Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M9 18c1 1.2 2 2 3 2s2-.8 3-2" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

function IconLeaf({ color, size }: { color: string; size: number }): React.JSX.Element {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21C7 17 4 12 4 8a8 8 0 0 1 16 0c0 4-3 9-8 13Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M12 21V11" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
    </Svg>
  );
}

function IconChevron({ color }: { color: string }): React.JSX.Element {
  return (
    <Svg width={10} height={10} viewBox="0 0 10 10" fill="none">
      <Path d="M3 2l4 3-4 3" stroke={color} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Small dot that pulses (scales 1 -> 1.4 -> 1) on a continuous 2s cycle to draw attention. */
function PulsingDot(): React.JSX.Element {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    // 1000ms grow + 1000ms shrink, looped indefinitely until unmount.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.4, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);
  return (
    <Animated.View style={[styles.pulseOuter, { transform: [{ scale }] }]}>
      <View style={styles.pulseInner} />
    </Animated.View>
  );
}

/** Main crisis quick-actions card: call/text support, breathing, or grounding. */
export default function CrisisSupportCard(): React.JSX.Element {
  const router = useRouter();

  const openTalk = () => {
    const url = 'tel:988'; // US 988 Suicide & Crisis Lifeline
    void (async () => {
      if (await Linking.canOpenURL(url)) await Linking.openURL(url);
      else
        Alert.alert(
          'Talk to someone',
          'If you can, call a trusted person or local crisis line. You deserve support.',
        );
    })();
  };

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <PulsingDot />
        <Text style={styles.topTitle}>I need help right now</Text>
      </View>
      <View style={styles.divider} />
      <Pressable style={styles.row} onPress={openTalk}>
        <IconChat color={ACCENT} size={18} />
        <Text style={styles.rowLabel}>Talk to someone</Text>
        <IconChevron color="rgba(255,255,255,0.3)" />
      </Pressable>
      <View style={styles.dividerThin} />
      <Pressable style={styles.row} onPress={() => router.push('/(tabs)/breathe')}>
        <IconLungs color={ACCENT} size={18} />
        <Text style={styles.rowLabel}>Breathe with me</Text>
        <IconChevron color="rgba(255,255,255,0.3)" />
      </Pressable>
      <View style={styles.dividerThin} />
      <Pressable style={styles.row} onPress={() => router.push('/grounding')}>
        <IconLeaf color={ACCENT} size={18} />
        <Text style={styles.rowLabel}>Ground myself</Text>
        <IconChevron color="rgba(255,255,255,0.3)" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: BG,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 16,
    padding: 16,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pulseOuter: { width: 8, height: 8, alignItems: 'center', justifyContent: 'center' },
  pulseInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: ACCENT },
  topTitle: { flex: 1, fontSize: 13, fontWeight: '600', color: '#FFFFFF' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.08)', marginVertical: 12 },
  dividerThin: { height: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  rowLabel: { flex: 1, fontSize: 11, color: '#FFFFFF' },
});
