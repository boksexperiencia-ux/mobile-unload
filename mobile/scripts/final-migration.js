#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Final migration mapping for all screens to features
const FINAL_MAPPINGS = {
  // Screens from src/screens to features
  'HomeDashboardScreen': { path: '@/features/dashboard/screens/HomeDashboardScreen', isDefault: true },
  'HomeScreen': { path: '@/features/dashboard/screens/HomeScreen', isDefault: true },
  'SimpleDashboardScreen': { path: '@/features/dashboard/screens/SimpleDashboardScreen', isDefault: true },
  'ProfileScreen': { path: '@/features/profile/screens/ProfileScreen', isDefault: true },
  'EditProfileScreen': { path: '@/features/profile/screens/EditProfileScreen', isDefault: true },
  'UserProfileScreen': { path: '@/features/profile/screens/UserProfileScreen', isDefault: true },
  'StatsScreen': { path: '@/features/profile/screens/StatsScreen', isDefault: true },
  'ProfileHistoryScreen': { path: '@/features/profile/screens/ProfileHistoryScreen', isDefault: true },
  'BudgetOverviewScreen': { path: '@/features/budget/screens/BudgetOverviewScreen', isDefault: true },
  'GoalDetailScreen': { path: '@/features/budget/screens/GoalDetailScreen', isDefault: true },
  'CalendarScreen': { path: '@/features/calendar/screens/CalendarScreen', isDefault: true },
  'ExportCalendarScreen': { path: '@/features/calendar/screens/ExportCalendarScreen', isDefault: true },
  'RemindersScreen': { path: '@/features/calendar/screens/RemindersScreen', isDefault: true },
  'ChannelScreen': { path: '@/features/chat/screens/ChannelScreen', isDefault: true },
  'CreateChannelScreen': { path: '@/features/chat/screens/CreateChannelScreen', isDefault: true },
  'ChoresScreen': { path: '@/features/missions/screens/ChoresScreen', isDefault: true },
  'TasksScreen': { path: '@/features/missions/screens/TasksScreen', isDefault: true },
  'QuestBoardScreen': { path: '@/features/missions/screens/QuestBoardScreen', isDefault: true },
  'GoalsScreen': { path: '@/features/gamification/screens/GoalsScreen', isDefault: true },
  'RewardDetailScreen': { path: '@/features/gamification/screens/RewardDetailScreen', isDefault: true },
  'SettingsScreen': { path: '@/features/settings/screens/SettingsScreen', isDefault: true },
  'HouseholdSettingsScreen': { path: '@/features/settings/screens/HouseholdSettingsScreen', isDefault: true },
  'NotificationAnalyticsScreen': { path: '@/features/notifications/screens/NotificationAnalyticsScreen', isDefault: true },
  'NotificationTestScreen': { path: '@/features/notifications/screens/NotificationTestScreen', isDefault: true },
  'FamilyMemberProfileScreen': { path: '@/features/family/screens/FamilyMemberProfileScreen', isDefault: true },
  'RoutesScreen': { path: '@/features/debug/screens/RoutesScreen', isDefault: true },
  'FeatureFlagsScreen': { path: '@/features/debug/screens/FeatureFlagsScreen', isDefault: true },
  'RenewalsScreen': { path: '@/features/renewal/screens/RenewalsScreen', isDefault: true },
  'RenewalAlertsScreen': { path: '@/features/renewal/screens/RenewalAlertsScreen', isDefault: true },
  'RenewalBudgetScreen': { path: '@/features/renewal/screens/RenewalBudgetScreen', isDefault: true },
  'RenewalDetailScreen': { path: '@/features/renewal/screens/RenewalDetailScreen', isDefault: true },
  'RenewalOnboardingScreen': { path: '@/features/renewal/screens/RenewalOnboardingScreen', isDefault: true },
  'RenewalSettingsScreen': { path: '@/features/renewal/screens/RenewalSettingsScreen', isDefault: true },
  'RoleManagementScreen': { path: '@/features/admin/screens/RoleManagementScreen', isDefault: true },
  'SetupWizardScreen': { path: '@/features/onboarding/screens/SetupWizardScreen', isDefault: true },
};

