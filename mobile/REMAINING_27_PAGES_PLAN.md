# Remaining 27 Pages Migration Plan

## Summary
**Total:** 27 pages remaining from the original 58-page migration
**Strategy:** Copy existing web code + convert UI layer (preserve all business logic)
**Approach:** Use automated conversion script + manual polish

---

## The 27 Pages (Verified to Exist)

### 1. Activities Feature (1 screen)
- **FamilyTimeline.tsx** → `src/features/activities/screens/FamilyTimelineScreen.tsx`
  - Size: 9.3KB
  - Complexity: Medium
  - Estimated: 3 hours

### 2. Missions/Helper Feature (5 screens)
- **CreateHelperTask.tsx** → `src/features/missions/screens/CreateHelperTaskScreen.tsx`
  - Size: 25.5KB
  - Complexity: High (forms + validation)
  - Estimated: 4 hours

- **HelperDashboard.tsx** → `src/features/missions/screens/HelperDashboardScreen.tsx`
  - Size: 35.4KB (LARGE)
  - Complexity: High (dashboard with multiple widgets)
  - Estimated: 6 hours

- **TasksWithHelpers.tsx** → `src/features/missions/screens/TasksWithHelpersScreen.tsx`
  - Size: 42.6KB (LARGEST)
  - Complexity: Very High (complex task management)
  - Estimated: 8 hours

- **HelperLogin.tsx** → `src/features/auth/screens/HelperLoginScreen.tsx`
  - Size: 15.4KB
  - Complexity: Medium (auth flow)
  - Estimated: 3 hours

- **Routines.tsx** → `src/features/missions/screens/RoutinesScreen.tsx`
  - Size: 9.8KB
  - Complexity: Medium
  - Estimated: 3 hours

### 3. Sync/Integration Feature (3 screens)
- **Settings/GoogleCalendarIntegration.tsx** → `src/features/sync/screens/GoogleCalendarIntegrationScreen.tsx`
  - Size: 11.2KB
  - Complexity: Medium (OAuth flow)
  - Estimated: 4 hours

- **Settings/BackupExport.tsx** → `src/features/sync/screens/BackupExportScreen.tsx`
  - Size: 12.2KB
  - Complexity: Medium
  - Estimated: 3 hours

- **OfflineSync.tsx** → `src/features/sync/screens/OfflineSyncScreen.tsx`
  - Size: 23.1KB
  - Complexity: High (sync status UI)
  - Estimated: 4 hours

### 4. Health Feature (3 screens)
- **MedicineCabinet.tsx** → `src/features/health/screens/MedicineCabinetScreen.tsx`
  - Size: 7.9KB
  - Complexity: Medium
  - Estimated: 3 hours

- **MemberHealth.tsx** → `src/features/health/screens/MemberHealthScreen.tsx`
  - Size: 41.9KB (VERY LARGE)
  - Complexity: Very High (comprehensive health profile)
  - Estimated: 6 hours

- **EmergencyContacts.tsx** → `src/features/health/screens/EmergencyContactsScreen.tsx`
  - Size: 8.8KB
  - Complexity: Low-Medium
  - Estimated: 2 hours

### 5. Family Feature (2 screens)
- **ChildsFriends.tsx** → `src/features/family/screens/ChildsFriendsScreen.tsx`
  - Size: 8.3KB
  - Complexity: Medium
  - Estimated: 3 hours

- **PetCare.tsx** → `src/features/family/screens/PetCareScreen.tsx`
  - Size: 10.7KB
  - Complexity: Medium
  - Estimated: 3 hours

### 6. Gamification Feature (3 screens)
- **AvatarStore.tsx** → `src/features/gamification/screens/AvatarStoreScreen.tsx`
  - Size: 20.7KB
  - Complexity: High (store UI + purchases)
  - Estimated: 5 hours

- **GoalsDashboard.tsx** → `src/features/gamification/screens/GoalsDashboardScreen.tsx`
  - Size: 13.5KB
  - Complexity: Medium
  - Estimated: 4 hours

- **MilestoneCompletion.tsx** → `src/features/gamification/screens/MilestoneCompletionScreen.tsx`
  - Size: 21.5KB
  - Complexity: High (celebration animations)
  - Estimated: 5 hours

### 7. Calendar Feature (2 screens)
- **CalendarView.tsx** → `src/features/calendar/screens/CalendarViewScreen.tsx`
  - Size: 215 bytes (TINY - probably just a wrapper)
  - Complexity: Low
  - Estimated: 1 hour

- **RenewalsCalendar.tsx** → Move to `src/features/budget/screens/RenewalsCalendarScreen.tsx`
  - Size: 21.1KB
  - Complexity: High (calendar integration)
  - Estimated: 4 hours

