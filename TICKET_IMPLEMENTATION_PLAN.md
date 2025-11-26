# Implementation Plan: Remaining Development Tickets

## Overview

This plan covers the implementation of all remaining incomplete tickets from DEVELOPMENT_TICKETS.csv. The work is organized into 4 phases based on dependencies and complexity.

**Total Estimated Time:** 12-15 days
**Tickets Covered:** 17 tickets (4 not started + 13 partial)

---

## Phase 1: Quick Wins (2 days)

### 1.1 TICKET-029: Complete i18n Translations (0.5 day)

**Task:** Add ~123 missing translation keys to Spanish and French mental load files.

**Files to modify:**
- `mobile/src/i18n/locales/es/mentalLoad.json` - Add metrics section translations
- `mobile/src/i18n/locales/fr/mentalLoad.json` - Add metrics section translations
- `mobile/src/i18n/config.ts` - Register `mentalLoad` namespace

**Missing sections:**
- `metrics.trendChart.*` (10 keys)
- `metrics.categoryBreakdown.*` (10 keys)
- `metrics.stressPoints.*` (18 keys)
- `metrics.delegation.*` (10 keys)
- `metrics.invisibleLabor.*` (21 keys)
- `metrics.weeklyComparison.*` (10 keys)
- `metrics.export.*` (21 keys)

---

### 1.2 TICKET-004: Add Meals to Bottom Navigation (0.5 day)

**Task:** Add Meals tab to bottom navigation alongside Mental Load, Delegate, and Daily Brief.

**Files to modify:**
- `mobile/src/config/featureFlags.ts` - Add `MEALS` feature flag
- `mobile/app/(drawer)/(tabs)/_layout.tsx` - Add Meals tab with icon
- `mobile/app/(drawer)/(tabs)/meals.tsx` - Create tab screen (redirect to meal planner)
- `mobile/src/i18n/locales/*/navigation.json` - Add meals tab translations

**Implementation:**
```typescript
// Add to _layout.tsx
const showMeals = useFeatureFlag(FeatureFlag.MEALS);

<Tabs.Screen
  name="meals"
  options={{
    title: t('navigation.tabs.meals'),
    headerTitle: t('navigation.headers.mealPlanner'),
    href: showMeals ? undefined : null,
    tabBarIcon: ({ color, focused }) => (
      <Ionicons name={focused ? 'restaurant' : 'restaurant-outline'} size={24} color={color} />
    ),
  }}
/>
```

---

### 1.3 TICKET-043: Redux DevTools Action Sanitization (0.5 day)

**Task:** Add action and state sanitizers to prevent sensitive data exposure in DevTools.

**File to modify:**
- `mobile/src/store/index.ts`

**Implementation:**
```typescript
const actionSanitizer = (action: any) => {
  if (action.type?.includes('auth/')) {
    return { ...action, payload: '<<SANITIZED>>' };
  }
  return action;
};

const stateSanitizer = (state: any) => ({
  ...state,
  auth: { ...state.auth, token: '<<SANITIZED>>', password: '<<SANITIZED>>' },
});

devTools: __DEV__ ? { actionSanitizer, stateSanitizer } : false,
```

---

### 1.4 TICKET-036: Integrate Sentry for Crash Reporting (0.5 day)

**Task:** Add Sentry SDK for production crash monitoring.

**Files to create/modify:**
- `mobile/package.json` - Add `@sentry/react-native`
- `mobile/src/services/analytics/sentryService.ts` - Create Sentry wrapper
- `mobile/app/_layout.tsx` - Initialize Sentry
- `mobile/.env.example` - Add `SENTRY_DSN` variable

**Implementation:**
```typescript
// sentryService.ts
import * as Sentry from '@sentry/react-native';

export const initSentry = () => {
  if (!__DEV__) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      tracesSampleRate: 0.2,
      enableAutoSessionTracking: true,
    });
  }
};

export const captureException = (error: Error, context?: Record<string, any>) => {
  Sentry.captureException(error, { extra: context });
};
```

---

## Phase 2: Core Features (5 days)

### 2.1 TICKET-017: Bill Autopilot System (3 days)

**Task:** Implement automated bill detection, scheduling, and payment reminders.

**Files to create:**
```
mobile/src/features/budget/services/
├── billAutopilotService.ts        # Main service
├── billPatternDetectionEngine.ts  # Pattern detection algorithm
└── billScheduler.ts               # Scheduling logic

mobile/src/features/budget/store/
└── billAutopilotSlice.ts          # Redux state

mobile/src/features/budget/components/BillAutopilot/
├── BillAutopilotDashboard.tsx     # Main dashboard
├── DetectedBillCard.tsx           # Bill display card
├── AutopaySetupModal.tsx          # Setup modal
└── BillCalendarView.tsx           # Calendar visualization

mobile/src/features/budget/screens/
└── BillAutopilotScreen.tsx        # Main screen

mobile/src/features/budget/types/
└── billAutopilot.ts               # Type definitions
```

