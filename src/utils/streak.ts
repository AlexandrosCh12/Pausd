import type { StreakData } from '../types';
import { daysBetween, todayDate } from './date';

const milestones = [3, 7, 14, 30, 60, 90];

export function checkInToday(streak: StreakData): StreakData {
  const today = todayDate();
  if (streak.lastActiveDate === today) return streak;

  let currentStreak = 1;
  if (streak.lastActiveDate) {
    const gap = daysBetween(streak.lastActiveDate, today);
    if (gap === 1) currentStreak = streak.currentStreak + 1;
  }

  const longestStreak = Math.max(streak.longestStreak, currentStreak);
  const earnedBadges = [...streak.earnedBadges];

  milestones.forEach((milestone) => {
    const badge = `${milestone} Days`;
    if (currentStreak >= milestone && !earnedBadges.includes(badge)) earnedBadges.push(badge);
  });

  return { currentStreak, longestStreak, lastActiveDate: today, earnedBadges };
}
