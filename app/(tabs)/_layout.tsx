import React from 'react';

import { Tabs } from 'expo-router';

import { TabBreatheIcon, TabHomeIcon, TabJournalIcon } from '@/src/components/icons/TabBarIcons';
import { colors } from '@/src/constants/theme';
import { useModeStore } from '@/src/store/useModeStore';

/** Bottom tab navigator; hidden while crisis home is active. */
export default function TabLayout(): React.JSX.Element {
  const isCrisisMode = useModeStore((s) => s.isCrisisMode);

  const renderHomeIcon = ({ color }: { color: string }): React.JSX.Element => (
    <TabHomeIcon color={color} />
  );

  const renderBreatheIcon = ({ color }: { color: string }): React.JSX.Element => (
    <TabBreatheIcon color={color} />
  );

  const renderJournalIcon = ({ color }: { color: string }): React.JSX.Element => (
    <TabJournalIcon color={color} />
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: isCrisisMode
          ? { display: 'none' }
          : {
              backgroundColor: colors.companionBg,
              borderTopColor: colors.companionTabBorder,
              borderTopWidth: 0.5,
              paddingBottom: 12,
              paddingTop: 8,
              height: 60,
            },
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.companionAccent,
        tabBarInactiveTintColor: 'rgba(0,0,0,0.22)',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tabs.Screen
        name="breathe"
        options={{
          tabBarIcon: renderBreatheIcon,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          tabBarIcon: renderJournalIcon,
        }}
      />
    </Tabs>
  );
}
