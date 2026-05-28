/**
 * Shared TypeScript types for Pausd domain models and user preferences.
 */

/** Audience mode selected during onboarding. */
export type Mode = 'adult' | 'teen';

/** Persisted user preferences and onboarding state. */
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

/** Single mood check-in for a calendar day. */
export interface MoodEntry {
  id: string;
  date: string;
  score: number;
  note: string | null;
  createdAt: string;
}

/** Journal note with optional mood link and auto-delete. */
export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  mood: number | null;
  autoDeleteAt: string | null;
  createdAt: string;
}

/** Completed breathing session record. */
export interface BreathingSession {
  id: string;
  technique: string;
  durationSeconds: number;
  completedAt: string;
}

/** Daily activity streak and earned milestone badges. */
export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  earnedBadges: string[];
}
