/**
 * Card rendering a single past mood/journal entry (date, time, score, note)
 * in the journal history list.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatDate } from '../utils/date';
import { colors } from '../constants/theme';
import type { MoodEntry } from '../types';

interface Props {
  entry: MoodEntry;
}

/** `entry`: the mood check-in to display; `note` is rendered only if present. */
export default function JournalEntryCard({ entry }: Props): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.date}>{formatDate(entry.date)}</Text>
        <Text style={styles.time}>
          {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
      <Text style={styles.score}>Mood: {entry.score}/5</Text>
      {entry.note ? <Text style={styles.note}>{entry.note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.companionBgCard,
    borderRadius: 9,
    padding: 10,
    gap: 4,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontSize: 9, color: 'rgba(0,0,0,0.5)' },
  time: { fontSize: 8, color: 'rgba(0,0,0,0.28)' },
  score: { fontSize: 9, color: colors.companionAccent },
  note: { fontSize: 9, color: 'rgba(0,0,0,0.7)' },
});