**Core Algorithm (billPatternDetectionEngine.ts):**
```typescript
interface DetectedBill {
  id: string;
  merchantName: string;
  amount: number;
  frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
  nextDueDate: Date;
  confidence: number; // 0-100
  matchedTransactions: Transaction[];
  category: string;
  isAutopayEnabled: boolean;
}

// Detection criteria:
// 1. Same merchant (fuzzy match)
// 2. Similar amount (±5%)
// 3. Regular interval (±3 days variance)
// 4. Minimum 3 occurrences for confidence
```

**Redux Slice:**
```typescript
interface BillAutopilotState {
  detectedBills: DetectedBill[];
  autopaySettings: AutopaySettings[];
  upcomingPayments: UpcomingPayment[];
  paymentHistory: PaymentRecord[];
  isAnalyzing: boolean;
  lastAnalyzedAt: string | null;
  error: string | null;
}

// Actions:
// - analyzeTransactions(familyId)
// - enableAutopay(billId, settings)
// - disableAutopay(billId)
// - snoozeReminder(billId, days)
// - markAsPaid(billId)
```

---

### 2.2 TICKET-018: Meal Auto-Pilot Mode (2 days)

**Task:** Implement intelligent meal plan generation with minimal user input.

**Files to create:**
```
mobile/src/features/meals/services/
├── mealAutopilotService.ts        # Main service
└── mealPlanGenerationEngine.ts    # Generation algorithm

mobile/src/features/meals/store/
└── mealAutopilotSlice.ts          # Redux state

mobile/src/features/meals/components/MealAutopilot/
├── AutopilotDashboard.tsx         # Control center
├── GeneratedPlanPreview.tsx       # Preview component
├── PreferenceQuickSetup.tsx       # Preference configuration
└── AutopilotSettingsModal.tsx     # Settings

mobile/src/features/meals/screens/
└── MealAutopilotScreen.tsx        # Main screen
```

**Core Algorithm (mealPlanGenerationEngine.ts):**
```typescript
interface MealAutopilotConfig {
  familyId: string;
  weekStartDate: Date;
  preferences: {
    cuisineTypes: string[];
    dietaryRestrictions: string[];
    maxPrepTime: number;
    difficultyLevel: 'easy' | 'medium' | 'hard';
    budgetPerMeal: number;
  };
  constraints: {
    avoidRecentMeals: boolean; // Don't repeat within 2 weeks
    balanceNutrition: boolean;
    usePantryItems: boolean;
    respectRotationPresets: boolean;
  };
}

interface GeneratedMealPlan {
  id: string;
  weekStartDate: Date;
  meals: PlannedMeal[];
  nutritionSummary: NutritionSummary;
  estimatedCost: number;
  generatedGroceryList: GroceryItem[];
  confidenceScore: number;
}

// Generation steps:
// 1. Load user preferences & history
// 2. Filter recipe pool by constraints
// 3. Score recipes by match criteria
// 4. Apply rotation presets (Taco Tuesday, etc.)
// 5. Balance nutrition across week
// 6. Generate grocery list from selected recipes
// 7. Calculate estimated cost
```

---

## Phase 3: UI & Integration (3 days)

### 3.1 TICKET-042: User Feedback UI Components (1 day)

**Task:** Build React Native components for feedback collection.

**Files to create:**
```
mobile/src/components/feedback/
├── index.ts
├── RatingModal.tsx           # Star/NPS rating
├── FeedbackForm.tsx          # Full feedback form
├── SurveyRenderer.tsx        # Dynamic survey questions
├── QuickFeedbackSheet.tsx    # Bottom sheet for quick feedback
└── FeedbackPromptManager.tsx # Auto-prompt logic
```

**RatingModal.tsx:**
```typescript
interface RatingModalProps {
  visible: boolean;
  onClose: () => void;
  type: 'stars' | 'nps';
  title: string;
  onSubmit: (rating: number, comment?: string) => void;
}

// NPS: 0-10 scale with detractors/passives/promoters labels
// Stars: 1-5 with emoji indicators
```

**FeedbackForm.tsx:**
```typescript
interface FeedbackFormProps {
  visible: boolean;
  onClose: () => void;
  feedbackType?: FeedbackType;
  onSubmit: (feedback: FeedbackSubmission) => void;
}

// Form fields:
// - Type selector (bug, feature, rating, general)
// - Title input
// - Description textarea
// - Category picker
// - Priority selector (for bugs)
// - Screenshot attachment option
```

