/** Home tab — renders either the crisis intervention screen or the companion daily check-in home, based on mode store. */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, StatusBar, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Line as SvgLine,
  Path as SvgPath,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

import MoodFaceSVG from '@/src/components/MoodFaceSVG';
import SettingsModal from '@/src/components/SettingsModal';
import { techniques, type BreathingTechnique } from '@/src/constants/breathing';
import { colors } from '@/src/constants/theme';
import { useModeStore } from '@/src/store/useModeStore';
import { useMoodStore } from '@/src/store/useMoodStore';
import { useStreakStore } from '@/src/store/useStreakStore';

const ACCENT = colors.companionAccent;

/** Small lung icon for featured technique row. */
function LungIcon(): React.JSX.Element {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
      <SvgPath
        d="M12 4c-3 0-6 3-6 8s3 8 6 8 6-3 6-8-3-8-6-8z"
        stroke={ACCENT}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <SvgPath
        d="M9 12c0-2 1-3.5 3-3.5s3 1.5 3 3.5"
        stroke={ACCENT}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Streak flame icon. */
function FlameIcon(): React.JSX.Element {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <SvgPath d="M12 2c-1 3-4 5-4 9a4 4 0 008 0c0-4-3-6-4-9z" fill={ACCENT} />
    </Svg>
  );
}

/** Settings / profile affordance in companion header. */
function ProfileIcon(): React.JSX.Element {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={4} stroke="rgba(0,0,0,0.3)" strokeWidth={1} />
      <SvgPath
        d="M4 20c0-4 3.6-7 8-7s8 3 8 7"
        stroke="rgba(0,0,0,0.3)"
        strokeWidth={1}
        strokeLinecap="round"
      />
    </Svg>
  );
}

interface MirrorStatement {
  pre: string;
  headline: string;
  sub: string;
}

/** Time-of-day copy for the crisis home hero. */
const getMirrorStatement = (): MirrorStatement => {
  const h = new Date().getHours();
  if (h >= 6 && h < 9) {
    return {
      pre: 'Morning anxiety is real.',
      headline: "Let's reset\nbefore the\nday starts.",
      sub: "You've got 60 seconds.",
    };
  }
  if (h >= 9 && h < 12) {
    return {
      pre: 'Work stress building up?',
      headline: "You've got\n60 seconds\nright now.",
      sub: 'Your nervous system needs a break.',
    };
  }
  if (h >= 12 && h < 15) {
    return {
      pre: 'Afternoon slump hitting?',
      headline: "Let's bring\nyour energy\nback.",
      sub: 'One minute is all it takes.',
    };
  }
  if (h >= 15 && h < 18) {
    return {
      pre: 'End of day tension.',
      headline: "Let's bring\nit down\ntogether.",
      sub: 'Your body is ready to reset.',
    };
  }
  if (h >= 18 && h < 22) {
    return {
      pre: "Can't switch off?",
      headline: "Let's help\nyour body\nwind down.",
      sub: 'Evening breathing slows everything.',
    };
  }
  return {
    pre: 'Mind racing at night?',
    headline: "Let's slow\nit down\ntogether.",
    sub: 'Your body needs permission to rest.',
  };
};

/** Default crisis session technique by time of day. */
const getCrisisTechniqueId = (): string => {
  const h = new Date().getHours();
  if (h >= 6 && h < 11) return 'box';
  if (h >= 11 && h < 18) return 'sigh';
  return '478';
};

/** Companion header greeting by time of day. */
const getTimeGreeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

/** Uppercase label above featured technique card. */
const getFeaturedLabel = (): string => {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return 'GOOD FOR MORNINGS';
  if (h >= 11 && h < 14) return 'MIDDAY RESET';
  if (h >= 14 && h < 18) return 'AFTERNOON RESET';
  if (h >= 18 && h < 22) return 'WIND DOWN';
  return 'PREPARE FOR SLEEP';
};

/** Technique highlighted on companion home based on time of day. */
const getFeaturedTechnique = (): BreathingTechnique => {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return techniques.find((t) => t.id === 'box') ?? techniques[0];
  if (h >= 11 && h < 14) return techniques.find((t) => t.id === '55') ?? techniques[0];
  if (h >= 14 && h < 18) return techniques.find((t) => t.id === 'sigh') ?? techniques[0];
  return techniques.find((t) => t.id === '478') ?? techniques[0];
};

