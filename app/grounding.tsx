/**
 * GroundingScreen — 5-4-3-2-1 sensory grounding exercise; usable standalone (crisis-style
 * dark UI) or as the "Ground" step in a chained pre-event protocol.
 */
import React from 'react';
import { Animated, Pressable, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Ellipse, Line, Path } from 'react-native-svg';

import { colors, radius } from '@/src/constants/theme';
import { advancePreEventProtocol, decodePreEventPayload } from '@/src/utils/preEventChain';

const FADE_MS = 200; // crossfade duration (ms) between grounding steps

/** Eye icon for the “5 things you can see” step. */
function IconSee(): React.JSX.Element {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" fill="none">
      <Ellipse cx={24} cy={24} rx={14} ry={9} stroke={colors.accent} strokeWidth={1.8} opacity={0.8} />
      <Ellipse cx={24} cy={24} rx={6} ry={6} stroke={colors.accent} strokeWidth={1.8} opacity={0.8} />
    </Svg>
  );
}

/** Hand icon for the touch step. */
function IconTouch(): React.JSX.Element {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" fill="none">
      <Path
        d="M18 14c-2 0-4 2-4 5v12c0 3 2 6 5 6h2l8-8c1.2-1.2 3.5-.8 4.5 1l2 4c1 2 3 3 5 2l2-1"
        stroke={colors.accent}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.8}
        fill="none"
      />
      <Path d="M22 22v10" stroke={colors.accent} strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
    </Svg>
  );
}

/** Ear icon for the hear step. */
function IconHear(): React.JSX.Element {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" fill="none">
      <Path
        d="M17 22a7 7 0 0 1 14 0v5a3 3 0 0 1-3 3h-2l-4 4v-4h-2a4 4 0 0 1-4-4v-4Z"
        stroke={colors.accent}
        strokeWidth={1.8}
        strokeLinejoin="round"
        opacity={0.8}
        fill="none"
      />
      <Path d="M12 20v10M36 20v10" stroke={colors.accent} strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
    </Svg>
  );
}

/** Scent icon for the smell step. */
function IconSmell(): React.JSX.Element {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" fill="none">
      <Path
        d="M24 8c-4 6-6 12-6 18 0 5 2.5 9 6 12 3.5-3 6-7 6-12 0-6-2-12-6-18Z"
        stroke={colors.accent}
        strokeWidth={1.8}
        strokeLinejoin="round"
        opacity={0.8}
        fill="none"
      />
      <Line x1={24} y1={18} x2={24} y2={32} stroke={colors.accent} strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
    </Svg>
  );
}

/** Taste icon for the final sense step. */
function IconTaste(): React.JSX.Element {
  return (
    <Svg width={48} height={48} viewBox="0 0 48 48" fill="none">
      <Path
        d="M24 10c-6 8-10 16-10 22a10 10 0 0 0 20 0c0-6-4-14-10-22Z"
        stroke={colors.accent}
        strokeWidth={1.8}
        strokeLinejoin="round"
        opacity={0.8}
        fill="none"
      />
    </Svg>
  );
}

const steps = [
  { num: 5, prompt: 'Notice 5 things\nyou can see', sub: 'Name shapes, light, colors — no need to judge.', Icon: IconSee },
  { num: 4, prompt: 'Notice 4 things\nyou can touch', sub: 'Texture, temperature, the chair beneath you.', Icon: IconTouch },
  { num: 3, prompt: 'Notice 3 things\nyou can hear', sub: 'Near or far, soft or steady.', Icon: IconHear },
  { num: 2, prompt: 'Notice 2 things\nyou can smell', sub: 'If little comes to mind, the air itself counts.', Icon: IconSmell },
  { num: 1, prompt: 'Notice 1 thing\nyou can taste', sub: 'A sip of water, the inside of your mouth, calm.', Icon: IconTaste },
];

