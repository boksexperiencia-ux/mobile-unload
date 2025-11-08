# Profile Feature Implementation Tasks

## Overview

This implementation plan breaks down the remaining 25% of the Profile Feature into discrete, actionable tasks. All UI components, services, and mock data already exist. The focus is on integration, missing screens, hooks, and testing.

**Current Status:** 75% Complete
**Target:** 100% Complete
**Estimated Time:** 20-28 hours (3-4 days)

---

## Phase 1: Development Tools & Testing Infrastructure

### Priority 0: BLOCKING (Must complete first)

- [x] 1. Add dev menu to app layout
  - Create dev menu component with scenario buttons
  - Add shake gesture detector to `app/_layout.tsx`
  - Display scenario options: Complete Profile, New User, Child User, Parent Pro
  - Add "Clear Data" button to reset state
  - Show current scenario name in dev menu
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

- [x] 1.1 Wire dev menu to mock data injector
  - Import `injectMockData` and `switchScenario` functions
  - Connect scenario buttons to `switchScenario` dispatcher
  - Show toast notification on scenario change
  - Handle errors gracefully with error messages
  - _Requirements: 10.3, 10.4_

- [x] 1.2 Test dev menu functionality
  - Verify shake gesture triggers menu
  - Test all four scenario switches
  - Verify Redux state updates correctly
  - Confirm profile screen reflects scenario data
  - Test "Clear Data" functionality
  - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

---

## Phase 2: Screen Integration & Missing Features

### Priority 1: HIGH (Core functionality)

- [x] 2. Complete ProfileScreen integration
  - Remove TODO comments and placeholder code
  - Wire ProfileCompletionCard to `handleProfileAction`
  - Connect AchievementCarousel to achievement detail modal
  - Implement pull-to-refresh for data sync
  - Add error boundary for graceful error handling
  - Test with all four mock data scenarios
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 2.1 Fix ProfileCompletionCard CTA handlers
  - Implement navigation for "Add avatar" → AvatarPicker
  - Implement navigation for "Write bio" → EditProfileScreen
  - Implement navigation for "Set preferences" → EditProfileScreen
  - Implement navigation for "First mission" → MissionsScreen
  - Award XP on section completion
  - Update completion percentage in Redux
  - _Requirements: 11.3, 11.4_

- [x] 2.2 Add achievement detail modal
  - Create AchievementDetailModal component
  - Display achievement name, description, icon, rarity
  - Show XP reward and unlock criteria
  - Display progress bar for locked achievements
  - Add close button and backdrop dismiss
  - _Requirements: 4.3_

- [x] 3. Complete EditProfileScreen integration
  - Fix auto-save debounce implementation
  - Add unsaved changes warning dialog
  - Implement validation for all fields
  - Show "Saving..." and "Saved ✓" indicators
  - Handle validation errors with inline messages
  - Test offline editing and sync
  - _Requirements: 2.2, 2.3, 2.4, 2.5_

- [x] 3.1 Add field validation
  - Validate name: 2-50 chars, letters and spaces only
  - Validate username: 3-20 chars, alphanumeric + underscore, unique
  - Validate bio: 0-200 chars
  - Show character count for bio field
  - Display validation errors inline
  - _Requirements: 2.2_

- [x] 3.2 Implement notification category toggles
  - Wire up category toggles to Redux
  - Implement quiet hours time pickers
  - Save notification preferences on change
  - Test notification settings persistence
  - _Requirements: 2.5_

- [x] 4. Create useLevelUpDetection hook
  - Detect level changes by comparing prev/current level
  - Queue LevelUpEvent in Redux on level increase
  - Show LevelUpModal for uncelebrated events
  - Calculate rewards based on level reached
  - Mark event as celebrated on modal dismiss
  - Handle multiple queued level-ups
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 4.1 Integrate useLevelUpDetection in ProfileScreen
  - Import and use hook in ProfileScreen
  - Pass levelUpEvent to LevelUpModal
  - Handle modal dismiss callback
  - Test level-up flow with mock XP gain
  - _Requirements: 5.2, 5.3, 5.4, 5.5_