/** One-line mood summary under companion check-in faces. */
const getMoodMessage = (score: number | null): string => {
  if (score === null) return "You haven't checked in today.";
  if (score === 1) return "Rough day. That's okay. You showed up.";
  if (score === 2) return 'Feeling low. Take it easy on yourself.';
  if (score === 3) return "You're feeling okay today. Keep going.";
  if (score === 4) return 'Good energy today. Make the most of it.';
  if (score === 5) return "You're feeling great. Protect that energy.";
  return "You haven't checked in today.";
};

/** Crisis mode home: quick breathe, grounding, and companion switch. */
function CrisisHome(): React.JSX.Element {
  const router = useRouter();
  const setCrisisMode = useModeStore((s) => s.setCrisisMode);
  const { pre, headline, sub } = getMirrorStatement();
  const orb1Anim = useRef(new Animated.Value(1)).current;
  const orb2Anim = useRef(new Animated.Value(1)).current;
  const orb3Anim = useRef(new Animated.Value(1)).current;

  // Pulsing background orbs behind crisis CTA.
  useEffect(() => {
    const animate = (anim: Animated.Value, toValue: number, duration: number, delay: number): void => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue,
            duration,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 1,
            duration,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    };
    // Three orbs pulse to slightly different max scales with staggered start delays for a layered effect.
    animate(orb1Anim, 1.18, 4000, 0);
    animate(orb2Anim, 1.25, 4000, 400);
    animate(orb3Anim, 1.35, 4000, 800);
  }, [orb1Anim, orb2Anim, orb3Anim]);

  const startSession = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({ pathname: '/session', params: { techniqueId: getCrisisTechniqueId() } });
  };

  const goGrounding = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/grounding');
  };

  const goJournal = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/journal');
  };

  const openCompanion = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCrisisMode(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0A0A' }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 0,
        }}
      >
        <Animated.View
          style={{
            position: 'absolute',
            width: 280,
            height: 280,
            borderRadius: 140,
            backgroundColor: 'rgba(120,84,200,0.06)',
            transform: [{ scale: orb3Anim }],
          }}
        />
        <Animated.View
          style={{
            position: 'absolute',
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: 'rgba(120,84,200,0.07)',
            transform: [{ scale: orb2Anim }],
          }}
        />
        <Animated.View
          style={{
            position: 'absolute',
            width: 130,
            height: 130,
            borderRadius: 65,
            backgroundColor: 'rgba(120,84,200,0.09)',
            transform: [{ scale: orb1Anim }],
          }}
        />
      </View>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />
      <SafeAreaView style={{ flex: 1, zIndex: 1 }}>
        <View
          style={{
            flex: 1,
            paddingHorizontal: 16,
            paddingTop: 20,
            paddingBottom: 20,
            justifyContent: 'space-between',
            zIndex: 2,
          }}
        >
          <View style={{ zIndex: 2 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '500',
                color: 'rgba(255,255,255,0.7)',
                marginBottom: 8,
                letterSpacing: 0.2,
              }}
            >
              {pre}
            </Text>
            <Text
              style={{
                fontSize: 32,
                fontWeight: '800',
                color: '#FFFFFF',
                lineHeight: 34,
                marginBottom: 8,
              }}
            >
              {headline}
            </Text>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '400',
                color: 'rgba(255,255,255,0.55)',
              }}
            >
              {sub}
            </Text>
          </View>

          <View style={{ zIndex: 2 }}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={startSession}
              style={{
                height: 58,
                backgroundColor: '#7854C8',
                borderRadius: 14,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10,
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>
                Start breathing now
              </Text>
              <Text style={{ fontSize: 9, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
                60 seconds · no setup
              </Text>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={goGrounding}
                style={{
                  flex: 1,
                  height: 50,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.22)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '500', color: 'rgba(255,255,255,0.8)' }}>
                  Stop the spiral
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/journal')}
                style={{
                  flex: 1,
                  height: 50,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.22)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: '500', color: 'rgba(255,255,255,0.8)' }}>
                  Clear my head
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity activeOpacity={0.7} onPress={openCompanion} style={{ alignItems: 'center' }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.3)',
                  borderRadius: 999,
                  paddingVertical: 11,
                  paddingHorizontal: 24,
                }}
              >
                <Svg width={14} height={14} viewBox="0 0 24 24">
                  <SvgPath
                    d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"
                    stroke="rgba(255,255,255,0.9)"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <SvgPath
                    d="M9 22V12h6v10"
                    stroke="rgba(255,255,255,0.9)"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: 'rgba(255,255,255,0.9)',
                  }}
                >
                  daily companion
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