/** 5-4-3-2-1 sensory grounding; optional step in pre-event protocol. */
export default function GroundingScreen(): React.JSX.Element {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ pe?: string | string[] }>();
  const peRaw = typeof params.pe === 'string' ? params.pe : params.pe?.[0];
  // Present only when reached via the pre-event protocol chain; null for standalone crisis use.
  const prePayload = React.useMemo(() => decodePreEventPayload(peRaw), [peRaw]);

  const [index, setIndex] = React.useState<number>(0); // current step in the 5-4-3-2-1 sequence
  const opacity = React.useRef(new Animated.Value(1)).current;
  const done = index >= steps.length;

  const crossfade = React.useCallback(
    (next: () => void): void => {
      Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(({ finished }) => {
        if (finished) {
          next();
          Animated.timing(opacity, { toValue: 1, duration: FADE_MS, useNativeDriver: true }).start();
        }
      });
    },
    [opacity],
  );

  const next = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    crossfade(() => setIndex((prev) => prev + 1));
  };

  const onContinueProtocol = async (): Promise<void> => {
    if (!prePayload) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    advancePreEventProtocol(router, prePayload);
  };

  const onClose = (): void => {
    router.back();
  };

  const onFeelBetter = (): void => {
    // Standalone (non-protocol) exit: return to prior screen, or home if grounding was the entry point.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/');
    }
  };

  const dotActiveIndex = done ? steps.length - 1 : index;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" />
      <Pressable style={[styles.close, { top: insets.top + 12 }]} onPress={onClose}>
        <Text style={styles.closeText}>Close</Text>
      </Pressable>
      <View style={[styles.dotsRow, { top: insets.top + 16 }]}>
        {steps.map((_, i) => (
          <View key={i} style={[styles.dot, i === dotActiveIndex ? styles.dotActive : styles.dotDim]} />
        ))}
      </View>
      <View style={styles.main}>
        <Animated.View style={[styles.centerCol, { opacity }]}>
          {!done ? (
            <>
              <Text style={styles.bigNum}>{steps[index].num}</Text>
              <View style={styles.iconLayer}>{React.createElement(steps[index].Icon)}</View>
              <Text style={styles.prompt}>{steps[index].prompt}</Text>
              <Text style={styles.sub}>{steps[index].sub}</Text>
            </>
          ) : (
            <>
              <Text style={styles.doneText}>You are safe in this moment.</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onFeelBetter}
                style={{
                  marginTop: 32,
                  backgroundColor: '#7854C8',
                  borderRadius: 14,
                  paddingVertical: 14,
                  paddingHorizontal: 40,
                  alignSelf: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color: '#FFFFFF',
                    textAlign: 'center',
                  }}
                >
                  I feel better
                </Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
        {!done ? (
          <TouchableOpacity activeOpacity={0.85} style={styles.nextBtn} onPress={next}>
            <Text style={styles.nextBtnText}>Next</Text>
          </TouchableOpacity>
        ) : prePayload ? (
          <TouchableOpacity activeOpacity={0.85} style={styles.nextBtn} onPress={onContinueProtocol}>
            <Text style={styles.nextBtnText}>Continue</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.crisisBg },
  close: { position: 'absolute', right: 24, zIndex: 2 },
  closeText: { color: colors.textSecondary, fontSize: 15 },
  dotsRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    zIndex: 1,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: colors.accent },
  dotDim: { backgroundColor: colors.white15 },
  main: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  centerCol: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  bigNum: {
    fontSize: 72,
    fontWeight: '600',
    color: colors.bigNumTint,
    marginBottom: 8,
  },
  iconLayer: { marginBottom: 24, zIndex: 1 },
  prompt: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 22 * 1.4,
    marginBottom: 12,
    zIndex: 1,
  },
  sub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 300,
    marginBottom: 40,
    zIndex: 1,
  },
  doneText: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
    lineHeight: 30,
    paddingHorizontal: 12,
    marginBottom: 24,
  },
  nextBtn: {
    width: '60%',
    alignSelf: 'center',
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingVertical: 14,
    alignItems: 'center',
  },
  nextBtnText: { color: colors.crisisBg, fontSize: 16, fontWeight: '600' },
});
