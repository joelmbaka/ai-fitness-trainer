import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, Text } from 'react-native';
import { TabTransitionProvider, useTabTransition } from '../contexts/TabTransitionContext';
import { getTabIndex } from '../utils/tabOrder';

export default function TabLayout() {
  return (
    <TabTransitionProvider>
      <TabsWithDirection />
    </TabTransitionProvider>
  );
}

function TabsWithDirection() {
  const { setNextIndex } = useTabTransition();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: '#666',
        headerShown: false,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
        }}
        listeners={{
          tabPress: () => setNextIndex(getTabIndex('index')),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ color }) => <TabBarIcon name="fitness" color={color} />,
        }}
        listeners={{
          tabPress: () => setNextIndex(getTabIndex('workouts')),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => <TabBarIcon name="trending-up" color={color} />,
        }}
        listeners={{
          tabPress: () => setNextIndex(getTabIndex('progress')),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabBarIcon name="person" color={color} />,
        }}
        listeners={{
          tabPress: () => setNextIndex(getTabIndex('profile')),
        }}
      />
    </Tabs>
  );
}

// Simple icon component using text emojis (we can replace with actual icons later)
function TabBarIcon({ name, color }: { name: string; color: string }) {
  const icons: { [key: string]: string } = {
    'home': '🏠',
    'fitness': '💪',
    'trending-up': '📈',
    'person': '👤',
  };

  return (
    <Text style={{ fontSize: 20, color }}>
      {icons[name] || '📱'}
    </Text>
  );
}
