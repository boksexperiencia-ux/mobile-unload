# I18N String Translation - Implementation Tasks

## Task Overview

This implementation plan translates all 1,025 hardcoded strings across 127 files into a fully internationalized system. Tasks are organized into 10 phases, progressing from infrastructure setup through feature areas by priority.

**Total Effort**: 48-60 hours
**Languages**: English (en), Spanish (es), French (fr)
**Target**: Zero `i18next/no-literal-string` ESLint violations

---

## Tasks

- [x] 1. Phase 1: Setup & Infrastructure (CRITICAL)
  - [x] 1.1 Create new namespace files
    - Create `mobile/src/i18n/locales/en/help.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/es/help.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/fr/help.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/en/notifications.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/es/notifications.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/fr/notifications.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/en/debug.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/es/debug.json` with empty object `{}`
    - Create `mobile/src/i18n/locales/fr/debug.json` with empty object `{}`
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 1.2 Register new namespaces in configuration
    - Update `mobile/src/i18n/config.ts` to import help, notifications, and debug namespaces for all 3 languages
    - Add new namespaces to the resources object in config
    - Add new namespace names to the ns array
    - _Requirements: 1.4, 1.5_

  - [x] 1.3 Verify infrastructure setup
    - Run `npm run type-check` to verify app builds successfully
    - Test language switcher in Settings to ensure all namespaces load
    - Verify all 22 namespaces exist for all 3 languages (run `ls mobile/src/i18n/locales/en/ | wc -l`)
    - _Requirements: 1.4, 1.5_

- [x] 2. Phase 2: Budget Feature - Shared Wallet Components
  - [x] 2.1 Translate ApprovalWorkflow.tsx (27 strings)
    - Import `useI18n` hook and add `const { t } = useI18n();`
    - Create translation keys in `budget.json` under `sharedWallet.approval` section for all 3 languages
    - Replace all hardcoded strings with `t()` calls using fallback strings
    - Test component in all 3 languages
    - _Requirements: 2.1, 2.2, 2.5_

  - [x] 2.2 Translate ParentalControlsManager.tsx (23 strings)
    - Import `useI18n` hook
    - Create translation keys in `budget.json` under `sharedWallet.parentalControls` section
    - Replace hardcoded strings with `t()` calls
    - Test parental control flows in all languages
    - _Requirements: 2.1, 2.2_

  - [x] 2.3 Translate CreateSharedWalletForm.tsx (19 strings)
    - Import `useI18n` hook
    - Create translation keys in `budget.json` under `sharedWallet.create` section
    - Replace hardcoded strings including form labels and validation messages
    - Test form submission and validation in all languages
    - _Requirements: 2.1, 2.5_

  - [x] 2.4 Translate remaining Shared Wallet components (43 strings, 3 files)
    - Translate SharedWalletAnalytics.tsx (17 strings)
    - Translate ExpenseSplitForm.tsx (16 strings)
    - Translate SharedWalletDashboard.tsx (10 strings)
    - Add translation keys to `budget.json` under `sharedWallet` section
    - Test all components in all 3 languages
    - _Requirements: 2.1, 2.2_

- [x] 3. Phase 2: Budget Feature - AI Recommendations
  - [x] 3.1 Translate PredictiveAnalytics.tsx (20 strings)
    - Import `useI18n` hook
    - Create translation keys in `budget.json` under `aiRecommendations.predictive` section
    - Replace hardcoded strings with `t()` calls
    - Test analytics display in all languages
    - _Requirements: 2.1, 2.2_

  - [x] 3.2 Translate remaining AI components (16 strings, 4 files)
    - Translate SpendingInsights.tsx (8 strings)
    - Translate AIRecommendationsWidget.tsx (4 strings)
    - Translate AIRecommendationCard.tsx (2 strings)
    - Translate AIRecommendationsList.tsx (2 strings)
    - Add translation keys to `budget.json` under `aiRecommendations` section
    - _Requirements: 2.1, 2.2_

