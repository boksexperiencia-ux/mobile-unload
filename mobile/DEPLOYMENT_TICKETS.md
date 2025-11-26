# NestQuest Mobile - Deployment Tickets

**Created:** November 25, 2025
**Total Tickets:** 34
**Estimated Total Effort:** 2-4 weeks

---

## Quick Reference

| Priority | Tickets | Est. Effort | Status |
|----------|---------|-------------|--------|
| P0 - Critical Blockers | 8 | 3-5 days | Not Started |
| P1 - High Priority | 10 | 5-10 days | Not Started |
| P2 - Medium Priority | 10 | 2-3 weeks | Not Started |
| P3 - Low Priority | 6 | Ongoing | Not Started |

---

# P0 - CRITICAL BLOCKERS

> These tickets MUST be completed before app store submission. The app cannot be deployed without resolving these issues.

---

## TICKET-001: Fix TypeScript Compilation Errors

**Priority:** P0 - Critical
**Type:** Bug
**Component:** Core / Multiple Features
**Estimate:** 2-3 days
**Assignee:** _Unassigned_

### Description

The application has 162+ TypeScript compilation errors preventing clean builds. The app will not compile for production in its current state.

### Affected Files

| File/Directory | Error Count | Primary Issue |
|----------------|-------------|---------------|
| `app/(drawer)/(tabs)/delegate.tsx` | 3 | Missing component props |
| `src/features/delegation/components/TransferWizard/*` | 50+ | Type definitions out of sync |
| `src/features/briefing/*` | 12 | NativeBase typing issues |
| `src/features/health/*` | 20+ | Medication type mismatches |
| `src/features/calendar/*` | 5 | Missing type properties |

### Root Causes

1. Type definitions in `src/features/delegation/types/transfer.ts` are out of sync with component implementations
2. Missing selector exports from Redux slices (`selectMembers`, `selectUser`)
3. NativeBase component props have changed but code wasn't updated
4. `IToastProps` missing 'status' property
5. `FlatList` JSX component type issues

### Acceptance Criteria

- [ ] `npm run type-check` exits with code 0
- [ ] All 162+ TypeScript errors are resolved
- [ ] No new TypeScript errors introduced
- [ ] All affected features still function correctly

### Commands

```bash
cd mobile
npm run type-check  # Verify errors
npm run type-check 2>&1 | head -100  # See first 100 errors
```

### Notes

Consider fixing in this order:
1. Fix type definitions in `src/features/delegation/types/transfer.ts` first (will cascade fix many errors)
2. Add missing selector exports to Redux slices
3. Fix NativeBase component prop issues
4. Address remaining individual file errors

---

## TICKET-002: Fix Duplicate Export in mealsSlice.ts

**Priority:** P0 - Critical
**Type:** Bug
**Component:** Meals Feature
**Estimate:** 15 minutes
**Assignee:** _Unassigned_

### Description

There is a duplicate export `updateRotationPreset` in the meals slice which causes test parse errors and potential runtime issues.

### Affected File

`src/features/meals/store/mealsSlice.ts:866`

### Current Code

```typescript
export const {
  updateMealInPlan,
  addRotationPreset,
  updateRotationPreset,  // DUPLICATE - exported twice
  removeRotationPreset,
  // ...
} = mealsSlice.actions;
```

### Acceptance Criteria

- [ ] Remove duplicate `updateRotationPreset` export
- [ ] `npm run type-check` passes for this file
- [ ] Meals-related tests pass
- [ ] Meal rotation feature functions correctly

### Commands

```bash
cd mobile
grep -n "updateRotationPreset" src/features/meals/store/mealsSlice.ts
npm test -- --testPathPattern="meals"
```

---

## TICKET-003: Fix Test Suite Failures - NativeBase Compatibility

**Priority:** P0 - Critical
**Type:** Bug
**Component:** Testing Infrastructure
**Estimate:** 4-6 hours
**Assignee:** _Unassigned_

### Description

8 test suites are failing due to NativeBase/React Native Testing Library incompatibility. The error is:

```
TypeError: Cannot read properties of undefined (reading 'roundToNearestPixel')
```

### Affected Test Files

- `src/features/meals/__tests__/MealCalendar.test.tsx`
- `src/features/meals/__tests__/Pantry.test.tsx`
- `src/features/meals/__tests__/RecipeDiscovery.test.tsx`
- `src/features/meals/__tests__/ShoppingList.test.tsx`
- `src/features/mentalLoad/screens/__tests__/MentalLoadDashboardScreen.test.tsx`
- `src/contexts/__tests__/FeatureFlagContext.test.tsx`
- `src/features/calendar/__tests__/calendarSliceMentalLoad.test.ts`
- `src/features/meals/store/__tests__/mealStatsSlice.test.ts`

### Root Cause

NativeBase accesses `StyleSheet.roundToNearestPixel` before proper mock initialization in the Jest setup.

### Solution

Update `src/test/setup.ts` or create `jest.setup.js`:

```typescript
// Add before NativeBase import
jest.mock('react-native/Libraries/Utilities/PixelRatio', () => ({
  get: jest.fn(() => 2),
  getFontScale: jest.fn(() => 1),
  getPixelSizeForLayoutSize: jest.fn((size) => size * 2),
  roundToNearestPixel: jest.fn((size) => Math.round(size)),
}));

// Mock StyleSheet with roundToNearestPixel
const RN = jest.requireActual('react-native');
RN.StyleSheet.roundToNearestPixel = (size: number) => Math.round(size);
jest.mock('react-native', () => RN);
```