- [x] 5. Create StatsScreen
  - Create `mobile/src/screens/StatsScreen.tsx`
  - Add time range tabs (Week, Month, Year, All)
  - Implement XP breakdown chart using react-native-chart-kit
  - Add category breakdown pie chart
  - Display streak widget with fire icon
  - Show family leaderboard with rank indicator
  - Add "Export Data" button (optional)
  - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 5.1 Create stats screen route
  - Add route file `app/(drawer)/profile/stats.tsx`
  - Import and render StatsScreen component
  - Add navigation from ProfileScreen (tap on stats)
  - Test navigation and back button
  - _Requirements: 6.1_

- [x] 5.2 Implement XP history chart
  - Fetch XP history from Redux for selected time range
  - Format data for chart library
  - Render line chart with daily XP values
  - Add interactive tooltips on data point tap
  - Handle empty data state
  - _Requirements: 6.2_

- [x] 5.3 Add category breakdown visualization
  - Calculate XP percentages by source (missions, achievements, streak, etc.)
  - Render pie chart or horizontal bar chart
  - Display legend with colors and percentages
  - _Requirements: 6.3_

- [x] 6. Integrate Pro/Play mode switching
  - Wire ModeToggle component to ThemeContext
  - Implement theme transition animation (300ms)
  - Apply Pro theme: compact layouts, muted colors, minimal animations
  - Apply Play theme: spacious layouts, gradients, bounce animations
  - Persist mode selection to user preferences
  - Test mode switching on all profile screens
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

- [x] 6.1 Update ThemeContext for mode support
  - Add `mode` state to ThemeContext
  - Add `toggleMode` function
  - Load Pro/Play theme configs based on mode
  - Provide mode-specific colors, spacing, animations
  - _Requirements: 7.2, 7.3, 7.4_

- [x] 6.2 Apply mode-specific styles to ProfileScreen
  - Use mode-specific spacing and padding
  - Apply mode-specific animation durations
  - Use mode-specific icon sizes
  - Test visual differences between modes
  - _Requirements: 7.2, 7.3_

- [x] 6.3 Apply mode-specific styles to EditProfileScreen
  - Adjust form layout based on mode
  - Use mode-specific button styles
  - Apply mode-specific feedback animations
  - _Requirements: 7.2, 7.3_

---

## Phase 3: Advanced Features

### Priority 2: MEDIUM (Polish & additional features)

- [x] 7. Create FamilyMemberProfileScreen
  - Create `mobile/src/screens/FamilyMemberProfileScreen.tsx`
  - Display member's avatar, name, role, bio
  - Show stats if privacy settings allow
  - Show achievements if privacy settings allow
  - Show activity feed if privacy settings allow
  - Add "Manage Permissions" button for parents
  - Add "Send Kudos" button
  - Handle privacy restrictions with "Private Profile" message
  - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

- [x] 7.1 Create family member profile route
  - Add route file `app/(drawer)/family/member/[id].tsx`
  - Parse member ID from route params
  - Fetch member data from Redux
  - Handle member not found error
  - _Requirements: 9.1_

- [x] 7.2 Implement privacy filtering
  - Check member's privacy settings
  - Hide stats if `showStats` is false
  - Hide achievements if `showAchievements` is false
  - Hide activity feed if `showActivityFeed` is false
  - Show appropriate "Private" messages
  - _Requirements: 9.2, 9.3_

- [x] 7.3 Add "Send Kudos" functionality
  - Create kudos modal with message input
  - Send kudos notification to family member
  - Show success toast on send
  - _Requirements: 9.5_

- [x] 8. Complete RoleManagementScreen integration
  - Wire PermissionMatrix to Redux
  - Implement permission toggle handlers
  - Add role template selector
  - Implement "Apply Template" functionality
  - Add save confirmation dialog
  - Validate at least one parent retains full permissions
  - Test permission changes reflect in child accounts
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 8.1 Implement permission toggle logic
  - Update member's custom permissions in Redux
  - Call `permissionService.setCustomPermissions`
  - Show loading state during save
  - Handle errors with error messages
  - _Requirements: 8.3_

- [x] 8.2 Add role template functionality
  - Create role template selector dropdown
  - Load template permissions on selection
  - Apply template to all permissions at once
  - Show confirmation before applying
  - _Requirements: 8.4_

