# Meal Planning Implementation Tickets - Implementation Guide

## Overview

This document provides guidance for implementing the 47 tickets created to build a complete meal planning system for NestQuest mobile app.

**Total Tickets**: 47
**Total Story Points**: 236
**Estimated Timeline**: 8-10 weeks with 2 developers

---

## Epic Breakdown

### Epic 1: Critical Meal Plan Builder (7 tickets, 40 points)
**Priority**: CRITICAL
**Timeline**: Week 1-2
**Dependencies**: None

These tickets implement the core functionality that's currently missing. Without these, meal planning feature is non-functional.

**Key Tickets**:
- MP-101: Edit Meal Plan Screen ⭐ MOST CRITICAL
- MP-102: Calendar Component
- MP-103: Meal Picker Modal ⭐ CRITICAL
- MP-104: Shopping List Generation
- MP-105: Native Date Pickers
- MP-106: Add to Meal Plan from Recipe ⭐ CRITICAL
- MP-107: Connect Recipe Finder

**Blockers**: MP-101 blocks most other features

---

### Epic 2: Core UX Enhancements (7 tickets, 44 points)
**Priority**: HIGH
**Timeline**: Week 3-4
**Dependencies**: Epic 1 must be complete

These tickets improve the user experience and make the feature delightful to use.

**Key Tickets**:
- MP-201: Onboarding Flow
- MP-202: Meal Plan Templates
- MP-203: User Preferences ⭐ Used by AI
- MP-204: Plan Preview
- MP-205: Drag & Drop
- MP-206: Meal Swap Feature
- MP-207: Enhanced AI Generation

**Blockers**: MP-203 should be done before MP-207

---

### Epic 3: Gamification System (6 tickets, 39 points)
**Priority**: MEDIUM
**Timeline**: Week 5-6
**Dependencies**: Epic 1 complete

These tickets add engagement and retention features through gamification.

**Key Tickets**:
- MP-301: XP & Leveling ⭐ Foundation for all gamification
- MP-302: Achievement Badges
- MP-303: Streak Tracking
- MP-304: Weekly Challenges
- MP-305: Family Leaderboard
- MP-306: Reward Unlocks

**Blockers**: MP-301 must be done first

---

### Epic 4: Polish & Optimization (10 tickets, 56 points)
**Priority**: MEDIUM
**Timeline**: Week 7-8
**Dependencies**: Epic 1 complete

These tickets add nice-to-have features and optimizations.

**Key Tickets**:
- MP-401: Photo Upload
- MP-402: Meal Rating
- MP-403: Smart Suggestions
- MP-404: Nutrition Tracking
- MP-405: Meal Prep Planning
- MP-406: Share Feature
- MP-407: History & Analytics
- MP-408: Performance & Offline ⭐ Important for UX
- MP-409: Cooking Timer
- MP-410: Budget Tracking

**Recommended Order**: MP-408 (performance) should be done early in this epic

---

### Epic 5: Testing & Quality (5 tickets, 37 points)
**Priority**: HIGH
**Timeline**: Week 9-10 (parallel with implementation)
**Dependencies**: Corresponding features complete

These tickets ensure quality and maintainability.

**Key Tickets**:
- MP-501: Unit Tests
- MP-502: Integration Tests
- MP-503: E2E Tests
- MP-504: Accessibility Audit
- MP-505: Performance Testing

**Note**: Tests should be written alongside features, not after

---

## Implementation Strategy

### Phase 1: MVP (Weeks 1-2) - Make it work
**Goal**: Users can create and use meal plans

**Must Complete**:
- MP-101 (Edit Meal Plan Screen)
- MP-102 (Calendar Component)
- MP-103 (Meal Picker Modal)
- MP-104 (Shopping List Generation)
- MP-105 (Date Pickers)
- MP-106 (Add from Recipe Detail)

**Success Criteria**: User can create a meal plan, add meals to calendar, generate shopping list

---

### Phase 2: Enhancement (Weeks 3-4) - Make it great
**Goal**: Improve UX and reduce friction

**Must Complete**:
- MP-201 (Onboarding)
- MP-202 (Templates)
- MP-203 (Preferences)
- MP-204 (Preview)
- MP-107 (Recipe Finder integration)

**Success Criteria**: New users understand feature, can create plans quickly

---