- [x] 4. Phase 2: Budget Feature - Transaction Management
  - [x] 4.1 Translate BulkImport.tsx (14 strings)
    - Import `useI18n` hook
    - Create translation keys in `budget.json` under `transactions.bulkImport` section
    - Replace hardcoded strings with `t()` calls
    - Test import flow in all languages
    - _Requirements: 2.1, 2.2_

  - [x] 4.2 Translate remaining transaction components (18 strings, 3 files)
    - Translate TransactionFilters.tsx (8 strings)
    - Translate TransactionForm.tsx (6 strings)
    - Translate CategoryPicker.tsx (4 strings)
    - Add translation keys to `budget.json` under `transactions` section
    - _Requirements: 2.1, 2.2_

- [x] 5. Phase 2: Budget Feature - Dashboard, Goals & Screens
  - [x] 5.1 Translate budget dashboard components (28 strings, 5 files)
    - Translate StatsCard.tsx (8 strings)
    - Translate SpendingChart.tsx (7 strings)
    - Translate QuickActions.tsx (5 strings)
    - Translate GoalsList.tsx (4 strings)
    - Translate GoalCard.tsx (4 strings)
    - Add translation keys to `budget.json` under appropriate sections
    - _Requirements: 2.1, 2.2_

  - [x] 5.2 Translate budget screens (30 strings, 7 files)
    - Translate RenewalBudgetScreen.tsx (13 strings)
    - Translate BudgetReportsScreen.tsx (6 strings)
    - Translate CreateGoalScreen.tsx (4 strings)
    - Translate TransactionsScreen.tsx (4 strings)
    - Translate AddTransactionScreen.tsx (3 strings)
    - Add translation keys to `budget.json`
    - Test all budget screens in all 3 languages
    - _Requirements: 2.1, 2.3, 2.4, 2.6_

- [-] 6. Phase 3: Calendar Feature - Calendar Screens
  - [x] 6.1 Translate CalendarIntegrationsScreen.tsx (19 strings)
    - Import `useI18n` hook
    - Create translation keys in `calendar.json` under `integrations` section for all 3 languages
    - Replace hardcoded strings with `t()` calls
    - Test calendar sync in all languages
    - _Requirements: 3.1, 3.2_

  - [x] 6.2 Translate RenewalDetailScreen.tsx (19 strings)
    - Import `useI18n` hook
    - Create translation keys in `calendar.json` under `renewals.detail` section
    - Replace hardcoded strings with `t()` calls
    - Test renewal details display in all languages
    - _Requirements: 3.1, 3.2_

  - [x] 6.3 Translate calendar event screens (27 strings, 3 files)
    - Translate CreateEventScreen.tsx (12 strings)
    - Translate RenewalAlertsScreen.tsx (12 strings)
    - Translate ExportCalendarScreen.tsx (10 strings)
    - Add translation keys to `calendar.json`
    - Test event creation and export in all languages
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [x] 6.4 Translate remaining calendar screens (26 strings, 3 files)
    - Translate RenewalsScreen.tsx (10 strings)
    - Translate EventInvitationsScreen.tsx (8 strings)
    - Translate RemindersScreen.tsx (8 strings)
    - Add translation keys to `calendar.json`
    - _Requirements: 3.1, 3.2, 3.6_

- [x] 7. Phase 3: Calendar Feature - Event Components
  - [x] 7.1 Translate EventSharingModal.tsx (16 strings)
    - Import `useI18n` hook
    - Create translation keys in `calendar.json` under `sharing` section
    - Replace hardcoded strings with `t()` calls
    - Test event sharing in all languages
    - _Requirements: 3.1, 3.2_

  - [x] 7.2 Translate event detail and form components (24 strings, 2 files)
    - Translate EventDetail.tsx (12 strings)
    - Translate EventForm.tsx (12 strings)
    - Add translation keys to `calendar.json` under `events` section
    - Test event editing in all languages
    - _Requirements: 3.1, 3.2, 3.3_

  - [x] 7.3 Translate ReminderManager.tsx (12 strings)
    - Import `useI18n` hook
    - Create translation keys in `calendar.json` under `reminders` section
    - Replace hardcoded strings with `t()` calls
    - Test reminder notifications in all languages
    - _Requirements: 3.1, 3.2_

  - [x] 7.4 Translate calendar view components (21 strings, 6 files)
    - Translate CalendarHeader.tsx (6 strings)
    - Translate EventFilters.tsx (5 strings)
    - Translate DayView.tsx (5 strings)
    - Translate WeekView.tsx (3 strings)
    - Translate MonthView.tsx (2 strings)
    - Add translation keys to `calendar.json`
    - Test all calendar views in all languages
    - _Requirements: 3.1, 3.5_