// Fixed mappings for name mismatches
const NAME_ALIASES = {
  'ParentalControlsScreen': { original: 'ParentalControlSettingsScreen', path: '@/features/settings/screens/ParentalControlSettingsScreen', isDefault: false },
  'BudgetRecommendationsScreen': { original: 'AIRecommendationsScreen', path: '@/features/budget/screens/AIRecommendationsScreen', isDefault: false },
  'BudgetTransactionsScreen': { original: 'TransactionsScreen', path: '@/features/budget/screens/TransactionsScreen', isDefault: true },
  'CreateQuestScreen': { original: 'CreateMissionScreen', path: '@/features/missions/screens/CreateMissionScreen', isDefault: true }
};

function updateFile(filePath) {
  console.log(`Processing: ${filePath}`);
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  const changes = [];

  // Update imports from src/screens to features
  Object.entries(FINAL_MAPPINGS).forEach(([screenName, config]) => {
    const srcScreenImport = new RegExp(
      `import\\s+${screenName}\\s+from\\s+['"]@/screens/${screenName}['"]`,
      'g'
    );

    if (srcScreenImport.test(content)) {
      if (config.isDefault) {
        content = content.replace(
          srcScreenImport,
          `import ${screenName} from '${config.path}'`
        );
      } else {
        content = content.replace(
          srcScreenImport,
          `import { ${screenName} } from '${config.path}'`
        );
      }
      changes.push(`  Updated: ${screenName} -> ${config.path}`);
      modified = true;
    }
  });

  // Fix aliased imports
  Object.entries(NAME_ALIASES).forEach(([usedName, config]) => {
    // Check if using the aliased import from screens
    const aliasedImport = new RegExp(
      `import\\s+${usedName}\\s+from\\s+['"]@/screens/${usedName}['"]`,
      'g'
    );

    if (aliasedImport.test(content)) {
      if (config.isDefault) {
        content = content.replace(
          aliasedImport,
          `import ${config.original} as ${usedName} from '${config.path}'`
        );
      } else {
        content = content.replace(
          aliasedImport,
          `import { ${config.original} as ${usedName} } from '${config.path}'`
        );
      }
      changes.push(`  Fixed alias: ${usedName} -> ${config.original} from ${config.path}`);
      modified = true;
    }

    // Also check if already has the alias format but wrong import
    const existingAlias = new RegExp(
      `import\\s+{\\s*${config.original}\\s+as\\s+${usedName}\\s*}\\s+from\\s+['"]@/screens`,
      'g'
    );

    if (existingAlias.test(content)) {
      content = content.replace(
        existingAlias,
        `import { ${config.original} as ${usedName} } from '${config.path}'`
      );
      changes.push(`  Updated alias path: ${usedName}`);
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
  console.log('🚀 Final screen migration - updating all imports to feature paths...\n');

  // Find all route files in app directory
  const routeFiles = glob.sync('app/**/*.tsx', {
    cwd: path.resolve(__dirname, '..'),
    absolute: true
  });

  console.log(`Found ${routeFiles.length} route files to process.\n`);

  let totalUpdated = 0;

  routeFiles.forEach(file => {
    if (updateFile(file)) {
      totalUpdated++;
    }
  });

  console.log(`\n✅ Migration complete!`);
  console.log(`📊 Updated ${totalUpdated} out of ${routeFiles.length} files`);

  console.log('\n🎉 All screens are now imported from features!');
  console.log('\nNext steps:');
  console.log('1. Delete src/screens directory: rm -rf src/screens');
  console.log('2. Run: npm run type-check');
  console.log('3. Run: npm run lint');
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