/** Companion mode home: mood check-in, chart, streak, and crisis entry. */
function CompanionHome(): React.JSX.Element {
  const router = useRouter();
  const setCrisisMode = useModeStore((s) => s.setCrisisMode);
  const addEntry = useMoodStore((s) => s.addEntry);
  const getTodayEntry = useMoodStore((s) => s.getTodayEntry);
  const entries = useMoodStore((s) => s.entries);
  const currentStreak = useStreakStore((s) => s.currentStreak);
  const [settingsVisible, setSettingsVisible] = useState<boolean>(false); // Controls the SettingsModal
  const [chartType, setChartType] = useState<'bars' | 'line'>('bars'); // Toggle for the 7-day mood chart display
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [activeScore, setActiveScore] = useState<number | null>(() => getTodayEntry()?.score ?? null); // Today's selected mood face, if any
  const featuredTechnique = getFeaturedTechnique();
  // Builds the last 7 calendar days (oldest first, today last), bucketed by weekday-letter label
  // and mapped to an existing mood entry (if any) scaled from a 1-5 score to a 0-100 percentage.
  const getDayData = () => {
    const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const entry = entries.find((e) => e.date === dateStr);
      const isToday = i === 6;
      return {
        // getDay() is 0-indexed from Sunday; remap so Monday=0..Sunday=6 to match `days` array order.
        day: days[d.getDay() === 0 ? 6 : d.getDay() - 1],
        pct: entry ? Math.round((entry.score / 5) * 100) : 0,
        hasEntry: !!entry,
        isToday,
      };
    });
  };
  const dayData = getDayData();
  // Derives the insight headline/sub from the week's average mood % and trend (last day minus first day).
  const getInsight = () => {
    const scored = dayData.filter((d) => d.hasEntry);
    if (scored.length === 0) {
      return {
        title: 'No data yet',
        sub: 'Check in daily to see your pattern',
      };
    }
    const avg = scored.reduce((a, b) => a + b.pct, 0) / scored.length;
    const trend = scored.length >= 2 ? scored[scored.length - 1].pct - scored[0].pct : 0;
    if (avg >= 70) return { title: 'Strong week', sub: 'Your mood has been high' };
    if (avg >= 50 && trend >= 0) return { title: 'Trending upward', sub: 'Things are improving' };
    if (avg >= 50) return { title: 'Steady week', sub: 'Your mood has been consistent' };
    if (trend < -10) return { title: 'Tough stretch', sub: "It's okay — you're still showing up" };
    return { title: 'Rough week', sub: "That's okay. Keep checking in." };
  };
  const insight = getInsight();

  // Pulse animation on featured technique orb.
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.12, duration: 2500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2500, useNativeDriver: true }),
      ]),
    ).start();
  }, [pulseAnim]);

  const handleMoodSelect = async (score: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveScore(score);
    addEntry(score);
  };

  const enterCrisis = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCrisisMode(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#F7F5F0' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F7F5F0" />
      <SafeAreaView style={{ flex: 1 }}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setSettingsVisible(true)}
          style={{
            position: 'absolute',
            top: 14,
            right: 20,
            zIndex: 10,
          }}
        >
          <ProfileIcon />
        </TouchableOpacity>

        <View
          style={{
            flex: 1,
            paddingHorizontal: 16,
            paddingTop: 60,
            paddingBottom: 20,
            justifyContent: 'space-between',
          }}
        >
          <View>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '400',
                color: 'rgba(0,0,0,0.6)',
                lineHeight: 14,
              }}
            >
              {getTimeGreeting()},
            </Text>
            <Text
              style={{
                fontSize: 30,
                fontWeight: '800',
                color: '#111111',
                letterSpacing: -1,
                lineHeight: 30,
                marginBottom: 4,
              }}
            >
              Alex.
            </Text>
            {/* Mood message color: purple (no check-in / neutral), orange (low), green (good) */}
            <Text
              style={{
                fontSize: 10,
                fontWeight: '600',
                color:
                  activeScore === null
                    ? '#5E3FA8'
                    : activeScore <= 2
                      ? '#B8532E'
                      : activeScore === 3
                        ? '#5E3FA8'
                        : '#3D8455',
                marginBottom: 18,
              }}
            >
              {getMoodMessage(activeScore)}
            </Text>

            <Text
              style={{
                fontSize: 8,
                fontWeight: '700',
                color: '#4A4A4A',
                textTransform: 'uppercase',
                letterSpacing: 1.3,
                marginBottom: 10,
              }}
            >
              HOW ARE YOU FEELING?
            </Text>

            {/* Mood check-in row: 5 tappable mood faces */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 2,
                marginBottom: 4,
              }}
            >
              {[1, 2, 3, 4, 5].map((score) => (
                <TouchableOpacity
                  key={score}
                  onPress={() => handleMoodSelect(score)}
                  activeOpacity={0.7}
                  style={{ alignItems: 'center', gap: 3, position: 'relative' }}
                >
                  {activeScore === score && (
                    <View
                      style={{
                        position: 'absolute',
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        backgroundColor: 'rgba(120,84,200,0.12)',
                        top: 1,
                        alignSelf: 'center',
                        zIndex: -1,
                      }}
                    />
                  )}
                  <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ transform: [{ scale: 24 / 28 }] }}>
                      <MoodFaceSVG score={score} active={activeScore === score} variant="companion" />
                    </View>
                  </View>
                  <View
                    style={{
                      width: 3,
                      height: 3,
                      borderRadius: 1.5,
                      backgroundColor: activeScore === score ? '#7854C8' : 'transparent',
                    }}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <Text
              style={{
                fontSize: 8,
                fontWeight: '500',
                color: '#8A8A8A',
                textAlign: 'center',
                marginBottom: 16,
              }}
            >
              tap to check in
            </Text>

            <View
              style={{
                height: 0.5,
                backgroundColor: 'rgba(0,0,0,0.1)',
                marginBottom: 14,
              }}
            />

            <View
              style={{
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <View>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '700',
                      color: '#111111',
                      marginBottom: 1,
                    }}
                  >
                    {insight.title}
                  </Text>
                  <Text
                    style={{
                      fontSize: 8,
                      fontWeight: '500',
                      color: '#6B6B6B',
                    }}
                  >
                    {insight.sub}
                  </Text>
                </View>

                {/* 7-day chart toggle (bars/line) */}
                <View
                  style={{
                    flexDirection: 'row',
                    backgroundColor: 'rgba(0,0,0,0.06)',
                    borderRadius: 8,
                    padding: 2,
                    gap: 2,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setChartType('bars')}
                    style={{
                      paddingVertical: 4,
                      paddingHorizontal: 8,
                      borderRadius: 6,
                      backgroundColor: chartType === 'bars' ? '#7854C8' : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 8,
                        fontWeight: '700',
                        color: chartType === 'bars' ? '#fff' : 'rgba(0,0,0,0.35)',
                      }}
                    >
                      Bars
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setChartType('line')}
                    style={{
                      paddingVertical: 4,
                      paddingHorizontal: 8,
                      borderRadius: 6,
                      backgroundColor: chartType === 'line' ? '#7854C8' : 'transparent',
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 8,
                        fontWeight: '700',
                        color: chartType === 'line' ? '#fff' : 'rgba(0,0,0,0.35)',
                      }}
                    >
                      Line
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {chartType === 'bars' && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-end',
                    height: 52,
                    gap: 3,
                  }}
                >
                  {dayData.map((d, i) => (
                    <View
                      key={i}
                      style={{
                        flex: 1,
                        alignItems: 'center',
                        gap: 2,
                        height: 52,
                        justifyContent: 'flex-end',
                      }}
                    >
                      {d.hasEntry && (
                        <Text
                          style={{
                            fontSize: 6,
                            fontWeight: '600',
                            color: d.isToday ? '#7854C8' : '#6B6B6B',
                          }}
                        >
                          {d.pct}%
                        </Text>
                      )}
                      <View
                        style={{
                          width: '100%',
                          height: d.hasEntry ? (d.pct / 100) * 32 + 4 : 3,
                          backgroundColor: d.isToday
                            ? 'rgba(120,84,200,0.5)'
                            : d.hasEntry
                              ? 'rgba(120,84,200,0.2)'
                              : 'rgba(0,0,0,0.06)',
                          borderRadius: 2,
                          borderWidth: d.isToday ? 0.5 : 0,
                          borderColor: 'rgba(120,84,200,0.4)',
                        }}
                      />
                      <Text
                        style={{
                          fontSize: 6,
                          color: d.isToday ? '#7854C8' : '#6B6B6B',
                          fontWeight: '600',
                        }}
                      >
                        {d.day}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {chartType === 'line' && (
                <View style={{ height: 64 }}>
                  {(() => {
                    const w = 300;
                    const h = 44;
                    const scored = dayData.filter((d) => d.hasEntry);
                    type ChartPoint = {
                      x: number;
                      y: number | null;
                      day: string;
                      pct: number;
                      isToday: boolean;
                      hasEntry: boolean;
                    };
                    if (scored.length < 2) {
                      return (
                        <View style={{ height: 64, alignItems: 'center', justifyContent: 'center' }}>
                          <Text style={{ fontSize: 8, color: 'rgba(0,0,0,0.3)' }}>
                            Check in more days to see your line
                          </Text>
                        </View>
                      );
                    }
                    // x spreads the 7 days evenly across width `w`; y inverts pct (0-100) so higher mood = higher on screen.
                    const points: ChartPoint[] = dayData.map((d, i) => ({
                      x: (i / 6) * w,
                      y: d.hasEntry ? h - (d.pct / 100) * h : null,
                      ...d,
                    }));
                    const validPoints = points.filter(
                      (p): p is ChartPoint & { y: number } => p.y !== null,
                    );
                    // SVG path: "M" moves to the first point, "L" draws a line to each subsequent point.
                    const pathD = validPoints
                      .map((p, i) => (i === 0 ? `M${p.x},${p.y}` : `L${p.x},${p.y}`))
                      .join(' ');
                    // Extends the line path down to the baseline and back to close the shape for the gradient fill.
                    const fillD =
                      pathD +
                      ` L${validPoints[validPoints.length - 1].x},${h} L${validPoints[0].x},${h} Z`;
                    const lastPoint = validPoints[validPoints.length - 1];

                    return (
                      <Svg width="100%" height={64} viewBox={`0 0 ${w} ${h + 16}`}>
                        <Defs>
                          <LinearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                            <Stop offset="0%" stopColor="#7854C8" stopOpacity="0.18" />
                            <Stop offset="100%" stopColor="#7854C8" stopOpacity="0.01" />
                          </LinearGradient>
                        </Defs>
                        <SvgPath d={fillD} fill="url(#lineGrad)" />
                        <SvgPath
                          d={pathD}
                          fill="none"
                          stroke="#7854C8"
                          strokeWidth={1.5}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <SvgLine
                          x1={lastPoint.x}
                          y1={lastPoint.y}
                          x2={lastPoint.x}
                          y2={h}
                          stroke="rgba(120,84,200,0.2)"
                          strokeWidth={1}
                          strokeDasharray="3 2"
                        />
                        <Circle cx={lastPoint.x} cy={lastPoint.y} r={4} fill="rgba(120,84,200,0.2)" />
                        <Circle cx={lastPoint.x} cy={lastPoint.y} r={2.5} fill="#7854C8" />
                        {dayData.map((d, i) => (
                          <SvgText
                            key={i}
                            x={(i / 6) * w}
                            y={h + 12}
                            fontSize={6}
                            fill={d.isToday ? '#7854C8' : '#6B6B6B'}
                            textAnchor="middle"
                            fontWeight="600"
                          >
                            {d.day}
                          </SvgText>
                        ))}
                      </Svg>
                    );
                  })()}

                  {dayData[6].hasEntry && (
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 2,
                      }}
                    >
                      <Text style={{ fontSize: 7, fontWeight: '600', color: '#6B6B6B' }}>Today</Text>
                      <Text
                        style={{
                          fontSize: 11,
                          fontWeight: '700',
                          color: '#7854C8',
                        }}
                      >
                        {dayData[6].pct}%
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>

            <View
              style={{
                height: 0.5,
                backgroundColor: 'rgba(0,0,0,0.1)',
                marginBottom: 12,
                marginTop: 2,
              }}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() =>
                router.push({
                  pathname: '/session',
                  params: { techniqueId: featuredTechnique.id },
                })
              }
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                marginBottom: 8,
                backgroundColor: 'rgba(0,0,0,0.05)',
                borderRadius: 13,
                paddingVertical: 11,
                paddingHorizontal: 13,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <Animated.View
                  style={{
                    position: 'absolute',
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    borderWidth: 1,
                    borderColor: 'rgba(120,84,200,0.12)',
                    transform: [{ scale: pulseAnim }],
                  }}
                />
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: 'rgba(120,84,200,0.12)',
                    borderWidth: 1,
                    borderColor: 'rgba(120,84,200,0.25)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LungIcon />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 8,
                    fontWeight: '700',
                    color: '#5E3FA8',
                    textTransform: 'uppercase',
                    letterSpacing: 1,
                    marginBottom: 2,
                  }}
                >
                  {getFeaturedLabel()}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '700',
                    color: '#111111',
                  }}
                >
                  {featuredTechnique.name}
                </Text>
                <Text
                  style={{
                    fontSize: 8.5,
                    fontWeight: '500',
                    color: '#6B6B6B',
                    marginTop: 1,
                  }}
                >
                  {featuredTechnique.description}
                </Text>
              </View>
              <Text style={{ fontSize: 16, color: 'rgba(120,84,200,0.5)' }}>›</Text>
            </TouchableOpacity>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: 'rgba(0,0,0,0.05)',
                borderRadius: 13,
                paddingVertical: 11,
                paddingHorizontal: 13,
                marginBottom: 14,
              }}
            >
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  backgroundColor: 'rgba(120,84,200,0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <FlameIcon />
              </View>
              {/* Streak card: copy and count only shown once a streak has started */}
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 10, fontWeight: '700', color: '#111111' }}>
                  {currentStreak > 0
                    ? `You've shown up ${currentStreak} days in a row.`
                    : 'Start your streak today'}
                </Text>
                <Text style={{ fontSize: 8, fontWeight: '500', color: '#6B6B6B', marginTop: 1 }}>
                  {currentStreak > 0
                    ? 'Most people quit by day 3.'
                    : 'Check in daily to build momentum'}
                </Text>
              </View>
              {currentStreak > 0 && (
                <Text style={{ fontSize: 17, fontWeight: '800', color: '#7854C8' }}>
                  {currentStreak}
                </Text>
              )}
            </View>
          </View>

          <TouchableOpacity activeOpacity={0.7} onPress={enterCrisis} style={{ alignItems: 'center' }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: 'rgba(120,84,200,0.15)',
                borderWidth: 1.5,
                borderColor: 'rgba(120,84,200,0.5)',
                borderRadius: 999,
                paddingVertical: 11,
                paddingHorizontal: 24,
              }}
            >
              <View
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: '#7854C8',
                  shadowColor: '#7854C8',
                  shadowOpacity: 0.8,
                  shadowRadius: 6,
                  elevation: 4,
                }}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: '#7854C8',
                }}
              >
                I need help now
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <SettingsModal visible={settingsVisible} onClose={() => setSettingsVisible(false)} />
      </SafeAreaView>
    </View>
  );
}

/** Tab home: renders crisis or companion layout based on mode store. */
export default function HomeScreen(): React.JSX.Element {
  const isCrisisMode = useModeStore((s) => s.isCrisisMode);
  return isCrisisMode ? <CrisisHome /> : <CompanionHome />;
}
