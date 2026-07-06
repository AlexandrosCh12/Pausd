/** BreatheScreen — companion-mode tab listing all breathing techniques; Pro-only techniques are hidden until unlocked. */

import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import TechniqueCard from '@/src/components/TechniqueCard';
import { techniques } from '@/src/constants/breathing';
import { colors } from '@/src/constants/theme';
import { useUserStore, type UserStoreState } from '@/src/store/useUserStore';

const ACCENT = colors.companionAccent;

/** Star icon for the inline Pro upsell banner. */
function StarIcon(): React.JSX.Element {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        stroke={ACCENT}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface ProBannerInlineProps {
  onPress: () => void;
}

/** Compact Pro unlock CTA shown below the technique list. */
function ProBannerInline({ onPress }: ProBannerInlineProps): React.JSX.Element {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={{
        backgroundColor: 'rgba(120,84,200,0.08)',
        borderWidth: 0.5,
        borderColor: colors.companionAccentBorder,
        borderRadius: 11,
        paddingVertical: 9,
        paddingHorizontal: 11,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 7,
      }}
    >
      <StarIcon />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 8.5, fontWeight: '600', color: ACCENT }}>Unlock full access</Text>
        <Text style={{ fontSize: 7, color: 'rgba(120,84,200,0.5)', marginTop: 1 }}>
          Once · $9.99 · Yours forever
        </Text>
      </View>
      <View
        style={{
          backgroundColor: ACCENT,
          borderRadius: 6,
          paddingVertical: 3,
          paddingHorizontal: 7,
        }}
      >
        <Text style={{ fontSize: 7.5, fontWeight: '600', color: '#FFFFFF' }}>Get it</Text>
      </View>
    </TouchableOpacity>
  );
}

/** Technique library tab; filters Pro techniques when not purchased. */
export default function BreatheScreen(): React.JSX.Element {
  const router = useRouter();
  const unlockedPro = useUserStore((state: UserStoreState) => state.unlockedPro);
  const visibleTechniques = unlockedPro ? techniques : techniques.filter((t) => !t.pro); // Filter out Pro techniques until purchased.

  const openSession = async (techniqueId: string): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/session', params: { techniqueId } });
  };

  const openPaywall = async (): Promise<void> => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/paywall');
  };

  const handleTechniquePress = (techniqueId: string): void => {
    void openSession(techniqueId);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.companionBg }}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          paddingHorizontal: 20,
          paddingVertical: 24,
          gap: 10,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Breathe</Text>
        <Text style={styles.subtitle}>Choose a technique</Text>

        <View style={{ gap: 8, marginTop: 8 }}>
          {visibleTechniques.map((technique) => (
            <TechniqueCard
              key={technique.id}
              item={technique}
              locked={false}
              onPress={() => handleTechniquePress(technique.id)}
            />
          ))}
        </View>

        {!unlockedPro ? <ProBannerInline onPress={openPaywall} /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 19, fontWeight: '700', color: colors.companionText },
  subtitle: { fontSize: 9, color: 'rgba(0,0,0,0.3)' },
});
