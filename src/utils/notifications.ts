/**
 * Local notification helpers (reminders + streak protection alerts).
 * All scheduling is on-device via expo-notifications — there is no remote/push backend.
 */

import * as Notifications from 'expo-notifications';

import { useStreakStore } from '../store/useStreakStore';
import { todayDate } from './date';

const DAILY_REMINDER_ID = 'daily-reminder';
const STREAK_PROTECTION_ID = 'streak-protection';
const STREAK_PROTECTION_HOUR = 20;
const STREAK_PROTECTION_MINUTE = 0;

/** Configures how notifications are presented while the app is in the foreground. Call once at app start. */
export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Requests OS notification permissions if not already granted.
 * Never throws on denial — returns `false` so the caller can react (e.g. revert a toggle).
 */
export async function requestPermissions(): Promise<boolean> {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Schedules a repeating daily reminder at the given local hour/minute.
 * Cancels any previously scheduled daily reminder first so toggling the time
 * never stacks duplicate notifications.
 */
export async function scheduleDailyReminder(hour: number, minute: number): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(DAILY_REMINDER_ID).catch(() => undefined);

  await Notifications.scheduleNotificationAsync({
    identifier: DAILY_REMINDER_ID,
    content: {
      title: 'Take a moment',
      body: 'A quick check-in keeps your streak alive.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

/**
 * Schedules a same-day, one-off evening notification warning the user they
 * haven't checked in yet today. Skips scheduling entirely if the user has
 * already checked in today. Cancels/reschedules fresh each call — meant to
 * be invoked once daily (e.g. on app foreground/mount).
 */
export async function scheduleStreakProtection(): Promise<void> {
  await cancelStreakProtection();

  const lastActiveDate = useStreakStore.getState().lastActiveDate;
  if (lastActiveDate === todayDate()) return;

  const fireDate = new Date();
  fireDate.setHours(STREAK_PROTECTION_HOUR, STREAK_PROTECTION_MINUTE, 0, 0);
  if (fireDate.getTime() <= Date.now()) return;

  await Notifications.scheduleNotificationAsync({
    identifier: STREAK_PROTECTION_ID,
    content: {
      title: "Don't lose your streak",
      body: "You haven't checked in today — a moment now keeps it going.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireDate,
    },
  });
}

/** Cancels just the streak protection notification, leaving the daily reminder intact. */
export async function cancelStreakProtection(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(STREAK_PROTECTION_ID).catch(() => undefined);
}

/** Cancels all previously scheduled local notifications. */
export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
