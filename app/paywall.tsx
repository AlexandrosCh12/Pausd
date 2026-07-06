/**
 * PaywallScreen — modal shown when a user attempts to access a Pro-gated feature
 * (e.g. Pre-Event Mode); presents the one-time purchase offer.
 */
import React from 'react';
import { Alert, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/src/constants/theme';

const FEATURES = [
  'Advanced breathing techniques',
  'Custom rhythm builder',
  'Pre-Event Mode',
  'Future premium tools',
];

/** One-time Pro purchase modal (IAP placeholder). */
export default function PaywallScreen(): React.JSX.Element {
  const router = useRouter();

  const onPurchase = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Coming Soon', 'In-app purchases will be available in the full release.');
  };

  const onDismiss = (): void => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.box}>
        <Text style={styles.title}>Full Access</Text>
        <View style={styles.featureList}>
          {FEATURES.map((item, index) => (
            <View
              key={item}
              style={[styles.featureRow, index === FEATURES.length - 1 ? styles.featureRowLast : null]}
            >
              <Text style={styles.item}>• {item}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.price}>$9.99 one-time</Text>
      </View>
      <TouchableOpacity activeOpacity={0.7} style={styles.button} onPress={onPurchase}>
        <Text style={styles.buttonText}>Get it</Text>
      </TouchableOpacity>
      <Text style={styles.footnote}>One-time purchase · No subscription · Yours forever</Text>
      <TouchableOpacity activeOpacity={0.7} onPress={onDismiss}>
        <Text style={styles.later}>Maybe later</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.companionBg,
    padding: spacing.xl,
    justifyContent: 'center',
    gap: spacing.lg,
  },
  box: {
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: { color: colors.companionText, fontSize: 22, fontWeight: '700' },
  featureList: { marginTop: spacing.sm },
  featureRow: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.companionBorder,
  },
  featureRowLast: { borderBottomWidth: 0 },
  item: { color: colors.companionTextMuted, fontSize: 12 },
  price: { color: colors.companionAccent, marginTop: spacing.sm, fontSize: 22, fontWeight: '700' },
  button: {
    backgroundColor: colors.companionAccent,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
  footnote: {
    fontSize: 9,
    color: 'rgba(120,84,200,0.5)',
    textAlign: 'center',
  },
  later: { color: colors.companionTextMuted, textAlign: 'center' },
});
