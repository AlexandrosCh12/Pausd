/**
 * CompletionScreen — shown after a crisis breathing session finishes; celebrates
 * completion, captures a post-session mood check-in, and offers next-step actions.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import MoodFaceSVG from '@/src/components/MoodFaceSVG';
import { colors } from '@/src/constants/theme';
import { useModeStore } from '@/src/store/useModeStore';
import { useMoodStore } from '@/src/store/useMoodStore';

const ACCENT = colors.crisisAccent;

/** Checkmark inside the completion celebration ring. */
function CheckmarkIcon(): React.JSX.Element {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 6L9 17l-5-5"
        stroke={ACCENT}
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Post-session screen: celebration, mood check-in, go again or return home. */
export default function CompletionScreen(): React.JSX.Element {
  const router = useRouter();
  const setCrisisMode = useModeStore((s) => s.setCrisisMode);
  const addEntry = useMoodStore((s) => s.addEntry);
  const getTodayEntry = useMoodStore((s) => s.getTodayEntry);
  const [activeScore, setActiveScore] = useState<number | null>(() => getTodayEntry()?.score ?? null); // pre-selects today's mood if already logged
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  // Entrance animation for checkmark and copy.
  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [opacityAnim, scaleAnim]);

  const handleMoodSelect = async (score: number): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveScore(score);
    addEntry(score);
  };

  const onMoodPress = (score: number): void => {
    void handleMoodSelect(score);
  };

  const goAgain = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const imOkay = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Exiting crisis mode switches the home tab back to the light companion UI.
    setCrisisMode(false);
    router.replace('/(tabs)/index');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.crisisBg }}>
      <StatusBar barStyle="light-content" />
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          paddingHorizontal: 20,
        }}
      >
        <Animated.View
          style={{
            alignItems: 'center',
            marginBottom: 12,
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          }}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              borderWidth: 1.5,
              borderColor: 'rgba(120,84,200,0.5)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: 'rgba(120,84,200,0.15)',
                borderWidth: 1,
                borderColor: 'rgba(120,84,200,0.4)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckmarkIcon />
            </View>
          </View>
        </Animated.View>

        <Text
          style={{
            fontSize: 18,
            fontWeight: '800',
            color: colors.crisisText,
            textAlign: 'center',
            marginBottom: 4,
          }}
        >
          You did it.
        </Text>
        <Text
          style={{
            fontSize: 9,
            color: 'rgba(255,255,255,0.3)',
            textAlign: 'center',
            marginBottom: 24,
          }}
        >
          60 seconds. That&apos;s all it took.
        </Text>

        <View
          style={{
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 12,
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontSize: 8,
              color: 'rgba(120,84,200,0.7)',
              textTransform: 'uppercase',
              letterSpacing: 1,
              marginBottom: 8,
            }}
          >
            How do you feel now?
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {[1, 2, 3, 4, 5].map((score) => (
              <TouchableOpacity key={score} onPress={() => onMoodPress(score)} activeOpacity={0.7}>
                <MoodFaceSVG score={score} active={activeScore === score} variant="completion" />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 7 }}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={goAgain}
            style={{
              flex: 1,
              height: 36,
              backgroundColor: 'rgba(120,84,200,0.12)',
              borderWidth: 0.5,
              borderColor: 'rgba(120,84,200,0.3)',
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 8.5, color: ACCENT }}>Go again</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={imOkay}
            style={{
              flex: 1,
              height: 36,
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 8.5, color: 'rgba(255,255,255,0.4)' }}>I&apos;m okay now</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
