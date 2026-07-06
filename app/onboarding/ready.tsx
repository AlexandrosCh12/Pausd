/** ReadyScreen — onboarding step 2 of 2: confirms setup and drops the user into crisis home on completion. */

import React from 'react';
import { StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/src/constants/theme';
import { useModeStore } from '@/src/store/useModeStore';
import { useUserStore } from '@/src/store/useUserStore';

/** Onboarding step 2: confirmation and entry into crisis home. */
export default function ReadyScreen(): React.JSX.Element {
  const router = useRouter();
  const completeOnboarding = useUserStore((state) => state.completeOnboarding);
  const setCrisisMode = useModeStore((state) => state.setCrisisMode);

  const goHome = async (): Promise<void> => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeOnboarding();
    setCrisisMode(true); // New users always land in crisis mode first.
    router.replace('/(tabs)/index');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.dotsRow}>
        <View style={[styles.dot, styles.dotDone]} />
        <View style={[styles.dot, styles.dotActive]} />
      </View>
      <Text style={styles.progress}>Step 2 of 2</Text>
      <View style={styles.center}>
        <Text style={styles.check}>✓</Text>
        <Text style={styles.title}>Pausd is ready.</Text>
      </View>
      <TouchableOpacity activeOpacity={0.7} style={styles.button} onPress={goHome}>
        <Text style={styles.buttonText}>Let&apos;s go</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.companionBg, padding: spacing.xl },
  dotsRow: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  dot: { height: 3, borderRadius: 2 },
  dotDone: { width: 18, backgroundColor: 'rgba(120,84,200,0.44)' },
  dotActive: { width: 26, backgroundColor: colors.companionAccent },
  progress: { color: colors.companionTextMuted, fontSize: 9, textTransform: 'uppercase', letterSpacing: 1.1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  check: { color: colors.companionAccent, fontSize: 48, fontWeight: '700' },
  title: { color: colors.companionText, marginTop: spacing.lg, fontSize: 22, fontWeight: '700' },
  button: {
    backgroundColor: colors.companionAccent,
    borderRadius: 999,
    padding: spacing.lg,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
