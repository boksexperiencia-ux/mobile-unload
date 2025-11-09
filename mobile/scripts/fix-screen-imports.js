#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Screens that use default exports
const DEFAULT_EXPORT_SCREENS = [
  'AnalyticsScreen',
  'EventDetailScreen',
  'CreateEventScreen',
  'CreateMissionScreen',
  'SignInScreen',
  'OnboardingScreen',
  'SignUpScreen',
  'AchievementsScreen',
  'LeaderboardScreen',
  'StoreScreen',
  'HealthDashboardScreen',
  'NotificationsScreen',
  'HelpScreen',
  'TransactionsScreen',
  'BudgetReportsScreen',
  'AddTransactionScreen',
  'CreateGoalScreen',
  'BudgetGoalsScreen',
  'BudgetHubScreen',
  'MealPlannerScreen'
];

// Fix mappings for screens that have different names
const NAME_FIXES = {
  'ParentalControlsScreen': 'ParentalControlSettingsScreen',
  'BudgetRecommendationsScreen': 'AIRecommendationsScreen',
  'BudgetTransactionsScreen': 'TransactionsScreen',
  'CreateQuestScreen': 'CreateMissionScreen'
};

// Screens that don't exist in features yet (need to be created)
const ORPHAN_SCREENS_TO_CREATE = {
  'BudgetOverviewScreen': '@/features/budget/screens/BudgetOverviewScreen',
  'CalendarScreen': '@/features/calendar/screens/CalendarScreen',
  'ChannelScreen': '@/features/chat/screens/ChannelScreen',
  'ChoresScreen': '@/features/missions/screens/ChoresScreen',
  'CreateChannelScreen': '@/features/chat/screens/CreateChannelScreen',
  'EditProfileScreen': '@/features/profile/screens/EditProfileScreen',
  'ExportCalendarScreen': '@/features/calendar/screens/ExportCalendarScreen',
  'FamilyMemberProfileScreen': '@/features/family/screens/MemberProfileScreen',
  'FeatureFlagsScreen': '@/features/debug/screens/FeatureFlagsScreen',
  'GoalDetailScreen': '@/features/budget/screens/GoalDetailScreen',
  'GoalsScreen': '@/features/gamification/screens/GoalsScreen',
  'HomeDashboardScreen': '@/features/dashboard/screens/HomeDashboardScreen',
  'HomeScreen': '@/features/dashboard/screens/HomeScreen',
  'HouseholdSettingsScreen': '@/features/settings/screens/HouseholdSettingsScreen',
  'NotificationAnalyticsScreen': '@/features/notifications/screens/NotificationAnalyticsScreen',
  'NotificationTestScreen': '@/features/notifications/screens/NotificationTestScreen',
  'ProfileHistoryScreen': '@/features/profile/screens/ProfileHistoryScreen',
  'ProfileScreen': '@/features/profile/screens/ProfileScreen',
  'RemindersScreen': '@/features/calendar/screens/RemindersScreen',
  'RenewalAlertsScreen': '@/features/renewal/screens/RenewalAlertsScreen',
  'RenewalBudgetScreen': '@/features/renewal/screens/RenewalBudgetScreen',
  'RenewalDetailScreen': '@/features/renewal/screens/RenewalDetailScreen',
  'RenewalOnboardingScreen': '@/features/renewal/screens/RenewalOnboardingScreen',
  'RenewalSettingsScreen': '@/features/renewal/screens/RenewalSettingsScreen',
  'RenewalsScreen': '@/features/renewal/screens/RenewalsScreen',
  'RewardDetailScreen': '@/features/gamification/screens/RewardDetailScreen',
  'RoleManagementScreen': '@/features/admin/screens/RoleManagementScreen',
  'RoutesScreen': '@/features/debug/screens/RoutesScreen',
  'SettingsScreen': '@/features/settings/screens/SettingsScreen',
  'SetupWizardScreen': '@/features/onboarding/screens/SetupWizardScreen',
  'SimpleDashboardScreen': '@/features/dashboard/screens/SimpleDashboardScreen',
  'StatsScreen': '@/features/profile/screens/StatsScreen',
  'TasksScreen': '@/features/missions/screens/TasksScreen',
  'UserProfileScreen': '@/features/profile/screens/UserProfileScreen'
};

function fixRouteFile(filePath) {
  console.log(`Fixing: ${filePath}`);
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  const changes = [];

  // Fix imports that use named exports for screens that actually use default exports
  DEFAULT_EXPORT_SCREENS.forEach(screenName => {
    // Check if this file has a named import for this screen
    const namedImportRegex = new RegExp(
      `import\\s+{\\s*${screenName}\\s*}\\s+from\\s+['"](@/features/[^'"]+)['"]`,
      'g'
    );

    if (namedImportRegex.test(content)) {
      content = content.replace(
        namedImportRegex,
        `import ${screenName} from '$1'`
      );
      changes.push(`  Fixed import: ${screenName} (named -> default)`);
      modified = true;
    }
  });

  // Fix screen name mismatches
  Object.entries(NAME_FIXES).forEach(([oldName, newName]) => {
    const importRegex = new RegExp(
      `import\\s+{\\s*${oldName}\\s*}\\s+from`,
      'g'
    );

    if (importRegex.test(content)) {
      content = content.replace(
        importRegex,
        `import { ${newName} as ${oldName} } from`
      );
      changes.push(`  Fixed name mismatch: ${oldName} -> ${newName}`);
      modified = true;
    }
  });

  // For orphan screens, temporarily import from src/screens until we move them
  Object.entries(ORPHAN_SCREENS_TO_CREATE).forEach(([screenName, _targetPath]) => {
    const invalidImportRegex = new RegExp(
      `import\\s+{\\s*${screenName}\\s*}\\s+from\\s+['"]@/features/[^'"]+['"]`,
      'g'
    );

    if (invalidImportRegex.test(content)) {
      // Revert to src/screens for now
      content = content.replace(
        invalidImportRegex,
        `import ${screenName} from '@/screens/${screenName}'`
      );
      changes.push(`  Reverted orphan: ${screenName} (temporary)`);
      modified = true;
    }
  });

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed ${filePath}`);
    changes.forEach(change => console.log(change));
  } else {
    console.log(`⏭️  No fixes needed in ${filePath}`);
  }

  return modified;
}

function main() {
  console.log('🔧 Fixing screen import/export mismatches...\n');

  // Find all route files in app directory
  const routeFiles = glob.sync('app/**/*.tsx', {
    cwd: path.resolve(__dirname, '..'),
    absolute: true
  });

  console.log(`Found ${routeFiles.length} route files to check.\n`);

  let totalFixed = 0;

  routeFiles.forEach(file => {
    if (fixRouteFile(file)) {
      totalFixed++;
    }
  });

  console.log(`\n✅ Fixed imports in ${totalFixed} files`);

  console.log('\n📝 Next steps:');
  console.log('1. Create missing feature screens for orphan screens');
  console.log('2. Move orphan screens from src/screens to features');
  console.log('3. Delete src/screens directory');
  console.log('4. Run npm run type-check again');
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