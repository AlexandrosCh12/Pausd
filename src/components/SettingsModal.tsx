/**
 * Bottom-sheet settings modal used from the companion home screen: notification
 * reminder, streak protection, privacy/export/about links, and Pro unlock/manage.
 */
import React from 'react';
import {
  Alert,
  Linking,
  Modal,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Feather } from '@expo/vector-icons';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import Toggle from '@/src/components/Toggle';
import { colors } from '@/src/constants/theme';
import { useMoodStore } from '@/src/store/useMoodStore';
import { useUserStore, type UserStoreState } from '@/src/store/useUserStore';
import {
  cancelAllNotifications,
  cancelStreakProtection,
  requestPermissions,
  scheduleDailyReminder,
  scheduleStreakProtection,
} from '@/src/utils/notifications';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface SettingsRowProps {
  icon: React.ReactNode;
  label: string;
  sub?: string; // optional secondary text shown under the label (e.g. formatted reminder time)
  right?: React.ReactNode; // trailing accessory, e.g. a Toggle or chevron
  onPress?: () => void;
}

/** Formats HH:mm reminder time for display (12-hour clock). */
function formatReminderTime(time: string): string {
  const [hStr, mStr] = time.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

/** Single row in the settings sheet. */
function SettingsRow({ icon, label, sub, right, onPress }: SettingsRowProps): React.JSX.Element {
  const content = (
    <View style={styles.row}>
      <View style={styles.rowIcon}>{icon}</View>
      <View style={styles.rowMiddle}>
        <Text style={styles.rowLabel}>{label}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      {right ?? (onPress ? <Feather name="chevron-right" size={16} color="rgba(0,0,0,0.2)" /> : null)}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

/** Bottom sheet for notifications, export, about, and Pro unlock. */
export default function SettingsModal({ visible, onClose }: SettingsModalProps): React.JSX.Element {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const moodEntries = useMoodStore((s) => s.entries);
  const {
    notificationsEnabled,
    reminderTime,
    streakProtectionEnabled,
    unlockedPro,
    toggleNotifications,
    toggleStreakProtection,
  } = useUserStore((s: UserStoreState) => s);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  const close = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onClose();
  };

  const onNotificationsToggle = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (!notificationsEnabled) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          'Notifications disabled',
          'Enable notifications for Pausd in your device Settings to turn on reminders.',
        );
        return;
      }
      toggleNotifications();
      const [hour, minute] = reminderTime.split(':').map(Number);
      await scheduleDailyReminder(hour ?? 8, minute ?? 0);
    } else {
      toggleNotifications();
      await cancelAllNotifications();
    }
  };

  const onStreakProtectionToggle = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (!streakProtectionEnabled) {
      toggleStreakProtection();
      await scheduleStreakProtection();
    } else {
      toggleStreakProtection();
      await cancelStreakProtection();
    }
  };

  const onPrivacyPress = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Linking.openURL('https://pausd.app/privacy');
  };

  const onExportPress = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await Share.share({
      message: moodEntries.map((e) => `${e.date}: ${e.score}/5 ${e.note ?? ''}`).join('\n'),
    });
  };

  const onAboutPress = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Pausd', 'Version 1.0.0\nMade with care.');
  };

  const onUnlockPress = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onClose();
    router.push('/paywall');
  };

  const onProManagePress = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert('Coming Soon', 'Subscription management coming soon.');
  };

  // NOTE: version falls back to a hardcoded '1.0.0' if app config lookup fails, but the
  // About alert below always shows the literal string "Version 1.0.0" regardless of `version`.
  return (
    <Modal
      transparent
      animationType="slide"
      presentationStyle="overFullScreen"
      visible={visible}
      onRequestClose={close}
    >
      <View style={styles.root}>
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={close} />
        <View style={[styles.card, { paddingBottom: 20 + insets.bottom }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>Settings</Text>

          <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
          <SettingsRow
            icon={<Feather name="bell" size={18} color={colors.companionAccent} />}
            label="Daily reminder"
            sub={formatReminderTime(reminderTime)}
            right={<Toggle value={notificationsEnabled} onValueChange={onNotificationsToggle} />}
          />
          <SettingsRow
            icon={
              <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <Path
                  d="M12 2c-1 3-4 5-4 9a4 4 0 008 0c0-4-3-6-4-9z"
                  fill={colors.companionAccent}
                />
              </Svg>
            }
            label="Streak protection"
            right={<Toggle value={streakProtectionEnabled} onValueChange={onStreakProtectionToggle} />}
          />

          <Text style={[styles.sectionLabel, styles.sectionGap]}>GENERAL</Text>
          <SettingsRow
            icon={<Feather name="shield" size={18} color={colors.companionAccent} />}
            label="Privacy Policy"
            onPress={onPrivacyPress}
          />
          <SettingsRow
            icon={<Feather name="download" size={18} color={colors.companionAccent} />}
            label="Export mood data"
            onPress={onExportPress}
          />
          <SettingsRow
            icon={<Feather name="info" size={18} color={colors.companionAccent} />}
            label="About Pausd"
            sub={`v${version}`}
            onPress={onAboutPress}
          />

          <View style={styles.subscriptionBlock}>
            {!unlockedPro ? (
              <>
                <TouchableOpacity activeOpacity={0.85} style={styles.unlockBtn} onPress={onUnlockPress}>
                  <Text style={styles.unlockBtnText}>Unlock full access · $9.99</Text>
                </TouchableOpacity>
                <Text style={styles.unlockSub}>Once · No subscription · Yours forever</Text>
              </>
            ) : (
              <TouchableOpacity activeOpacity={0.7} style={styles.proRow} onPress={onProManagePress}>
                <View style={styles.proBadge}>
                  <Text style={styles.proBadgeText}>PRO</Text>
                </View>
                <Text style={[styles.proLabel, { flex: 1 }]}>Full Access</Text>
                <Feather name="chevron-right" size={16} color="rgba(0,0,0,0.2)" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  card: {
    backgroundColor: colors.companionBg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '700', color: colors.companionText, marginBottom: 20 },
  sectionLabel: {
    fontSize: 7,
    color: 'rgba(0,0,0,0.3)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  sectionGap: { marginTop: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.06)',
  },
  rowIcon: { width: 18, alignItems: 'center' },
  rowMiddle: { flex: 1 },
  rowLabel: { fontSize: 10, fontWeight: '500', color: colors.companionText },
  rowSub: { fontSize: 8, color: 'rgba(0,0,0,0.3)', marginTop: 2 },
  subscriptionBlock: { marginTop: 20 },
  unlockBtn: {
    backgroundColor: colors.companionAccent,
    borderRadius: 12,
    padding: 13,
    alignItems: 'center',
  },
  unlockBtnText: { fontSize: 12, fontWeight: '700', color: colors.crisisText },
  unlockSub: {
    fontSize: 8,
    color: colors.accent60,
    textAlign: 'center',
    marginTop: 6,
  },
  proRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
  },
  proBadge: {
    backgroundColor: colors.companionAccentBg,
    borderWidth: 0.5,
    borderColor: colors.companionAccentBorder,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  proBadgeText: { fontSize: 8, fontWeight: '600', color: colors.companionAccent },
  proLabel: { fontSize: 10, fontWeight: '500', color: colors.companionText },
});
