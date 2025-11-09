#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Migration mapping from src/screens to src/features/*/screens
const SCREEN_MIGRATIONS = {
  // Duplicates that have real implementations in features
  'AccessibilitySettingsScreen': '@/features/settings/screens/AccessibilitySettingsScreen',
  'AchievementsScreen': '@/features/gamification/screens/AchievementsScreen',
  'AnalyticsScreen': '@/features/analytics/screens/AnalyticsScreen',
  'ArcadeRoomScreen': '@/features/arcade/screens/ArcadeRoomScreen',
  'BudgetGoalsScreen': '@/features/budget/screens/BudgetGoalsScreen',
  'BudgetHubScreen': '@/features/budget/screens/BudgetHubScreen',
  'ChatScreen': '@/features/chat/screens/ChatScreen',
  'CreateEventScreen': '@/features/calendar/screens/CreateEventScreen',
  'CreateGoalScreen': '@/features/budget/screens/CreateGoalScreen',
  'MealPlannerScreen': '@/features/meals/screens/MealPlannerScreen',
  'MissionDetailScreen': '@/features/missions/screens/MissionDetailScreen',
  'NotificationSettingsScreen': '@/features/settings/screens/NotificationSettingsScreen',
  'NotificationsScreen': '@/features/notifications/screens/NotificationsScreen',
  'ParentalControlsScreen': '@/features/settings/screens/ParentalControlSettingsScreen',
  'SecuritySettingsScreen': '@/features/settings/screens/SecuritySettingsScreen',
  'StoreScreen': '@/features/gamification/screens/StoreScreen',

  // Orphan screens that need to be mapped to appropriate features
  'BudgetOverviewScreen': '@/features/budget/screens/BudgetOverviewScreen',
  'BudgetRecommendationsScreen': '@/features/budget/screens/AIRecommendationsScreen',
  'BudgetTransactionsScreen': '@/features/budget/screens/TransactionsScreen',
  'CalendarScreen': '@/features/calendar/screens/CalendarScreen',
  'ChannelScreen': '@/features/chat/screens/ChannelScreen',
  'ChoresScreen': '@/features/missions/screens/ChoresScreen',
  'CreateChannelScreen': '@/features/chat/screens/CreateChannelScreen',
  'CreateQuestScreen': '@/features/missions/screens/CreateMissionScreen',
  'EditProfileScreen': '@/features/profile/screens/EditProfileScreen',
  'ExportCalendarScreen': '@/features/calendar/screens/ExportCalendarScreen',
  'FamilyMemberProfileScreen': '@/features/family/screens/MemberProfileScreen',
  'FeatureFlagsScreen': '@/features/debug/screens/FeatureFlagsScreen',
  'GoalDetailScreen': '@/features/budget/screens/GoalDetailScreen',
  'GoalsScreen': '@/features/gamification/screens/GoalsScreen',
  'HomeDashboardScreen': '@/features/dashboard/screens/HomeDashboardScreen',
  'HomeScreen': '@/features/dashboard/screens/HomeScreen',
  'HouseholdSettingsScreen': '@/features/settings/screens/HouseholdSettingsScreen',
  'NotificationAnalyticsScreen': '@/features/notifications/screens/AnalyticsScreen',
  'NotificationTestScreen': '@/features/notifications/screens/TestScreen',
  'ProfileHistoryScreen': '@/features/profile/screens/HistoryScreen',
  'ProfileScreen': '@/features/profile/screens/ProfileScreen',
  'QuestBoardScreen': '@/features/missions/screens/MissionBoardScreen',
  'RemindersScreen': '@/features/calendar/screens/RemindersScreen',
  'RenewalAlertsScreen': '@/features/renewal/screens/AlertsScreen',
  'RenewalBudgetScreen': '@/features/renewal/screens/BudgetScreen',
  'RenewalDetailScreen': '@/features/renewal/screens/DetailScreen',
  'RenewalOnboardingScreen': '@/features/renewal/screens/OnboardingScreen',
  'RenewalSettingsScreen': '@/features/renewal/screens/SettingsScreen',
  'RenewalsScreen': '@/features/renewal/screens/RenewalsScreen',
  'RewardDetailScreen': '@/features/gamification/screens/RewardDetailScreen',
  'RoleManagementScreen': '@/features/admin/screens/RoleManagementScreen',
  'RoutesScreen': '@/features/debug/screens/RoutesScreen',
  'SettingsScreen': '@/features/settings/screens/SettingsScreen',
  'SetupWizardScreen': '@/features/onboarding/screens/SetupWizardScreen',
  'SimpleDashboardScreen': '@/features/dashboard/screens/SimpleDashboardScreen',
  'StatsScreen': '@/features/profile/screens/StatsScreen',
  'TasksScreen': '@/features/missions/screens/TasksScreen',
  'UserProfileScreen': '@/features/profile/screens/UserProfileScreen',
};

