import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { Ionicons } from '@expo/vector-icons';
import { useFeatureFlag } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';

interface DrawerIconProps {
  color: string;
  size: number;
}

export default function DrawerLayout() {
  console.log('🔷 [drawer/_layout.tsx] Drawer layout rendering');

  // Feature flags for controlling drawer item visibility
  const showLeaderboard = useFeatureFlag(FeatureFlag.LEADERBOARD);
  const showArcade = useFeatureFlag(FeatureFlag.ARCADE);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        initialRouteName="(tabs)"
        screenOptions={{
          drawerActiveTintColor: '#3b82f6',
          drawerInactiveTintColor: '#6b7280',
          headerStyle: {
            backgroundColor: '#3b82f6',
          },
          headerTintColor: '#fff',
        }}
      >
        {/* Main Tabs */}
        <Drawer.Screen
          name="(tabs)"
          options={{
            drawerLabel: 'Home',
            title: 'NestQuest',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />

        {/* Budget Management */}
        <Drawer.Screen
          name="budget-hub"
          options={{
            drawerLabel: 'Budget Hub',
            title: 'Budget Hub',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="wallet-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="transactions"
          options={{
            drawerLabel: 'Transactions',
            title: 'Transactions',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="receipt-outline" size={size} color={color} />
            ),
          }}
        />

        {/* Meal Planning */}
        <Drawer.Screen
          name="meal-planner"
          options={{
            drawerLabel: 'Meal Planner',
            title: 'Meal Planner',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="restaurant-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="recipe-finder"
          options={{
            drawerLabel: 'Recipe Finder',
            title: 'Recipe Finder',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="book-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="grocery-list"
          options={{
            drawerLabel: 'Grocery List',
            title: 'Grocery List',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="list-outline" size={size} color={color} />
            ),
          }}
        />

        {/* Health Management */}
        <Drawer.Screen
          name="health-records"
          options={{
            drawerLabel: 'Health Records',
            title: 'Health Records',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="medical-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="medication-tracker"
          options={{
            drawerLabel: 'Medications',
            title: 'Medication Tracker',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="medical-outline" size={size} color={color} />
            ),
          }}
        />

        {/* Family Management */}
        <Drawer.Screen
          name="family-documents"
          options={{
            drawerLabel: 'Documents',
            title: 'Family Documents',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="document-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="family-memories"
          options={{
            drawerLabel: 'Memories',
            title: 'Family Memories',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="images-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="emergency-contacts"
          options={{
            drawerLabel: 'Emergency Contacts',
            title: 'Emergency Contacts',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="call-outline" size={size} color={color} />
            ),
          }}
        />

        {/* Other Features */}
        <Drawer.Screen
          name="calendar"
          options={{
            drawerLabel: 'Calendar',
            title: 'Family Calendar',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="calendar-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="chat-dashboard"
          options={{
            drawerLabel: 'Chat',
            title: 'Family Chat',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="chatbubbles-outline" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="analytics"
          options={{
            drawerLabel: 'Analytics',
            title: 'Analytics',
            drawerIcon: ({ color, size }: DrawerIconProps) => (
              <Ionicons name="analytics-outline" size={size} color={color} />
            ),
          }}
        />
        {/* Conditionally render gamification screens based on feature flags */}
        {showLeaderboard && (
          <Drawer.Screen
            name="leaderboard"
            options={{
              drawerLabel: 'Leaderboard',
              title: 'Leaderboard',
              drawerIcon: ({ color, size }: DrawerIconProps) => (
                <Ionicons name="trophy-outline" size={size} color={color} />
              ),
            }}
          />
        )}
        {showArcade && (
          <Drawer.Screen
            name="arcade-room"
            options={{
              drawerLabel: 'Arcade Room',
              title: 'Arcade Room',
              drawerIcon: ({ color, size }: DrawerIconProps) => (
                <Ionicons
                  name="game-controller-outline"
                  size={size}
                  color={color}
                />
              ),
            }}
          />
        )}
      </Drawer>
    </GestureHandlerRootView>
  );
}
