/**
 * 7-day bar chart of mood scores shown on the companion home/journal screens.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useMoodStore } from '../store/useMoodStore';
import { colors } from '../constants/theme';
import { addDays, todayDate } from '../utils/date';

// NOTE: labels are hardcoded starting Monday, but the bars below are built for the last
// 7 calendar days ending today, so labels won't line up with the actual weekday unless
// "today" happens to be a Sunday.
const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Renders a 7-day rolling bar chart from mood entries in the store. */
export default function MoodChart(): React.JSX.Element {
  const entries = useMoodStore((state) => state.entries);
  const today = new Date();
  // Bucket the last 7 days (oldest to newest, ending today) and scale each day's
  // 1-5 mood score to a 0-100% bar height; days with no entry render as 0%.
  const rows = Array.from({ length: 7 }).map((_, idx) => {
    const date = addDays(today, -(6 - idx)).toISOString().split('T')[0] ?? '';
    const match = entries.find((entry) => entry.date === date);
    const percent = match ? Math.round((match.score / 5) * 100) : 0;
    return { date, percent };
  });

  return (
    <View style={styles.card}>
      <View style={styles.wrap}>
        {rows.map((row, idx) => {
          const isToday = row.date === todayDate();
          return (
            <View key={row.date} style={styles.col}>
              <Text style={[styles.percent, isToday && styles.percentToday]}>
                {row.percent > 0 ? `${row.percent}%` : ''}
              </Text>
              <View style={styles.track}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: (64 * row.percent) / 100, // scale percent (0-100) to the 64px track height
                      backgroundColor: isToday ? 'rgba(120,84,200,0.5)' : 'rgba(120,84,200,0.2)',
                    },
                  ]}
                />
              </View>
              <Text style={[styles.day, isToday && styles.today]}>{dayLabels[idx]}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    padding: 12,
  },
  wrap: { flexDirection: 'row', justifyContent: 'space-between' },
  col: { alignItems: 'center', width: 32 },
  percent: { color: 'rgba(0,0,0,0.3)', fontSize: 8, marginBottom: 4, minHeight: 12 },
  percentToday: { color: colors.companionAccent },
  track: {
    width: 20,
    height: 64,
    justifyContent: 'flex-end',
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  bar: { width: 20, borderRadius: 10 },
  day: { color: 'rgba(0,0,0,0.25)', fontSize: 8, marginTop: 4 },
  today: { color: colors.companionAccent, fontWeight: '600' },
});