### Phase 3: Engagement (Weeks 5-6) - Make it sticky
**Goal**: Drive long-term engagement

**Must Complete**:
- MP-301 (XP System)
- MP-302 (Achievements)
- MP-303 (Streaks)
- MP-304 (Challenges)

**Success Criteria**: Users return daily, completion rates increase

---

### Phase 4: Polish (Weeks 7-8) - Make it shine
**Goal**: Professional polish and optimization

**Priority Tickets**:
- MP-408 (Performance)
- MP-403 (Smart Suggestions)
- MP-404 (Nutrition)
- MP-401 (Photos)

**Success Criteria**: Fast, smooth, intelligent recommendations

---

### Phase 5: Quality (Weeks 9-10) - Make it solid
**Goal**: Ensure quality and maintainability

**Must Complete**:
- MP-501 (Unit Tests)
- MP-504 (Accessibility)
- MP-503 (E2E Tests - critical paths)

**Success Criteria**: 80%+ test coverage, WCAG AA compliance

---

## Technical Architecture

### New Files to Create

```
mobile/src/features/meals/
├── components/
│   ├── MealPlanCalendar/
│   │   ├── MealPlanCalendar.tsx          # MP-102
│   │   ├── MealSlot.tsx
│   │   ├── MealCard.tsx
│   │   └── WeekNavigator.tsx
│   ├── MealPicker/
│   │   ├── MealPickerModal.tsx           # MP-103
│   │   ├── QuickAddSection.tsx
│   │   ├── RecipeSearchSection.tsx
│   │   └── RecentFavoritesSection.tsx
│   ├── ShoppingList/
│   │   ├── ShoppingListView.tsx          # MP-104
│   │   ├── ShoppingListCategory.tsx
│   │   └── ShoppingListItem.tsx
│   ├── MealPlanPreview/
│   │   ├── PlanPreview.tsx               # MP-204
│   │   ├── NutritionSummary.tsx
│   │   └── CostEstimate.tsx
│   └── Gamification/
│       ├── XPNotification.tsx            # MP-301
│       ├── LevelUpModal.tsx
│       ├── AchievementUnlockModal.tsx    # MP-302
│       ├── StreakIndicator.tsx           # MP-303
│       └── ChallengeCard.tsx             # MP-304
│
├── screens/
│   ├── EditMealPlanScreen.tsx            # MP-101 ⭐ CRITICAL
│   ├── MealPreferencesScreen.tsx         # MP-203
│   ├── NutritionDashboardScreen.tsx      # MP-404
│   ├── MealHistoryScreen.tsx             # MP-407
│   └── CookingAssistantScreen.tsx        # MP-409
│
├── services/
│   ├── shoppingListService.ts            # MP-104
│   ├── mealSuggestionService.ts          # MP-403
│   ├── gamificationEngine.ts             # MP-301
│   └── nutritionCalculator.ts            # MP-404
│
├── store/
│   ├── mealPlanBuilderSlice.ts          # MP-101
│   ├── gamificationSlice.ts             # MP-301
│   └── preferencesSlice.ts              # MP-203
│
├── constants/
│   ├── mealPlanTemplates.ts             # MP-202
│   ├── achievements.ts                  # MP-302
│   └── challenges.ts                    # MP-304
│
└── utils/
    ├── dateHelpers.ts
    ├── nutritionCalculations.ts
    └── costEstimator.ts
```

---

## Routes to Add

```typescript
// In app/(drawer)/
- edit-meal-plan.tsx              // MP-101 ⭐ CRITICAL
- meal-preferences.tsx            // MP-203
- meal-plan-preview.tsx           // MP-204
- nutrition-dashboard.tsx         // MP-404
- meal-history.tsx               // MP-407
- cooking-assistant.tsx          // MP-409
```

---

## Redux State Structure

```typescript
// mealsSlice enhancements
interface MealsState {
  // Existing state...

  // MP-101: Meal Plan Builder
  mealPlanBuilder: {
    currentPlan: MealPlan | null;
    selectedDate: Date | null;
    selectedMealType: 'breakfast' | 'lunch' | 'dinner' | 'snack' | null;
    isDragging: boolean;
    draggedMeal: PlannedMeal | null;
  };

  // MP-203: User Preferences
  preferences: {
    dietaryRestrictions: string[];
    allergies: string[];
    householdSize: number;
    defaultServings: number;
    weeklyBudget: number;
    preferredCuisines: string[];
    skillLevel: 'beginner' | 'intermediate' | 'advanced';
    maxPrepTime: number;
  };

  // MP-301: Gamification
  gamification: {
    xp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    achievements: Achievement[];
    weeklyChallenge: Challenge | null;
    xpHistory: XPGain[];
  };

  // MP-104: Shopping Lists
  shoppingLists: {
    [mealPlanId: string]: ShoppingList;
  };
}
```