### Acceptance Criteria

- [ ] All 8 failing test suites pass
- [ ] Jest setup properly mocks NativeBase dependencies
- [ ] No regression in other tests
- [ ] `npm run test:ci` exits with code 0

### Commands

```bash
cd mobile
npm run test:ci
npm test -- --testPathPattern="MealCalendar"  # Test individual fix
```

---

## TICKET-004: Fix Additional Test Failures

**Priority:** P0 - Critical
**Type:** Bug
**Component:** Testing
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

Beyond the NativeBase compatibility issue, there are specific test logic failures that need to be addressed.

### Failing Tests

| Test File | Test Name | Issue |
|-----------|-----------|-------|
| `mealStatsSlice.test.ts` | `incrementStreak` | Expects 4, receives 0 |
| `calendarSliceMentalLoad.test.ts` | Multiple | `setSelectedDate` action not exported |
| `mockDataIntegration.test.ts` | `import recipe from URL` | Wrong expected value |

### Acceptance Criteria

- [ ] `incrementStreak` test passes with correct streak logic
- [ ] `setSelectedDate` action exported from calendar slice
- [ ] Mock data integration tests have correct expected values
- [ ] All 361 tests pass
- [ ] Test coverage can be calculated

### Commands

```bash
cd mobile
npm test -- --testPathPattern="mealStatsSlice"
npm test -- --testPathPattern="calendarSlice"
```

---

## TICKET-005: Resolve npm Security Vulnerabilities

**Priority:** P0 - Critical
**Type:** Security
**Component:** Dependencies
**Estimate:** 1-2 hours
**Assignee:** _Unassigned_

### Description

npm audit reports 4 security vulnerabilities, including 3 HIGH severity issues.

### Vulnerabilities

| Package | Severity | Issue | Fix |
|---------|----------|-------|-----|
| `glob` 10.2.0-10.4.5 | HIGH | Command injection via -c/--cmd | `npm audit fix` |
| `lodash.pick` >=4.0.0 | HIGH | Prototype pollution | `npm audit fix --force` |
| `js-yaml` <3.14.2 | MODERATE | Prototype pollution in merge | `npm audit fix` |

### Notes

- `lodash.pick` vulnerability comes from `native-base` dependency
- Fixing may require `--force` which could cause breaking changes
- Consider evaluating native-base alternatives if fix is problematic

### Acceptance Criteria

- [ ] `npm audit` shows 0 vulnerabilities (or documented exceptions)
- [ ] App still functions correctly after dependency updates
- [ ] All tests still pass
- [ ] Document any vulnerabilities that cannot be fixed with justification

### Commands

```bash
cd mobile
npm audit
npm audit fix
npm audit fix --force  # If needed, test thoroughly after
```

---

## TICKET-006: Create App Icons

**Priority:** P0 - Critical
**Type:** Asset
**Component:** App Store Assets
**Estimate:** 4-6 hours
**Assignee:** _Unassigned_

### Description

No app icons exist in the project. App store submission requires icons in multiple sizes for both iOS and Android.

### Required iOS Icons

| Size | Usage |
|------|-------|
| 20x20 | Notification (iPad) |
| 29x29 | Settings |
| 40x40 | Spotlight |
| 58x58 | Settings @2x |
| 60x60 | App Icon @1x |
| 76x76 | iPad App |
| 80x80 | Spotlight @2x |
| 87x87 | Settings @3x |
| 120x120 | App Icon @2x |
| 152x152 | iPad @2x |
| 167x167 | iPad Pro |
| 180x180 | App Icon @3x |
| 1024x1024 | App Store |

### Required Android Icons

| Density | Size |
|---------|------|
| mdpi | 48x48 |
| hdpi | 72x72 |
| xhdpi | 96x96 |
| xxhdpi | 144x144 |
| xxxhdpi | 192x192 |
| Adaptive Foreground | 432x432 |

### Deliverables

1. Master icon file (1024x1024 PNG, no transparency for iOS)
2. Adaptive icon foreground (432x432 PNG with transparency)
3. Update `app.json` with icon paths

### app.json Changes Required

```json
{
  "expo": {
    "icon": "./assets/images/icon.png",
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#8B5CF6"
      }
    }
  }
}
```

### Acceptance Criteria

- [ ] Master icon (1024x1024) created following brand guidelines
- [ ] Adaptive icon foreground created
- [ ] `app.json` updated with icon paths
- [ ] Icons display correctly in Expo Go
- [ ] Icons pass app store validation

### Tools