- [x] 8.3 Add permission validation
  - Check that at least one parent has full permissions
  - Prevent removing last admin
  - Show warning if trying to remove critical permissions
  - _Requirements: 8.5_

---

## Phase 4: Testing & Quality Assurance

### Priority 2: MEDIUM (Quality & reliability)

- [x] 9. Write service unit tests
  - Create `__tests__/services/avatarService.test.ts`
  - Test avatar upload, compression, cropping
  - Mock external API calls
  - Test error handling
  - _Requirements: 14.1_

- [x] 9.1 Test profileCompletionService
  - Create `__tests__/services/profileCompletionService.test.ts`
  - Test completion calculation for all scenarios
  - Test section completion checks
  - Test XP reward calculation
  - _Requirements: 11.4_

- [x] 9.2 Test permissionService
  - Create `__tests__/services/permissionService.test.ts`
  - Test permission checks for all roles
  - Test custom permission overrides
  - Test time restrictions
  - Test content filtering
  - _Requirements: 8.1, 8.2_

- [x] 10. Write component unit tests
  - Create `__tests__/components/profile/ProfileCompletionCard.test.tsx`
  - Test rendering with different completion percentages
  - Test action button presses
  - Test expansion/collapse
  - Create snapshot tests
  - _Requirements: 11.1, 11.2_

- [x] 10.1 Test AvatarPicker component
  - Create `__tests__/components/profile/AvatarPicker.test.tsx`
  - Test tab switching
  - Test preset selection
  - Test image upload flow (mocked)
  - Test locked avatar display
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 10.2 Test LevelUpModal component
  - Create `__tests__/components/profile/LevelUpModal.test.tsx`
  - Test modal display with level-up data
  - Test confetti animation (Play mode)
  - Test minimal display (Pro mode)
  - Test dismiss functionality
  - _Requirements: 5.2, 5.3, 5.4, 5.5_

- [x] 10.3 Test LevelProgressBar component
  - Create `__tests__/components/profile/LevelProgressBar.test.tsx`
  - Test progress calculation
  - Test animation on XP change
  - Test "Almost there!" message at 80%+
  - Test tap to navigate
  - _Requirements: 1.3_

- [x] 11. Write integration tests
  - Create `__tests__/integration/profileCompletion.test.tsx`
  - Test complete profile flow (new user → 100%)
  - Test avatar selection and XP award
  - Test bio completion and XP award
  - Test preferences completion and XP award
  - Verify final completion percentage
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

- [x] 11.1 Test profile edit flow
  - Create `__tests__/integration/profileEdit.test.tsx`
  - Test navigation to EditProfileScreen
  - Test field editing and auto-save
  - Test validation errors
  - Test navigation back to ProfileScreen
  - Verify changes reflected in profile
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [x] 11.2 Test level-up flow
  - Create `__tests__/integration/levelUp.test.tsx`
  - Simulate XP gain that triggers level-up
  - Verify LevelUpEvent queued in Redux
  - Verify LevelUpModal displays
  - Test modal dismiss and celebration marking
  - Verify rewards awarded
  - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [x] 11.3 Test permission management flow
  - Create `__tests__/integration/permissionManagement.test.tsx`
  - Login as parent
  - Navigate to RoleManagementScreen
  - Select child member
  - Toggle permissions
  - Save changes
  - Verify permissions updated in Redux
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

- [x] 12. Perform accessibility audit
  - Check all interactive elements have accessibility labels
  - Verify color contrast meets WCAG AA (4.5:1 for text)
  - Verify touch targets are minimum 44x44 pixels
  - Test screen reader navigation
  - Test keyboard navigation (if applicable)
  - Verify focus indicators are visible
  - Test with reduce motion enabled
  - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 12.1 Add accessibility labels
  - Add `accessibilityLabel` to all buttons
  - Add `accessibilityRole` to all interactive elements
  - Add `accessibilityHint` where helpful
  - Add `accessibilityValue` to progress indicators
  - _Requirements: 13.1_

- [x] 12.2 Fix color contrast issues
  - Audit all text colors against backgrounds
  - Fix any contrast ratios below 4.5:1
  - Test in both light and dark themes
  - _Requirements: 13.2_

