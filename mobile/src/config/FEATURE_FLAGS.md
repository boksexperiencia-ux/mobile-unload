# Feature Flags Documentation

## Overview

The feature flag system allows you to control the visibility and availability of features throughout the application. This is particularly useful for:

- Gradual feature rollouts
- A/B testing
- Disabling features during the mental load pivot
- Development and testing

## Configuration

Feature flags are defined in [src/config/featureFlags.ts](./featureFlags.ts).

### Available Flags

#### Gamification Features (Disabled by default)
- `GAMIFICATION` - Master toggle for all gamification features
- `ACHIEVEMENTS` - Achievement badges and milestones
- `STORE` - Rewards store for spending points
- `ARCADE` - Family games and activities
- `LEADERBOARD` - Family member rankings
- `POINTS_XP` - Points and experience displays
- `QUESTS` - Quest/mission system with gaming terminology

#### Mental Load Features (Enabled by default)
- `MENTAL_LOAD_DASHBOARD` - Visual mental load tracking and analytics
- `DELEGATION_CENTER` - Task delegation and accountability tracking
- `DAILY_BRIEFING` - Morning/evening briefing notifications
- `INVISIBLE_TASKS` - Track and visualize invisible labor

#### Automation Features (Enabled by default)
- `MEAL_AUTOPILOT` - Automated meal planning
- `BILL_AUTOPILOT` - Automated bill detection and reminders
- `AUTOMATION_SUGGESTIONS` - AI-powered automation recommendations

#### Other Features (Enabled by default)
- `PARTNER_COLLABORATION` - Partner onboarding and collaboration tools
- `SMART_NOTIFICATIONS` - Intelligent notification timing

## Usage

### Basic Usage with Hook

```typescript
import { useFeatureFlag } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';

const MyComponent = () => {
  const isGamificationEnabled = useFeatureFlag(FeatureFlag.GAMIFICATION);

  return (
    <View>
      {isGamificationEnabled ? (
        <GamificationUI />
      ) : (
        <MentalLoadUI />
      )}
    </View>
  );
};
```

### Using Context Directly

```typescript
import { useFeatureFlagContext } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';

const MyComponent = () => {
  const { isFeatureEnabled, toggleFeature } = useFeatureFlagContext();

  const handleToggle = async () => {
    await toggleFeature(FeatureFlag.ARCADE);
  };

  return (
    <View>
      <Text>Arcade: {isFeatureEnabled(FeatureFlag.ARCADE) ? 'ON' : 'OFF'}</Text>
      <Button onPress={handleToggle}>Toggle</Button>
    </View>
  );
};
```

### Higher-Order Component (HOC)

```typescript
import { withFeatureFlag } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';

const GamificationScreen = () => {
  return <View><Text>Gamification Content</Text></View>;
};

const FallbackScreen = () => {
  return <View><Text>Feature Not Available</Text></View>;
};

// Wrap component with feature flag
export default withFeatureFlag(
  FeatureFlag.GAMIFICATION,
  GamificationScreen,
  FallbackScreen  // Optional fallback
);
```

### Conditional Navigation

```typescript
import { useFeatureFlag } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';
import { router } from '@/utils/navigation';

const NavigationMenu = () => {
  const showArcade = useFeatureFlag(FeatureFlag.ARCADE);
  const showStore = useFeatureFlag(FeatureFlag.STORE);

  return (
    <View>
      {showArcade && (
        <Button onPress={() => router.push('/arcade')}>
          Arcade Room
        </Button>
      )}
      {showStore && (
        <Button onPress={() => router.push('/store')}>
          Rewards Store
        </Button>
      )}
    </View>
  );
};
```

## Development Tools

### Feature Flag Debug Panel

In development mode (`__DEV__`), a floating button (🚩) appears in the bottom-right corner of the app. Tapping it opens the Feature Flag Debug Panel where you can:

- View all feature flags organized by category
- Toggle flags on/off in real-time
- See descriptions of each flag
- Reset all flags to default values

**Note:** The debug panel is only visible in development builds and is automatically removed from production builds.

### Accessing the Debug Panel

1. Run the app in development mode: `npm start`
2. Look for the 🚩 floating button in the bottom-right corner
3. Tap it to open the debug panel
4. Toggle any flags to test different feature combinations
5. Changes are persisted in AsyncStorage

## Persistence

Feature flags are automatically persisted to AsyncStorage and survive app restarts. The storage key is `@nestquest:feature_flags`.

### Clearing Stored Flags

To clear stored flags and reset to defaults:

1. Open the Feature Flag Debug Panel
2. Tap "Reset to Defaults"

Or programmatically:

```typescript
const { resetFeatureFlags } = useFeatureFlagContext();
await resetFeatureFlags();
```

## Testing

### Testing with Custom Flags

```typescript
import { render } from '@testing-library/react-native';
import { FeatureFlagProvider } from '@/contexts/FeatureFlagContext';
import { FeatureFlag } from '@/config/featureFlags';

test('renders with gamification enabled', () => {
  const { getByText } = render(
    <FeatureFlagProvider
      initialFlags={{ [FeatureFlag.GAMIFICATION]: true }}
    >
      <MyComponent />
    </FeatureFlagProvider>
  );

  expect(getByText('Gamification Content')).toBeTruthy();
});
```

### Running Feature Flag Tests

```bash
npm test -- FeatureFlagContext.test
```

## Adding New Feature Flags

1. **Add to enum** in `src/config/featureFlags.ts`:
   ```typescript
   export enum FeatureFlag {
     // ... existing flags
     NEW_FEATURE = 'newFeature',
   }
   ```

2. **Add to default config**:
   ```typescript
   export const DEFAULT_FEATURE_FLAGS: FeatureFlagConfig = {
     // ... existing defaults
     [FeatureFlag.NEW_FEATURE]: false,
   };
   ```

3. **Add metadata** for the debug panel:
   ```typescript
   export const FEATURE_FLAG_METADATA: Record<FeatureFlag, FeatureFlagMetadata> = {
     // ... existing metadata
     [FeatureFlag.NEW_FEATURE]: {
       name: 'New Feature',
       description: 'Description of what this feature does',
       category: 'other',
     },
   };
   ```

4. **Use in components**:
   ```typescript
   const isNewFeatureEnabled = useFeatureFlag(FeatureFlag.NEW_FEATURE);
   ```

## Best Practices

1. **Always use feature flags for new features** during the pivot period
2. **Keep flag names descriptive** and use the enum, never strings
3. **Document flag purpose** in the metadata
4. **Clean up unused flags** after features are fully rolled out or removed
5. **Test both enabled and disabled states** of flagged features
6. **Don't nest feature flags deeply** - keep conditional logic simple
7. **Use HOCs for entire screens** that should be feature-flagged

## Architecture Notes

The feature flag system is integrated into the app's provider hierarchy at [app/_layout.tsx](../../app/_layout.tsx):

```
Provider (Redux)
└── PersistGate
    └── NativeBaseProvider
        └── SafeAreaProvider
            └── FeatureFlagProvider  ← Feature flags available here
                └── ThemeProvider
                    └── AuthProvider
                        └── App Content
```

This ensures feature flags are loaded early and available to all components.