- [Expo Icon Generator](https://github.com/nickvdyck/expo-icon-generator)
- [App Icon Generator](https://appicon.co/)
- Figma / Sketch / Adobe Illustrator

---

## TICKET-007: Create Splash Screen

**Priority:** P0 - Critical
**Type:** Asset
**Component:** App Store Assets
**Estimate:** 2-3 hours
**Assignee:** _Unassigned_

### Description

No splash screen image is configured. This results in a blank screen on app launch and poor user experience.

### Requirements

- Recommended size: 1284x2778 pixels (iPhone 14 Pro Max)
- Format: PNG
- Should include NestQuest logo/branding
- Background color: #8B5CF6 (as configured in app.json)

### app.json Changes Required

```json
{
  "expo": {
    "splash": {
      "image": "./assets/images/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#8B5CF6"
    }
  }
}
```

### Acceptance Criteria

- [ ] Splash screen image created (1284x2778 or larger)
- [ ] Image follows brand guidelines
- [ ] `app.json` updated with splash image path
- [ ] Splash displays correctly on iOS
- [ ] Splash displays correctly on Android
- [ ] No visual glitches during transition to app

### Commands

```bash
cd mobile
mkdir -p assets/images
# Add splash.png to assets/images/
npx expo start  # Test splash screen
```

---

## TICKET-008: Complete Legal Documents

**Priority:** P0 - Critical
**Type:** Legal/Compliance
**Component:** App Store Requirements
**Estimate:** 1-2 hours
**Assignee:** _Unassigned_

### Description

Privacy Policy and Terms of Service documents contain placeholder text that must be replaced before app store submission.

### Privacy Policy Issues

**File:** `app-store/privacy-policy.md`

| Line | Current | Required |
|------|---------|----------|
| 3 | `[Date]` | Actual effective date |
| 152 | `[Address]` | Company mailing address |

### Terms of Service Issues

**File:** `app-store/terms-of-service.md`

| Line | Current | Required |
|------|---------|----------|
| 3 | `[Date]` | Actual effective date |
| 147-148 | `[Jurisdiction]` | Legal jurisdiction (e.g., "State of California") |
| 239-242 | `[Address]` | Company address |

### Acceptance Criteria

- [ ] All `[Date]` placeholders replaced with actual dates
- [ ] All `[Address]` placeholders replaced with company address
- [ ] All `[Jurisdiction]` placeholders replaced with legal jurisdiction
- [ ] Documents reviewed by legal counsel (recommended)
- [ ] URLs for hosting documents prepared
- [ ] `app.json` privacy policy URL configured (if required)

### Notes

- These documents should be hosted publicly and accessible via URL
- App Store Connect requires privacy policy URL
- Google Play requires privacy policy for apps handling personal data

---

# P1 - HIGH PRIORITY

> These tickets should be completed before launch but may not block initial submission.

---

## TICKET-009: Fix ESLint Warnings

**Priority:** P1 - High
**Type:** Code Quality
**Component:** Multiple
**Estimate:** 2-3 days
**Assignee:** _Unassigned_

### Description

700+ ESLint warnings exist across the codebase. The lint script is configured with `--max-warnings 0`, meaning the lint check fails.

### Warning Categories

| Category | Count | Impact |
|----------|-------|--------|
| `react/no-unstable-nested-components` | 50+ | Performance |
| `@typescript-eslint/no-unused-vars` | 80+ | Code cleanliness |
| `react-native/no-color-literals` | 100+ | Theming consistency |
| `react-hooks/exhaustive-deps` | 30+ | Bug risk |
| `@typescript-eslint/no-explicit-any` | 40+ | Type safety |
| `no-console` | 15+ | Production readiness |

### High Priority Fixes

1. **Unstable nested components** - Move inline components outside render
2. **Missing hook dependencies** - Add missing deps or document why omitted
3. **Console statements** - Remove or wrap in `__DEV__`

### Acceptance Criteria

- [ ] `npm run lint` exits with code 0
- [ ] No warnings remaining (or documented exceptions in `.eslintrc`)
- [ ] Performance-critical warnings (nested components) all fixed
- [ ] Hook dependency warnings all addressed

### Commands

```bash
cd mobile
npm run lint 2>&1 | head -50  # View first 50 warnings
npm run lint:fix  # Auto-fix what's possible
npm run lint -- --fix  # Alternative
```

---

## TICKET-010: Achieve 70% Test Coverage

**Priority:** P1 - High
**Type:** Testing
**Component:** Multiple Features
**Estimate:** 3-5 days
**Assignee:** _Unassigned_

### Description

The project requires 70% test coverage (branches, functions, lines, statements) per `jest.config.js`. Current coverage is unknown due to test failures.

### Missing Test Coverage Areas

| Feature | Current Tests | Gaps |
|---------|---------------|------|
| Authentication | None | Login, logout, session flows |
| Budget | None | Transactions, goals, reports |
| Chat | None | Messaging, notifications |
| Gamification | None | Points, achievements, rewards |
| Settings | None | All settings screens |
| Navigation | None | Route integration tests |

### Acceptance Criteria

- [ ] All tests passing (prerequisite)
- [ ] Branch coverage >= 70%
- [ ] Function coverage >= 70%
- [ ] Line coverage >= 70%
- [ ] Statement coverage >= 70%
- [ ] Critical user flows have integration tests

### Commands

```bash
cd mobile
npm run test:coverage
# View coverage report in coverage/lcov-report/index.html
```

---

## TICKET-011: Configure Analytics Endpoint

**Priority:** P1 - High
**Type:** Infrastructure
**Component:** Analytics
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

Analytics service is implemented but not connected to any production endpoint. Without this, there's no visibility into app usage.

### Affected File

`src/services/analytics/analyticsService.ts`

### Current State

- Event tracking: Implemented
- Screen views: Implemented
- User properties: Implemented
- Offline queue: Implemented
- **API endpoint: NOT CONFIGURED**
- **API key: NOT CONFIGURED**

### Options

1. **Amplitude** - Popular mobile analytics
2. **Mixpanel** - Event-based analytics
3. **Firebase Analytics** - Free, Google ecosystem
4. **PostHog** - Open source option
5. **Custom backend** - If building own analytics

### Acceptance Criteria

- [ ] Analytics provider selected and account created
- [ ] API endpoint configured in environment variables
- [ ] API key securely stored
- [ ] Events successfully reaching analytics dashboard
- [ ] Screen views tracking correctly
- [ ] User identification working

### Environment Variables Needed

```bash
ANALYTICS_ENDPOINT=https://api.analytics-provider.com/v1
ANALYTICS_API_KEY=your-api-key-here
```

---

## TICKET-012: Configure Crash Reporting

**Priority:** P1 - High
**Type:** Infrastructure
**Component:** Error Tracking
**Estimate:** 4-6 hours
**Assignee:** _Unassigned_

### Description

Crash reporting framework exists but is not connected to any external service. Production crashes will go unnoticed.

### Affected File

`src/services/analytics/crashReporting.ts`

### Current State (Line 302-306)

```typescript
async sendCrashReport(report: CrashReport): Promise<void> {
  if (!this.config.endpoint || !this.config.apiKey) {
    console.log('Crash report (no endpoint configured):', report);
    return;  // Only logs locally!
  }
```

### Recommended: Sentry Integration

```bash
npx expo install @sentry/react-native
```

### Implementation Steps

1. Create Sentry account and project
2. Install Sentry SDK
3. Add Sentry plugin to app.json
4. Initialize Sentry in `_layout.tsx`
5. Configure source map uploads for symbolication

### Acceptance Criteria

- [ ] Crash reporting service account created
- [ ] SDK installed and configured
- [ ] Test crash successfully appears in dashboard
- [ ] Source maps uploading for readable stack traces
- [ ] Crash alerts configured

---

## TICKET-013: Add iOS Permission Strings

**Priority:** P1 - High
**Type:** Configuration
**Component:** iOS
**Estimate:** 1-2 hours
**Assignee:** _Unassigned_

### Description

iOS requires user-facing descriptions for each permission requested. Missing or generic descriptions can cause app rejection.

### Required Permissions

Add to `app.json` under `expo.ios.infoPlist`:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "NSCameraUsageDescription": "NestQuest needs camera access to capture photos for profile pictures, recipes, and task documentation.",
        "NSPhotoLibraryUsageDescription": "NestQuest needs photo library access to select images for profiles, recipes, and family memories.",
        "NSCalendarsUsageDescription": "NestQuest syncs with your calendar to manage family events, appointments, and task reminders.",
        "NSLocationWhenInUseUsageDescription": "NestQuest uses your location for family safety features and location-based reminders.",
        "NSFaceIDUsageDescription": "NestQuest uses Face ID to securely access your family data.",
        "NSMicrophoneUsageDescription": "NestQuest uses the microphone for voice notes and family chat features.",
        "NSContactsUsageDescription": "NestQuest accesses contacts to help you invite family members to your household."
      }
    }
  }
}
```

### Acceptance Criteria

- [ ] All used permissions have descriptive strings
- [ ] Descriptions explain WHY the app needs access
- [ ] Descriptions are user-friendly and clear
- [ ] No generic "App needs access to X" messages
- [ ] Permissions tested on physical iOS device

---

## TICKET-014: Add Android Permissions

**Priority:** P1 - High
**Type:** Configuration
**Component:** Android
**Estimate:** 1 hour
**Assignee:** _Unassigned_

### Description

Android permissions need to be explicitly declared in app.json for features that require them.

### Required Permissions

Add to `app.json` under `expo.android.permissions`:

```json
{
  "expo": {
    "android": {
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "READ_CALENDAR",
        "WRITE_CALENDAR",
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION",
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE",
        "USE_BIOMETRIC",
        "USE_FINGERPRINT",
        "READ_CONTACTS"
      ]
    }
  }
}
```

### Acceptance Criteria

- [ ] All required permissions declared
- [ ] Permissions tested on physical Android device
- [ ] Runtime permission requests working correctly
- [ ] Graceful handling when permissions denied

---

## TICKET-015: Remove/Guard Console Statements

**Priority:** P1 - High
**Type:** Code Quality
**Component:** Multiple
**Estimate:** 4-6 hours
**Assignee:** _Unassigned_

### Description

146 files contain console statements. These impact performance and could leak sensitive information in production.

### Statistics

| Type | Count | Action |
|------|-------|--------|
| console.log | 100+ | Remove or guard |
| console.warn | 30+ | Keep essential, remove debug |
| console.error | 16+ | Keep for error handling |

### Files with Most Console Statements

- `src/store/middleware.ts` (5)
- `src/services/analytics/*` (40+)
- `src/hooks/*.ts` (15+)

### Solution Options

1. **Guard with __DEV__:**
```typescript
if (__DEV__) {
  console.log('Debug info:', data);
}
```

2. **Use logging service:**
```typescript
import { logger } from '@/utils/logger';
logger.debug('Debug info:', data);  // Only logs in dev
```

3. **Babel plugin:** Configure `babel-plugin-transform-remove-console` for production

### Acceptance Criteria

- [ ] No unguarded console.log in production code
- [ ] Essential warnings/errors preserved
- [ ] Logging service implemented (optional but recommended)
- [ ] Build size not impacted by console removal

### Commands

```bash
cd mobile
grep -r "console\." src --include="*.ts" --include="*.tsx" | wc -l
```

---

## TICKET-016: Configure Push Notification Credentials

**Priority:** P1 - High
**Type:** Infrastructure
**Component:** Notifications
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

Push notification configuration exists in app.json but backend credentials are not set up.

### Required Setup

#### iOS (APNs)

1. Create APNs Key in Apple Developer Portal
2. Upload to EAS or configure locally
3. Configure in backend notification service

#### Android (FCM)

1. Create Firebase project
2. Download `google-services.json`
3. Add to `mobile/android/app/`
4. Configure FCM server key in backend

### Acceptance Criteria

- [ ] APNs key created and configured
- [ ] FCM project created and configured
- [ ] `google-services.json` added to Android project
- [ ] Test push notification received on iOS
- [ ] Test push notification received on Android
- [ ] Backend notification service configured

---

## TICKET-017: Add Root Error Boundary

**Priority:** P1 - High
**Type:** Reliability
**Component:** App Core
**Estimate:** 1-2 hours
**Assignee:** _Unassigned_

### Description

The root layout does not wrap the app in an ErrorBoundary. Unhandled errors will crash the app without graceful recovery.

### Affected File

`app/_layout.tsx`

### Current State (Lines 122-142)

```typescript
return (
  <Provider store={store}>
    <PersistGate loading={persistLoading} persistor={persistor}>
      <NativeBaseProvider>
        <SafeAreaProvider>
          {/* NO ERROR BOUNDARY HERE */}
          <FeatureFlagProvider>
