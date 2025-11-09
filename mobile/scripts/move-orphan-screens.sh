#!/bin/bash

# Create necessary feature directories
echo "Creating feature directories..."

mkdir -p src/features/dashboard/screens
mkdir -p src/features/profile/screens
mkdir -p src/features/debug/screens
mkdir -p src/features/renewal/screens
mkdir -p src/features/admin/screens
mkdir -p src/features/onboarding/screens

echo "Moving orphan screens to appropriate features..."

# Dashboard screens
if [ -f "src/screens/HomeDashboardScreen.tsx" ]; then
  cp src/screens/HomeDashboardScreen.tsx src/features/dashboard/screens/
  echo "✅ Moved HomeDashboardScreen to dashboard feature"
fi

if [ -f "src/screens/HomeScreen.tsx" ]; then
  cp src/screens/HomeScreen.tsx src/features/dashboard/screens/
  echo "✅ Moved HomeScreen to dashboard feature"
fi

if [ -f "src/screens/SimpleDashboardScreen.tsx" ]; then
  cp src/screens/SimpleDashboardScreen.tsx src/features/dashboard/screens/
  echo "✅ Moved SimpleDashboardScreen to dashboard feature"
fi

# Profile screens
if [ -f "src/screens/ProfileScreen.tsx" ]; then
  cp src/screens/ProfileScreen.tsx src/features/profile/screens/
  echo "✅ Moved ProfileScreen to profile feature"
fi

if [ -f "src/screens/EditProfileScreen.tsx" ]; then
  cp src/screens/EditProfileScreen.tsx src/features/profile/screens/
  echo "✅ Moved EditProfileScreen to profile feature"
fi

if [ -f "src/screens/UserProfileScreen.tsx" ]; then
  cp src/screens/UserProfileScreen.tsx src/features/profile/screens/
  echo "✅ Moved UserProfileScreen to profile feature"
fi

if [ -f "src/screens/StatsScreen.tsx" ]; then
  cp src/screens/StatsScreen.tsx src/features/profile/screens/
  echo "✅ Moved StatsScreen to profile feature"
fi

if [ -f "src/screens/ProfileHistoryScreen.tsx" ]; then
  cp src/screens/ProfileHistoryScreen.tsx src/features/profile/screens/
  echo "✅ Moved ProfileHistoryScreen to profile feature"
fi

# Budget screens
if [ -f "src/screens/BudgetOverviewScreen.tsx" ]; then
  cp src/screens/BudgetOverviewScreen.tsx src/features/budget/screens/
  echo "✅ Moved BudgetOverviewScreen to budget feature"
fi

if [ -f "src/screens/GoalDetailScreen.tsx" ]; then
  cp src/screens/GoalDetailScreen.tsx src/features/budget/screens/
  echo "✅ Moved GoalDetailScreen to budget feature"
fi

# Calendar screens
if [ -f "src/screens/CalendarScreen.tsx" ]; then
  cp src/screens/CalendarScreen.tsx src/features/calendar/screens/
  echo "✅ Moved CalendarScreen to calendar feature"
fi

if [ -f "src/screens/ExportCalendarScreen.tsx" ]; then
  cp src/screens/ExportCalendarScreen.tsx src/features/calendar/screens/
  echo "✅ Moved ExportCalendarScreen to calendar feature"
fi

if [ -f "src/screens/RemindersScreen.tsx" ]; then
  cp src/screens/RemindersScreen.tsx src/features/calendar/screens/
  echo "✅ Moved RemindersScreen to calendar feature"
fi

# Chat screens
if [ -f "src/screens/ChannelScreen.tsx" ]; then
  cp src/screens/ChannelScreen.tsx src/features/chat/screens/
  echo "✅ Moved ChannelScreen to chat feature"
fi

if [ -f "src/screens/CreateChannelScreen.tsx" ]; then
  cp src/screens/CreateChannelScreen.tsx src/features/chat/screens/
  echo "✅ Moved CreateChannelScreen to chat feature"
fi

# Missions screens
if [ -f "src/screens/ChoresScreen.tsx" ]; then
  cp src/screens/ChoresScreen.tsx src/features/missions/screens/
  echo "✅ Moved ChoresScreen to missions feature"
fi

if [ -f "src/screens/TasksScreen.tsx" ]; then
  cp src/screens/TasksScreen.tsx src/features/missions/screens/
  echo "✅ Moved TasksScreen to missions feature"
fi

