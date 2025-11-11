import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  console.log('🔷 [tabs/_layout.tsx] Tab layout rendering');
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'dashboard-simple') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'tasks') {
            iconName = focused
              ? 'checkmark-circle'
              : 'checkmark-circle-outline';
          } else if (route.name === 'quests') {
            iconName = focused ? 'map' : 'map-outline';
          } else if (route.name === 'achievements') {
            iconName = focused ? 'trophy' : 'trophy-outline';
          } else if (route.name === 'store') {
            iconName = focused ? 'storefront' : 'storefront-outline';
          } else if (route.name === 'screens') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: 'gray',
        headerStyle: {
          backgroundColor: '#3b82f6',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tabs.Screen
        name="dashboard-simple"
        options={{
          title: 'Home',
          headerTitle: 'Dashboard',
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          headerTitle: 'My Tasks',
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: 'Quests',
          headerTitle: 'Quest Board',
        }}
      />
      <Tabs.Screen
        name="achievements"
        options={{
          title: 'Achievements',
          headerTitle: 'Achievements',
        }}
      />
      <Tabs.Screen
        name="store"
        options={{
          title: 'Store',
          headerTitle: 'Reward Store',
        }}
      />
      <Tabs.Screen
        name="screens"
        options={{
          title: 'Screens',
          headerTitle: 'All Screens',
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