- [x] 8. Phase 4: Chat Feature - Chat Screens
  - [x] 8.1 Translate ParentalControlsScreen.tsx (20 strings)
    - Import `useI18n` hook
    - Create translation keys in `chat.json` under `parentalControls` section for all 3 languages
    - Replace hardcoded strings with `t()` calls
    - Test parental control settings in all languages
    - _Requirements: 4.1, 4.2, 4.4_

  - [x] 8.2 Translate ChatSettingsScreen.tsx (19 strings)
    - Import `useI18n` hook
    - Create translation keys in `chat.json` under `settings` section
    - Replace hardcoded strings with `t()` calls
    - Test chat settings in all languages
    - _Requirements: 4.1, 4.2, 4.5_

  - [x] 8.3 Translate MessageHistoryScreen.tsx (18 strings)
    - Import `useI18n` hook
    - Create translation keys in `chat.json` under `history` section
    - Replace hardcoded strings with `t()` calls
    - Test message history search in all languages
    - _Requirements: 4.1, 4.2_

  - [x] 8.4 Translate remaining chat screens (11 strings, 3 files)
    - Translate CreateChannelScreen.tsx (7 strings)
    - Translate ChannelScreen.tsx (4 strings)
    - Translate ChatScreen.tsx (3 strings)
    - Add translation keys to `chat.json`
    - _Requirements: 4.1, 4.2_

- [ ] 9. Phase 4: Chat Feature - Channel and Media Components
  - [ ] 9.1 Translate CreateChannelForm.tsx (14 strings)
    - Import `useI18n` hook
    - Create translation keys in `chat.json` under `channels.create` section
    - Replace hardcoded strings with `t()` calls
    - Test channel creation in all languages
    - _Requirements: 4.1, 4.2_

  - [ ] 9.2 Translate channel components (4 strings, 2 files)
    - Translate ChannelList.tsx (2 strings)
    - Translate ChannelDetail.tsx (2 strings)
    - Add translation keys to `chat.json` under `channels` section
    - _Requirements: 4.1, 4.2_

  - [ ] 9.3 Translate media picker components (17 strings, 2 files)
    - Translate FilePicker.tsx (10 strings)
    - Translate ImagePicker.tsx (7 strings)
    - Create translation keys in `chat.json` under `media` section
    - Test media upload in all languages
    - _Requirements: 4.1, 4.3, 4.4_

  - [ ] 9.4 Translate MediaViewer.tsx and message components (14 strings, 4 files)
    - Translate MediaViewer.tsx (3 strings)
    - Translate MessageInput.tsx (5 strings)
    - Translate MessageBubble.tsx (3 strings)
    - Translate MessageList.tsx (3 strings)
    - Add translation keys to `chat.json`
    - Test real-time messaging in all languages
    - _Requirements: 4.1, 4.3, 4.6_

- [ ] 10. Phase 5: Analytics & Debug Tools
  - [ ] 10.1 Translate AnalyticsScreen.tsx files (52 strings, 2 files)
    - Translate `screens/AnalyticsScreen.tsx` (48 strings)
    - Translate `features/analytics/screens/AnalyticsScreen.tsx` (4 strings)
    - Create translation keys in `analytics.json` for overview, performance, feedback, and features sections
    - Test analytics dashboard in all languages
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ] 10.2 Translate debug tool components (40 strings, 2 files)
    - Translate PerformanceDashboard.tsx (26 strings)
    - Translate CompletionProgressIndicator.tsx (11 strings)
    - Create translation keys in `debug.json` for performance and completion sections
    - Test debug tools in all languages
    - _Requirements: 5.1, 5.2, 5.5_

  - [ ] 10.3 Translate remaining analytics components (4 strings, 2 files)
    - Translate CompletionStatusWidget.tsx (3 strings)
    - Translate app/test-nativewind.tsx (1 string) - optional, can skip test files
    - Add translation keys to appropriate namespaces
    - _Requirements: 5.1_