```

### Solution

```typescript
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

return (
  <ErrorBoundary
    fallback={<AppCrashScreen />}
    onError={(error, errorInfo) => {
      crashReporting.captureException(error, { extra: errorInfo });
    }}
  >
    <Provider store={store}>
      {/* ... rest of providers */}
    </Provider>
  </ErrorBoundary>
);
```

### Acceptance Criteria

- [ ] ErrorBoundary wraps entire app
- [ ] Errors are caught and logged
- [ ] User sees friendly error screen instead of crash
- [ ] Recovery option provided (restart app)
- [ ] Errors reported to crash reporting service

---

## TICKET-018: Add iOS Build Number and Android Version Code

**Priority:** P1 - High
**Type:** Configuration
**Component:** App Store
**Estimate:** 30 minutes
**Assignee:** _Unassigned_

### Description

`buildNumber` (iOS) and `versionCode` (Android) are required for app store submissions and must be incremented for each release.

### Current app.json

Missing these fields entirely.

### Required Changes

```json
{
  "expo": {
    "version": "1.0.0",
    "ios": {
      "buildNumber": "1"
    },
    "android": {
      "versionCode": 1
    }
  }
}
```

### Versioning Strategy

- `version`: User-facing version (1.0.0, 1.1.0, 2.0.0)
- `buildNumber`/`versionCode`: Must increment for every build submitted
- Consider using EAS `autoIncrement` feature

### Acceptance Criteria

- [ ] `buildNumber` added to iOS config
- [ ] `versionCode` added to Android config
- [ ] Versioning strategy documented
- [ ] Consider `autoIncrement` in eas.json

---

# P2 - MEDIUM PRIORITY

> These tickets should be addressed within the first month after launch.

---

## TICKET-019: Complete EAS Production Configuration

**Priority:** P2 - Medium
**Type:** Configuration
**Component:** Build System
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

The eas.json production profile is empty. Full configuration needed for app store builds and submissions.

### Current eas.json

```json
{
  "build": {
    "production": {}  // EMPTY
  },
  "submit": {
    "production": {}  // EMPTY
  }
}
```

### Required Configuration

```json
{
  "build": {
    "production": {
      "distribution": "store",
      "autoIncrement": true,
      "env": {
        "APP_ENV": "production",
        "EXPO_PUBLIC_ENABLE_DEV_TOOLS": "false"
      },
      "ios": {
        "credentialsSource": "local",
        "resourceClass": "m1-medium"
      },
      "android": {
        "credentialsSource": "local",
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "YOUR_APPLE_ID",
        "ascAppId": "YOUR_APP_STORE_CONNECT_APP_ID",
        "appleTeamId": "YOUR_TEAM_ID"
      },
      "android": {
        "serviceAccountKeyPath": "./play-store-credentials.json",
        "track": "production"
      }
    }
  }
}
```

### Acceptance Criteria

- [ ] Production build profile fully configured
- [ ] iOS credentials configured
- [ ] Android credentials configured
- [ ] Submit configuration for both platforms
- [ ] Successful test build with production profile

---

## TICKET-020: Address TODO Comments

**Priority:** P2 - Medium
**Type:** Technical Debt
**Component:** Multiple
**Estimate:** 1-2 weeks
**Assignee:** _Unassigned_

### Description

115 TODO comments exist across the codebase, many indicating incomplete implementations or mock data.

### Critical TODOs

| File | Count | Issue |
|------|-------|-------|
| `src/client/services/budgetService.ts` | 14 | "Replace with actual API call" |
| `src/services/health/healthApi.ts` | 26 | Mock data implementations |
| `src/services/notifications/notificationActionHandler.ts` | 6 | Missing service integrations |
| `src/features/auth/services/authService.ts` | 6 | Auth flow incomplete |

### Acceptance Criteria

- [ ] All critical TODOs (P0/P1 features) addressed
- [ ] Mock API calls replaced with real implementations OR
- [ ] Mock data clearly marked and acceptable for MVP
- [ ] Remaining TODOs documented with tracking issues
- [ ] TODO count reduced to < 30

### Commands

```bash
cd mobile
grep -r "TODO" src --include="*.ts" --include="*.tsx" | wc -l
grep -r "FIXME" src --include="*.ts" --include="*.tsx"
```

---

## TICKET-021: Implement Sensitive Data Encryption for Redux Persist

**Priority:** P2 - Medium
**Type:** Security
**Component:** State Management
**Estimate:** 1-2 days
**Assignee:** _Unassigned_

### Description

Redux Persist stores sensitive data (auth, health, budget) in plain AsyncStorage. This data should be encrypted.

### Affected Slices (Sensitive)

- `auth` - Authentication tokens, user data
- `health` - Medical/health information
- `budget` - Financial data
- `family` - Family member information

### Solution

Create encrypted storage adapter:

```typescript
import * as SecureStore from 'expo-secure-store';
import { encryptionService } from '@/services/storage/encryptionService';

