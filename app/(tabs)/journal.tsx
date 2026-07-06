/** JournalScreen — companion-mode tab showing the mood chart, weekly insights, recent entries, and check-in composer. */

import React, { useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import * as Haptics from 'expo-haptics';
import { SafeAreaView } from 'react-native-safe-area-context';

import JournalEntryCard from '@/src/components/JournalEntryCard';
import MoodChart from '@/src/components/MoodChart';
import MoodFaces from '@/src/components/MoodFaces';
import { colors } from '@/src/constants/theme';
import { useMoodStore } from '@/src/store/useMoodStore';
import { addDays } from '@/src/utils/date';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface ChartInsights {
  headline: string;
  sub: string;
}

interface MoodScoreEntry {
  date: string;
  score: number;
}

/** Derives weekly mood headline and best-day subtitle from entries. */
function getChartInsights(entries: MoodScoreEntry[]): ChartInsights {
  const today = new Date();
  const last7Dates = Array.from({ length: 7 }).map((_, idx) => {
    const d = addDays(today, -(6 - idx));
    return d.toISOString().split('T')[0] ?? '';
  });
  const last7 = last7Dates
    .map((date) => entries.find((e) => e.date === date))
    .filter((e): e is MoodScoreEntry => e !== undefined);

  if (last7.length === 0) {
    return { headline: 'Your mood has been steady', sub: '' };
  }

  // Average mood score (1-5) over the last 7 days buckets the headline into upward/steady/rough.
  const average = last7.reduce((sum, e) => sum + e.score, 0) / last7.length;
  let headline = 'Your mood has been steady';
  if (average >= 3.5) headline = "You've been trending upward";
  else if (average < 2.5) headline = "Rough week — that's okay.";

  const best = last7.reduce((a, b) => (b.score > a.score ? b : a));
  const bestPercent = Math.round((best.score / 5) * 100); // Score out of 5 scaled to a percentage.
  const bestDayName = DAY_NAMES[new Date(best.date).getDay()] ?? 'Today';
  const sub = `Best day: ${bestDayName} · ${bestPercent}%`;

  return { headline, sub };
}

/** Journal tab: mood chart, insights, and daily check-in composer. */
export default function JournalScreen(): React.JSX.Element {
  const { entries, addEntry, getTodayEntry } = useMoodStore();
  const today = getTodayEntry();
  const [showComposer, setShowComposer] = React.useState<boolean>(false); // Toggles the daily check-in modal
  const [score, setScore] = React.useState<number>(today?.score ?? 3);
  const [note, setNote] = React.useState<string>('');

  const insights = useMemo(() => getChartInsights(entries), [entries]);
  const recentEntries = entries.slice(-7).reverse(); // Last 7 entries, most recent first

  const openComposer = (): void => {
    setShowComposer(true);
  };

  const submit = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addEntry(score, note);
    setShowComposer(false);
    setNote('');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Journal</Text>

        {entries.length > 0 ? (
          <>
            <Text style={styles.headline}>{insights.headline}</Text>
            {insights.sub ? <Text style={styles.headlineSub}>{insights.sub}</Text> : null}
          </>
        ) : null}

        <MoodChart />

        {entries.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Your mood story starts with one check-in</Text>
            <Text style={styles.emptySub}>Check in daily to see patterns</Text>
          </View>
        ) : null}

        {recentEntries.length > 0 ? (
          <>
            <Text style={styles.sectionLabel}>RECENT</Text>
            <View style={styles.list}>
              {recentEntries.map((entry) => (
                <JournalEntryCard key={entry.id} entry={entry} />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
      {!today ? (
        <TouchableOpacity activeOpacity={0.7} style={styles.fab} onPress={openComposer}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      ) : null}
      {showComposer ? (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modal}>
          <Text style={styles.modalTitle}>Daily check-in</Text>
          <MoodFaces activeScore={score} onSelect={setScore} variant="companion" />
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Optional note"
            placeholderTextColor="rgba(0,0,0,0.25)"
            style={styles.input}
          />
          <TouchableOpacity activeOpacity={0.7} style={styles.submit} onPress={submit}>
            <Text style={styles.submitText}>Save</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.companionBg },
  scroll: { padding: 20, gap: 12 },
  pageTitle: { fontSize: 19, fontWeight: '700', color: colors.companionText, marginBottom: 4 },
  headline: { fontSize: 10, fontWeight: '600', color: colors.companionText, marginBottom: 2 },
  headlineSub: { fontSize: 7, color: 'rgba(0,0,0,0.3)', marginBottom: 10 },
  sectionLabel: {
    fontSize: 8,
    color: 'rgba(0,0,0,0.25)',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginTop: 8,
    marginBottom: 8,
  },
  list: { gap: 8 },
  emptyCard: {
    backgroundColor: 'rgba(120,84,200,0.07)',
    borderWidth: 0.5,
    borderColor: 'rgba(120,84,200,0.15)',
    borderRadius: 9,
    padding: 10,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 8, fontWeight: '600', color: colors.companionAccent, textAlign: 'center' },
  emptySub: { fontSize: 7, color: 'rgba(120,84,200,0.5)', marginTop: 2, textAlign: 'center' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.companionAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: { color: '#FFFFFF', fontSize: 30, marginTop: -2 },
  modal: {
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    margin: 20,
  },
  modalTitle: { color: colors.companionText, fontSize: 18, fontWeight: '600' },
  input: {
    backgroundColor: colors.companionBg,
    color: colors.companionText,
    borderRadius: 10,
    padding: 12,
  },
  submit: {
    backgroundColor: colors.companionAccent,
    borderRadius: 999,
    padding: 12,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontWeight: '700' },
});