- [ ] 11. Phase 6: Gaming & Rewards - Arcade Games
  - [ ] 11.1 Translate arcade game screens (60 strings, 9 files)
    - Translate ClawQuestGame.tsx (14 strings)
    - Translate QuestDiceGame.tsx (13 strings)
    - Translate ClawQuestGameScreen.tsx (9 strings)
    - Translate SpinAndBuildGame.tsx (8 strings)
    - Translate FamilyFortuneGame.tsx (6 strings)
    - Translate remaining 4 game screens (10 strings total)
    - Create translation keys in `arcade.json` for each game with instructions, actions, and scoring
    - Test all games in all languages
    - _Requirements: 6.1, 6.2, 6.3, 6.6_

- [ ] 12. Phase 6: Gaming & Rewards - Gamification Features
  - [ ] 12.1 Translate RewardDetailScreen.tsx (16 strings)
    - Import `useI18n` hook
    - Create translation keys in `store.json` under `rewardDetail` section
    - Replace hardcoded strings with `t()` calls
    - Test reward claiming in all languages
    - _Requirements: 6.1, 6.2, 6.4_

  - [ ] 12.2 Translate achievement components (22 strings, 3 files)
    - Translate StreakTracker.tsx (7 strings)
    - Translate AchievementsScreen.tsx (11 strings)
    - Translate XPTracker.tsx (4 strings)
    - Create translation keys in `achievements.json` with pluralization for streaks
    - Test achievement notifications in all languages
    - _Requirements: 6.1, 6.2, 6.4_

  - [ ] 12.3 Translate remaining gamification components (11 strings, 4 files)
    - Translate RewardStore.tsx (4 strings)
    - Translate remaining 3 files (7 strings total)
    - Add translation keys to `store.json` and `achievements.json`
    - _Requirements: 6.1, 6.2, 6.5_

- [ ] 13. Phase 7: Support & Settings - Help System
  - [ ] 13.1 Translate help center screens (35 strings, 6 files)
    - Translate HelpCenterScreen.tsx (10 strings)
    - Translate HelpArticleView.tsx (9 strings)
    - Translate FAQList.tsx (5 strings)
    - Translate GuidedTourOverlay.tsx (4 strings)
    - Translate HelpScreen.tsx (4 strings)
    - Translate HelpSearch.tsx (3 strings)
    - Create translation keys in `help.json` (NEW namespace) for center, article, faq, tour, and contact sections
    - Test help search in all languages
    - _Requirements: 7.1, 7.2, 7.3, 7.6_

- [ ] 14. Phase 7: Support & Settings - Settings Screens
  - [ ] 14.1 Translate settings screens (26 strings, 4 files)
    - Translate ParentalControlSettingsScreen.tsx (8 strings)
    - Translate SecuritySettingsScreen.tsx (7 strings)
    - Translate NotificationSettingsScreen.tsx (6 strings)
    - Translate AccessibilitySettingsScreen.tsx (5 strings)
    - Add translation keys to `settings.json` for parentalControls, security, notifications, and accessibility sections
    - Test all settings screens in all languages
    - _Requirements: 7.1, 7.2, 7.4, 7.5_

  - [ ] 14.2 Translate notifications screen (4 strings, 1 file)
    - Translate NotificationsScreen.tsx (4 strings)
    - Create translation keys in `notifications.json` (NEW namespace)
    - Test notification settings in all languages
    - _Requirements: 7.1, 7.2_

- [ ] 15. Phase 8: Meals & Health Features
  - [ ] 15.1 Translate meal planning components (19 strings, 3 files)
    - Translate RecipeForm.tsx (9 strings)
    - Translate PantryManagementScreen.tsx (9 strings)
    - Translate RecipeFinderScreen.tsx (1 string)
    - Add translation keys to `meals.json` for recipe forms, pantry management, and recipe finder
    - Test recipe creation and pantry management in all languages
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [ ] 16. Phase 9: UI Components - Common Components
  - [ ] 16.1 Translate ErrorBoundary.tsx (10 strings)
    - Import `useI18n` hook
    - Create translation keys in `common.json` under `errors.boundary` section
    - Replace hardcoded strings with `t()` calls
    - Test error boundary display in all languages
    - _Requirements: 9.1, 9.2, 9.3_

  - [ ] 16.2 Translate picker components (12 strings, 3 files)
    - Translate DateTimePicker.tsx (5 strings)
    - Translate MapView.tsx (4 strings)
    - Translate ColorPicker.tsx (3 strings)
    - Add translation keys to `common.json` under `pickers` section
    - Test all pickers in all languages
    - _Requirements: 9.1, 9.2, 9.4_

  - [ ] 16.3 Translate remaining UI components (6 strings, 2 files)
    - Translate OptimizedFlatList.tsx (3 strings)
    - Translate RichTextEditor.tsx (3 strings)
    - Add translation keys to `common.json`
    - _Requirements: 9.1, 9.2_