const sensitiveStorage = {
  async getItem(key: string) {
    const encrypted = await SecureStore.getItemAsync(key);
    return encrypted ? encryptionService.decrypt(encrypted) : null;
  },
  async setItem(key: string, value: string) {
    const encrypted = encryptionService.encrypt(value);
    await SecureStore.setItemAsync(key, encrypted);
  },
  async removeItem(key: string) {
    await SecureStore.deleteItemAsync(key);
  },
};
```

### Acceptance Criteria

- [ ] Encrypted storage adapter created
- [ ] Sensitive slices use encrypted storage
- [ ] Migration path for existing unencrypted data
- [ ] No performance regression
- [ ] Data remains accessible after encryption

---

## TICKET-022: Update Outdated Dependencies

**Priority:** P2 - Medium
**Type:** Maintenance
**Component:** Dependencies
**Estimate:** 1-2 days
**Assignee:** _Unassigned_

### Description

37 packages are outdated. Some are minor/patch updates, others are major versions with potential breaking changes.

### Safe Updates (Do First)

| Package | Current | Latest |
|---------|---------|--------|
| @reduxjs/toolkit | 2.9.2 | 2.11.0 |
| expo | 54.0.22 | 54.0.25 |
| expo-router | 6.0.14 | 6.0.15 |
| react-native-reanimated | 4.1.3 | 4.1.5 |
| detox | 20.45.1 | 20.46.0 |

### Major Updates (Evaluate Carefully)

| Package | Current | Latest | Notes |
|---------|---------|--------|-------|
| date-fns | 2.30.0 | 4.1.0 | Breaking API changes |
| i18next | 23.16.8 | 25.6.3 | Breaking changes |
| zod | 3.25.76 | 4.1.13 | New version |
| @testing-library/react-native | 12.9.0 | 13.3.3 | React compatibility |

### Acceptance Criteria

- [ ] All safe updates applied
- [ ] Major updates evaluated for breaking changes
- [ ] Tests passing after updates
- [ ] No new TypeScript errors
- [ ] Document any updates deferred and why

### Commands

```bash
cd mobile
npm outdated
npm update  # Safe updates
npx npm-check-updates -u  # Interactive major updates
```

---

## TICKET-023: Add Apple Privacy Manifest

**Priority:** P2 - Medium
**Type:** Compliance
**Component:** iOS
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

iOS 17+ requires a privacy manifest (`PrivacyInfo.xcprivacy`) declaring required reason APIs and data collection practices.

### Required File

Create `ios/NestQuestMobile/PrivacyInfo.xcprivacy`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>NSPrivacyTracking</key>
    <false/>
    <key>NSPrivacyTrackingDomains</key>
    <array/>
    <key>NSPrivacyCollectedDataTypes</key>
    <array>
        <!-- Declare collected data types -->
    </array>
    <key>NSPrivacyAccessedAPITypes</key>
    <array>
        <!-- Declare required reason APIs -->
    </array>
</dict>
</plist>
```

