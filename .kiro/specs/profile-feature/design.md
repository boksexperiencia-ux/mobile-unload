# Profile Feature Design Document

## Overview

The Profile Feature is a comprehensive identity and progress tracking system for NestQuest family members. It combines user profile management, gamification mechanics, achievement tracking, and permission controls into a cohesive experience. The feature supports two distinct UI modes (Pro and Play) to serve different user personas effectively.

**Key Design Principles:**
1. **Progressive Disclosure**: Show essential information first, advanced features on demand
2. **Gamification-First**: Make progress visible and rewarding through XP, levels, and achievements
3. **Dual Persona Support**: Serve both efficiency-focused parents (Pro) and engagement-focused children (Play)
4. **Offline-First**: All profile viewing and editing works offline with background sync
5. **Accessibility by Default**: WCAG AA compliance built into all components

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Presentation Layer                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Screens    │  │  Components  │  │    Hooks     │      │
│  │ - Profile    │  │ - Completion │  │ - Profile    │      │
│  │ - EditProfile│  │ - Avatar     │  │   Completion │      │
│  │ - Stats      │  │ - Level      │  │ - LevelUp    │      │
│  │ - RoleMgmt   │  │ - Achievement│  │   Detection  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                        Business Logic Layer                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Services   │  │  Redux Store │  │   Utilities  │      │
│  │ - Avatar     │  │ - Auth       │  │ - Validation │      │
│  │ - Permission │  │ - Gamif.     │  │ - Formatting │      │
│  │ - Profile    │  │ - Family     │  │ - Calculation│      │
│  │   Completion │  │              │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                        Data Layer                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   API Client │  │ Redux Persist│  │  Mock Data   │      │
│  │ - REST       │  │ - AsyncStore │  │ - Scenarios  │      │
│  │ - GraphQL    │  │ - Encryption │  │ - Fixtures   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Component Hierarchy

```
ProfileScreen
├── ProfileCompletionCard
│   └── ProgressRing
├── LevelProgressBar
├── StatCard (x3: XP, Tickets, Streak)
├── AchievementCarousel
│   └── BadgeDisplay (x6)
├── StreakWidget
├── ProfileMilestonesBanner
└── AvatarEvolutionTimeline

EditProfileScreen
├── AvatarPicker
│   ├── Photo Tab (Camera/Gallery)
│   ├── Presets Tab (Grid)
│   └── AI Tab (Prompt Builder)
├── EditableField (x5)
├── ModeToggle
├── GranularNotificationSettings
└── PrivacySettings

StatsScreen
├── ProfileStatsCard
│   ├── Time Range Tabs
│   ├── XP Chart (Line/Bar)
│   ├── Category Breakdown (Pie)
│   └── Leaderboard Widget
└── StreakWidget

RoleManagementScreen
├── FamilyMemberList
└── PermissionMatrix
    └── RoleBadge (per member)

FamilyMemberProfileScreen
├── Avatar + Bio
├── StatCard (x3)
├── AchievementCarousel
└── Activity Feed
```

## Components and Interfaces

### Core Components

#### 1. ProfileCompletionCard

**Purpose:** Display profile completion progress with actionable checklist

**Props:**
```typescript
interface ProfileCompletionCardProps {
  userId: string;
  completion: ProfileCompletion;
  onActionPress: (section: string) => void;
  mode?: 'pro' | 'play';
}

interface ProfileCompletion {
  percentage: number;
  sections: {
    [key: string]: {
      completed: boolean;
      xpReward: number;
    };
  };
}
```

**State Management:**
- Reads from: `authSlice.profileCompletion`
- Dispatches: None (read-only)
- Local state: `isExpanded` (boolean)

**Behavior:**
- Calculates completion on mount using `profileCompletionService`
- Animates progress ring when percentage changes
- Collapses when 100% complete
- Shows celebration confetti at 100% (Play mode only)

#### 2. AvatarPicker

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