- [ ] 17. Phase 9: UI Components - Media and Sync Components
  - [ ] 17.1 Translate SyncStatusModal.tsx (17 strings)
    - Import `useI18n` hook
    - Create translation keys in `common.json` under `sync.modal` section
    - Replace hardcoded strings with `t()` calls including time interpolation
    - Test sync status updates in all languages
    - _Requirements: 9.1, 9.2, 9.5_

  - [ ] 17.2 Translate media viewer components (12 strings, 3 files)
    - Translate DocumentViewer.tsx (5 strings)
    - Translate VideoPlayer.tsx (2 strings)
    - Translate WellnessWidget.tsx (7 strings) - may belong to dashboard namespace
    - Add translation keys to `common.json` under `media` section
    - Test media playback in all languages
    - _Requirements: 9.1, 9.2, 9.4_

  - [ ] 17.3 Translate authentication components (9 strings, 3 files)
    - Translate LoginForm.tsx (5 strings)
    - Translate BiometricAuth.tsx (3 strings)
    - Translate ProgressChart.tsx (1 string)
    - Add translation keys to `auth.json` and `common.json`
    - _Requirements: 9.1, 9.2_

- [ ] 18. Phase 10: Remaining Screens - Task Management
  - [ ] 18.1 Translate task screens (38 strings, 2 files)
    - Translate ChoresScreen.tsx (27 strings)
    - Translate TasksScreen.tsx (11 strings)
    - Add translation keys to `missions.json` for chores and tasks sections
    - Test task management in all languages
    - _Requirements: 10.1, 10.2, 10.5_

- [ ] 19. Phase 10: Remaining Screens - Profile and Goals
  - [ ] 19.1 Translate goal screens (43 strings, 3 files)
    - Translate CreateGoalScreen.tsx (18 strings)
    - Translate GoalDetailScreen.tsx (17 strings)
    - Translate GoalsScreen.tsx (8 strings)
    - Add translation keys to `budget.json` under goals section
    - Test goal creation and tracking in all languages
    - _Requirements: 10.1, 10.2, 10.4_

  - [ ] 19.2 Translate profile screens (28 strings, 2 files)
    - Translate ProfileScreen.tsx (15 strings)
    - Translate UserProfileScreen.tsx (13 strings)
    - Add translation keys to `settings.json` under profile section
    - Test profile editing in all languages
    - _Requirements: 10.1, 10.2, 10.4_

- [ ] 20. Phase 10: Remaining Screens - Miscellaneous
  - [ ] 20.1 Translate dashboard and navigation screens (20 strings, 4 files)
    - Translate SimpleDashboardScreen.tsx (10 strings)
    - Translate FeatureFlagsScreen.tsx (9 strings)
    - Translate RoutesScreen.tsx (4 strings) - may need navigation namespace
    - Translate HomeScreen.tsx (3 strings)
    - Add translation keys to `dashboard.json` and `navigation.json`
    - _Requirements: 10.1, 10.2, 10.3_

  - [ ] 20.2 Translate onboarding and store screens (4 strings, 2 files)
    - Translate SetupWizardScreen.tsx (3 strings)
    - Translate StoreScreen.tsx (1 string)
    - Add translation keys to `onboarding.json` and `store.json`
    - _Requirements: 10.1, 10.2_

  - [ ] 20.3 Translate app layout files (17 strings, 3 files) - OPTIONAL
    - Translate app/test-nativewind.tsx (14 strings) - consider excluding test files
    - Translate app/(drawer)/(tabs)/screens.tsx (2 strings)
    - Translate app/_layout.tsx (1 string)
    - Add translation keys to `common.json` or `navigation.json`
    - Note: Test files can remain in English if preferred
    - _Requirements: 10.1, 10.2_

