# Screen Migration Map

## Screens with BOTH Placeholder and Real Implementation (16 files)

| Screen Name | Placeholder Path | Feature Path | Status |
|-------------|-----------------|--------------|--------|
| AccessibilitySettingsScreen | src/screens/AccessibilitySettingsScreen.tsx | src/features/settings/screens/AccessibilitySettingsScreen.tsx | TO MIGRATE |
| AchievementsScreen | src/screens/AchievementsScreen.tsx | src/features/gamification/screens/AchievementsScreen.tsx | TO MIGRATE |
| AnalyticsScreen | src/screens/AnalyticsScreen.tsx | src/features/analytics/screens/AnalyticsScreen.tsx | TO MIGRATE |
| ArcadeRoomScreen | src/screens/ArcadeRoomScreen.tsx | src/features/arcade/screens/ArcadeRoomScreen.tsx | TO MIGRATE |
| BudgetGoalsScreen | src/screens/BudgetGoalsScreen.tsx | src/features/budget/screens/BudgetGoalsScreen.tsx | TO MIGRATE |
| BudgetHubScreen | src/screens/BudgetHubScreen.tsx | src/features/budget/screens/BudgetHubScreen.tsx | TO MIGRATE |
| ChatScreen | src/screens/ChatScreen.tsx | src/features/chat/screens/ChatScreen.tsx | TO MIGRATE |
| CreateEventScreen | src/screens/CreateEventScreen.tsx | src/features/calendar/screens/CreateEventScreen.tsx | TO MIGRATE |
| CreateGoalScreen | src/screens/CreateGoalScreen.tsx | src/features/budget/screens/CreateGoalScreen.tsx | TO MIGRATE |
| MealPlannerScreen | src/screens/MealPlannerScreen.tsx | src/features/meals/screens/MealPlannerScreen.tsx | TO MIGRATE |
| MissionDetailScreen | src/screens/MissionDetailScreen.tsx | src/features/missions/screens/MissionDetailScreen.tsx | TO MIGRATE |
| NotificationSettingsScreen | src/screens/NotificationSettingsScreen.tsx | src/features/settings/screens/NotificationSettingsScreen.tsx | TO MIGRATE |
| NotificationsScreen | src/screens/NotificationsScreen.tsx | src/features/notifications/screens/NotificationsScreen.tsx | TO MIGRATE |
| ParentalControlsScreen | src/screens/ParentalControlsScreen.tsx | src/features/settings/screens/ParentalControlSettingsScreen.tsx | TO MIGRATE |
| SecuritySettingsScreen | src/screens/SecuritySettingsScreen.tsx | src/features/settings/screens/SecuritySettingsScreen.tsx | TO MIGRATE |
| StoreScreen | src/screens/StoreScreen.tsx | src/features/gamification/screens/StoreScreen.tsx | TO MIGRATE |

## Migration Strategy

1. Update route imports from `@/screens/` to `@/features/[feature]/screens/`
2. Handle screens with no feature equivalent by moving them to appropriate features
3. Delete entire `src/screens/` directory after migration
4. Update any component imports that reference screens

## Routes to Update

Total routes using `@/screens`: 46 files
Total routes using `@/features/*/screens`: 14 files