### 8. Chat Feature (1 screen)
- **Inbox.tsx** → `src/features/chat/screens/InboxScreen.tsx`
  - Size: 17.2KB
  - Complexity: Medium-High
  - Estimated: 4 hours

### 9. Profile Feature (1 screen)
- **ProfileEdit.tsx** → `src/features/profile/screens/ProfileEditScreen.tsx`
  - Size: 18.1KB
  - Complexity: Medium (forms)
  - Estimated: 3 hours

### 10. Additional (2 screens from report)
- **GoalsDashboard** mentioned as gamification (already listed above)
- **World.tsx** → `src/features/gamification/screens/WorldScreen.tsx`
  - Size: 4.6KB
  - Complexity: Low
  - Estimated: 2 hours

---

## Total Estimates

**Total Pages:** 27 screens
**Total Size:** ~470KB of code
**Total Estimated Time:** 85-95 hours (manual conversion)
**With Automation:** 25-35 hours (70% time savings)

---

## Batch Strategy (Recommended)

### Batch 1: Low-Hanging Fruit (8-10 hours)
Simple screens that convert quickly:
1. CalendarView (215 bytes - trivial)
2. World (4.6KB)
3. FamilyTimeline (9.3KB)
4. EmergencyContacts (8.8KB)
5. MedicineCabinet (7.9KB)
6. Routines (9.8KB)

**Use automated script for these** ✅

### Batch 2: Medium Complexity (20-25 hours)
Forms and standard CRUD screens:
1. ChildsFriends (8.3KB)
2. PetCare (10.7KB)
3. HelperLogin (15.4KB)
4. CreateHelperTask (25.5KB)
5. BackupExport (12.2KB)
6. GoogleCalendarIntegration (11.2KB)
7. ProfileEdit (18.1KB)
8. GoalsDashboard (13.5KB)

**Use automated script + manual polish** ✅

### Batch 3: High Complexity (30-40 hours)
Complex dashboards, large files, special features:
1. TasksWithHelpers (42.6KB - LARGEST)
2. MemberHealth (41.9KB - VERY LARGE)
3. HelperDashboard (35.4KB)
4. OfflineSync (23.1KB)
5. RenewalsCalendar (21.1KB)
6. AvatarStore (20.7KB)
7. MilestoneCompletion (21.5KB)
8. Inbox (17.2KB)

**Manual conversion with careful attention to details** 🎯

---

## Recommended Approach

### Option A: Automated Script First (FASTEST)
1. Run automated conversion script on ALL 27 pages (2 hours)
2. Polish simple screens (Batch 1) - 6-8 hours
3. Polish medium screens (Batch 2) - 15-20 hours
4. Polish complex screens (Batch 3) - 25-30 hours
**Total: 48-60 hours**

### Option B: Manual One-by-One (SAFEST)
1. Convert 1-2 screens per day
2. Fully polish each before moving to next
3. More control, less rework
**Total: 85-95 hours**

---

## Next Steps

### Immediate Actions:
1. ✅ Create/enhance automated conversion script
2. 🔄 Run script on all 27 pages (Batch 1)
3. 🔄 Create app routes for each screen
4. 🔄 Add i18n translation keys
5. 🔄 Test on iOS/Android
6. 🔄 Polish and QA

### Script Features Needed:
- ✅ Component mapping (shadcn → NativeBase)
- ✅ Event handler conversion (onClick → onPress)
- ✅ Import replacement
- ✅ Add ScrollView/KeyboardAvoidingView wrappers
- ✅ Icon conversion (lucide-react → Ionicons)
- ✅ Basic styling conversion
- ⚠️ Leave complex layouts for manual review

---

## Success Criteria

For each screen to be "DONE":
- [ ] All business logic preserved (100%)
- [ ] UI converted to NativeBase
- [ ] i18n implemented (en, es, fr)
- [ ] App route created and working
- [ ] No TypeScript errors
- [ ] Tested on iOS simulator
- [ ] Tested on Android emulator
- [ ] Accessibility labels added
- [ ] Feature index.ts updated

---

## Priority Order (by feature importance)

1. **Chat (Inbox)** - Critical for communication
2. **Missions/Helper (all 5)** - Core task management
3. **Sync (all 3)** - Data integrity
4. **Health (all 3)** - Important family feature
5. **Gamification (all 3)** - User engagement
6. **Profile (ProfileEdit)** - User management
7. **Family (2 screens)** - Nice to have
8. **Calendar (2 screens)** - Enhancement
9. **Activities (FamilyTimeline)** - Enhancement

---

**Ready to start? Let's begin with the automated script approach!** 🚀