function processFile(filePath) {
  console.log(`Processing: ${filePath}`);
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Track what was changed
  const changes = [];

  // Process each screen migration
  Object.entries(SCREEN_MIGRATIONS).forEach(([screenName, newPath]) => {
    // Pattern 1: import ScreenName from '@/screens/ScreenName'
    const defaultImportRegex = new RegExp(
      `import\\s+${screenName}\\s+from\\s+['"]@/screens/${screenName}['"]`,
      'g'
    );

    // Pattern 2: import { ScreenName } from '@/screens/ScreenName'
    const namedImportRegex = new RegExp(
      `import\\s+{\\s*${screenName}\\s*}\\s+from\\s+['"]@/screens/${screenName}['"]`,
      'g'
    );

    // Pattern 3: import ScreenName from '@/screens/ScreenName.tsx'
    const defaultImportWithExtRegex = new RegExp(
      `import\\s+${screenName}\\s+from\\s+['"]@/screens/${screenName}\\.tsx['"]`,
      'g'
    );

    // Replace default imports
    if (defaultImportRegex.test(content)) {
      content = content.replace(
        defaultImportRegex,
        `import { ${screenName} } from '${newPath}'`
      );
      changes.push(`  - Updated import: ${screenName}`);
      modified = true;
    }

    // Replace named imports (they're already correct format)
    if (namedImportRegex.test(content)) {
      content = content.replace(
        namedImportRegex,
        `import { ${screenName} } from '${newPath}'`
      );
      changes.push(`  - Updated import: ${screenName}`);
      modified = true;
    }

    // Replace default imports with .tsx extension
    if (defaultImportWithExtRegex.test(content)) {
      content = content.replace(
        defaultImportWithExtRegex,
        `import { ${screenName} } from '${newPath}'`
      );
      changes.push(`  - Updated import: ${screenName}`);
      modified = true;
    }
  });

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Updated ${filePath}`);
    changes.forEach(change => console.log(change));
  } else {
    console.log(`⏭️  No changes needed in ${filePath}`);
  }

  return modified;
}

function main() {
  console.log('🚀 Starting screen migration...\n');

  // Find all route files in app directory
  const routeFiles = glob.sync('app/**/*.tsx', {
    cwd: path.resolve(__dirname, '..'),
    absolute: true
  });

  console.log(`Found ${routeFiles.length} route files to process.\n`);

  let totalUpdated = 0;

  routeFiles.forEach(file => {
    if (processFile(file)) {
      totalUpdated++;
    }
  });

  console.log(`\n✅ Migration complete!`);
  console.log(`📊 Updated ${totalUpdated} out of ${routeFiles.length} files`);

  // Also check for any component files that might be importing screens
  console.log('\n🔍 Checking for component imports...\n');

  const componentFiles = [
    ...glob.sync('src/components/**/*.tsx', {
      cwd: path.resolve(__dirname, '..'),
      absolute: true
    }),
    ...glob.sync('src/features/**/*.tsx', {
      cwd: path.resolve(__dirname, '..'),
      absolute: true
    })
  ];

  let componentsUpdated = 0;
  componentFiles.forEach(file => {
    // Skip the screen files themselves
    if (!file.includes('/screens/')) {
      if (processFile(file)) {
        componentsUpdated++;
      }
    }
  });

  if (componentsUpdated > 0) {
    console.log(`\n📊 Updated ${componentsUpdated} component files`);
  }

  console.log('\n🎉 All imports have been migrated!');
  console.log('\nNext steps:');
  console.log('1. Run: npm run type-check');
  console.log('2. Run: npm run lint');
  console.log('3. Delete src/screens directory: rm -rf src/screens');
}

// Check if glob is installed
try {
  require.resolve('glob');
  main();
} catch(e) {
  console.log('Installing glob dependency...');
  const { execSync } = require('child_process');
  execSync('npm install glob', { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });
  main();
}