interface Avatar {
  id: string;
  userId: string;
  type: 'upload' | 'preset' | 'ai';
  url: string;
  presetId?: string;
  aiPrompt?: string;
  accessories?: AvatarAccessory[];
  createdAt: string;
}
```

**State Management:**
- Reads from: `authSlice.user.avatar`, `gamificationSlice.avatarEvolution`
- Dispatches: `updateAvatar(avatar)`
- Local state: `activeTab`, `selectedPreset`, `cropData`, `isUploading`

**Behavior:**
- Photo tab: Uses `expo-image-picker` for camera/gallery access
- Cropping: Uses `react-native-image-crop-picker` for circular crop
- Upload: Compresses to max 500KB, uploads via `avatarService`
- Presets: Filters by unlock level, shows locked with level requirement
- AI tab: Integrates with `aiAvatarService` (Phase 4)

#### 3. LevelProgressBar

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

**State Management:**
- Reads from: `authSlice.user.level`, `authSlice.user.xp`
- Dispatches: None (read-only)
- Local state: `animatedWidth` (Animated.Value)

**Behavior:**
- Animates fill on XP gain using `Animated.timing`
- Shows "Almost there!" message at 80%+
- Tap to navigate to StatsScreen
- Displays level badge with current level number

#### 4. LevelUpModal

**Purpose:** Celebration modal when user levels up

**Props:**
```typescript
interface LevelUpModalProps {
  isVisible: boolean;
  levelUpEvent: LevelUpEvent;
  onDismiss: () => void;
  mode?: 'pro' | 'play';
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
  celebrated: boolean;
}
```

**State Management:**
- Reads from: `gamificationSlice.levelUpQueue`
- Dispatches: `celebrateLevelUp(level)`
- Local state: `confettiActive` (boolean)

**Behavior:**
- Triggered by `useLevelUpDetection` hook
- Play mode: Full modal with confetti animation
- Pro mode: Minimal toast notification
- Auto-dismisses after 5 seconds or manual dismiss
- Haptic feedback on display
- Optional share to family chat

#### 5. ProfileStatsCard

**Purpose:** Visual stats display with charts and breakdowns

**Props:**
```typescript
interface ProfileStatsCardProps {
  userId: string;
  timeRange: 'week' | 'month' | 'year' | 'all';
  mode?: 'pro' | 'play';
}
```

**State Management:**
- Reads from: `gamificationSlice.userStats`, `gamificationSlice.xpHistory`
- Dispatches: None (read-only)
- Local state: `selectedTimeRange`, `chartData`

**Behavior:**
- Fetches XP history on mount and time range change
- Renders line chart using `react-native-chart-kit`
- Calculates category breakdown from XP sources
- Shows leaderboard position with rank change indicator
- Interactive tooltips on chart tap

### Services

#### 1. avatarService

**Responsibilities:**
- Upload avatar images to cloud storage
- Compress images before upload (max 500KB)
- Crop images to circular format
- Fetch preset avatar catalog
- Manage avatar accessories

**Key Methods:**
```typescript
class AvatarService {
  async uploadAvatar(userId: string, imageUri: string): Promise<Avatar>
  async getPresetAvatars(): Promise<PresetAvatar[]>
  async cropImage(imageUri: string, cropData: CropData): Promise<string>
  async equipAccessory(userId: string, accessoryId: string): Promise<Avatar>
  private async uploadToStorage(imageUri: string): Promise<string>
}
```

**Storage Strategy:**
- Cloud: AWS S3 or Cloudinary for uploaded avatars
- CDN: Aggressive caching for preset avatars
- Local: Cache downloaded avatars in AsyncStorage
- Compression: JPEG quality 80%, max dimension 512px

#### 2. permissionService

**Responsibilities:**
- Check user permissions for features
- Manage role-based access control (RBAC)
- Apply content filters based on age/role
- Enforce time restrictions
- Handle parent approval workflows

**Key Methods:**
```typescript
class PermissionService {
  hasPermission(userId: string, permission: Permission): boolean
  getUserPermissions(userId: string): Permission[]
  getRoleDefinition(role: string): Role
  async updateMemberRole(adminId: string, memberId: string, newRole: string): Promise<void>
  async setCustomPermissions(adminId: string, memberId: string, permissions: Permission[]): Promise<void>
  isFeatureAllowedNow(userId: string, feature: string): boolean
}
```

**Permission Model:**
```typescript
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
  spendingLimit?: number;
  screenTimeLimit?: number;
}
```

#### 3. profileCompletionService

**Responsibilities:**
- Calculate profile completion percentage
- Identify incomplete sections
- Award XP for completing sections
- Suggest next actions

**Key Methods:**
```typescript
class ProfileCompletionService {
  calculateCompletion(user: User): ProfileCompletion
  getIncompleteSections(user: User): ProfileSection[]
  async completeSection(userId: string, section: string): Promise<number>
  isSectionComplete(user: User, section: string): boolean
  getNextAction(user: User): ProfileAction
}
```

**Completion Logic:**
```typescript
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
```

### Hooks

#### 1. useProfileCompletion

**Purpose:** Calculate and track profile completion in real-time

**Implementation:**
```typescript
export function useProfileCompletion() {
  const user = useAppSelector(selectCurrentUser);
  const [completion, setCompletion] = useState<ProfileCompletion>({
    percentage: 0,
    sections: {},
  });

  useEffect(() => {
    if (user) {
      const calculated = profileCompletionService.calculateCompletion(user);
      setCompletion(calculated);
    }
  }, [user]);

  return completion;
}
```

#### 2. useLevelUpDetection (TO BE CREATED)

**Purpose:** Detect level-ups and trigger celebration modals

**Implementation:**
```typescript
export function useLevelUpDetection() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const levelUpQueue = useAppSelector(selectLevelUpQueue);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<LevelUpEvent | null>(null);
  const prevLevelRef = useRef(user?.level || 1);

  // Detect level change
  useEffect(() => {
    if (user && user.level > prevLevelRef.current) {
      const event: LevelUpEvent = {
        fromLevel: prevLevelRef.current,
        toLevel: user.level,
        xpGained: user.xp,
        rewards: calculateRewards(user.level),
        timestamp: new Date().toISOString(),
        celebrated: false,
      };
      
      dispatch(queueLevelUp(event));
      prevLevelRef.current = user.level;
    }
  }, [user?.level]);

  // Show modal for uncelebrated events
  useEffect(() => {
    const uncelebrated = levelUpQueue.find(e => !e.celebrated);
    if (uncelebrated && !isModalVisible) {
      setCurrentEvent(uncelebrated);
      setIsModalVisible(true);
    }
  }, [levelUpQueue, isModalVisible]);

  const handleDismiss = () => {
    if (currentEvent) {
      dispatch(celebrateLevelUp(currentEvent.toLevel));
    }
    setIsModalVisible(false);
    setCurrentEvent(null);
  };

  return {
    isModalVisible,
    currentEvent,
    handleDismiss,
  };
}
```

## Data Models

### User Model Extensions

```typescript
interface User {
  id: string;
  email: string;
  name: string;
  username?: string; // NEW
  avatar?: string;
  avatarType?: 'upload' | 'preset' | 'ai'; // NEW
  bio?: string; // NEW
  favoriteColor?: string; // NEW
  role: 'parent' | 'child' | 'guardian' | 'helper' | 'guest';
  familyId: string;
  level: number;
  xp: number;
  tickets: number;
  preferences: UserPreferences;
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
  notifications: NotificationPreferences;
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

### Redux State Structure

```typescript
// Auth Slice
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  profileCompletion: ProfileCompletion; // NEW
}

// Gamification Slice
interface GamificationState {
  userStats: { [userId: string]: UserStats };
  achievements: Achievement[];
  badges: Badge[];
  levelUpQueue: LevelUpEvent[]; // NEW
  recentUnlocks: UnlockEvent[]; // NEW
  leaderboard: LeaderboardEntry[];
  xpHistory: { [userId: string]: XPHistoryEntry[] }; // NEW
  avatarEvolution: { [userId: string]: AvatarEvolutionState };
  streaks: { [userId: string]: Streak };
  rewards: Reward[];
  loading: boolean;
  error: string | null;
}
```

## Error Handling

### Error Categories

1. **Network Errors**: API failures, timeouts
2. **Validation Errors**: Invalid input, constraint violations
3. **Permission Errors**: Unauthorized access attempts
4. **Storage Errors**: Avatar upload failures, quota exceeded
5. **Sync Errors**: Offline/online conflict resolution

### Error Handling Strategy

```typescript
// Service-level error handling
class AvatarService {
  async uploadAvatar(userId: string, imageUri: string): Promise<Avatar> {
    try {
      // Validate image
      const validated = await this.validateImage(imageUri);
      if (!validated.success) {
        throw new ValidationError(validated.error);
      }

      // Compress
      const compressed = await this.compressImage(imageUri);
      
      // Upload
      const url = await this.uploadToStorage(compressed);
      
      // Save to backend
      const avatar = await api.post('/avatars', { userId, url, type: 'upload' });
      
      return avatar;
    } catch (error) {
      if (error instanceof NetworkError) {
        // Queue for retry
        await this.queueUpload(userId, imageUri);
        throw new Error('Upload queued. Will retry when online.');
      } else if (error instanceof ValidationError) {
        throw new Error(`Invalid image: ${error.message}`);
      } else {
        // Log to error tracking
        logger.error('Avatar upload failed', { userId, error });
        throw new Error('Upload failed. Please try again.');
      }
    }
  }
}

// Component-level error handling
function AvatarPicker({ userId, onSelect }: AvatarPickerProps) {
  const [error, setError] = useState<string | null>(null);
  
  const handleUpload = async (imageUri: string) => {
    try {
      setError(null);
      const avatar = await avatarService.uploadAvatar(userId, imageUri);
      onSelect(avatar);
    } catch (err) {
      setError(err.message);
      // Show error toast
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: err.message,
      });
    }
  };
  
  return (
    <View>
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}
      {/* ... */}
    </View>
  );
}
```

## Testing Strategy

### Unit Tests

**Services:**
- `avatarService.test.ts`: Test upload, compression, cropping
- `permissionService.test.ts`: Test permission checks, role definitions
- `profileCompletionService.test.ts`: Test completion calculation, XP awards

**Hooks:**
- `useProfileCompletion.test.ts`: Test calculation updates
- `useLevelUpDetection.test.ts`: Test level-up detection and modal triggering

**Utilities:**
- `validation.test.ts`: Test input validation rules
- `xpCalculation.test.ts`: Test XP formulas and level progression

### Component Tests

**Snapshot Tests:**
- All 25 profile components with different prop combinations
- Pro vs Play mode rendering differences
- Loading, error, and empty states

**Interaction Tests:**
- AvatarPicker: Tab switching, image selection, cropping
- ProfileCompletionCard: Action button presses, expansion
- LevelProgressBar: Tap to navigate, animation
- PermissionMatrix: Toggle permissions, apply templates

### Integration Tests

**User Flows:**
1. Complete profile onboarding (new user → 100% complete)
2. Edit profile and see changes reflected
3. Level up and see celebration modal
4. Switch between Pro/Play modes
5. Parent manages child permissions

**Test Implementation:**
```typescript
describe('Profile Completion Flow', () => {
  it('should guide new user to 100% completion', async () => {
    // 1. Start with new user (25% complete)
    const { getByText, getByTestId } = render(<ProfileScreen />);
    
    // 2. Verify completion card shows 25%
    expect(getByText('25%')).toBeTruthy();
    
    // 3. Tap "Add avatar" action
    fireEvent.press(getByText('Add avatar'));
    
    // 4. Select preset avatar
    fireEvent.press(getByTestId('preset-avatar-1'));
    fireEvent.press(getByText('Save'));
    
    // 5. Verify completion increased to 50%
    await waitFor(() => {
      expect(getByText('50%')).toBeTruthy();
    });
    
    // 6. Continue with bio, preferences, first mission
    // ...
    
    // 7. Verify 100% completion and celebration
    await waitFor(() => {
      expect(getByText('100%')).toBeTruthy();
      expect(getByText('Profile Master')).toBeTruthy(); // Achievement
    });
  });
});
```

## Performance Considerations

### Optimization Strategies

1. **Lazy Loading**: Load achievement images on demand
2. **Memoization**: Use `React.memo` for expensive components
3. **Virtualization**: Use `FlatList` for long achievement lists
4. **Image Optimization**: Compress avatars, use WebP format
5. **Debouncing**: Debounce auto-save in EditProfileScreen (3s)
6. **Caching**: Cache profile data in Redux Persist

### Performance Targets

- Profile screen initial render: <500ms
- Avatar upload: <3s (including compression)
- Animation frame rate: 60 FPS
- List scrolling: 60 FPS
- Memory usage: <100MB for profile feature

### Monitoring

```typescript
// Performance monitoring
import { PerformanceMonitor } from '@/services/performance';

function ProfileScreen() {
  useEffect(() => {
    const monitor = PerformanceMonitor.start('profile_screen_load');
    
    return () => {
      monitor.end();
      // Logs to analytics: profile_screen_load: 342ms
    };
  }, []);
  
  // ...
}
```

## Security Considerations

### Data Protection

1. **Avatar Storage**: Signed URLs with expiration, access control
2. **Profile Data**: Encrypted at rest in AsyncStorage
3. **API Tokens**: Secure token storage, automatic refresh
4. **Child Accounts**: COPPA compliance, parental consent required
5. **Privacy Settings**: Enforce visibility rules at API level

### Input Validation

```typescript
// Validation rules
const VALIDATION_RULES = {
  name: {
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    errorMessage: 'Name must be 2-50 characters, letters and spaces only',
  },
  username: {
    minLength: 3,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9_]+$/,
    errorMessage: 'Username must be 3-20 characters, alphanumeric and underscore only',
  },
  bio: {
    maxLength: 200,
    errorMessage: 'Bio must be 200 characters or less',
  },
};

// Validation function
function validateField(field: string, value: string): ValidationResult {
  const rule = VALIDATION_RULES[field];
  if (!rule) return { valid: true };
  
  if (rule.minLength && value.length < rule.minLength) {
    return { valid: false, error: rule.errorMessage };
  }
  
  if (rule.maxLength && value.length > rule.maxLength) {
    return { valid: false, error: rule.errorMessage };
  }
  
  if (rule.pattern && !rule.pattern.test(value)) {
    return { valid: false, error: rule.errorMessage };
  }
  
  return { valid: true };
}
```

## Accessibility Implementation

### WCAG AA Compliance

1. **Color Contrast**: Minimum 4.5:1 for text, 3:1 for UI components
2. **Touch Targets**: Minimum 44x44 pixels for all interactive elements
3. **Screen Reader**: Descriptive labels for all elements
4. **Keyboard Navigation**: Logical tab order, focus indicators
5. **Reduce Motion**: Respect system preference, disable animations

### Implementation Example

```typescript
function ProfileCompletionCard({ completion }: ProfileCompletionCardProps) {
  const { reduceMotion } = useAccessibility();
  
  return (
    <View
      accessible={true}
      accessibilityLabel={`Profile ${completion.percentage}% complete`}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: completion.percentage,
      }}
    >
      <ProgressRing
        percentage={completion.percentage}
        animated={!reduceMotion}
      />
      {/* ... */}
    </View>
  );
}
```

## Migration and Rollout Strategy

### Phase 1: Foundation (Week 1)
- Deploy mock data system
- Add dev menu for testing
- Complete ProfileScreen integration
- Complete EditProfileScreen integration

### Phase 2: Core Features (Week 2)
- Implement StatsScreen
- Add useLevelUpDetection hook
- Complete achievement system integration
- Add Pro/Play mode switching

### Phase 3: Advanced Features (Week 3)
- Implement FamilyMemberProfileScreen
- Complete RoleManagementScreen
- Add permission management
- Implement offline sync

### Phase 4: Testing & Polish (Week 4)
- Write unit tests (80% coverage)
- Write integration tests
- Perform accessibility audit
- Performance optimization
- Bug fixes and polish

### Rollout Strategy

1. **Internal Testing**: Week 1-2 with dev team
2. **Beta Testing**: Week 3 with 10 family groups
3. **Staged Rollout**: Week 4, 25% → 50% → 100% of users
4. **Monitoring**: Track success metrics, error rates
5. **Iteration**: Address feedback, fix issues

## Success Metrics

### Primary Metrics
- Profile completion rate: 80% within 7 days
- Avatar change frequency: 1.5 changes/month
- Time to first complete: <5 minutes
- Achievement view rate: 60% weekly
- Level-up celebration engagement: 95%

### Secondary Metrics
- Stats screen visits: 3 visits/week
- Permission changes (parents): 2 changes/month
- Profile edit frequency: 1 edit/week
- Mode switch rate: <5% (indicates good targeting)
- Family profile views: 5 views/week

### Technical Metrics
- Profile screen load time: <500ms
- Avatar upload success rate: >95%
- Crash-free rate: >99.5%
- API error rate: <1%
- Offline sync success rate: >98%