- [x] 12.3 Verify touch target sizes
  - Measure all buttons and interactive elements
  - Increase padding for elements below 44x44
  - Test on physical device
  - _Requirements: 13.3_

- [x] 12.4 Test reduce motion support
  - Enable reduce motion in device settings
  - Verify animations are disabled or simplified
  - Test on ProfileScreen, EditProfileScreen, StatsScreen
  - _Requirements: 13.4_

---

## Phase 5: Performance & Optimization

### Priority 3: LOW (Nice-to-have improvements)

- [x] 13. Optimize ProfileScreen performance
  - Add React.memo to expensive components
  - Implement lazy loading for achievement images
  - Use FlatList for achievement carousel
  - Measure and log render times
  - Target <500ms initial render
  - _Requirements: 14.1_

- [x] 13.1 Optimize avatar upload
  - Implement image compression before upload
  - Target max 500KB file size
  - Show upload progress indicator
  - Target <3s upload time
  - _Requirements: 14.2_

- [x] 13.2 Optimize list scrolling
  - Use FlatList with `getItemLayout` for achievement lists
  - Implement `windowSize` optimization
  - Target 60 FPS scrolling
  - _Requirements: 14.3_

- [x] 13.3 Add performance monitoring
  - Instrument ProfileScreen load time
  - Instrument avatar upload time
  - Instrument animation frame rates
  - Log to analytics service
  - _Requirements: 14.1, 14.2, 14.3, 14.4_

- [x] 14. Implement offline sync
  - Queue profile edits when offline
  - Sync changes when online
  - Handle conflict resolution (last-write-wins)
  - Show sync status indicator
  - Test offline editing and sync
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_

- [x] 14.1 Add sync status indicator
  - Show "Syncing..." when uploading changes
  - Show "Synced ✓" when complete
  - Show "Offline" when no connection
  - Show "Sync Failed" with retry button on error
  - _Requirements: 12.3_

---

## Phase 6: Documentation & Deployment

### Priority 3: LOW (Final steps)

- [x] 15. Update documentation
  - Document dev menu usage in README
  - Document test scenario descriptions
  - Document Pro/Play mode differences
  - Add troubleshooting guide
  - Update API documentation

- [x] 15.1 Create user guide
  - Write guide for profile completion
  - Write guide for avatar customization
  - Write guide for Pro/Play mode selection
  - Write guide for permission management (parents)

- [ ] 16. Prepare for deployment
  - Run full test suite and verify 80%+ coverage
  - Perform final accessibility audit
  - Test on iOS and Android devices
  - Test on low-end devices
  - Verify performance targets met
  - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5_

- [ ] 16.1 Create deployment checklist
  - Verify all TODOs resolved
  - Verify no console errors or warnings
  - Verify analytics events firing
  - Verify error tracking configured
  - Verify feature flags set correctly

- [ ] 16.2 Staged rollout
  - Deploy to internal testing (10 users)
  - Monitor error rates and performance
  - Deploy to beta (100 users)
  - Monitor success metrics
  - Deploy to 25% of users
  - Deploy to 50% of users
  - Deploy to 100% of users

---

## Success Criteria

### Completion Checklist

- [ ] All Priority 0 tasks complete (dev menu functional)
- [ ] All Priority 1 tasks complete (core features working)
- [ ] All Priority 2 tasks complete (advanced features and tests)
- [ ] 80%+ test coverage achieved
- [ ] Zero accessibility violations
- [ ] All performance targets met
- [ ] All 15 requirements validated

### Metrics to Track

- Profile completion rate: Target 80% within 7 days
- Avatar change frequency: Target 1.5 changes/month
- Time to first complete: Target <5 minutes
- Achievement view rate: Target 60% weekly
- Level-up celebration engagement: Target 95%
- Stats screen visits: Target 3 visits/week
- Profile screen load time: Target <500ms
- Avatar upload success rate: Target >95%
- Crash-free rate: Target >99.5%

---

## Notes

- All components (25/25) already exist in `mobile/src/components/profile/`
- All services (5/5) already exist in `mobile/src/services/`
- Mock data system complete in `mobile/src/data/mockProfileData.ts`
- Focus is on integration, missing screens, and testing
- Estimated total time: 20-28 hours (3-4 days)
- Can be parallelized across multiple developers