---

### 3.2 TICKET-016: Chat @Mentions System (1.5 days)

**Task:** Add @mention functionality to family chat.

**Files to modify/create:**
```
mobile/src/features/chat/types/chat.ts              # Extend Message type
mobile/src/features/chat/utils/mentionParser.ts     # NEW: Parsing logic
mobile/src/features/chat/components/ChatRoom/
├── MessageInput.tsx                                 # Add autocomplete
├── MessageItem.tsx                                  # Add mention highlighting
└── MentionSuggestions.tsx                          # NEW: Autocomplete dropdown
mobile/src/features/chat/store/chatSlice.ts         # Update for mentions
```

**MessageMention Interface:**
```typescript
interface MessageMention {
  userId: string;
  userName: string;
  startIndex: number;
  endIndex: number;
}

// Extended Message interface
interface Message {
  // ... existing fields
  mentions?: MessageMention[];
}
```

**MentionSuggestions.tsx:**
```typescript
interface MentionSuggestionsProps {
  visible: boolean;
  suggestions: FamilyMember[];
  onSelect: (member: FamilyMember) => void;
  searchText: string;
}

// Renders as overlay above keyboard
// Shows matching family members with avatars
// Keyboard navigation support
```

---

### 3.3 TICKET-021: Partner Collaboration UI (0.5 day)

**Task:** Build partner invitation and collaboration screens.

**Files to create:**
```
mobile/src/features/family/screens/
├── PartnerInvitationScreen.tsx    # Send invites
├── PartnerDashboardScreen.tsx     # View partner activity
└── SharedResponsibilitiesScreen.tsx # Responsibility comparison

mobile/src/features/family/components/
├── InvitationForm.tsx             # Email/SMS invite form
├── PartnerActivityCard.tsx        # Activity display
└── ResponsibilityComparisonChart.tsx # Workload visualization
```

**Note:** Much of the backend logic exists in onboarding. This task focuses on standalone screens accessible from settings/family management.

---

## Phase 4: Testing & Polish (4 days)

### 4.1 TICKET-027: E2E Tests for Core Flows (2 days)

**Task:** Write Detox E2E tests for onboarding, mental load, and delegation.

**Files to create:**
```
mobile/e2e/
├── onboarding/
│   ├── onboardingFlow.e2e.ts      # Full onboarding journey
│   └── mentalLoadAssessment.e2e.ts # Quiz flow
├── mentalLoad/
│   ├── dashboard.e2e.ts           # Dashboard interactions
│   └── metricsTracking.e2e.ts     # Metrics features
└── delegation/
    ├── delegationFlow.e2e.ts      # Task delegation
    └── transferWizard.e2e.ts      # Transfer wizard steps
```

**Test IDs to add to components:**
```typescript
// Mental Load Dashboard
testID="mental-load-dashboard-screen"
testID="load-meter"
testID="category-breakdown"
testID="quick-delegation-button"

// Delegation Center
testID="delegation-center-screen"
testID="create-task-button"
testID="task-card-{id}"
testID="accept-task-button"
testID="complete-task-button"

// Onboarding
testID="onboarding-screen"
testID="mental-load-quiz"
testID="quiz-question-{index}"
testID="next-button"
testID="skip-button"
```

**Sample Test (onboardingFlow.e2e.ts):**
```typescript
describe('Onboarding Flow E2E', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true, permissions: { notifications: 'YES' } });
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should complete full onboarding flow', async () => {
    // Welcome screen
    await detoxExpect(element(by.id('welcome-screen'))).toBeVisible();
    await element(by.id('get-started-button')).tap();

    // Mental load quiz
    await waitFor(element(by.id('mental-load-quiz'))).toBeVisible().withTimeout(5000);

    // Answer questions
    for (let i = 0; i < 5; i++) {
      await element(by.id(`quiz-option-${i}-1`)).tap();
      await element(by.id('next-button')).tap();
    }

    // Partner invitation (skip)
    await element(by.id('skip-button')).tap();

    // Delegation preferences
    await waitFor(element(by.id('delegation-preferences'))).toBeVisible().withTimeout(3000);
    await element(by.id('complete-button')).tap();

    // Verify dashboard
    await detoxExpect(element(by.id('mental-load-dashboard-screen'))).toBeVisible();
  });
});
```

---

### 4.2 TICKET-030: User Migration Scripts (1 day)

**Task:** Create data migration utilities for schema changes.