### Acceptance Criteria

- [ ] Privacy manifest created
- [ ] All accessed APIs declared with reasons
- [ ] All collected data types declared
- [ ] Manifest included in Xcode project
- [ ] App passes Apple privacy review

---

## TICKET-024: Configure Universal Links (iOS) and App Links (Android)

**Priority:** P2 - Medium
**Type:** Feature
**Component:** Deep Linking
**Estimate:** 4-6 hours
**Assignee:** _Unassigned_

### Description

Currently only custom scheme (`nestquest://`) is configured. Universal/App Links allow opening app from web URLs.

### iOS Configuration

Add to `app.json`:

```json
{
  "expo": {
    "ios": {
      "associatedDomains": [
        "applinks:nestquest.app",
        "webcredentials:nestquest.app"
      ]
    }
  }
}
```

### Android Configuration

Add to `app.json`:

```json
{
  "expo": {
    "android": {
      "intentFilters": [
        {
          "action": "VIEW",
          "autoVerify": true,
          "data": [
            {
              "scheme": "https",
              "host": "nestquest.app",
              "pathPrefix": "/app"
            }
          ],
          "category": ["BROWSABLE", "DEFAULT"]
        }
      ]
    }
  }
}
```

### Server Requirements

- Host `apple-app-site-association` file at `https://nestquest.app/.well-known/`
- Host `assetlinks.json` file at `https://nestquest.app/.well-known/`

