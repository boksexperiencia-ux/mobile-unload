import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useFeatureFlag } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';

export default function TabLayout() {
  console.log('🔷 [tabs/_layout.tsx] Tab layout rendering');
  const { t } = useTranslation();

  // Feature flags for controlling tab visibility
  const showQuests = useFeatureFlag(FeatureFlag.QUESTS);
  const showAchievements = useFeatureFlag(FeatureFlag.ACHIEVEMENTS);
  const showStore = useFeatureFlag(FeatureFlag.STORE);
  const showMentalLoad = useFeatureFlag(FeatureFlag.MENTAL_LOAD_DASHBOARD);
  const showDelegation = useFeatureFlag(FeatureFlag.DELEGATION_CENTER);
  const showDailyBrief = useFeatureFlag(FeatureFlag.DAILY_BRIEFING);
  const showMeals = useFeatureFlag(FeatureFlag.MEALS);

  return (
    <Tabs
      initialRouteName="dashboard"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'mental-load') {
            iconName = focused ? 'analytics' : 'analytics-outline';
          } else if (route.name === 'delegate') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'daily-brief') {
            iconName = focused ? 'newspaper' : 'newspaper-outline';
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
          } else if (route.name === 'meals') {
            iconName = focused ? 'restaurant' : 'restaurant-outline';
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
        name="dashboard"
        options={{
          title: t('navigation.tabs.home'),
          headerTitle: t('navigation.headers.dashboard'),
        }}
      />
      <Tabs.Screen
        name="mental-load"
        options={{
          title: t('navigation.tabs.mentalLoad'),
          headerTitle: t('navigation.headers.mentalLoadDashboard'),
          href: showMentalLoad ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="delegate"
        options={{
          title: t('navigation.tabs.delegate'),
          headerTitle: t('navigation.headers.delegationCenter'),
          href: showDelegation ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="daily-brief"
        options={{
          title: t('navigation.tabs.dailyBrief'),
          headerTitle: t('navigation.headers.dailyBriefing'),
          href: showDailyBrief ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="meals"
        options={{
          title: t('navigation.tabs.meals'),
          headerTitle: t('navigation.headers.mealPlanner'),
          href: showMeals ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="tasks"
        options={{
          title: t('navigation.tabs.tasks'),
          headerTitle: t('navigation.headers.myTasks'),
        }}
      />
      <Tabs.Screen
        name="quests"
        options={{
          title: t('navigation.tabs.quests'),
          headerTitle: t('navigation.headers.questBoard'),
          href: showQuests ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="achievements"
        options={{
          title: t('navigation.tabs.achievements'),
          headerTitle: t('navigation.headers.achievements'),
          href: showAchievements ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="store"
        options={{
          title: t('navigation.tabs.store'),
          headerTitle: t('navigation.headers.rewardStore'),
          href: showStore ? undefined : null, // Hide tab when feature is disabled
        }}
      />
      <Tabs.Screen
        name="screens"
        options={{
          title: 'Screens',
          headerTitle: 'All Screens',
        }}
      />
    </Tabs>
  );
}
