import { Tabs } from 'expo-router';
import React from 'react';
import { TabBreatheIcon, TabHomeIcon, TabJournalIcon } from '@/src/components/icons/TabBarIcons';
import { colors } from '@/src/constants/theme';
import { useModeStore } from '@/src/store/useModeStore';

export default function TabLayout(): React.JSX.Element {
  const isCrisisMode = useModeStore((s) => s.isCrisisMode);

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
          tabBarIcon: ({ color }) => <TabHomeIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="breathe"
        options={{
          tabBarIcon: ({ color }) => <TabBreatheIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          tabBarIcon: ({ color }) => <TabJournalIcon color={color} />,
        }}
      />
    </Tabs>
  );
}