### Acceptance Criteria

- [ ] Associated domains configured for iOS
- [ ] Intent filters configured for Android
- [ ] Server files hosted correctly
- [ ] Universal links working on iOS
- [ ] App links working on Android

---

## TICKET-025: Optimize Bundle Size

**Priority:** P2 - Medium
**Type:** Performance
**Component:** Build
**Estimate:** 2-3 days
**Assignee:** _Unassigned_

### Description

node_modules is 699MB. Bundle size optimization needed for faster downloads and better performance.

### Analysis Areas

| Package | Size Impact | Action |
|---------|-------------|--------|
| native-base | Large | Evaluate alternatives |
| lottie-react-native | 2MB+ | Lazy load animations |
| lucide-react-native | Large | Import only used icons |
| react-native-chart-kit | Medium | Lazy load charts |

### Optimization Strategies

1. **Tree shaking:** Ensure proper ES module imports
2. **Icon subsetting:** Import specific icons, not entire libraries
3. **Lazy loading:** Split code for features not immediately needed
4. **Image optimization:** Compress and resize images
5. **Remove unused dependencies:** Audit package.json

### Acceptance Criteria

- [ ] Bundle size analyzed with `npx expo export`
- [ ] Unused dependencies removed
- [ ] Icon imports optimized
- [ ] Heavy features lazy loaded
- [ ] Document final bundle size
- [ ] Target: < 50MB initial bundle

### Commands

```bash
cd mobile
npx expo export --platform ios
npx expo export --platform android
# Check .expo/dist/ folder sizes
```

---

## TICKET-026: Add Export Compliance Flag

**Priority:** P2 - Medium
**Type:** Compliance
**Component:** iOS
**Estimate:** 30 minutes
**Assignee:** _Unassigned_

### Description

iOS requires declaration of encryption usage for export compliance.

### Required Change

Add to `app.json`:

```json
{
  "expo": {
    "ios": {
      "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false
      }
    }
  }
}
```

### Notes

- Set to `false` if only using standard HTTPS
- Set to `true` if using custom encryption algorithms
- If `true`, may require export compliance documentation

### Acceptance Criteria

- [ ] `ITSAppUsesNonExemptEncryption` added to infoPlist
- [ ] Value correctly set based on encryption usage
- [ ] App Store Connect export compliance questions answered

---

## TICKET-027: Improve iOS Permission Descriptions

**Priority:** P2 - Medium
**Type:** UX / Compliance
**Component:** iOS
**Estimate:** 1 hour
**Assignee:** _Unassigned_

### Description

Current iOS permission descriptions are generic. Apple guidelines require explaining WHY the app needs access.

### Current (Generic)

```
"Allow $(PRODUCT_NAME) to access your calendars"
```

### Improved

```
"NestQuest uses your calendar to sync family events, appointments, and send timely reminders so your family never misses important moments."
```

### All Permissions to Improve

| Permission | Current | Improved |
|------------|---------|----------|
| Camera | Generic | "NestQuest uses your camera to capture photos for profile pictures, recipes, and documenting completed tasks." |
| Photo Library | Generic | "NestQuest accesses your photos to add images to recipes, family profiles, and shared memories." |
| Calendar | Generic | "NestQuest syncs with your calendar to manage family events and send reminders for appointments and tasks." |
| Location | Generic | "NestQuest uses location for family safety check-ins and location-based task reminders." |
| Microphone | Generic | "NestQuest uses your microphone for voice notes in family chat." |

### Acceptance Criteria

- [ ] All permission descriptions explain WHY access is needed
- [ ] Descriptions are user-friendly
- [ ] Descriptions mention specific features
- [ ] No rejection due to generic descriptions

---

## TICKET-028: Add Owner Field to app.json

**Priority:** P2 - Medium
**Type:** Configuration
**Component:** EAS
**Estimate:** 15 minutes
**Assignee:** _Unassigned_

### Description

The `owner` field is missing from app.json. This is required for EAS Build to associate the project with an Expo account.

### Required Change

```json
{
  "expo": {
    "owner": "your-expo-username-or-org"
  }
}
```

### Acceptance Criteria

- [ ] Owner field added with correct Expo account
- [ ] EAS Build works without owner prompts
- [ ] Project correctly linked in Expo dashboard

---

# P3 - LOW PRIORITY

> These tickets are nice-to-have improvements for future iterations.

---

## TICKET-029: Add Dark Mode Support

**Priority:** P3 - Low
**Type:** Feature
**Component:** UI/Theme
**Estimate:** 3-5 days
**Assignee:** _Unassigned_

### Description

App currently declares `userInterfaceStyle: "light"`. Many users prefer dark mode.

### Implementation

1. Update app.json: `"userInterfaceStyle": "automatic"`
2. Create dark theme in `src/config/theme.ts`
3. Update ThemeContext to detect system preference
4. Update all color literals to use theme tokens
5. Test all screens in both modes

### Acceptance Criteria

- [ ] Dark theme created
- [ ] Theme follows system preference
- [ ] Manual toggle in settings
- [ ] All screens tested in both modes
- [ ] No color contrast issues

---

## TICKET-030: Implement Centralized Logging Service