---

## API Endpoints Needed

```typescript
// Backend endpoints to implement/update

// Meal Plans
PUT    /api/meal-plans/:id/meals           // Add meal to plan
DELETE /api/meal-plans/:id/meals/:mealId   // Remove meal
PATCH  /api/meal-plans/:id/meals/:mealId   // Update meal (drag-drop)
POST   /api/meal-plans/:id/swap            // Swap meal with alternative

// Shopping Lists
GET    /api/meal-plans/:id/shopping-list   // Generate shopping list
POST   /api/shopping-lists/:id/items       // Update checked items

// Preferences
GET    /api/users/:id/meal-preferences     // Get preferences
PUT    /api/users/:id/meal-preferences     // Update preferences

// Gamification
POST   /api/gamification/xp                // Award XP
GET    /api/gamification/achievements      // Get achievements
POST   /api/gamification/achievements/unlock // Unlock achievement
GET    /api/gamification/leaderboard       // Family leaderboard
GET    /api/gamification/challenges        // Get challenges

// Suggestions
GET    /api/suggestions/meals              // Smart meal suggestions
POST   /api/suggestions/feedback           // Record suggestion usage

// Nutrition
GET    /api/meal-plans/:id/nutrition       // Nutrition analytics
GET    /api/recipes/:id/nutrition          // Recipe nutrition data
```

---

## Dependencies to Add

```json
{
  "dependencies": {
    "@react-native-community/datetimepicker": "^7.6.2",  // MP-105
    "react-native-gesture-handler": "^2.14.0",            // MP-205
    "react-native-reanimated": "^3.6.1",                  // MP-205
    "react-native-image-picker": "^5.7.0",                // MP-401
    "react-native-svg": "^14.1.0",                        // Charts MP-404
    "victory-native": "^36.9.2"                           // Charts MP-404
  }
}
```

---

## Testing Strategy

### Unit Tests (MP-501)
```bash
# Run all meal feature tests
npm test src/features/meals/

# Run specific test file
npm test src/features/meals/__tests__/shoppingListService.test.ts

# Coverage report
npm test -- --coverage
```

**Coverage Targets**:
- Business logic: 90%+
- Redux reducers: 90%+
- Services: 85%+
- Components: 70%+

---

### Integration Tests (MP-502)
```bash
# Run integration tests
npm test src/features/meals/__tests__/integration/

# Test specific flow
npm test createMealPlan.integration.test.ts
```

**Critical Flows to Test**:
1. Create → Edit → Add Meals → Generate List
2. AI Generate → Preview → Customize → Save
3. Recipe → Add to Plan → Complete → Rate → XP
4. Weekly Challenge → Complete → Reward

---

### E2E Tests (MP-503)
```bash
# Build and run E2E tests
npm run e2e:build:ios
npm run e2e:test:ios

# Run specific test suite
npm run e2e:test:ios -- --testNamePattern="Meal Planning"
```

**Critical Scenarios**:
1. First-time onboarding (MP-201)
2. Create manual meal plan (MP-101)
3. Generate AI meal plan (current feature)
4. Add recipe to plan (MP-106)
5. Complete meal and earn XP (MP-301)

---

## Performance Budgets

Based on MP-408 and MP-505:

| Metric | Target | Critical |
|--------|--------|----------|
| Screen Load Time | < 500ms | < 1s |
| Calendar Render (30 meals) | < 300ms | < 500ms |
| Shopping List Generation | < 1s | < 2s |
| Search Response | < 200ms | < 400ms |
| Image Load Time | < 1s | < 2s |
| Bundle Size Increase | < 500KB | < 1MB |
| Memory Usage | < 150MB | < 200MB |
| Frame Rate | 60 FPS | 45 FPS |

---

## Accessibility Requirements (MP-504)

All features must meet WCAG 2.1 AA standards:

