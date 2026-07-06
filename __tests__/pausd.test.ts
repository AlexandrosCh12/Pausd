// pausd.test.ts
// Unit tests for Pausd core logic
// Run with: npx jest pausd.test.ts
//
// These test the LOGIC only — no app, no phone, no clicking.
// Each test checks one small thing and tells you pass ✅ or fail ❌.
//
// NOTE: the functions under test (getMirrorStatement, computeStreak, formatDuration,
// getLatestMoodForDay) are standalone reimplementations defined locally in this file,
// not imports from src/. They mirror similar logic in src/utils and the stores
// (e.g. streak.ts's checkInToday) but can drift out of sync with the real implementation.

// ─────────────────────────────────────────────
// 1. TIME-AWARE MIRROR STATEMENT
// The home screen shows a different message depending on the hour.
// This tests that the right message comes back for each time block.
// ─────────────────────────────────────────────

function getMirrorStatement(hour: number): string {
  if (hour >= 5 && hour < 9)   return "Good morning. You showed up.";
  if (hour >= 9 && hour < 12)  return "The morning is yours. Use it.";
  if (hour >= 12 && hour < 17) return "Midday check-in. How are you holding up?";
  if (hour >= 17 && hour < 21) return "Evening. Time to slow down.";
  if (hour >= 21 || hour < 5)  return "It's late. Be gentle with yourself.";
  return "Take a breath.";
}

describe('getMirrorStatement — time-aware home screen message', () => {

  test('early morning (5am) returns morning message', () => {
    expect(getMirrorStatement(5)).toBe("Good morning. You showed up.");
  });

  test('morning (10am) returns mid-morning message', () => {
    expect(getMirrorStatement(10)).toBe("The morning is yours. Use it.");
  });

  test('afternoon (14:00) returns midday message', () => {
    expect(getMirrorStatement(14)).toBe("Midday check-in. How are you holding up?");
  });

  test('evening (19:00) returns evening message', () => {
    expect(getMirrorStatement(19)).toBe("Evening. Time to slow down.");
  });

  test('late night (23:00) returns late night message', () => {
    expect(getMirrorStatement(23)).toBe("It's late. Be gentle with yourself.");
  });

  test('midnight (0) returns late night message', () => {
    expect(getMirrorStatement(0)).toBe("It's late. Be gentle with yourself.");
  });

});


// ─────────────────────────────────────────────
// 2. STREAK COUNTER
// A streak counts how many days in a row the user opened the app.
// If they miss a day, the streak resets to 0.
// ─────────────────────────────────────────────

function computeStreak(sessionDates: string[]): number {
  // sessionDates = array of 'YYYY-MM-DD' strings, one per session
  if (sessionDates.length === 0) return 0;

  const unique = [...new Set(sessionDates)].sort().reverse(); // newest first
  let streak = 0;
  let expected = new Date();
  expected.setHours(0, 0, 0, 0);

  for (const dateStr of unique) {
    const sessionDay = new Date(dateStr);
    sessionDay.setHours(0, 0, 0, 0);
    const diffDays = Math.round((expected.getTime() - sessionDay.getTime()) / 86400000);

    if (diffDays === 0 || diffDays === 1) {
      streak++;
      expected = sessionDay;
    } else {
      break;
    }
  }

  return streak;
}

// Helper: returns today's date as 'YYYY-MM-DD'
function today(): string {
  return new Date().toISOString().split('T')[0];
}

// Helper: returns N days ago as 'YYYY-MM-DD'
function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

describe('computeStreak — daily usage streak', () => {

  test('no sessions = streak of 0', () => {
    expect(computeStreak([])).toBe(0);
  });

  test('only today = streak of 1', () => {
    expect(computeStreak([today()])).toBe(1);
  });

  test('today + yesterday = streak of 2', () => {
    expect(computeStreak([today(), daysAgo(1)])).toBe(2);
  });

  test('3 days in a row = streak of 3', () => {
    expect(computeStreak([today(), daysAgo(1), daysAgo(2)])).toBe(3);
  });

  test('gap in the middle breaks the streak', () => {
    // today and 2 days ago, but NOT yesterday — streak should be 1
    expect(computeStreak([today(), daysAgo(2)])).toBe(1);
  });

  test('multiple sessions on the same day only count as one', () => {
    expect(computeStreak([today(), today(), today()])).toBe(1);
  });

});


// ─────────────────────────────────────────────
// 3. BREATHING SESSION DURATION FORMATTER
// The breathing tab shows "2 min 30 sec" style labels.
// This tests that raw seconds convert to readable text correctly.
// ─────────────────────────────────────────────

function formatDuration(seconds: number): string {
  if (seconds <= 0) return "0 sec";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} sec`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs} sec`;
}

describe('formatDuration — breathing session time display', () => {

  test('0 seconds = "0 sec"', () => {
    expect(formatDuration(0)).toBe("0 sec");
  });

  test('30 seconds = "30 sec"', () => {
    expect(formatDuration(30)).toBe("30 sec");
  });

  test('60 seconds = "1 min"', () => {
    expect(formatDuration(60)).toBe("1 min");
  });

  test('90 seconds = "1 min 30 sec"', () => {
    expect(formatDuration(90)).toBe("1 min 30 sec");
  });

  test('300 seconds = "5 min"', () => {
    expect(formatDuration(300)).toBe("5 min");
  });

});


// ─────────────────────────────────────────────
// 4. MOOD LOGGING
// Users tap a mood face. This tests that the mood gets saved
// and that only the most recent mood per day is kept.
// ─────────────────────────────────────────────

type Mood = 'great' | 'okay' | 'low' | 'anxious';

interface MoodEntry {
  date: string;
  mood: Mood;
  timestamp: number;
}

function getLatestMoodForDay(entries: MoodEntry[], date: string): Mood | null {
  const forDay = entries.filter(e => e.date === date);
  if (forDay.length === 0) return null;
  return forDay.sort((a, b) => b.timestamp - a.timestamp)[0].mood;
}

describe('getLatestMoodForDay — mood tracking', () => {

  test('no entries = null', () => {
    expect(getLatestMoodForDay([], '2026-05-28')).toBeNull();
  });

  test('one entry = that mood', () => {
    const entries: MoodEntry[] = [
      { date: '2026-05-28', mood: 'okay', timestamp: 1000 }
    ];
    expect(getLatestMoodForDay(entries, '2026-05-28')).toBe('okay');
  });

  test('multiple entries same day = most recent wins', () => {
    const entries: MoodEntry[] = [
      { date: '2026-05-28', mood: 'anxious', timestamp: 1000 },
      { date: '2026-05-28', mood: 'great',   timestamp: 5000 }, // latest
    ];
    expect(getLatestMoodForDay(entries, '2026-05-28')).toBe('great');
  });

  test('entries from other days are ignored', () => {
    const entries: MoodEntry[] = [
      { date: '2026-05-27', mood: 'low',  timestamp: 9000 },
      { date: '2026-05-28', mood: 'okay', timestamp: 1000 },
    ];
    expect(getLatestMoodForDay(entries, '2026-05-28')).toBe('okay');
  });

});