**Priority:** P3 - Low
**Type:** Infrastructure
**Component:** Debugging
**Estimate:** 1-2 days
**Assignee:** _Unassigned_

### Description

Replace scattered console.log statements with a centralized logging service that:
- Suppresses logs in production
- Sends errors to crash reporting
- Maintains dev debugging capability

### Implementation

```typescript
// src/utils/logger.ts
const logger = {
  debug: (...args) => __DEV__ && console.log('[DEBUG]', ...args),
  info: (...args) => __DEV__ && console.info('[INFO]', ...args),
  warn: (...args) => console.warn('[WARN]', ...args),
  error: (error, context) => {
    console.error('[ERROR]', error);
    crashReporting.captureException(error, context);
  },
};
```

### Acceptance Criteria

- [ ] Logger service created
- [ ] All console.log replaced with logger calls
- [ ] Production builds have no debug output
- [ ] Errors still captured and reported

---

## TICKET-031: Add E2E Test Coverage

**Priority:** P3 - Low
**Type:** Testing
**Component:** E2E
**Estimate:** 1-2 weeks
**Assignee:** _Unassigned_

### Description

Detox is configured but E2E tests may be limited. Critical user flows should have E2E coverage.

### Critical Flows to Test

1. **Onboarding:** New user signup and setup
2. **Authentication:** Login, logout, session persistence
3. **Core features:** Create task, complete mission, earn points
4. **Family:** Invite member, assign task
5. **Settings:** Update profile, change preferences

### Acceptance Criteria

- [ ] Detox running on iOS and Android
- [ ] All critical flows have E2E tests
- [ ] Tests run in CI/CD pipeline
- [ ] Test data properly cleaned up
- [ ] E2E tests stable (no flaky tests)

---

## TICKET-032: Configure Expo Updates for OTA

**Priority:** P3 - Low
**Type:** Infrastructure
**Component:** Deployment
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

expo-updates is not enabled. Without it, every change requires a full app store release.

### Current State

`android/app/src/main/AndroidManifest.xml` line 26:
```xml
android:value="false"  <!-- expo.modules.updates.ENABLED -->
```

### Benefits of OTA Updates

- Push bug fixes without app store review
- Faster iteration on non-native changes
- A/B testing capabilities
- Rollback capability

### Acceptance Criteria

- [ ] expo-updates enabled
- [ ] Update check on app launch
- [ ] Updates downloaded in background
- [ ] Update applied on next launch
- [ ] Rollback strategy documented

---

## TICKET-033: Fix Package Name Mismatch

**Priority:** P3 - Low
**Type:** Cleanup
**Component:** Configuration
**Estimate:** 30 minutes
**Assignee:** _Unassigned_

### Description

Package name in package.json doesn't match app name:

- `package.json`: `"name": "gofam-mobile"`
- `app.json`: `"slug": "nestquest-mobile"`

### Acceptance Criteria

- [ ] Decide on canonical name
- [ ] Update package.json name
- [ ] Update any references
- [ ] Verify no build issues

---

## TICKET-034: Metro Config Optimizations

**Priority:** P3 - Low
**Type:** Performance
**Component:** Build
**Estimate:** 2-4 hours
**Assignee:** _Unassigned_

### Description

Metro config is minimal. Optimizations could improve build times and bundle size.

### Current metro.config.js

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
module.exports = config;
```

### Potential Optimizations

```javascript
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable tree shaking
config.transformer.minifierConfig = {
  keep_classnames: true,
  keep_fnames: true,
  mangle: {
    keep_classnames: true,
    keep_fnames: true,
  },
};

// Optimize resolver
config.resolver.sourceExts = ['jsx', 'js', 'ts', 'tsx', 'json'];

module.exports = config;
```

### Acceptance Criteria

- [ ] Metro config optimized
- [ ] Build times measured before/after
- [ ] Bundle size measured before/after
- [ ] No build errors introduced

---

# Summary

## Ticket Count by Priority

| Priority | Count | Est. Effort |
|----------|-------|-------------|
| P0 - Critical | 8 | 3-5 days |
| P1 - High | 10 | 5-10 days |
| P2 - Medium | 10 | 2-3 weeks |
| P3 - Low | 6 | Ongoing |
| **Total** | **34** | **4-6 weeks** |

## Recommended Sprint Plan

### Sprint 1 (Week 1): Critical Blockers
- TICKET-001: Fix TypeScript Errors
- TICKET-002: Fix Duplicate Export
- TICKET-003: Fix Test Setup
- TICKET-004: Fix Test Failures
- TICKET-005: Security Vulnerabilities

### Sprint 2 (Week 2): Assets & Config
- TICKET-006: Create App Icons
- TICKET-007: Create Splash Screen
- TICKET-008: Complete Legal Docs
- TICKET-013: iOS Permissions
- TICKET-014: Android Permissions
- TICKET-018: Build Numbers

### Sprint 3 (Week 3): Quality & Infrastructure
- TICKET-009: ESLint Warnings
- TICKET-011: Analytics
- TICKET-012: Crash Reporting
- TICKET-015: Console Statements
- TICKET-017: Error Boundary

### Sprint 4 (Week 4): Testing & Polish
- TICKET-010: Test Coverage
- TICKET-016: Push Notifications
- TICKET-019: EAS Config
- Final QA and submission prep

---

**Document Version:** 1.0
**Last Updated:** November 25, 2025
