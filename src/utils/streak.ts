/**
 * Streak calculation logic: pure function used by useStreakStore to update
 * currentStreak/longestStreak/earnedBadges on each daily check-in.
 */

import type { StreakData } from '../types';
import { daysBetween, todayDate } from './date';

// Streak lengths (in days) that unlock a milestone badge.
const milestones = [3, 7, 14, 30, 60, 90];

/**
 * Returns updated streak data for a check-in happening "today".
 * If already checked in today, returns the streak unchanged (idempotent).
 * Otherwise: a gap of exactly 1 day continues the streak, a gap of 0 (same day,
 * already handled above) or >1 days (missed day(s)) resets the streak to 1.
 */
export function checkInToday(streak: StreakData): StreakData {
  const today = todayDate();
  if (streak.lastActiveDate === today) return streak;

  let currentStreak = 1;
  if (streak.lastActiveDate) {
    // gap === 1 means the user was last active yesterday, so the streak continues;
    // any larger gap means at least one day was missed, so the streak restarts at 1.
    const gap = daysBetween(streak.lastActiveDate, today);
    if (gap === 1) currentStreak = streak.currentStreak + 1;
  }

  const longestStreak = Math.max(streak.longestStreak, currentStreak);
  const earnedBadges = [...streak.earnedBadges];

  // Award any milestone badge newly reached by this check-in (badges are never removed).
  milestones.forEach((milestone) => {
    const badge = `${milestone} Days`;
    if (currentStreak >= milestone && !earnedBadges.includes(badge)) earnedBadges.push(badge);
  });

  return { currentStreak, longestStreak, lastActiveDate: today, earnedBadges };
}