**Files to create:**
```
mobile/src/services/migration/
├── index.ts
├── migrationRunner.ts           # Migration orchestrator
├── migrations/
│   ├── v1_0_to_v1_1.ts         # Example migration
│   └── missionToDelegation.ts  # Mission -> Delegation migration
└── migrationUtils.ts           # Helper functions
```

**Migration System:**
```typescript
interface Migration {
  version: string;
  name: string;
  up: (data: any) => Promise<any>;
  down: (data: any) => Promise<any>;
}

class MigrationRunner {
  private migrations: Migration[] = [];

  async runMigrations(currentVersion: string, targetVersion: string): Promise<void> {
    // 1. Backup current data
    // 2. Get migrations to run
    // 3. Execute in order
    // 4. Update version
    // 5. Verify integrity
  }

  async rollback(toVersion: string): Promise<void> {
    // Execute down migrations in reverse order
  }
}
```

**Mission to Delegation Migration:**
```typescript
// v1_0_to_v1_1.ts
export const missionToDelegationMigration: Migration = {
  version: '1.1.0',
  name: 'mission-to-delegation',

  async up(data) {
    const { missions, ...rest } = data;

    const delegations = missions.map((mission: any) => ({
      ...mission,
      type: 'delegated_task',
      assigneeId: mission.assignedTo,
      delegatorId: mission.createdBy,
      accountability: {
        checkIns: [],
        completionVerified: false,
      },
    }));

    return { ...rest, delegations };
  },

  async down(data) {
    // Reverse transformation
  },
};
```

---

### 4.3 TICKET-044: Component Library Documentation (1 day)

**Task:** Set up Storybook for component documentation.

**Files to create:**
```
mobile/.storybook/
├── main.js                      # Storybook config
├── preview.js                   # Global decorators
└── storybook.requires.js        # Auto-generated

mobile/src/components/ui/
├── Button.stories.tsx           # Button stories
├── Card.stories.tsx             # Card stories
├── Input.stories.tsx            # Input stories
├── Modal.stories.tsx            # Modal stories
└── ... (other component stories)
```

**Setup Commands:**
```bash
npx sb@latest init --type react_native
```

**Sample Story (Button.stories.tsx):**
```typescript
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'UI/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'destructive'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    title: 'Primary Button',
    variant: 'primary',
    onPress: () => console.log('Pressed'),
  },
};

export const Loading: Story = {
  args: {
    title: 'Loading...',
    loading: true,
  },
};
```

---

## Implementation Order

```
Week 1 (Days 1-5):
├── Day 1: Phase 1 Quick Wins
│   ├── i18n translations (ES/FR)
│   ├── Meals tab navigation
│   ├── Redux DevTools sanitization
│   └── Sentry integration
├── Days 2-4: Bill Autopilot
│   ├── Pattern detection engine
│   ├── Redux slice & service
│   ├── UI components
│   └── Integration & testing
└── Day 5: Meal Autopilot (start)
    ├── Generation engine
    └── Redux slice

Week 2 (Days 6-10):
├── Day 6: Meal Autopilot (complete)
│   ├── UI components
│   └── Integration
├── Day 7: Feedback UI Components
│   ├── Rating modal
│   ├── Feedback form
│   └── Survey renderer
├── Day 8: Chat @Mentions
│   ├── Parser & highlighting
│   └── Autocomplete UI
├── Days 9-10: E2E Tests
    ├── Onboarding tests
    ├── Mental load tests
    └── Delegation tests

Week 3 (Days 11-12):
├── Day 11: Migration Scripts
│   ├── Migration runner
│   └── Version migrations
└── Day 12: Storybook Setup
    ├── Configuration
    └── Initial component stories
```

---

## Testing Strategy

### Unit Tests
- All new services must have >70% coverage
- Test pattern detection algorithms with edge cases
- Test migration up/down transformations

### Integration Tests
- Redux slice actions and reducers
- Service layer integration
- Component rendering with mock data

### E2E Tests
- Happy path flows for all new features
- Error state handling
- Offline mode behavior

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Bill detection accuracy | Start with high confidence threshold (80%+), allow manual override |
| Meal autopilot preferences | Default to simple preferences, progressively enhance |
| Migration data loss | Always backup before migration, implement rollback |
| E2E test flakiness | Use generous timeouts, avoid timing-dependent assertions |

---

## Success Criteria

- [ ] All 17 tickets marked as complete
- [ ] Unit test coverage >70% for new code
- [ ] E2E tests pass for core flows
- [ ] No TypeScript errors
- [ ] All translations complete (EN/ES/FR)
- [ ] Storybook running with core components documented
