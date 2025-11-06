# NestQuest Profile Feature - Complete Implementation Plan

**Document Version:** 1.0
**Last Updated:** 2025-11-06
**Status:** Ready for Implementation
**Epic:** Profile/Perfil Familiar
**Current Completion:** 35%
**Target Completion:** 100% (6-7 sprints)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [UX/Gamification Requirements](#ux-gamification-requirements)
4. [Implementation Phases](#implementation-phases)
5. [Technical Architecture](#technical-architecture)
6. [Component Library](#component-library)
7. [Screen Specifications](#screen-specifications)
8. [Gamification Mechanics](#gamification-mechanics)
9. [Pro vs Play Mode Guidelines](#pro-vs-play-mode-guidelines)
10. [Testing Strategy](#testing-strategy)
11. [Metrics & Success Criteria](#metrics-success-criteria)
12. [Risk Mitigation](#risk-mitigation)

---

## Executive Summary

### Vision
Create a delightful, engaging profile experience that serves as the identity hub for each family member in NestQuest. The profile should motivate users through gamification (Play mode) while providing efficient information access for parents (Pro mode).

### Goals
- **Identity Creation**: Enable rich self-expression through avatars, bios, and customization
- **Progress Visualization**: Make XP, levels, and achievements feel meaningful and motivating
- **Family Management**: Give parents tools to manage roles, permissions, and safety
- **Engagement**: Drive 80% profile completion within 7 days through gamification
- **Dual Experience**: Serve both parent efficiency needs (Pro) and child fun needs (Play)

### Current Status (35% Complete)

**✅ Implemented:**
- Basic ProfileScreen with text-based avatar
- Redux slices (auth, family, gamification)
- Settings screen with theme/notification toggles
- Full i18n support (EN/ES/FR)
- Type definitions for all features

**❌ Missing (Critical):**
- Edit profile functionality
- Avatar upload/selection system
- Role assignment UI
- Privacy controls per member
- Detailed stats dashboard
- Achievement showcase
- Profile completion widget

### Success Metrics
- 80% profile completion rate within 7 days
- 1.5 avatar changes per month per user
- <5 minutes to first complete profile
- 60% weekly achievement view rate
- 95% level-up celebration engagement

---

## Current State Analysis

### Existing Files & Features

#### ✅ Core Screens
| File | Status | Features | Missing |
|------|--------|----------|---------|
| `src/screens/ProfileScreen.tsx` | 50% | View avatar, stats, achievements count | Edit, detailed stats, completion widget |
| `src/screens/UserProfileScreen.tsx` | 40% | Basic settings, theme toggle | Full preferences, granular controls |
| `src/screens/SettingsScreen.tsx` | 60% | Theme, notifications, navigation | Granular per-category settings |
| `src/screens/HouseholdSettingsScreen.tsx` | 50% | Household info, language | Member management UI |
| `src/features/settings/screens/ParentalControlSettingsScreen.tsx` | 20% | Basic toggles | Per-member config, detailed controls |

#### ✅ Redux State
| Slice | File | Status | Coverage |
|-------|------|--------|----------|
| Auth | `features/auth/store/authSlice.ts` | 70% | User, email, role, xp, tickets |
| Family | `features/family/store/familySlice.ts` | 60% | Members, settings, CRUD |
| Gamification | `features/gamification/store/gamificationSlice.ts` | 70% | XP, levels, achievements, badges |

#### ✅ Type Definitions
- ✅ User types (`types/api/auth.ts`)
- ✅ Family types (`types/family.ts`)
- ✅ Achievement types (`types/achievement.ts`)
- ✅ Settings types (`features/settings/types/settings.ts`)

### Critical Gaps Identified

#### 🔴 High Priority Gaps
1. **No Edit Profile Screen** - Users cannot modify their information
2. **Basic Avatar System** - Only text initials, no upload/customization
3. **Hidden Roles/Permissions** - No UI to assign or view permissions
4. **Invisible Progress** - No visual indicators of profile completion or level progress
5. **Missing Celebrations** - No level-up or achievement unlock animations

#### 🟡 Medium Priority Gaps
1. **Stats Without Context** - Numbers displayed but no charts or comparisons
2. **Achievement Showcase Missing** - Only shows count, not actual badges
3. **Granular Settings Incomplete** - Basic toggles, missing per-category controls
4. **Pro/Play Undifferentiated** - Generic UI doesn't serve either audience well

#### 🟢 Low Priority Gaps
1. **AI Avatar System** - Entirely missing (0% complete)
2. **Profile History** - No timeline or "On This Day" feature
3. **Profile Sharing** - No export or QR code functionality

---

## UX/Gamification Requirements

### Critical UX Issues (From Expert Review)

**Issue #1: No Avatar Customization Flow**
- **Problem**: Letter-based avatars only, no personality
- **Impact**: Zero visual identity, kills engagement from day 1
- **Solution**: Full avatar picker with upload, crop, presets, and AI generation

**Issue #2: Profile Completeness Not Visible**
- **Problem**: Users don't know what's missing or why to complete
- **Impact**: ~30% completion rate (should be 80%)
- **Solution**: Progress ring widget with checklist and XP rewards

**Issue #3: Stats Display Lacks Context & Progression**
- **Problem**: Numbers without meaning ("250 XP" - good or bad?)
- **Impact**: Users can't feel progress, gamification fails
- **Solution**: Visual progress bars, charts, comparisons, level indicators

**Issue #4: Zero Differentiation Between Pro/Play Modes**
- **Problem**: Generic UI, no personality for target audiences
- **Impact**: Boring for everyone
- **Solution**: Distinct visual systems, animations, and interactions per mode

**Issue #5: Roles/Permissions Invisible**
- **Problem**: No UI showing member capabilities
- **Impact**: Trust/safety concerns, feature confusion
- **Solution**: Parent dashboard with permission matrix and controls

### Missing Features (New Requirements)

Based on UX expert review, these features should be added:

1. **Family Member Profiles** - View other members' profiles
2. **Profile Sharing/Badges** - Export profile card, QR codes
3. **Permission Management UI** - Visual matrix for parent control
4. **Profile History/Timeline** - "On This Day", level-up history
5. **AI Avatar Generation** - Prompt-based avatar creation

---

## Implementation Phases

### Phase 1: Quick Wins + Core Functionality (Sprints 1-2)

**Duration:** 2 weeks
**Goal:** Implement high-impact, low-effort improvements + essential edit functionality
**Story Points:** 35

#### Quick Wins (9 hours total)

| Task | File to Create/Edit | Effort | Impact | Story Points |
|------|---------------------|--------|--------|--------------|
| Profile Completion Card | `src/components/profile/ProfileCompletionCard.tsx` | 2h | 🔥🔥🔥 | 2 |
| Level Progress Bar | `src/components/profile/LevelProgressBar.tsx` | 1h | 🔥🔥🔥 | 1 |
| Avatar Tap to Edit | Edit `ProfileScreen.tsx` | 1h | 🔥🔥 | 1 |
| Achievement Carousel | `src/components/profile/AchievementCarousel.tsx` | 3h | 🔥🔥 | 3 |
| Stats Icons + Colors | Edit `ProfileScreen.tsx` | 2h | 🔥 | 1 |

**Subtotal Quick Wins: 8 story points**

#### Core Functionality

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-101 | Extend User model with bio, favoriteColor fields | `types/api/auth.ts`, Redux slices | 2 |
| PROF-102 | Create EditProfileScreen with full form | `src/screens/EditProfileScreen.tsx` | 5 |
| PROF-103 | Implement AvatarPicker component | `src/components/profile/AvatarPicker.tsx` | 8 |
| PROF-104 | Build avatar upload service | `src/services/avatarService.ts` | 5 |
| PROF-105 | Create LevelUpModal celebration | `src/components/profile/LevelUpModal.tsx` | 5 |
| PROF-106 | Add profile edit navigation | `app/(drawer)/edit-profile.tsx` | 2 |

**Subtotal Core: 27 story points**

**Phase 1 Total: 35 story points**

#### Deliverables
- ✅ Users can edit name, bio, email, preferences
- ✅ Avatar upload from camera/gallery with cropping
- ✅ Profile completion widget showing progress
- ✅ Level-up celebration with confetti animation
- ✅ Visual progress indicators throughout profile
- ✅ Achievement carousel on profile screen

---

### Phase 2: Roles, Permissions & Engagement (Sprints 3-4)

**Duration:** 2 weeks
**Goal:** Implement role management, privacy controls, and enhanced stats
**Story Points:** 42

#### Role & Permission System

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-201 | Create RBAC (Role-Based Access Control) system | `src/services/permissionService.ts` | 8 |
| PROF-202 | Build RoleManagementScreen for admins | `src/screens/RoleManagementScreen.tsx` | 8 |
| PROF-203 | Create PermissionMatrix component | `src/components/profile/PermissionMatrix.tsx` | 5 |
| PROF-204 | Expand ParentalControlSettings with per-member config | Edit `ParentalControlSettingsScreen.tsx` | 8 |
| PROF-205 | Implement PrivacySettings component | `src/components/profile/PrivacySettings.tsx` | 5 |

**Subtotal Roles: 34 story points**

#### Enhanced Stats & Visualization

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-206 | Create ProfileStatsCard with charts | `src/components/profile/ProfileStatsCard.tsx` | 5 |
| PROF-207 | Build AchievementShowcase component | `src/components/profile/AchievementShowcase.tsx` | 3 |

**Subtotal Stats: 8 story points**

**Phase 2 Total: 42 story points**

#### Deliverables
- ✅ Parents can assign/modify child roles and permissions
- ✅ Visual permission matrix showing capabilities
- ✅ Per-member privacy controls
- ✅ Content filters and time restrictions UI
- ✅ Stats dashboard with interactive charts
- ✅ Achievement showcase with featured/recent/locked states

---

### Phase 3: Pro/Play Modes & Polish (Sprints 5-6)

**Duration:** 2 weeks
**Goal:** Implement distinct visual systems, advanced features, polish
**Story Points:** 38

#### Pro/Play Mode Differentiation

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-301 | Create ProModeTheme with color palette | `src/config/themes/proTheme.ts` | 3 |
| PROF-302 | Create PlayModeTheme with color palette | `src/config/themes/playTheme.ts` | 3 |
| PROF-303 | Build ModeToggle component with preview | `src/components/profile/ModeToggle.tsx` | 3 |
| PROF-304 | Implement theme transition animations | Edit ThemeContext | 2 |
| PROF-305 | Apply Pro mode styles to all profile screens | Multiple files | 5 |
| PROF-306 | Apply Play mode styles to all profile screens | Multiple files | 5 |

**Subtotal Modes: 21 story points**

#### Advanced Features

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-307 | Build FamilyMemberProfileScreen (view others) | `src/screens/FamilyMemberProfileScreen.tsx` | 5 |
| PROF-308 | Create BadgeDisplay component | `src/components/profile/BadgeDisplay.tsx` | 3 |
| PROF-309 | Implement granular notification settings | Edit `SettingsScreen.tsx` | 5 |
| PROF-310 | Create ProfileOnboardingTutorial | `src/components/profile/ProfileOnboardingTutorial.tsx` | 3 |
| PROF-311 | Validate offline profile functionality | Testing | 1 |

**Subtotal Advanced: 17 story points**

**Phase 3 Total: 38 story points**

#### Deliverables
- ✅ Distinct Pro mode visual system (minimal, efficient)
- ✅ Distinct Play mode visual system (colorful, animated)
- ✅ Smooth mode transitions with animation
- ✅ View family member profiles
- ✅ Badge display system with grid layout
- ✅ Granular notification controls per category
- ✅ Onboarding tutorial with AI guidance
- ✅ Offline functionality validated

---

### Phase 4: AI Avatar & Delighters (Sprints 7-8) [OPTIONAL]

**Duration:** 2 weeks
**Goal:** Implement AI avatar generation, profile sharing, timeline
**Story Points:** 55

#### AI Avatar System

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-401 | Design AI avatar generation API integration | Architecture | 8 |
| PROF-402 | Build AvatarPromptBuilder component | `src/components/profile/AvatarPromptBuilder.tsx` | 5 |
| PROF-403 | Implement AI avatar generation service | `src/services/aiAvatarService.ts` | 13 |
| PROF-404 | Create avatar evolution system | `src/services/avatarEvolutionService.ts` | 8 |
| PROF-405 | Build avatar accessory unlock system | Multiple files | 8 |

**Subtotal AI Avatar: 42 story points**

#### Delighter Features

| Task ID | Task | Files | Story Points |
|---------|------|-------|--------------|
| PROF-406 | Create ProfileHistoryScreen (timeline) | `src/screens/ProfileHistoryScreen.tsx` | 5 |
| PROF-407 | Implement profile card export/share | `src/components/profile/ProfileShareCard.tsx` | 3 |
| PROF-408 | Build QR code generation for family invites | `src/components/profile/QRCodeGenerator.tsx` | 3 |
| PROF-409 | Create "On This Day" widget | `src/components/profile/OnThisDayWidget.tsx` | 2 |

**Subtotal Delighters: 13 story points**

**Phase 4 Total: 55 story points**

#### Deliverables
- ✅ AI-generated avatars from text prompts
- ✅ Avatar evolution based on achievements/level
- ✅ Accessory unlock system
- ✅ Profile timeline with history
- ✅ Profile sharing as image/QR code
- ✅ "On This Day" memory feature

---

## Technical Architecture

### Data Model Extensions

#### Updated User Model

```typescript
// types/api/auth.ts
interface User {
  id: string;
  email: string;
  name: string;
  username?: string; // NEW
  avatar?: string;
  avatarType?: 'upload' | 'preset' | 'ai'; // NEW
  bio?: string; // NEW
  favoriteColor?: string; // NEW
  role: 'parent' | 'child' | 'guardian' | 'helper' | 'guest'; // EXTENDED
  familyId: string;
  level: number;
  xp: number;
  tickets: number;
  preferences: UserPreferences; // EXTENDED
  privacySettings?: PrivacySettings; // NEW
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  profileCompletionPercentage?: number; // NEW
}

interface UserPreferences {
  mode: 'pro' | 'play'; // NEW
  theme: 'light' | 'dark' | 'system';
  language: 'en' | 'es' | 'fr';
  notifications: NotificationPreferences; // EXTENDED
  accessibility?: AccessibilitySettings;
}

interface NotificationPreferences {
  enabled: boolean;
  push: boolean;
  sound: boolean;
  vibration: boolean;
  categories: { // NEW - granular control
    tasks: boolean;
    calendar: boolean;
    budget: boolean;
    health: boolean;
    chat: boolean;
    achievements: boolean;
    family: boolean;
  };
  quietHours?: { // NEW
    enabled: boolean;
    start: string; // "22:00"
    end: string; // "07:00"
  };
}

interface PrivacySettings {
  profileVisibility: 'public' | 'family' | 'private';
  showActivityFeed: boolean;
  showAchievements: boolean;
  showStats: boolean;
  allowFamilyChat: boolean;
  allowDirectMessages: boolean;
}
```

#### Avatar System

```typescript
// types/avatar.ts
interface Avatar {
  id: string;
  userId: string;
  type: 'upload' | 'preset' | 'ai';
  url: string;
  presetId?: string; // if type === 'preset'
  aiPrompt?: string; // if type === 'ai'
  accessories?: AvatarAccessory[];
  createdAt: string;
}

interface AvatarAccessory {
  id: string;
  type: 'hat' | 'glasses' | 'background' | 'effect' | 'frame';
  assetUrl: string;
  unlockCondition: UnlockCondition;
  isUnlocked: boolean;
  equippedAt?: string;
}

interface UnlockCondition {
  type: 'level' | 'achievement' | 'streak' | 'profileCompletion';
  value: number | string;
  description: string;
}
```

#### Permission System

```typescript
// types/permissions.ts
type Permission =
  | 'missions.create'
  | 'missions.edit'
  | 'missions.delete'
  | 'missions.complete'
  | 'budget.view'
  | 'budget.edit'
  | 'budget.approve'
  | 'calendar.view'
  | 'calendar.edit'
  | 'chat.send'
  | 'chat.view'
  | 'store.purchase'
  | 'arcade.play'
  | 'health.view'
  | 'health.edit'
  | 'family.invite'
  | 'family.manage'
  | 'settings.edit';

interface Role {
  name: 'parent' | 'child' | 'guardian' | 'helper' | 'guest';
  displayName: string;
  permissions: Permission[];
  canManageMembers: boolean;
  canAssignRoles: boolean;
  spendingLimit?: number; // tickets per week
  screenTimeLimit?: number; // minutes per day
}

interface MemberPermissionOverride {
  userId: string;
  role: Role;
  customPermissions?: Permission[]; // override role defaults
  restrictions?: {
    contentFilter?: 'none' | 'low' | 'medium' | 'high';
    timeRestrictions?: TimeRestriction[];
    requireApprovalFor?: string[]; // features requiring parent approval
  };
}

interface TimeRestriction {
  days: number[]; // 0-6 (Sunday-Saturday)
  startTime: string; // "08:00"
  endTime: string; // "20:00"
  allowedFeatures?: string[]; // only these features during this time
}
```

### Redux State Updates

#### Auth Slice Extensions

```typescript
// features/auth/store/authSlice.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  profileCompletion: ProfileCompletion; // NEW
}

interface ProfileCompletion {
  percentage: number;
  sections: {
    avatar: { completed: boolean; xpReward: number };
    bio: { completed: boolean; xpReward: number };
    preferences: { completed: boolean; xpReward: number };
    firstMission: { completed: boolean; xpReward: number };
  };
}

// New actions
updateProfile(state, action: PayloadAction<Partial<User>>)
updateAvatar(state, action: PayloadAction<Avatar>)
updatePrivacySettings(state, action: PayloadAction<PrivacySettings>)
calculateProfileCompletion(state)
```

#### Gamification Slice Extensions

```typescript
// features/gamification/store/gamificationSlice.ts
interface GamificationState {
  userStats: UserStats;
  achievements: Achievement[];
  badges: Badge[]; // NEW - separate from achievements
  levelUpQueue: LevelUpEvent[]; // NEW - queue celebrations
  recentUnlocks: UnlockEvent[]; // NEW - recent achievements
  leaderboard: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: string;
  unlockedAt?: string;
  displayOrder: number;
}

interface LevelUpEvent {
  fromLevel: number;
  toLevel: number;
  xpGained: number;
  rewards: {
    tickets: number;
    unlockedAvatars?: string[];
    unlockedFeatures?: string[];
  };
  timestamp: string;
  celebrated: boolean; // has user seen the modal?
}

// New actions
celebrateLevelUp(state, action: PayloadAction<number>) // mark as celebrated
addBadge(state, action: PayloadAction<Badge>)
updateBadgeProgress(state, action: PayloadAction<{ badgeId: string; progress: number }>)
```

### Service Layer

#### Avatar Service

```typescript
// src/services/avatarService.ts
class AvatarService {
  // Upload avatar from camera/gallery
  async uploadAvatar(userId: string, imageUri: string): Promise<Avatar>

  // Get available preset avatars
  async getPresetAvatars(): Promise<PresetAvatar[]>

  // Generate AI avatar from prompt
  async generateAIAvatar(userId: string, prompt: string): Promise<Avatar>

  // Get unlocked accessories for user
  async getUnlockedAccessories(userId: string): Promise<AvatarAccessory[]>

  // Equip accessory to avatar
  async equipAccessory(userId: string, accessoryId: string): Promise<Avatar>

  // Check accessory unlock conditions
  async checkAccessoryUnlocks(userId: string): Promise<AvatarAccessory[]>

  // Crop and resize image
  cropImage(imageUri: string, cropData: CropData): Promise<string>

  // Upload to storage (AWS S3, Cloudinary, etc.)
  private async uploadToStorage(imageUri: string): Promise<string>
}
```

#### Permission Service

```typescript
// src/services/permissionService.ts
class PermissionService {
  // Check if user has permission
  hasPermission(userId: string, permission: Permission): boolean

  // Get all permissions for user
  getUserPermissions(userId: string): Permission[]

  // Get role definition
  getRoleDefinition(role: string): Role

  // Update member role (admin only)
  async updateMemberRole(adminId: string, memberId: string, newRole: string): Promise<void>

  // Set custom permissions (admin only)
  async setCustomPermissions(adminId: string, memberId: string, permissions: Permission[]): Promise<void>

  // Apply content filter
  applyContentFilter(content: any, filterLevel: string): any

  // Check time restrictions
  isFeatureAllowedNow(userId: string, feature: string): boolean

  // Require parent approval
  async requestApproval(childId: string, action: string, data: any): Promise<ApprovalRequest>
}
```

#### Profile Completion Service

```typescript
// src/services/profileCompletionService.ts
class ProfileCompletionService {
  // Calculate profile completion percentage
  calculateCompletion(user: User): ProfileCompletion

  // Get incomplete sections
  getIncompleteSections(user: User): ProfileSection[]

  // Award XP for completing section
  async completeSection(userId: string, section: string): Promise<number>

  // Check if section is complete
  isSectionComplete(user: User, section: string): boolean

  // Get next suggested action
  getNextAction(user: User): ProfileAction
}

interface ProfileSection {
  id: string;
  name: string;
  completed: boolean;
  xpReward: number;
  priority: number;
  callToAction: string;
}
```

---

## Component Library

### Core Profile Components

#### 1. ProfileCompletionCard

**File:** `src/components/profile/ProfileCompletionCard.tsx`

**Purpose:** Display profile completion progress with actionable checklist

**Props:**
```typescript
interface ProfileCompletionCardProps {
  userId: string;
  completion: ProfileCompletion;
  onActionPress: (section: string) => void;
  mode?: 'pro' | 'play';
}
```

**Features:**
- Circular progress ring showing percentage
- Checklist of incomplete items with XP rewards
- CTA buttons to complete each section
- Celebration animation at 100%
- Collapsible/expandable

**Visual Design:**
```
┌─────────────────────────────┐
│ COMPLETE YOUR PROFILE       │
│                             │
│    ┌─────────┐              │
│    │   65%   │              │ <- Circular progress
│    │  ○○○○●  │              │
│    └─────────┘              │
│                             │
│ ☐ Add avatar      +50 XP    │ <- Tap to jump to action
│ ☐ Write bio       +30 XP    │
│ ✓ Set preferences +20 XP    │
│ ☐ First mission   +100 XP   │
│                             │
│ [Keep Going!]               │
└─────────────────────────────┘
```

---

#### 2. AvatarPicker

**File:** `src/components/profile/AvatarPicker.tsx`

**Purpose:** Modal for selecting/uploading avatar with multiple sources

**Props:**
```typescript
interface AvatarPickerProps {
  isVisible: boolean;
  currentAvatar?: Avatar;
  userId: string;
  onClose: () => void;
  onSelect: (avatar: Avatar) => void;
  mode?: 'pro' | 'play';
}
```

**Features:**
- Tab navigation: Photo / Presets / AI
- Camera access via expo-image-picker
- Gallery access
- Image cropping with react-native-image-crop-picker
- Preset avatar grid with categories
- AI avatar generation (Phase 4)
- Preview before saving
- Locked avatars with level requirements (FOMO)

**Tabs:**

**Photo Tab:**
```
┌─────────────────────────────┐
│ [Photo] Presets  AI         │
│                             │
│ ┌───────────────────────┐   │
│ │   [Preview 150x150]   │   │
│ │   Current Avatar      │   │
│ └───────────────────────┘   │
│                             │
│ ┌──────────┬──────────────┐ │
│ │ 📷       │ 🖼️          │ │
│ │ Camera   │ Gallery      │ │
│ │          │              │ │
│ └──────────┴──────────────┘ │
│                             │
│        [← Back] [Save]      │
└─────────────────────────────┘
```

**Presets Tab:**
```
┌─────────────────────────────┐
│ Photo [Presets] AI          │
│                             │
│ Categories:                 │
│ [All][Animals][Heroes]      │
│ [Space][Fantasy][Sports]    │
│                             │
│ ┌─────────────────────────┐ │
│ │ [Grid 4x3 of Avatars]   │ │
│ │ ○ ○ ○ ○                 │ │
│ │ ○ ● ○ ○ <- Selected     │ │
│ │ ○ ○ 🔒 🔒 <- Locked     │ │
│ └─────────────────────────┘ │
│                             │
│ 🔒 Unlock more at Level 15  │
│                             │
│        [← Back] [Save]      │
└─────────────────────────────┘
```

---

#### 3. LevelProgressBar

**File:** `src/components/profile/LevelProgressBar.tsx`

**Purpose:** Visual progress bar showing XP to next level

**Props:**
```typescript
interface LevelProgressBarProps {
  currentLevel: number;
  currentXP: number;
  xpToNextLevel: number;
  mode?: 'pro' | 'play';
  variant?: 'compact' | 'detailed';
}
```

**Features:**
- Animated fill on XP gain
- Percentage display
- "Almost there!" message at 80%+
- Level badge integration
- Tap to view detailed stats

**Visual Design:**

**Compact:**
```
Level 12 ▓▓▓▓▓▓▓▓░░ 850/1000 XP (85%)
```

**Detailed:**
```
┌─────────────────────────────┐
│ LEVEL 12                    │
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓░░░░░░░    │
│ 850 / 1,000 XP (85%)        │
│ 🔥 Almost there!            │
└─────────────────────────────┘
```

---

#### 4. LevelUpModal

**File:** `src/components/profile/LevelUpModal.tsx`

**Purpose:** Celebration modal when user levels up

**Props:**
```typescript
interface LevelUpModalProps {
  isVisible: boolean;
  levelUpEvent: LevelUpEvent;
  onDismiss: () => void;
  mode?: 'pro' | 'play';
}
```

**Features:**
- Confetti animation (Play mode)
- Sound effect (optional, with mute)
- Haptic feedback
- Shows new level badge
- Lists rewards (tickets, unlocks)
- Share option
- Auto-dismiss after 5s or manual dismiss

**Visual Design:**
```
┌─────────────────────────────┐
│         🎉 🎉 🎉            │
│                             │
│      LEVEL UP!              │
│                             │
│    ┌─────────┐              │
│    │   13    │ <- Badge     │
│    └─────────┘              │
│                             │
│ You reached Level 13!       │
│                             │
│ REWARDS:                    │
│ • +50 Tickets              │
│ • New Avatar Unlocked       │
│ • Chat Stickers Unlocked    │
│                             │
│ [Share] [Awesome!]          │
└─────────────────────────────┘
```

---

#### 5. AchievementCarousel

**File:** `src/components/profile/AchievementCarousel.tsx`

**Purpose:** Horizontal scrollable carousel of recent achievements

**Props:**
```typescript
interface AchievementCarouselProps {
  userId: string;
  achievements: Achievement[];
  maxVisible?: number; // default 6
  onAchievementPress: (achievement: Achievement) => void;
  onViewAllPress: () => void;
  mode?: 'pro' | 'play';
}
```

**Features:**
- Horizontal FlatList with snap
- Shows unlocked achievements with shine animation
- Shows locked achievements in grayscale
- Badge rarity indicator (border color)
- Tap for detail modal
- "View All" CTA

**Visual Design:**
```
┌─────────────────────────────┐
│ RECENT ACHIEVEMENTS         │
│                             │
│ ┌───┐ ┌───┐ ┌───┐ ┌───┐    │
│ │ ✨│ │ 🏆│ │ 🔒│ │ 🔒│ →  │ <- Swipe
│ │NEW│ │   │ │ ? │ │ ? │    │
│ └───┘ └───┘ └───┘ └───┘    │
│ Early Helper  Pro  Locked   │
│                             │
│            → View All (42)  │
└─────────────────────────────┘
```

---

#### 6. AchievementShowcase

**File:** `src/components/profile/AchievementShowcase.tsx`

**Purpose:** Full achievement display with featured/recent/locked sections

**Props:**
```typescript
interface AchievementShowcaseProps {
  userId: string;
  achievements: Achievement[];
  featuredAchievement?: Achievement;
  mode?: 'pro' | 'play';
}
```

**Features:**
- Featured achievement slot (largest)
- Recent 6 in carousel
- "Close to unlock" section (80%+ progress)
- Full grid view
- Rarity filtering
- Category filtering
- Progress bars on locked achievements

**Visual Design:**
```
┌─────────────────────────────┐
│ ACHIEVEMENTS                │
│ 42 / 120 Unlocked (35%)     │
│                             │
│ FEATURED                    │
│ ┌─────────────────────────┐ │
│ │       🏆                │ │
│ │   SUPER PARENT          │ │
│ │ Completed 100 missions  │ │
│ │ Legendary • Unlocked    │ │
│ └─────────────────────────┘ │
│                             │
│ RECENT                      │
│ [Carousel 6 badges]         │
│                             │
│ CLOSE TO UNLOCK             │
│ ┌─────────────────────────┐ │
│ │ 🔒 Helper Hero          │ │
│ │ ▓▓▓▓▓▓▓▓░░ 80%          │ │
│ │ Complete 5 more chores  │ │
│ └─────────────────────────┘ │
│                             │
│ [View All Achievements]     │
└─────────────────────────────┘
```

---

#### 7. ProfileStatsCard

**File:** `src/components/profile/ProfileStatsCard.tsx`

**Purpose:** Visual stats display with charts and breakdowns

**Props:**
```typescript
interface ProfileStatsCardProps {
  userId: string;
  timeRange: 'week' | 'month' | 'year' | 'all';
  mode?: 'pro' | 'play';
}
```

**Features:**
- Time range selector (tabs)
- XP breakdown chart (line/bar)
- Category breakdown (pie chart)
- Streak display with fire icon
- Leaderboard position
- Comparative stats (vs family members)
- Interactive tooltips on chart tap

**Visual Design:**
```
┌─────────────────────────────┐
│ YOUR STATISTICS             │
│ [Week][Month][Year][All]    │
│                             │
│ ┌─────────────────────────┐ │
│ │ XP THIS WEEK            │ │
│ │     📈                  │ │
│ │  /\  /\                 │ │
│ │ /  \/  \___             │ │
│ │ M T W T F S S           │ │
│ └─────────────────────────┘ │
│                             │
│ BREAKDOWN                   │
│ ▓ Missions    65%           │
│ ▓ Bonus       20%           │
│ ▓ Streak      15%           │
│                             │
│ STREAK: 🔥 15 days          │
│ Longest: 42 days            │
│                             │
│ RANK: #5 in Family (+2 ↑)  │
└─────────────────────────────┘
```

---

#### 8. PermissionMatrix

**File:** `src/components/profile/PermissionMatrix.tsx`

**Purpose:** Visual grid showing permissions for family members (admin view)

**Props:**
```typescript
interface PermissionMatrixProps {
  familyMembers: FamilyMember[];
  permissions: Permission[];
  onPermissionToggle: (memberId: string, permission: Permission) => void;
  editable?: boolean;
}
```

**Features:**
- Table layout: members (rows) x permissions (columns)
- Color-coded cells (green=allowed, red=denied)
- Tap to toggle (admin only)
- Role templates
- Bulk assign by role
- Export/import permission sets

**Visual Design:**
```
┌─────────────────────────────────────┐
│ FAMILY PERMISSIONS                  │
│                                     │
│         Tasks Budget Chat Arcade    │
│ Sarah   ✓     ✗     ✓    ✓         │
│ Mike    ✓     ✗     ✓    ✓         │
│ Parent  ✓     ✓     ✓    ✓         │
│                                     │
│ Tap to toggle • [Apply Template]   │
└─────────────────────────────────────┘
```

---

#### 9. BadgeDisplay

**File:** `src/components/profile/BadgeDisplay.tsx`

**Purpose:** Grid display of earned badges with rarity indicators

**Props:**
```typescript
interface BadgeDisplayProps {
  badges: Badge[];
  layout?: 'grid' | 'list';
  showLocked?: boolean;
  filterByCategory?: string;
  filterByRarity?: string;
  mode?: 'pro' | 'play';
}
```

**Features:**
- Grid layout (3 columns)
- Rarity border colors (common=gray, rare=blue, epic=purple, legendary=gold)
- Locked badges in grayscale with lock icon
- Tap for detail modal
- Sorting options (date, rarity, category)
- Search/filter

**Visual Design:**
```
┌─────────────────────────────┐
│ MY BADGES                   │
│ Filter: [All] Rarity ▼      │
│                             │
│ ┌───┐ ┌───┐ ┌───┐          │
│ │🏆 │ │⭐ │ │🔒 │          │
│ │   │ │   │ │ ? │          │
│ └───┘ └───┘ └───┘          │
│ Epic   Rare  Locked         │
│                             │
│ ┌───┐ ┌───┐ ┌───┐          │
│ │💎 │ │🎖️ │ │🔥 │          │
│ │   │ │   │ │   │          │
│ └───┘ └───┘ └───┘          │
│ Legend Common Rare          │
│                             │
│ 42 collected • 18 locked    │
└─────────────────────────────┘
```

---

#### 10. ModeToggle

**File:** `src/components/profile/ModeToggle.tsx`

**Purpose:** Switch between Pro and Play modes with preview

**Props:**
```typescript
interface ModeToggleProps {
  currentMode: 'pro' | 'play';
  onModeChange: (mode: 'pro' | 'play') => void;
  showPreview?: boolean;
}
```

**Features:**
- Toggle switch with labels
- Preview cards showing each mode's visual style
- Smooth transition animation (300ms)
- Confirmation on first change
- Persist to user preferences

**Visual Design:**
```
┌─────────────────────────────┐
│ CHOOSE YOUR MODE            │
│                             │
│ ┌───────────┬───────────┐   │
│ │    PRO    │    PLAY   │   │
│ │           │           │   │
│ │ Clean     │ Colorful  │   │
│ │ Efficient │ Animated  │   │
│ │ Stats     │ Fun       │   │
│ │           │           │   │
│ │ [Preview] │ [Preview] │   │
│ └───────────┴───────────┘   │
│                             │
│      ○────●                 │ <- Toggle
│     Pro  Play               │
│                             │
│ [Save Preference]           │
└─────────────────────────────┘
```

---

#### 11. ProfileOnboardingTutorial

**File:** `src/components/profile/ProfileOnboardingTutorial.tsx`

**Purpose:** Step-by-step tutorial for first-time profile setup

**Props:**
```typescript
interface ProfileOnboardingTutorialProps {
  onComplete: () => void;
  onSkip: () => void;
}
```

**Features:**
- 5-step flow (welcome, avatar, name, mode, preferences)
- Progress indicator (1/5, 2/5...)
- Skip option on each step
- AI-guided hints and tips
- XP rewards on completion
- Confetti on finish

**Steps:**
1. Welcome + intro
2. Avatar selection
3. Name entry
4. Mode selection (Pro/Play)
5. Basic preferences
6. Celebration + first mission prompt

---

### Supporting Components

#### 12. StatCard

**File:** `src/components/profile/StatCard.tsx`

Simple card displaying a single stat (XP, tickets, streak) with icon and trend.

#### 13. ProgressRing

**File:** `src/components/profile/ProgressRing.tsx`

Circular progress indicator with animated fill.

#### 14. RoleBadge

**File:** `src/components/profile/RoleBadge.tsx`

Visual badge showing user role with color coding.

#### 15. EditableField

**File:** `src/components/profile/EditableField.tsx`

Text field with inline editing, auto-save, and validation.

---

## Screen Specifications

### Screen 1: ProfileScreen (Main Profile View)

**File:** `src/screens/ProfileScreen.tsx`
**Route:** `app/(drawer)/profile.tsx`
**Status:** EXISTS - Needs enhancement

#### Current Features
- Basic avatar (text initials)
- Name and role display
- Level badge
- XP, tickets, achievement count
- Quick actions (View Achievements, Settings)

#### Enhancements Needed

**Add:**
1. ProfileCompletionCard component
2. LevelProgressBar component
3. AchievementCarousel component
4. ProfileStatsCard component (collapsed view)
5. Tap avatar to open AvatarPicker
6. Edit Profile button → navigate to EditProfileScreen
7. Pull-to-refresh sync

**Layout:**
```
┌─────────────────────────────┐
│ [← Back]        Profile     │
│                             │
│ ┌───────────────────────┐   │
│ │  [Avatar 120x120]     │   │ <- Tap to edit
│ │  [Level Badge 12]     │   │
│ └───────────────────────┘   │
│                             │
│ John Doe                    │
│ @johndoe • Parent           │
│ "Loving dad of 3"           │
│                             │
│ [Edit Profile]              │
│                             │
│ <ProfileCompletionCard />   │
│                             │
│ <LevelProgressBar />        │
│                             │
│ <ProfileStatsCard          │
│   timeRange="week"          │
│   collapsed={true} />       │
│                             │
│ <AchievementCarousel />     │
│                             │
│ QUICK ACTIONS               │
│ ┌───────┬───────┬───────┐   │
│ │⚙️ Set │🏆 Achi│👨‍👩‍👧 Fam│   │
│ └───────┴───────┴───────┘   │
│                             │
└─────────────────────────────┘
```

**Mode Differences:**

**Pro Mode:**
- Compact layout
- Muted colors
- No animations on load
- Stats-first hierarchy
- Small avatar (100x100)

**Play Mode:**
- Spacious layout
- Bright gradients
- Bounce animation on avatar
- Achievements-first hierarchy
- Large avatar (140x140)

---

### Screen 2: EditProfileScreen (Edit Personal Info)

**File:** `src/screens/EditProfileScreen.tsx`
**Route:** `app/(drawer)/edit-profile.tsx`
**Status:** DOES NOT EXIST - Must create

#### Purpose
Allow users to edit all personal information with auto-save and validation.

#### Features
- Avatar change (tap to open picker)
- Name field (required, 2-50 chars)
- Username field (unique, optional, alphanumeric)
- Bio field (multiline, 0-200 chars)
- Role selector (admin only can change others)
- Favorite color picker
- Mode toggle (Pro/Play)
- Theme selector (light/dark/system)
- Language selector (en/es/fr)
- Auto-save with debounce (3s)
- Unsaved changes warning
- Validation feedback

#### Layout
```
┌─────────────────────────────┐
│ ← Edit Profile      [Save]  │
│                             │
│ ┌───────────────────────┐   │
│ │  [Avatar 150x150]     │   │
│ │  [📷 Camera Icon]     │   │ <- Tap to change
│ └───────────────────────┘   │
│ "Tap to change avatar"      │
│                             │
│ ┌─────────────────────────┐ │
│ │ BASIC INFO              │ │
│ │                         │ │
│ │ Name *                  │ │
│ │ [John Doe________]      │ │
│ │                         │ │
│ │ Username                │ │
│ │ [@johndoe_______]       │ │
│ │                         │ │
│ │ Role                    │ │
│ │ [Parent ▼]              │ │
│ │                         │ │
│ │ Bio                     │ │
│ │ [Write about yourself   │ │
│ │  ...                    │ │
│ │  ...                  ] │ │
│ │ 45/200 characters       │ │
│ │                         │ │
│ │ Favorite Color          │ │
│ │ [🔵🔴🟢🟡🟣]             │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ PREFERENCES             │ │
│ │                         │ │
│ │ Mode                    │ │
│ │ ○ Pro   ● Play          │ │
│ │                         │ │
│ │ Theme                   │ │
│ │ [Light ▼]               │ │
│ │                         │ │
│ │ Language                │ │
│ │ [English ▼]             │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ NOTIFICATIONS           │ │
│ │                         │ │
│ │ Push Notifications      │ │
│ │ [Toggle ON]             │ │
│ │                         │ │
│ │ By Category:            │ │
│ │ Tasks      [ON]         │ │
│ │ Calendar   [ON]         │ │
│ │ Budget     [OFF]        │ │
│ │ Chat       [ON]         │ │
│ │ Health     [ON]         │ │
│ │                         │ │
│ │ Quiet Hours             │ │
│ │ [OFF] 10PM - 7AM        │ │
│ └─────────────────────────┘ │
│                             │
│ [Cancel] [Save Changes]     │
│                             │
└─────────────────────────────┘
```

**Validation Rules:**
- Name: Required, 2-50 chars, letters and spaces only
- Username: Optional, 3-20 chars, alphanumeric + underscore, unique
- Bio: Optional, 0-200 chars
- Color: Optional, hex color code

**Auto-Save:**
- Debounce input changes (3s delay)
- Show "Saving..." indicator
- Show "Saved ✓" confirmation
- Error handling with retry

---

### Screen 3: StatsScreen (Detailed Statistics)

**File:** `src/screens/StatsScreen.tsx` (or expand ProfileStatsCard to full screen)
**Route:** `app/(drawer)/profile/stats.tsx`
**Status:** DOES NOT EXIST - Must create

#### Purpose
Provide detailed analytics and visualizations of user progress.

#### Features
- Time range tabs (Week/Month/Year/All)
- XP breakdown chart (interactive)
- Category breakdown (pie chart)
- Streak tracker with history
- Leaderboard integration
- Personal records
- Comparison with family members
- Export data option

#### Layout
```
┌─────────────────────────────┐
│ ← My Statistics             │
│ [Week] [Month] [Year] [All] │
│                             │
│ ┌─────────────────────────┐ │
│ │ OVERVIEW                │ │
│ │ ┌─────────────────────┐ │ │
│ │ │   Level 12          │ │ │
│ │ │   ▓▓▓▓▓▓▓▓░░        │ │ │
│ │ │   850/1000 XP (85%) │ │ │
│ │ └─────────────────────┘ │ │
│ │                         │ │
│ │ 🔥 Streak: 15 days      │ │
│ │ 📊 Total XP: 12,450     │ │
│ │ 🎟️  Tickets: 2,340      │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ XP THIS WEEK            │ │
│ │                         │ │
│ │     300                 │ │
│ │     │  /\               │ │
│ │ 200 │ /  \  /\          │ │
│ │     │/    \/  \         │ │
│ │ 100 │          \___     │ │
│ │     └─────────────      │ │
│ │      M T W T F S S      │ │
│ │                         │ │
│ │ Total: 1,250 XP         │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ XP BREAKDOWN            │ │
│ │                         │ │
│ │     ╱───╲               │ │
│ │    ╱     ╲              │ │
│ │   │  65%  │ Missions    │ │
│ │   │  20%  │ Bonus       │ │
│ │   │  15%  │ Streak      │ │
│ │    ╲     ╱              │ │
│ │     ╲───╱               │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ FAMILY LEADERBOARD      │ │
│ │                         │ │
│ │ #1 👤 Mom      3,500 XP │ │
│ │ #2 👤 Dad      3,200 XP │ │
│ │ ...                     │ │
│ │ #5 👤 You      2,100 XP │ │ <- Highlight
│ │    (+2 from last week)  │ │
│ │                         │ │
│ │ You're 150 XP behind #4!│ │
│ └─────────────────────────┘ │
│                             │
│ [Export Data]               │
│                             │
└─────────────────────────────┘
```

---

### Screen 4: RoleManagementScreen (Admin Only)

**File:** `src/screens/RoleManagementScreen.tsx`
**Route:** `app/(drawer)/admin/role-management.tsx`
**Status:** DOES NOT EXIST - Must create

#### Purpose
Allow parent/admin to manage family member roles and permissions.

#### Features
- Family member list with current roles
- Role selector per member
- Permission matrix (PermissionMatrix component)
- Role templates (Parent, Child, Guardian, Helper, Guest)
- Custom permission overrides
- Time restrictions editor
- Spending limits
- Content filters
- Approval requirements
- Save confirmation

#### Layout
```
┌─────────────────────────────┐
│ ← Role Management           │
│                             │
│ FAMILY MEMBERS              │
│                             │
│ ┌─────────────────────────┐ │
│ │ 👤 Sarah (Age 10)       │ │
│ │ Current: Child          │ │
│ │ [Change Role ▼]         │ │
│ │                         │ │
│ │ PERMISSIONS             │ │
│ │ ☑ View Budget           │ │
│ │ ☐ Edit Budget           │ │
│ │ ☑ Create Missions       │ │
│ │ ☐ Delete Missions       │ │
│ │ ...                     │ │
│ │                         │ │
│ │ RESTRICTIONS            │ │
│ │ Spending Limit: 50/week │ │
│ │ Screen Time: 2h/day     │ │
│ │ Content Filter: Medium  │ │
│ │                         │ │
│ │ [Edit Restrictions]     │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ 👤 Mike (Age 15)        │ │
│ │ Current: Child          │ │
│ │ [Change Role ▼]         │ │
│ │ ...                     │ │
│ └─────────────────────────┘ │
│                             │
│ [Apply Template]            │
│ [Save All Changes]          │
│                             │
└─────────────────────────────┘
```

---

### Screen 5: FamilyMemberProfileScreen (View Other Member)

**File:** `src/screens/FamilyMemberProfileScreen.tsx`
**Route:** `app/(drawer)/family/member/[id].tsx`
**Status:** DOES NOT EXIST - Must create

#### Purpose
View another family member's profile (with appropriate privacy filters).

#### Features
- View avatar, name, role, bio
- View stats (if privacy allows)
- View achievements (if privacy allows)
- View activity feed (if privacy allows)
- Parent-specific: Edit permissions button
- Child-specific: Send kudos, compare stats

#### Layout
```
┌─────────────────────────────┐
│ ← Back                      │
│                             │
│ ┌───────────────────────┐   │
│ │  [Avatar 120x120]     │   │
│ │  [Level Badge 8]      │   │
│ └───────────────────────┘   │
│                             │
│ Sarah Johnson               │
│ @sarahj • Child (10 years)  │
│ "Loves reading and art!"    │
│                             │
│ [Manage Permissions] <- Parent only
│                             │
│ ┌─────────────────────────┐ │
│ │ STATS THIS MONTH        │ │
│ │ Level 8 • 850 XP        │ │
│ │ 🏆 12 Achievements       │ │
│ │ 🔥 5 Day Streak         │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ RECENT ACTIVITY         │ │
│ │ • Completed homework    │ │
│ │ • Earned "Helper" badge │ │
│ │ • Leveled up to 8       │ │
│ └─────────────────────────┘ │
│                             │
│ [Send Kudos] [Compare Stats]│
│                             │
└─────────────────────────────┘
```

---

## Gamification Mechanics

### Profile Completion System

#### Calculation Logic

```typescript
interface ProfileSection {
  id: string;
  weight: number; // percentage of total (must sum to 100)
  xpReward: number;
  checkComplete: (user: User) => boolean;
}

const PROFILE_SECTIONS: ProfileSection[] = [
  {
    id: 'avatar',
    weight: 25,
    xpReward: 50,
    checkComplete: (user) => !!user.avatar && user.avatar !== 'default',
  },
  {
    id: 'bio',
    weight: 15,
    xpReward: 30,
    checkComplete: (user) => !!user.bio && user.bio.length >= 10,
  },
  {
    id: 'preferences',
    weight: 20,
    xpReward: 20,
    checkComplete: (user) =>
      !!user.preferences.mode &&
      !!user.preferences.theme &&
      !!user.preferences.language,
  },
  {
    id: 'firstMission',
    weight: 40,
    xpReward: 100,
    checkComplete: (user) => user.stats.missionsCompleted > 0,
  },
];

function calculateProfileCompletion(user: User): ProfileCompletion {
  let totalPercentage = 0;
  const sections = {};

  PROFILE_SECTIONS.forEach(section => {
    const completed = section.checkComplete(user);
    if (completed) {
      totalPercentage += section.weight;
    }
    sections[section.id] = {
      completed,
      xpReward: section.xpReward,
    };
  });

  return {
    percentage: totalPercentage,
    sections,
  };
}
```

#### Rewards

| Section | Weight | XP Reward | Trigger |
|---------|--------|-----------|---------|
| Avatar | 25% | +50 XP | Set avatar (not default) |
| Bio | 15% | +30 XP | Write bio (min 10 chars) |
| Preferences | 20% | +20 XP | Set mode, theme, language |
| First Mission | 40% | +100 XP | Complete first mission |

**Milestone Reward:**
- 100% completion = "Profile Master" badge + AI Avatar unlock

---

### Level-Up System

#### XP Requirements

```typescript
// XP required for each level (exponential growth)
function getXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.1, level));
}

// Level 1: 100 XP
// Level 2: 110 XP
// Level 3: 121 XP
// Level 5: 146 XP
// Level 10: 236 XP
// Level 20: 613 XP
// Level 50: 10,835 XP
```

#### Level-Up Rewards

| Level | Reward | Description |
|-------|--------|-------------|
| Every level | +50 tickets | Currency reward |
| Level 5 | Avatar accessory | Unlock first accessory slot |
| Level 10 | Custom themes | Unlock theme customization |
| Level 15 | AI Avatar | Unlock AI avatar generation |
| Level 20 | Custom badges | Design custom family badges |
| Level 25 | Admin dashboard | Advanced analytics (parents) |
| Level 30 | Golden avatar frame | Prestige cosmetic |

#### Celebration Flow

1. **Trigger**: User gains XP that pushes them to next level
2. **Pre-celebration**: Queue LevelUpEvent in Redux
3. **Check context**: Is user in app? If not, queue for next login
4. **Show modal**: LevelUpModal with confetti (Play) or toast (Pro)
5. **Display rewards**: List all unlocked items/features
6. **Mark celebrated**: Set `celebrated: true` in Redux
7. **Optional share**: Prompt to share achievement

---

### Achievement System

#### Achievement Types

```typescript
interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: string;
  xpReward: number;
  condition: UnlockCondition;
  unlockedAt?: string;
  progress?: number; // 0-100
}

type UnlockCondition =
  | { type: 'missions_completed'; count: number }
  | { type: 'streak_days'; count: number }
  | { type: 'level_reached'; level: number }
  | { type: 'xp_earned'; amount: number }
  | { type: 'category_master'; category: string; count: number }
  | { type: 'family_rank'; rank: number }
  | { type: 'profile_complete'; percentage: number };
```

#### Achievement Categories

1. **Helper** - Mission-related achievements
   - "First Steps" - Complete first mission (common, +10 XP)
   - "Team Player" - Complete 10 missions (rare, +50 XP)
   - "Super Helper" - Complete 100 missions (epic, +200 XP)
   - "Mission Master" - Complete 500 missions (legendary, +500 XP)

2. **Streaker** - Streak achievements
   - "Getting Started" - 3 day streak (common, +20 XP)
   - "Week Warrior" - 7 day streak (rare, +50 XP)
   - "Month Master" - 30 day streak (epic, +150 XP)
   - "Year Legend" - 365 day streak (legendary, +1000 XP)

3. **Achiever** - Level/XP achievements
   - "Newbie" - Reach level 5 (common, +25 XP)
   - "Rising Star" - Reach level 10 (rare, +75 XP)
   - "Expert" - Reach level 25 (epic, +250 XP)
   - "Legend" - Reach level 50 (legendary, +750 XP)

4. **Social** - Family interaction achievements
   - "Teammate" - Send 10 kudos (common, +15 XP)
   - "Encourager" - Send 50 kudos (rare, +60 XP)
   - "Top Contributor" - Rank #1 in family (epic, +200 XP)

5. **Profile** - Profile-related achievements
   - "Profile Master" - 100% profile complete (rare, +100 XP)
   - "Avatar Collector" - Change avatar 10 times (common, +30 XP)
   - "Style Icon" - Unlock all avatar accessories (epic, +300 XP)

#### Unlock Notifications

When achievement is unlocked:
1. Show toast notification (non-intrusive)
2. Add to "Recent Unlocks" section
3. Play sound effect (if enabled)
4. Haptic feedback
5. Update achievement carousel
6. Award XP
7. Check for cascading unlocks

---

### Avatar Evolution System (Phase 4)

#### Evolution Triggers

| Trigger | Evolution | Example |
|---------|-----------|---------|
| Level 5 | Unlock accessories slot | Can add hat |
| Level 10 | Unlock second slot | Can add glasses + hat |
| Level 15 | Background effects | Glowing aura |
| Level 20 | Animated effects | Sparkles, confetti |
| Level 25 | Custom frames | Golden frame |
| 7-day streak | Fire badge | 🔥 badge on avatar |
| 30-day streak | Fire gets bigger | 🔥🔥🔥 |
| Complete "Helper" category | Helper badge | Special helper icon |
| Rank #1 in family | Crown | 👑 on avatar |

#### Accessory System

```typescript
interface AvatarAccessory {
  id: string;
  name: string;
  type: 'hat' | 'glasses' | 'background' | 'effect' | 'frame' | 'badge';
  assetUrl: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockCondition: UnlockCondition;
  isUnlocked: boolean;
  equippedAt?: string;
  category?: string;
}

// Example accessories
const ACCESSORIES: AvatarAccessory[] = [
  {
    id: 'hat_superhero',
    name: 'Superhero Cape',
    type: 'hat',
    rarity: 'epic',
    unlockCondition: { type: 'level_reached', level: 10 },
    isUnlocked: false,
  },
  {
    id: 'glasses_cool',
    name: 'Cool Sunglasses',
    type: 'glasses',
    rarity: 'rare',
    unlockCondition: { type: 'streak_days', count: 7 },
    isUnlocked: false,
  },
  // ... more accessories
];
```

#### AI Avatar Generation (Phase 4)

**Flow:**
1. User taps "Generate AI Avatar" in AvatarPicker
2. Shows prompt builder with options:
   - Style: (Realistic, Cartoon, Anime, Pixel Art)
   - Character: (Super hero, Scientist, Artist, Athlete)
   - Colors: (Blue, Red, Green, Purple, Rainbow)
   - Extras: (Glasses, Hat, Pet, Background)
3. User selects options or types custom prompt
4. API call to AI avatar service (DALL-E, Midjourney, Stable Diffusion)
5. Show loading state (15-30s)
6. Preview generated avatar
7. Option to regenerate or save
8. Save to user profile

**Considerations:**
- Cost per generation (rate limit users)
- Content moderation (filter inappropriate results)
- Storage (compress and store avatar images)
- Fallback (if API fails, suggest presets)

---

## Pro vs Play Mode Guidelines

### Visual Design Systems

#### Pro Mode - Efficiency First

**Color Palette:**
```typescript
const PRO_COLORS = {
  primary: '#3B82F6',        // Trust Blue
  secondary: '#6B7280',      // Neutral Gray
  success: '#10B981',        // Muted Green
  warning: '#F59E0B',        // Amber Alert
  error: '#EF4444',          // Red Error
  background: '#F9FAFB',     // Light Gray
  surface: '#FFFFFF',        // White
  textPrimary: '#1F2937',    // Dark Gray
  textSecondary: '#6B7280',  // Mid Gray
  border: '#E5E7EB',         // Light Border

  // Chart colors
  chart1: '#3B82F6',
  chart2: '#10B981',
  chart3: '#F59E0B',
};
```

**Typography:**
```typescript
const PRO_TYPOGRAPHY = {
  headings: {
    fontFamily: 'System',
    fontWeight: '600',
    fontSize: { h1: 24, h2: 20, h3: 18, h4: 16 },
    lineHeight: 1.4,
    letterSpacing: 0,
  },
  body: {
    fontFamily: 'System',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 1.4,
  },
  numbers: {
    fontFamily: 'System',
    fontVariant: 'tabular-nums', // Monospace for alignment
  },
};
```

**Spacing:**
```typescript
const PRO_SPACING = {
  compact: true,
  cardPadding: 16,
  sectionSpacing: 12,
  elementSpacing: 8,
};
```

**Animations:**
```typescript
const PRO_ANIMATIONS = {
  duration: 150, // ms
  easing: 'ease-out',
  types: ['fade', 'slide'], // Minimal
  haptics: 'light',
  sounds: false,
};
```

**Components:**
- Compact cards with subtle borders
- Small icons (20px)
- Minimal shadows
- Flat design
- Dense information layout
- Table views preferred
- No decorative elements

---

#### Play Mode - Joyful & Energetic

**Color Palette:**
```typescript
const PLAY_COLORS = {
  primary: '#8B5CF6',        // Vibrant Purple
  secondary: '#EC4899',      // Hot Pink
  success: '#10B981',        // Bright Green
  warning: '#FBBF24',        // Sunny Yellow
  error: '#F87171',          // Soft Red
  background: 'linear-gradient(180deg, #F3F4F6 0%, #E0E7FF 100%)',
  surface: '#FFFFFF',        // White with gradient overlay
  textPrimary: '#1F2937',    // Dark
  textSecondary: '#6B7280',  // Mid
  border: '#C7D2FE',         // Purple tint

  // Accent colors (generous use)
  xp: '#3B82F6',             // Blue
  tickets: '#FBBF24',        // Gold
  streak: '#EF4444',         // Fire Red
  achievements: '#8B5CF6',   // Purple

  // Gradients
  cardGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  buttonGradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
};
```

**Typography:**
```typescript
const PLAY_TYPOGRAPHY = {
  headings: {
    fontFamily: 'Rounded', // Or Comic Sans MS
    fontWeight: '700',
    fontSize: { h1: 28, h2: 24, h3: 20, h4: 18 },
    lineHeight: 1.6,
    letterSpacing: 0.5,
  },
  body: {
    fontFamily: 'System',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 1.6,
  },
  numbers: {
    fontFamily: 'System',
    fontSize: 18, // Larger
  },
};
```

**Spacing:**
```typescript
const PLAY_SPACING = {
  compact: false,
  cardPadding: 20,
  sectionSpacing: 20,
  elementSpacing: 16,
};
```

**Animations:**
```typescript
const PLAY_ANIMATIONS = {
  duration: 300-500, // ms
  easing: 'bounce', 'spring',
  types: ['confetti', 'scale', 'bounce', 'rotate', 'shimmer'],
  haptics: 'medium-heavy',
  sounds: true,
  particles: true, // Confetti, sparkles
};
```

**Components:**
- Spacious cards with gradients
- Large icons (28-32px)
- Drop shadows
- Rounded corners (16px+)
- Playful illustrations
- Grid layouts with large touch targets
- Decorative elements (stars, confetti, badges)

---

### Mode-Specific Behaviors

#### Profile Screen

**Pro Mode:**
- Stats first (XP, level, tickets prominent)
- Compact achievement list
- No animations on load
- Quick actions at bottom
- Dense information

**Play Mode:**
- Avatar first (large, animated)
- Achievement carousel prominent
- Bounce animation on load
- Confetti on achievement unlock
- Spacious, scrollable

#### Edit Profile Screen

**Pro Mode:**
- Form-focused layout
- Inline validation
- Auto-save (silent)
- Simple toggles
- Minimal spacing

**Play Mode:**
- Visual previews
- Animated feedback
- Save button with confetti
- Colorful toggles with icons
- Generous spacing

#### Stats Screen

**Pro Mode:**
- Table view option
- Dense charts
- Export data button
- Multiple metrics visible
- No animations

**Play Mode:**
- Large animated charts
- Highlight personal records
- Animated rank changes
- Celebrate milestones
- Swipeable cards

---

### Mode Toggle Implementation

```typescript
// ThemeContext.tsx
interface ThemeContextType {
  mode: 'pro' | 'play';
  colors: typeof PRO_COLORS | typeof PLAY_COLORS;
  typography: typeof PRO_TYPOGRAPHY | typeof PLAY_TYPOGRAPHY;
  spacing: typeof PRO_SPACING | typeof PLAY_SPACING;
  animations: typeof PRO_ANIMATIONS | typeof PLAY_ANIMATIONS;
  toggleMode: () => void;
}

// Usage in components
const { mode, colors, animations } = useTheme();

<View style={[
  styles.card,
  {
    backgroundColor: colors.surface,
    padding: mode === 'play' ? 20 : 16,
    borderRadius: mode === 'play' ? 16 : 8,
  }
]}>
  <Animated.View
    entering={
      mode === 'play'
        ? FadeInUp.duration(300).springify()
        : FadeIn.duration(150)
    }
  >
    {/* Content */}
  </Animated.View>
</View>
```

---

## Testing Strategy

### Unit Tests

**Coverage Target:** 80% for business logic

#### Test Files to Create

1. `profileCompletionService.test.ts`
   - Test completion calculation
   - Test section checks
   - Test XP rewards

2. `avatarService.test.ts`
   - Test image upload
   - Test cropping
   - Test preset selection
   - Mock external APIs

3. `permissionService.test.ts`
   - Test role permissions
   - Test custom overrides
   - Test time restrictions
   - Test content filtering

4. `authSlice.test.ts`
   - Test profile updates
   - Test completion calculation
   - Test state mutations

5. `gamificationSlice.test.ts`
   - Test level-up logic
   - Test achievement unlocks
   - Test badge awarding

### Integration Tests

**Coverage Target:** Key user flows

1. **Profile Creation Flow**
   ```
   Test: New user completes profile onboarding
   Steps:
     1. Create account
     2. Navigate to profile
     3. Select avatar
     4. Enter name and bio
     5. Set preferences
     6. Verify profile completion
     7. Verify XP awarded
   ```

2. **Profile Edit Flow**
   ```
   Test: User edits profile and sees changes
   Steps:
     1. Navigate to EditProfile
     2. Change avatar
     3. Update bio
     4. Save changes
     5. Navigate back to ProfileScreen
     6. Verify changes visible
     7. Verify auto-save worked
   ```

3. **Level-Up Flow**
   ```
   Test: User levels up and sees celebration
   Steps:
     1. Complete mission (gain XP)
     2. Verify level increased
     3. See LevelUpModal
     4. Verify rewards awarded
     5. Dismiss modal
     6. Verify profile updated
   ```

4. **Permission Change Flow**
   ```
   Test: Parent changes child permissions
   Steps:
     1. Login as parent
     2. Navigate to RoleManagement
     3. Select child
     4. Toggle permission
     5. Save changes
     6. Logout
     7. Login as child
     8. Verify permission applied
   ```

### E2E Tests (Detox)

**Coverage Target:** Critical paths

1. `profile.e2e.ts`
   ```typescript
   describe('Profile Feature', () => {
     it('should complete profile onboarding', async () => {
       await device.launchApp({ newInstance: true });
       // ... test steps
     });

     it('should edit profile successfully', async () => {
       // ... test steps
     });

     it('should upload avatar from gallery', async () => {
       // ... test steps
     });

     it('should level up and show celebration', async () => {
       // ... test steps
     });
   });
   ```

### Accessibility Tests

1. **Screen Reader Compatibility**
   - All interactive elements have labels
   - Semantic HTML/native elements
   - Focus management

2. **Color Contrast**
   - Text meets WCAG AA standards (4.5:1 ratio)
   - Icons distinguishable without color

3. **Touch Targets**
   - Minimum 44x44px touch targets
   - Adequate spacing between tappable elements

4. **Keyboard Navigation**
   - All features accessible via keyboard
   - Logical tab order

### Performance Tests

1. **Profile Load Time**
   - Target: <500ms for ProfileScreen initial render
   - Measure: Time to interactive

2. **Image Upload Time**
   - Target: <3s for image compression and upload
   - Measure: From selection to saved

3. **Animation Performance**
   - Target: 60 FPS for all animations
   - Measure: Frame drops during transitions

4. **List Scrolling**
   - Target: Smooth 60 FPS scroll
   - Test: Achievement grid, family member list

---

## Metrics & Success Criteria

### Phase 1 Success Metrics

**Profile Completion:**
- ✅ 80% of users reach 100% profile completion within 7 days
- ✅ Average time to 100% completion: <5 minutes
- ✅ 70% of users set custom avatar (not default)

**Engagement:**
- ✅ 50% of users visit profile screen daily
- ✅ Average 1.5 profile edits per week
- ✅ 95% level-up celebration engagement (don't dismiss immediately)

### Phase 2 Success Metrics

**Role Management:**
- ✅ 60% of parents configure child permissions within 14 days
- ✅ Average 2 permission changes per parent per month
- ✅ 90% of children understand their restrictions

**Stats Engagement:**
- ✅ 60% of users view stats screen weekly
- ✅ Average 3 stat screen visits per week
- ✅ 40% of users compare stats with family members

### Phase 3 Success Metrics

**Mode Adoption:**
- ✅ 70% of parents use Pro mode
- ✅ 80% of children use Play mode
- ✅ <5% mode switches after initial selection (good targeting)

**Advanced Features:**
- ✅ 50% of users view family member profiles weekly
- ✅ 40% of users customize notification preferences
- ✅ 30% of users complete onboarding tutorial

### Phase 4 Success Metrics (Optional)

**AI Avatar:**
- ✅ 40% of level 15+ users generate AI avatar
- ✅ Average 2 AI avatar generations per user
- ✅ 80% satisfaction with AI avatar quality

**Delighters:**
- ✅ 20% of users export/share profile card
- ✅ 10% of users view profile timeline monthly
- ✅ 30% of users unlock all accessories in first 3 months

### Overall Success KPIs

1. **Profile Completion Rate:** 80% (within 7 days)
2. **Avatar Change Frequency:** 1.5 changes/month
3. **Time to First Complete:** <5 minutes
4. **Achievement View Rate:** 60% weekly
5. **Stats Screen Engagement:** 3 visits/week
6. **Permission Changes (Parents):** 2 changes/month
7. **Profile Edit Frequency:** 1 edit/week
8. **Level-Up Celebration Engagement:** 95%
9. **Bio Completion Rate:** 50% (within 14 days)
10. **Family Profile Views:** 5 views/week

### Analytics Implementation

**Events to Track:**

```typescript
// Profile events
analytics.track('profile_viewed', { userId, mode });
analytics.track('profile_edited', { userId, fields });
analytics.track('profile_completed', { userId, percentage, timeToComplete });

// Avatar events
analytics.track('avatar_picker_opened', { userId });
analytics.track('avatar_uploaded', { userId, source: 'camera' | 'gallery' });
analytics.track('avatar_preset_selected', { userId, presetId });
analytics.track('avatar_ai_generated', { userId, prompt });

// Gamification events
analytics.track('level_up', { userId, level, xp });
analytics.track('level_up_celebrated', { userId, level, dismissed });
analytics.track('achievement_unlocked', { userId, achievementId });
analytics.track('badge_earned', { userId, badgeId });

// Permission events
analytics.track('role_assigned', { adminId, memberId, role });
analytics.track('permission_toggled', { adminId, memberId, permission, enabled });

// Engagement events
analytics.track('stats_viewed', { userId, timeRange });
analytics.track('family_member_viewed', { userId, memberId });
analytics.track('mode_toggled', { userId, from, to });
```

---

## Risk Mitigation

### Technical Risks

**Risk #1: Avatar Upload Storage Costs**
- **Probability:** High
- **Impact:** Medium
- **Mitigation:**
  - Compress images before upload (max 500KB)
  - Use CDN with aggressive caching
  - Implement rate limiting (max 5 uploads/day)
  - Consider user tier limits (free vs premium)

**Risk #2: AI Avatar Generation Cost/Latency**
- **Probability:** High
- **Impact:** High
- **Mitigation:**
  - Use cost-effective API (Stable Diffusion vs DALL-E)
  - Cache generated avatars
  - Rate limit generations (1 per week for free users)
  - Show estimated wait time (15-30s)
  - Provide fallback presets if API fails

**Risk #3: Performance on Low-End Devices**
- **Probability:** Medium
- **Impact:** High
- **Mitigation:**
  - Test on Android 5+ and iOS 12+ devices
  - Lazy load charts and heavy components
  - Optimize images (WebP format)
  - Reduce animations on low-end devices (detect with Device Info)
  - Provide "Data Saver" mode

**Risk #4: Offline Sync Conflicts**
- **Probability:** Medium
- **Impact:** Medium
- **Mitigation:**
  - Implement conflict resolution strategy (last-write-wins for profile)
  - Show "Syncing..." indicator
  - Warn users before overwriting offline changes
  - Queue permission changes (don't apply offline)

### UX Risks

**Risk #1: Mode Confusion (Pro/Play)**
- **Probability:** Medium
- **Impact:** Medium
- **Mitigation:**
  - Clear onboarding explanation with visual examples
  - Preview mode before switching
  - Allow easy mode change in settings
  - Default based on age (auto-select for children)

**Risk #2: Privacy Concerns**
- **Probability:** Medium
- **Impact:** High
- **Mitigation:**
  - Prominent privacy controls
  - Clear explanations of data visibility
  - Parental approval for child profile changes
  - COPPA/GDPR compliance review
  - Audit log for permission changes

**Risk #3: Over-Gamification**
- **Probability:** Low
- **Impact:** Medium
- **Mitigation:**
  - Allow users to disable celebrations
  - Provide Pro mode for minimal gamification
  - Don't force users to complete profile for basic app access
  - Balance XP rewards (not too generous)

**Risk #4: Permission Complexity**
- **Probability:** High
- **Impact:** Medium
- **Mitigation:**
  - Provide role templates (simple presets)
  - Use progressive disclosure (advanced settings hidden)
  - Clear help text and examples
  - Video tutorial for parents
  - Default to safe permissions for children

### Business Risks

**Risk #1: Low Profile Completion Rate**
- **Probability:** Medium
- **Impact:** High
- **Mitigation:**
  - Aggressive onboarding prompts
  - XP rewards for completion
  - Gamification (progress bar, achievements)
  - Block certain features until profile complete (soft gate)
  - A/B test incentives

**Risk #2: Mode Abandonment**
- **Probability:** Medium
- **Impact:** Medium
- **Mitigation:**
  - Allow mode switching anytime
  - Collect feedback on why users switch
  - Iterate on mode designs based on usage data
  - Consider hybrid mode (blend of Pro/Play)

**Risk #3: Feature Bloat**
- **Probability:** High
- **Impact:** Medium
- **Mitigation:**
  - Prioritize MVP features (Phase 1-2)
  - Make Phase 4 optional based on Phase 3 success
  - User research to validate feature demand
  - Progressive rollout (beta test Phase 3+)

---

## Appendix: File Structure

### New Files to Create

```
mobile/
├── src/
│   ├── components/
│   │   └── profile/
│   │       ├── ProfileCompletionCard.tsx
│   │       ├── AvatarPicker.tsx
│   │       ├── LevelProgressBar.tsx
│   │       ├── LevelUpModal.tsx
│   │       ├── AchievementCarousel.tsx
│   │       ├── AchievementShowcase.tsx
│   │       ├── ProfileStatsCard.tsx
│   │       ├── PermissionMatrix.tsx
│   │       ├── BadgeDisplay.tsx
│   │       ├── ModeToggle.tsx
│   │       ├── ProfileOnboardingTutorial.tsx
│   │       ├── StatCard.tsx
│   │       ├── ProgressRing.tsx
│   │       ├── RoleBadge.tsx
│   │       ├── EditableField.tsx
│   │       └── PrivacySettings.tsx
│   │
│   ├── screens/
│   │   ├── EditProfileScreen.tsx          [NEW]
│   │   ├── StatsScreen.tsx                [NEW]
│   │   ├── RoleManagementScreen.tsx       [NEW]
│   │   └── FamilyMemberProfileScreen.tsx  [NEW]
│   │
│   ├── services/
│   │   ├── avatarService.ts               [NEW]
│   │   ├── permissionService.ts           [NEW]
│   │   ├── profileCompletionService.ts    [NEW]
│   │   └── aiAvatarService.ts             [NEW - Phase 4]
│   │
│   ├── types/
│   │   ├── avatar.ts                      [NEW]
│   │   └── permissions.ts                 [NEW]
│   │
│   ├── config/
│   │   └── themes/
│   │       ├── proTheme.ts                [NEW]
│   │       └── playTheme.ts               [NEW]
│   │
│   └── hooks/
│       └── useProfileCompletion.ts        [NEW]
│
├── app/
│   └── (drawer)/
│       ├── edit-profile.tsx               [NEW]
│       ├── profile/
│       │   └── stats.tsx                  [NEW]
│       ├── admin/
│       │   └── role-management.tsx        [NEW]
│       └── family/
│           └── member/
│               └── [id].tsx               [NEW]
│
└── __tests__/
    ├── services/
    │   ├── avatarService.test.ts          [NEW]
    │   ├── permissionService.test.ts      [NEW]
    │   └── profileCompletionService.test.ts [NEW]
    │
    ├── components/
    │   └── profile/
    │       ├── ProfileCompletionCard.test.tsx [NEW]
    │       ├── AvatarPicker.test.tsx          [NEW]
    │       └── LevelUpModal.test.tsx          [NEW]
    │
    └── e2e/
        └── profile.e2e.ts                 [NEW]
```

### Existing Files to Modify

```
mobile/
├── src/
│   ├── screens/
│   │   ├── ProfileScreen.tsx              [ENHANCE]
│   │   ├── UserProfileScreen.tsx          [ENHANCE]
│   │   ├── SettingsScreen.tsx             [ENHANCE]
│   │   └── HouseholdSettingsScreen.tsx    [ENHANCE]
│   │
│   ├── features/
│   │   ├── auth/store/authSlice.ts        [EXTEND]
│   │   ├── family/store/familySlice.ts    [EXTEND]
│   │   ├── gamification/store/gamificationSlice.ts [EXTEND]
│   │   └── settings/screens/
│   │       └── ParentalControlSettingsScreen.tsx [EXTEND]
│   │
│   ├── types/
│   │   ├── api/auth.ts                    [EXTEND]
│   │   ├── family.ts                      [EXTEND]
│   │   └── achievement.ts                 [EXTEND]
│   │
│   └── contexts/
│       └── ThemeContext.tsx               [EXTEND]
│
└── app/
    └── (drawer)/
        └── profile.tsx                    [UPDATE ROUTE]
```

---

## Next Steps

### Immediate Actions (Before Implementation)

1. **Design Review**
   - Review wireframes with design team
   - Create high-fidelity mockups for key screens
   - Design Pro vs Play mode visual systems
   - Create icon set for profile features

2. **Technical Setup**
   - Set up image upload infrastructure (S3/Cloudinary)
   - Configure CDN for avatar storage
   - Set up analytics events
   - Prepare staging environment

3. **Dependency Check**
   - Verify `expo-image-picker` is installed
   - Install `react-native-image-crop-picker` if needed
   - Install charting library (e.g., `react-native-chart-kit` or `victory-native`)
   - Install confetti animation library (e.g., `react-native-confetti-cannon`)

4. **Team Alignment**
   - Review plan with product team
   - Align on priorities (confirm Phase 1-2, optional Phase 3-4)
   - Assign tasks to team members
   - Set sprint goals

### Implementation Start

**Ready to begin Phase 1: Quick Wins + Core Functionality**

Estimated timeline:
- Phase 1: 2 weeks (35 story points)
- Phase 2: 2 weeks (42 story points)
- Phase 3: 2 weeks (38 story points)
- Phase 4 (optional): 2 weeks (55 story points)

**Total: 6-8 weeks to full profile feature completion**

---

## Conclusion

This plan provides a comprehensive roadmap for implementing the Profile/Perfil Familiar feature in NestQuest. The phased approach allows for:

1. **Quick Wins** - Immediate engagement improvements (9 hours)
2. **Core Functionality** - Essential profile features (Phase 1-2)
3. **Polish & Differentiation** - Pro/Play modes and advanced features (Phase 3)
4. **Delighters** - AI avatar and optional enhancements (Phase 4)

Success will be measured through:
- 80% profile completion rate
- High engagement metrics (stats views, edits, celebrations)
- Strong differentiation between Pro (parent) and Play (child) modes
- Positive user feedback and satisfaction scores

The profile feature will serve as the identity hub for each family member, driving engagement through gamification while providing efficiency for parents and fun for children.

**Let's build an amazing profile experience! 🚀**
