export type Mode = 'adult' | 'teen';

export interface UserPrefs {
  mode: Mode;
  reasons: string[];
  unlockedPro: boolean;
  streakDays: number;
  lastCheckInDate: string | null;
  notificationsEnabled: boolean;
  reminderTime: string;
  streakProtectionEnabled: boolean;
  onboardingComplete: boolean;
}

export interface MoodEntry {
  id: string;
  date: string;
  score: number;
  note: string | null;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  mood: number | null;
  autoDeleteAt: string | null;
  createdAt: string;
}

export interface BreathingSession {
  id: string;
  technique: string;
  durationSeconds: number;
  completedAt: string;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  earnedBadges: string[];
}
