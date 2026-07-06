/** TabLayout — bottom tab navigator wrapping Home, Breathe, and Journal; hides itself entirely in crisis mode. */

import React from 'react';

import { Tabs } from 'expo-router';

import { TabBreatheIcon, TabHomeIcon, TabJournalIcon } from '@/src/components/icons/TabBarIcons';
import { colors } from '@/src/constants/theme';
import { useModeStore } from '@/src/store/useModeStore';

/** Bottom tab navigator; hidden while crisis home is active. */
export default function TabLayout(): React.JSX.Element {
  const isCrisisMode = useModeStore((s) => s.isCrisisMode);

  const renderHomeIcon = ({ color, focused }: { color: string; focused: boolean }): React.JSX.Element => (
    <TabHomeIcon color={color} focused={focused} />
  );

  const renderBreatheIcon = ({
    color,
    focused,
  }: {
    color: string;
    focused: boolean;
  }): React.JSX.Element => <TabBreatheIcon color={color} focused={focused} />;

  const renderJournalIcon = ({
    color,
    focused,
  }: {
    color: string;
    focused: boolean;
  }): React.JSX.Element => <TabJournalIcon color={color} focused={focused} />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: isCrisisMode
          ? { display: 'none' } // Crisis home renders full-screen with no tab chrome.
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
        tabBarInactiveTintColor: '#9A9A9A',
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
