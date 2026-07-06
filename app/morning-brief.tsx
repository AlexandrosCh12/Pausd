/**
 * MorningBriefScreen — modal shown as a daily companion-mode check-in; surfaces a
 * mood-based insight and a one-tap suggested breathing technique for the day.
 */
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { techniques } from '@/src/constants/breathing';
import { colors, radius } from '@/src/constants/theme';
import { useMoodStore } from '@/src/store/useMoodStore';
import type { MoodEntry } from '@/src/types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

interface InsightResult {
  insight: string;
  suggestion: string;
  techniqueId: string;
}

/**
 * Picks a mood-based insight + suggested technique: prioritizes a recurring
 * "hard day of the week" pattern, otherwise falls back to a 7-day mood average.
 */
function getInsight(entries: MoodEntry[]): InsightResult {
  const last7 = entries.slice(-7);
  const avg = last7.reduce((a, b) => a + b.score, 0) / last7.length;
  const dayOfWeek = new Date().getDay();

  // Historical entries logged on the same weekday as today, to detect day-specific patterns.
  const sameDayEntries = entries.filter((e) => new Date(e.date).getDay() === dayOfWeek);
  const sameDayAvg =
    sameDayEntries.length > 0
      ? sameDayEntries.reduce((a, b) => a + b.score, 0) / sameDayEntries.length
      : null;

  if (sameDayAvg !== null && sameDayAvg < 2.5) {
    const dayName = DAY_NAMES[dayOfWeek] ?? 'Today';
    return {
      insight: `${dayName}s tend to be harder for you.`,
      suggestion: 'A breathing session before 9am can help.',
      techniqueId: 'box',
    };
  }
  if (avg >= 3.5) {
    return {
      insight: 'Your mood has been strong this week.',
      suggestion: 'Keep the momentum going today.',
      techniqueId: '55',
    };
  }
  if (avg < 2.5) {
    return {
      insight: "It's been a tough few days.",
      suggestion: 'The physiological sigh resets stress in 60 seconds.',
      techniqueId: 'sigh',
    };
  }
  return {
    insight: 'Your mood is steady.',
    suggestion: 'Box breathing is a good way to start the day.',
    techniqueId: 'box',
  };
}

function IconLungs(): React.JSX.Element {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 3c-2 3-3.5 6-3.5 9a3.5 3.5 0 0 0 7 0C15.5 9 14 6 12 3Z"
        stroke={colors.accent}
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M9 18c1 1.2 2 2 3 2s2-.8 3-2" stroke={colors.accent} strokeWidth={1} strokeLinecap="round" />
    </Svg>
  );
}

/** Daily greeting modal with a personalized mood insight and suggested technique. */
export default function MorningBriefScreen(): React.JSX.Element {
  const router = useRouter();
  const entries = useMoodStore((s) => s.entries);
  const insight = React.useMemo(() => getInsight(entries), [entries]);
  const technique = techniques.find((t) => t.id === insight.techniqueId) ?? techniques[0];

  const dayName = DAY_NAMES[new Date().getDay()] ?? 'Sunday';

  const onStartTechnique = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.back();
    // Delay push until this modal has dismissed so /session doesn't stack behind it.
    setTimeout(() => {
      router.push({
        pathname: '/session',
        params: { techniqueId: insight.techniqueId },
      });
    }, 300);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.closeBtn}
        onPress={() => router.back()}
      >
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.center}>
        <Text style={styles.label}>MORNING BRIEF</Text>
        <Text style={styles.greeting}>Good {dayName} morning.</Text>

        <View style={styles.insightCard}>
          <Text style={styles.insightText}>{insight.insight}</Text>
          <Text style={styles.suggestionText}>{insight.suggestion}</Text>
        </View>

        <TouchableOpacity activeOpacity={0.7} style={styles.techniqueCard} onPress={onStartTechnique}>
          <View style={styles.iconCircle}>
            <IconLungs />
          </View>
          <View style={styles.techniqueCopy}>
            <Text style={styles.startLabel}>START NOW</Text>
            <Text style={styles.techniqueName}>{technique.name}</Text>
            <Text style={styles.techniqueDesc}>{technique.description}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity activeOpacity={0.7} onPress={() => router.back()}>
          <Text style={styles.skip}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 28,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 20,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white06,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  closeText: {
    color: colors.white44,
    fontSize: 14,
    fontWeight: '600',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    gap: 0,
  },
  label: {
    fontSize: 9,
    color: colors.accent60,
    textTransform: 'uppercase',
    letterSpacing: 1.3,
    textAlign: 'center',
    marginBottom: 8,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
  },
  insightCard: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  insightText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
    lineHeight: 20,
  },
  suggestionText: {
    fontSize: 12,
    color: colors.white44,
    lineHeight: 18,
  },
  techniqueCard: {
    backgroundColor: colors.accentBg,
    borderWidth: 0.5,
    borderColor: colors.accentBorder,
    borderRadius: radius.lg,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.accentBgStrong,
    borderWidth: 0.5,
    borderColor: colors.accentSelectionBorderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  techniqueCopy: {
    flex: 1,
  },
  startLabel: {
    fontSize: 8,
    color: colors.accent60,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  techniqueName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  techniqueDesc: {
    fontSize: 9,
    color: colors.white35,
    marginTop: 1,
  },
  chevron: {
    fontSize: 16,
    color: colors.accent40,
  },
  skip: {
    fontSize: 11,
    color: colors.tabInactive,
    textAlign: 'center',
  },
});
