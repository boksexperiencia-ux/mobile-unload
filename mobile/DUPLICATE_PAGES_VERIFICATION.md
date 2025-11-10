# Duplicate Pages Verification Report

**Date:** November 9, 2025
**Purpose:** Identify and document duplicate pages between web (`src/pages/`) and mobile implementations

---

## Executive Summary

Before starting Week 1 of the migration, we need to verify whether certain web pages are duplicates of existing mobile screens. This will prevent unnecessary duplication and ensure we merge functionality where appropriate.

---

## Potential Duplicates to Verify

### 1. Quest/Mission Screens

#### Web Pages:
- `src/pages/CreateQuest.tsx` - Form to create a new quest
- `src/pages/QuestDetail.tsx` - Display quest details

#### Existing Mobile Screens:
- `src/features/missions/screens/CreateMissionScreen.tsx` - Form to create a mission
- `src/features/missions/screens/MissionDetailScreen.tsx` - Display mission details
- Mobile routes: `app/(drawer)/create-quest.tsx`, `app/(drawer)/quest-board.tsx`

**Analysis:**
- **Likely Duplicate:** YES
- **Terminology:** "Quest" (web) vs "Mission" (mobile) - Same concept, different naming
- **Recommendation:**
  - Compare both implementations
  - Merge into a unified "Mission/Quest" screen
  - Ensure the unified screen supports all features from both versions
  - Keep the mobile "Mission" terminology for consistency

**Action Items:**
1. Compare `CreateQuest.tsx` with `CreateMissionScreen.tsx`
2. Identify unique features in each
3. Merge into `CreateMissionScreen.tsx` with all features
4. Update route `app/(drawer)/create-quest.tsx` to export the unified screen
5. Similarly compare and merge `QuestDetail.tsx` with `MissionDetailScreen.tsx`

---

### 2. Chat/Channel Screens

#### Web Pages:
- `src/pages/ChannelDetail.tsx` - Display channel conversation and details

#### Existing Mobile Screens:
- `src/features/chat/screens/ChannelScreen.tsx` - Display channel
- Mobile route: `app/(drawer)/channel.tsx`

**Analysis:**
- **Likely Duplicate:** YES
- **Recommendation:**
  - Compare both implementations
  - ChannelScreen likely already exists in mobile with full functionality
  - Merge any unique features from web version into mobile version

**Action Items:**
1. Compare `ChannelDetail.tsx` with `ChannelScreen.tsx`
2. Identify web-specific features (if any)
3. Add missing features to `ChannelScreen.tsx`
4. Do NOT create a duplicate screen

---

### 3. Profile Editing Screens

#### Web Pages:
- `src/pages/ProfileEdit.tsx` - Edit user profile form

#### Existing Mobile Screens:
- `src/features/profile/screens/EditProfileScreen.tsx` - Edit profile form
- Mobile route: `app/(drawer)/edit-profile.tsx`

**Analysis:**
- **Likely Duplicate:** YES
- **Recommendation:**
  - These are clearly the same functionality
  - Mobile version likely already has the form
  - Compare to ensure all fields are present

**Action Items:**
1. Compare form fields in both versions
2. Ensure mobile version has all fields from web version
3. Update mobile EditProfileScreen if any fields are missing
4. Do NOT migrate as a new screen

---

### 4. Authentication Screens

#### Web Pages:
- `src/pages/Login.tsx` - User login form

#### Existing Mobile Screens:
- `src/features/auth/screens/SignInScreen.tsx` - Sign in form
- Mobile route: `app/(auth)/sign-in.tsx`

**Analysis:**
- **Likely Duplicate:** YES
- **Naming:** "Login" (web) vs "SignIn" (mobile) - Same functionality
- **Recommendation:**
  - These are the same screen
  - Mobile already has authentication flow
  - Verify feature parity

**Action Items:**
1. Compare authentication features (email/password, social login, etc.)
2. Ensure mobile SignInScreen has all login methods
3. Do NOT create a duplicate Login screen

---

## Additional Pages to Review

### 5. Potential Pantry Duplicate

#### Web Pages:
- `src/pages/Pantry.tsx` - Pantry management

#### Existing Mobile Screens:
- Check if `PantryManagementScreen.tsx` exists in meals feature

**Analysis:**
- **Status:** NEEDS VERIFICATION
- **Recommendation:** Check if mobile implementation exists before migrating

**Action Items:**
1. Search for existing pantry screens in mobile
2. If exists, compare and merge
3. If not exists, migrate from web

---

## Verification Checklist

For each potential duplicate, follow this process:

### Step 1: Read Both Files
```bash
# Read web version
cat src/pages/[WebPage].tsx

# Read mobile version
cat src/features/[feature]/screens/[MobileScreen].tsx
```

### Step 2: Compare Features

Create a feature matrix:

| Feature | Web Version | Mobile Version | Action |
|---------|-------------|----------------|--------|
| Feature 1 | ✅ | ✅ | Both have it |
| Feature 2 | ✅ | ❌ | Add to mobile |
| Feature 3 | ❌ | ✅ | Mobile only |

### Step 3: Make Decision

- **If 90%+ identical:** Mark web page as duplicate, enhance mobile version if needed
- **If 50-90% overlap:** Merge, keeping mobile as base
- **If < 50% overlap:** Keep both, but rename to avoid confusion

### Step 4: Document Decision

Record in this document:
- ✅ **DUPLICATE** - Do not migrate, mobile version exists
- ⚠️ **MERGE** - Combine features into mobile version
- 🆕 **UNIQUE** - Migrate as new screen

---

## Recommended Timeline

**When to Verify:** BEFORE starting Week 1 (Budget Core migration)

**Estimated Time:** 4 hours
- 1 hour per major duplicate (Quest, Channel, Profile, Login)

**Priority:** HIGH - Must be done before Week 1 to avoid wasted effort

---

## Results Template

After verification, document results here:

### CreateQuest.tsx vs CreateMissionScreen.tsx
- **Status:** [DUPLICATE / MERGE / UNIQUE]
- **Decision:** [Action taken]
- **Unique Features:** [List any web-only features]
- **Action Taken:** [What was done]

### QuestDetail.tsx vs MissionDetailScreen.tsx
- **Status:** [DUPLICATE / MERGE / UNIQUE]
- **Decision:** [Action taken]
- **Unique Features:** [List any web-only features]
- **Action Taken:** [What was done]

### ChannelDetail.tsx vs ChannelScreen.tsx
- **Status:** [DUPLICATE / MERGE / UNIQUE]
- **Decision:** [Action taken]
- **Unique Features:** [List any web-only features]
- **Action Taken:** [What was done]

### ProfileEdit.tsx vs EditProfileScreen.tsx
- **Status:** [DUPLICATE / MERGE / UNIQUE]
- **Decision:** [Action taken]
- **Unique Features:** [List any web-only features]
- **Action Taken:** [What was done]

### Login.tsx vs SignInScreen.tsx
- **Status:** [DUPLICATE / MERGE / UNIQUE]
- **Decision:** [Action taken]
- **Unique Features:** [List any web-only features]
- **Action Taken:** [What was done]

---

## Next Steps

1. ✅ Phase 0 Complete
2. ⏳ **CURRENT:** Verify duplicates (this document)
3. ⏭️ **NEXT:** Start Week 1 - Budget Core migration

**After completing this verification, you'll be ready to start Week 1 with confidence that you're not duplicating existing work!**