- ✅ All interactive elements have accessibilityLabel
- ✅ Touch targets minimum 44x44 pts
- ✅ Color contrast ratio ≥ 4.5:1
- ✅ Screen reader support (VoiceOver/TalkBack)
- ✅ Keyboard navigation (Android)
- ✅ Reduced motion support
- ✅ Dynamic type support (text scaling)

**Test with**:
- iOS VoiceOver
- Android TalkBack
- Large text settings
- Reduced motion settings

---

## Success Metrics

### Week 2 (After Epic 1)
- [ ] Users can create meal plans: **YES/NO**
- [ ] Users can add meals to plans: **YES/NO**
- [ ] Shopping lists generate correctly: **YES/NO**
- [ ] Feature is functionally complete: **YES/NO**

### Week 4 (After Epic 2)
- [ ] Time to create first meal plan: **< 3 minutes**
- [ ] New user completes onboarding: **> 80%**
- [ ] Template usage rate: **> 50%**
- [ ] Plan completion rate: **> 60%**

### Week 6 (After Epic 3)
- [ ] Daily active users: **+30%** vs Week 4
- [ ] Average streak length: **> 5 days**
- [ ] Challenge completion rate: **> 40%**
- [ ] XP engagement rate: **> 70%** of users earn XP weekly

### Week 8 (After Epic 4)
- [ ] Feature satisfaction score: **> 4.5 / 5.0**
- [ ] App performance: **All budgets met**
- [ ] Shopping list usage: **> 70%** of plans
- [ ] Photo upload rate: **> 30%** of completed meals

### Week 10 (After Epic 5)
- [ ] Test coverage: **> 80%**
- [ ] Accessibility score: **WCAG AA compliant**
- [ ] Zero critical bugs in production
- [ ] P95 crash-free rate: **> 99.5%**

---

## Risk Management

### High Risk Areas

1. **MP-101 (Edit Meal Plan Screen)** - Most complex, blocks everything
   - **Mitigation**: Start immediately, allocate best developer, daily reviews

2. **MP-205 (Drag & Drop)** - Complex gestures on mobile
   - **Mitigation**: Prototype early, consider skipping for V1 if blocked

3. **MP-104 (Shopping List Generation)** - Complex business logic
   - **Mitigation**: Write tests first (TDD), handle edge cases

4. **MP-408 (Performance)** - Many features could impact performance
   - **Mitigation**: Profile early and often, set budgets, optimize continuously

### Dependencies

- **Calendar component library**: Consider using existing library vs custom build
- **Backend API**: Ensure endpoints are ready or mocked
- **Design assets**: Need icons, illustrations, animations
- **Content**: Meal plan templates, recipe database

---

## Launch Checklist

Before releasing meal planning features:

### Functionality
- [ ] All Epic 1 tickets complete (MVP functional)
- [ ] Onboarding flow implemented (MP-201)
- [ ] No critical bugs in backlog
- [ ] Feature flags enabled

### Quality
- [ ] Test coverage > 80% (MP-501)
- [ ] E2E tests pass on iOS and Android (MP-503)
- [ ] Accessibility audit complete (MP-504)
- [ ] Performance budgets met (MP-505)

### Content
- [ ] At least 4 meal plan templates (MP-202)
- [ ] 50+ recipes in database
- [ ] Achievement definitions finalized (MP-302)
- [ ] Weekly challenges defined (MP-304)

### Documentation
- [ ] User-facing help docs written
- [ ] Feature announcement drafted
- [ ] Support team trained
- [ ] Analytics events tracking

### Marketing
- [ ] App store screenshots updated
- [ ] Feature video created
- [ ] Social media assets prepared
- [ ] Email announcement ready

---

## Post-Launch

### Week 1 After Launch
- Monitor error rates and crashes
- Track feature adoption metrics
- Collect user feedback
- Hot-fix critical issues

### Week 2-4 After Launch
- Analyze user behavior patterns
- Identify friction points
- Plan iteration based on data
- A/B test variations

### Ongoing
- Weekly challenge rotation
- Monthly feature improvements
- Recipe database expansion
- Community feedback integration

---

## Questions?

Contact the development team for:
- Technical architecture questions
- Timeline concerns
- Resource allocation
- Scope clarification

**Good luck building an amazing meal planning feature! 🚀**