if [ -f "src/screens/QuestBoardScreen.tsx" ]; then
  cp src/screens/QuestBoardScreen.tsx src/features/missions/screens/
  echo "✅ Moved QuestBoardScreen to missions feature (as MissionBoardScreen)"
fi

# Gamification screens
if [ -f "src/screens/GoalsScreen.tsx" ]; then
  cp src/screens/GoalsScreen.tsx src/features/gamification/screens/
  echo "✅ Moved GoalsScreen to gamification feature"
fi

if [ -f "src/screens/RewardDetailScreen.tsx" ]; then
  cp src/screens/RewardDetailScreen.tsx src/features/gamification/screens/
  echo "✅ Moved RewardDetailScreen to gamification feature"
fi

# Settings screens
if [ -f "src/screens/SettingsScreen.tsx" ]; then
  cp src/screens/SettingsScreen.tsx src/features/settings/screens/
  echo "✅ Moved SettingsScreen to settings feature"
fi

if [ -f "src/screens/HouseholdSettingsScreen.tsx" ]; then
  cp src/screens/HouseholdSettingsScreen.tsx src/features/settings/screens/
  echo "✅ Moved HouseholdSettingsScreen to settings feature"
fi

# Notification screens
if [ -f "src/screens/NotificationAnalyticsScreen.tsx" ]; then
  cp src/screens/NotificationAnalyticsScreen.tsx src/features/notifications/screens/
  echo "✅ Moved NotificationAnalyticsScreen to notifications feature"
fi

if [ -f "src/screens/NotificationTestScreen.tsx" ]; then
  cp src/screens/NotificationTestScreen.tsx src/features/notifications/screens/
  echo "✅ Moved NotificationTestScreen to notifications feature"
fi

# Family screens
if [ -f "src/screens/FamilyMemberProfileScreen.tsx" ]; then
  cp src/screens/FamilyMemberProfileScreen.tsx src/features/family/screens/
  echo "✅ Moved FamilyMemberProfileScreen to family feature"
fi

# Debug screens
if [ -f "src/screens/RoutesScreen.tsx" ]; then
  cp src/screens/RoutesScreen.tsx src/features/debug/screens/
  echo "✅ Moved RoutesScreen to debug feature"
fi

if [ -f "src/screens/FeatureFlagsScreen.tsx" ]; then
  cp src/screens/FeatureFlagsScreen.tsx src/features/debug/screens/
  echo "✅ Moved FeatureFlagsScreen to debug feature"
fi

# Renewal screens
if [ -f "src/screens/RenewalsScreen.tsx" ]; then
  cp src/screens/RenewalsScreen.tsx src/features/renewal/screens/
  echo "✅ Moved RenewalsScreen to renewal feature"
fi

if [ -f "src/screens/RenewalAlertsScreen.tsx" ]; then
  cp src/screens/RenewalAlertsScreen.tsx src/features/renewal/screens/
  echo "✅ Moved RenewalAlertsScreen to renewal feature"
fi

if [ -f "src/screens/RenewalBudgetScreen.tsx" ]; then
  cp src/screens/RenewalBudgetScreen.tsx src/features/renewal/screens/
  echo "✅ Moved RenewalBudgetScreen to renewal feature"
fi

if [ -f "src/screens/RenewalDetailScreen.tsx" ]; then
  cp src/screens/RenewalDetailScreen.tsx src/features/renewal/screens/
  echo "✅ Moved RenewalDetailScreen to renewal feature"
fi

if [ -f "src/screens/RenewalOnboardingScreen.tsx" ]; then
  cp src/screens/RenewalOnboardingScreen.tsx src/features/renewal/screens/
  echo "✅ Moved RenewalOnboardingScreen to renewal feature"
fi

if [ -f "src/screens/RenewalSettingsScreen.tsx" ]; then
  cp src/screens/RenewalSettingsScreen.tsx src/features/renewal/screens/
  echo "✅ Moved RenewalSettingsScreen to renewal feature"
fi

# Admin screens
if [ -f "src/screens/RoleManagementScreen.tsx" ]; then
  cp src/screens/RoleManagementScreen.tsx src/features/admin/screens/
  echo "✅ Moved RoleManagementScreen to admin feature"
fi

# Onboarding screens
if [ -f "src/screens/SetupWizardScreen.tsx" ]; then
  cp src/screens/SetupWizardScreen.tsx src/features/onboarding/screens/
  echo "✅ Moved SetupWizardScreen to onboarding feature"
fi

echo "✅ All orphan screens moved to appropriate features!"