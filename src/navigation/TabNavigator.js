import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import CapturedScreen from '../screens/CapturedScreen';
import ApprovedScreen from '../screens/ApprovedScreen';
import SuspectedScreen from '../screens/SuspectedScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0ea5e9',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Captured"
        component={CapturedScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="📸" color={color} />,
          tabBarLabel: 'Captured',
        }}
      />
      <Tab.Screen
        name="Approved"
        component={ApprovedScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="✅" color={color} />,
          tabBarLabel: 'Approved',
        }}
      />
      <Tab.Screen
        name="Suspected"
        component={SuspectedScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="⚠️" color={color} />,
          tabBarLabel: 'Suspected',
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarIcon: ({ color }) => <TabIcon icon="⚙️" color={color} />,
          tabBarLabel: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
};

// Simple icon component for emojis
const TabIcon = ({ icon, color }) => {
  return <Text style={{ fontSize: 24 }}>{icon}</Text>;
};

export default TabNavigator;