- [ ] 21. Final Quality Assurance and Testing
  - [ ] 21.1 Run comprehensive lint and type checks
    - Run `npm run lint` and verify zero `i18next/no-literal-string` violations
    - Run `npm run type-check` to ensure no TypeScript errors
    - Run `npm test` to ensure all tests pass
    - Verify app builds successfully for both iOS and Android
    - _Requirements: 15.1, 15.4_

  - [ ] 21.2 Verify namespace completeness
    - Verify all 22 namespaces exist for all 3 languages (en, es, fr)
    - Run validation script to check all keys exist in all languages
    - Verify no missing translation keys
    - Check for unused translation keys
    - _Requirements: 15.3_

  - [ ] 21.3 Conduct manual testing in all languages
    - Test critical user flows in English (budget, calendar, chat, tasks)
    - Test critical user flows in Spanish
    - Test critical user flows in French
    - Verify language switching works mid-session
    - Test with longest text (French) for layout issues
    - _Requirements: 15.6, 12.1, 12.2_

  - [ ] 21.4 Test date, time, and number formatting
    - Verify date formatting uses correct locale format in all screens
    - Verify time formatting uses correct locale format
    - Verify currency formatting uses correct locale format
    - Test timezone handling with translations
    - Test pluralization with 0, 1, and many items
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

  - [ ] 21.5 Performance and accessibility testing
    - Measure and verify bundle size increase is acceptable (< 100KB)
    - Test language switching performance (< 100ms)
    - Verify memory usage is acceptable (< 10MB increase)
    - Test with different font sizes (accessibility)
    - Test with screen readers in all languages
    - _Requirements: 15.5, 12.3, 12.4_

  - [ ] 21.6 Update documentation
    - Document all translation key naming conventions used
    - Update README with i18n usage examples
    - Document how to add new translations
    - Create list of all namespaces and their purposes
    - Document testing procedures for future translations
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

  - [ ] 21.7 Create progress tracking and rollback plan
    - Document completion of all phases with commit messages
    - Tag final release for easy reference
    - Create rollback documentation if issues are found
    - Document any issues encountered and resolutions
    - Create final progress report showing 0/1025 violations remaining
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 18.1, 18.2, 18.3, 18.4, 18.5_

---

## Implementation Notes

### Task Dependencies
- Task 1 (Phase 1: Setup) MUST be completed before all other tasks
- Tasks 2-20 can be executed in sequence or with some parallelization
- Task 21 (Final QA) must be completed last after all translation tasks

### Testing Strategy
- Test each component immediately after translation
- Run lint checks after each phase to track progress
- Commit after each completed phase for easy rollback
- Test in all 3 languages before moving to next phase

### Commit Strategy
After each phase, commit with message format:
```
feat(i18n): Complete Phase X - [Feature Name]

- Translated [N] files with [M] strings
- Added [sections] to [namespace].json (en, es, fr)
- Reduced i18next violations by [M]

Testing:
- Verified in all 3 languages
- Tested [specific functionality]
- Confirmed no layout issues

Progress: [M]/1025 violations resolved ([X]%)
```

### Parallel Execution (Optional)
If working with a team, phases can be parallelized:
- Developer 1: Phases 2-3 (Budget + Calendar)
- Developer 2: Phases 4, 6 (Chat + Gaming)
- Developer 3: Phases 5, 7 (Analytics + Settings)
- All: Phases 8-10 sequentially
- All: Phase 21 (Final QA) together

### Quick Wins
Start with these easy files to build momentum:
- app/_layout.tsx (1 string)
- RecipeFinderScreen.tsx (1 string)
- StoreScreen.tsx (1 string)
- VideoPlayer.tsx (2 strings)

### Performance Targets
- Complete Phase 1 in 2-3 hours
- Complete Phases 2-4 (high priority) in 19-23 hours
- Complete Phases 5-10 in 19-25 hours
- Complete Phase 21 (QA) in 8-10 hours
- Total: 48-60 hours

### Success Criteria
Project is complete when:
- Zero `i18next/no-literal-string` ESLint violations
- All 22 namespaces present in all 3 languages
- App builds successfully for iOS and Android
- All tests pass
- Manual testing passed in all 3 languages
- No layout issues with French text
- Performance metrics acceptable
- Documentation updated
