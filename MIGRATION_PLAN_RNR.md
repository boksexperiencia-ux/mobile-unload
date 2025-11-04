# Migration Plan: NativeBase → React Native Reusables

## Executive Summary

This document outlines the complete migration from **NativeBase 3.4.28** to **React Native Reusables (RNR)** with NativeWind v4 for the NestQuest Mobile application.

**Migration Benefits:**
- ✅ Built-in accessibility (fixes critical app store rejection risk)
- ✅ Smaller bundle size (~40% reduction expected)
- ✅ Modern TailwindCSS styling (faster development)
- ✅ Better TypeScript support
- ✅ Active maintenance and community
- ✅ Components live in your codebase (full customization)

**Estimated Effort:** 3-5 days for full migration
**Risk Level:** Medium (requires testing but straightforward component replacement)

---

## Phase 1: Setup & Configuration (Day 1)

### 1.1 Install Dependencies

```bash
cd mobile

# Install React Native Reusables CLI and NativeWind v4
npm install nativewind@^4.0.0
npm install react-native-reanimated@~3.17.4
npm install react-native-safe-area-context@5.4.0
npm install --save-dev tailwindcss@^3.4.17
npm install --save-dev prettier-plugin-tailwindcss@^0.5.11

# Install RNR CLI for component generation
npm install --save-dev @react-native-reusables/cli
```

### 1.2 Initialize React Native Reusables

```bash
# This will set up the component structure
npx @react-native-reusables/cli@latest init
```

### 1.3 Configure TailwindCSS

Create `mobile/tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Map your existing theme colors
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',  // Your primary color
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        // Add other custom colors from your theme
      },
      fontFamily: {
        // Map your fonts
      },
    },
  },
  plugins: [],
};
```

### 1.4 Configure Metro Bundler

Update `mobile/metro.config.js`:

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, {
  input: './global.css',
  configPath: './tailwind.config.js',
});
```

### 1.5 Create Global CSS

Create `mobile/global.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 1.6 TypeScript Configuration

Create `mobile/nativewind-env.d.ts`:

```typescript
/// <reference types="nativewind/types" />
```

### 1.7 Import Global CSS

Update `mobile/app/_layout.tsx` to import global.css at the top:

```typescript
import '../global.css';
```

---

## Phase 2: Add Core Components (Day 1-2)

Use the CLI to add essential components:

```bash
npx @react-native-reusables/cli@latest add button
npx @react-native-reusables/cli@latest add input
npx @react-native-reusables/cli@latest add card
npx @react-native-reusables/cli@latest add text
npx @react-native-reusables/cli@latest add dialog
npx @react-native-reusables/cli@latest add alert-dialog
npx @react-native-reusables/cli@latest add select
npx @react-native-reusables/cli@latest add checkbox
npx @react-native-reusables/cli@latest add switch
npx @react-native-reusables/cli@latest add badge
npx @react-native-reusables/cli@latest add avatar
npx @react-native-reusables/cli@latest add tabs
npx @react-native-reusables/cli@latest add dropdown-menu
npx @react-native-reusables/cli@latest add toast
npx @react-native-reusables/cli@latest add progress
npx @react-native-reusables/cli@latest add separator
```

This creates components in `mobile/components/ui/` that you can customize.

---

## Phase 3: Component Migration Mapping

### NativeBase → React Native Reusables

| NativeBase Component | RNR Equivalent | Migration Notes |
|---------------------|----------------|-----------------|
| `<Box>` | `<View>` with Tailwind classes | Use `className="flex flex-col p-4"` |
| `<Text>` | `<Text>` from RNR | Use `className="text-lg font-semibold"` |
| `<Heading>` | `<Text>` with size classes | `className="text-2xl font-bold"` |
| `<Button>` | `<Button>` from RNR | Has variant prop: default, destructive, outline, etc. |
| `<Input>` | `<Input>` from RNR | Fully accessible by default |
| `<VStack>` | `<View>` | `className="flex flex-col gap-4"` |
| `<HStack>` | `<View>` | `className="flex flex-row gap-4"` |
| `<Center>` | `<View>` | `className="flex items-center justify-center"` |
| `<Pressable>` | `<Pressable>` (React Native) | Use with Tailwind classes |
| `<Icon>` | Keep `lucide-react-native` | Already installed, works great |
| `<Modal>` | `<Dialog>` from RNR | More accessible |
| `<AlertDialog>` | `<AlertDialog>` from RNR | Built-in |
| `<Select>` | `<Select>` from RNR | Native picker support |
| `<Checkbox>` | `<Checkbox>` from RNR | Accessible |
| `<Switch>` | `<Switch>` from RNR | Native switch |
| `<Badge>` | `<Badge>` from RNR | Multiple variants |
| `<Avatar>` | `<Avatar>` from RNR | Image support |
| `<Spinner>` | `<ActivityIndicator>` | React Native built-in |
| `<Toast>` | `<Toast>` from RNR | Better UX |
| `<Progress>` | `<Progress>` from RNR | Animated |

---

## Phase 4: Migration Strategy (Day 2-4)

### 4.1 Update Root Layout

**File:** `mobile/app/_layout.tsx`

**Changes:**
1. Remove `NativeBaseProvider`
2. Keep other providers (Redux, SafeArea, Theme, Auth)
3. Add global.css import

```typescript
import '../global.css';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { store, persistor } from '../src/store';
import '../src/i18n/config';

export default function RootLayout() {
  // ... storage initialization logic ...

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <ThemeProvider>
            <AuthProvider>
              <Slot />
              <StatusBar style="auto" />
            </AuthProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}
```

### 4.2 Migration Order (Bottom-Up Approach)

1. **UI Components** (`mobile/src/components/ui/`)
   - Create wrapper components if needed
   - Establish pattern for rest of app

2. **Common Components** (`mobile/src/components/common/`)
   - LoadingSpinner
   - ErrorBoundary
   - EmptyState

3. **Feature Components** (by feature priority)
   - Start with `auth` (most critical)
   - Then `missions`, `budget`, `calendar`
   - Finally remaining features

4. **Screen Components**
   - Auth screens first
   - Dashboard/tabs
   - Drawer screens (59 screens)

### 4.3 Migration Pattern Example

**Before (NativeBase):**
```tsx
import { Box, Text, Button, VStack } from 'native-base';

export function ExampleComponent() {
  return (
    <Box bg="white" p={4} borderRadius="md">
      <VStack space={4}>
        <Text fontSize="xl" fontWeight="bold">
          Hello World
        </Text>
        <Button colorScheme="primary" onPress={handlePress}>
          Click Me
        </Button>
      </VStack>
    </Box>
  );
}
```

**After (RNR + NativeWind):**
```tsx
import { View, Text } from 'react-native';
import { Button } from '@/components/ui/button';

export function ExampleComponent() {
  return (
    <View className="bg-white p-4 rounded-md">
      <View className="flex flex-col gap-4">
        <Text className="text-xl font-bold">
          Hello World
        </Text>
        <Button onPress={handlePress}>
          <Text>Click Me</Text>
        </Button>
      </View>
    </View>
  );
}
```

### 4.4 Styling Conversion Guide

| NativeBase Props | NativeWind Classes |
|-----------------|-------------------|
| `p={4}` | `className="p-4"` |
| `mt={2}` | `className="mt-2"` |
| `bg="primary.500"` | `className="bg-primary-500"` |
| `borderRadius="md"` | `className="rounded-md"` |
| `fontSize="xl"` | `className="text-xl"` |
| `fontWeight="bold"` | `className="font-bold"` |
| `flex={1}` | `className="flex-1"` |
| `alignItems="center"` | `className="items-center"` |
| `justifyContent="center"` | `className="justify-center"` |
| `flexDirection="row"` | `className="flex-row"` |

---

## Phase 5: Testing & Validation (Day 4-5)

### 5.1 Type Checking
```bash
npm run type-check
```

### 5.2 Linting
```bash
npm run lint:fix
```

### 5.3 Testing
```bash
npm test
npm run test:coverage
```

### 5.4 Manual Testing
```bash
# Clear cache and restart
npm run clear:cache
npm start

# Test on both platforms
npm run ios
npm run android
```

### 5.5 Test Checklist

- [ ] Authentication flow (sign-in, sign-up)
- [ ] Navigation (drawer, tabs, modals)
- [ ] All 59 drawer screens render correctly
- [ ] Forms (input, validation, submission)
- [ ] Modals and dialogs
- [ ] Theme switching
- [ ] Dark mode support
- [ ] Accessibility (screen reader testing)
- [ ] Performance (no jank, smooth animations)
- [ ] Offline mode functionality

---

## Phase 6: Cleanup (Day 5)

### 6.1 Remove NativeBase

```bash
npm uninstall native-base
```

### 6.2 Remove Unused Code

- Delete old theme configuration if not needed
- Remove NativeBase imports across codebase
- Clean up any wrapper components

### 6.3 Update Documentation

- Update CLAUDE.md
- Update README if applicable
- Document new component patterns

---

## Risk Mitigation

### Potential Issues

1. **Custom NativeBase Themes**
   - **Solution:** Map custom theme values to Tailwind config

2. **Complex Layout Components**
   - **Solution:** Migrate incrementally, keep both libraries temporarily

3. **Accessibility Regressions**
   - **Solution:** Test with screen readers on both platforms

4. **Performance Issues**
   - **Solution:** Monitor with Performance monitoring service

5. **Breaking Changes in Dependencies**
   - **Solution:** Test thoroughly on both iOS and Android

### Rollback Plan

If migration fails:
1. Keep NativeBase installed until migration is complete
2. Use feature flags to enable/disable new components
3. Git branches for easy rollback

---

## Success Metrics

- ✅ All components migrated and functional
- ✅ Type checking passes without errors
- ✅ All tests pass
- ✅ Bundle size reduced by 30-40%
- ✅ Accessibility score improved
- ✅ No visual regressions
- ✅ Performance maintained or improved

---

## Timeline Summary

| Phase | Duration | Tasks |
|-------|----------|-------|
| Phase 1 | 4 hours | Setup, install, configure |
| Phase 2 | 2 hours | Add RNR components |
| Phase 3 | 1 hour | Planning |
| Phase 4 | 2-3 days | Component migration |
| Phase 5 | 1 day | Testing & validation |
| Phase 6 | 2 hours | Cleanup & docs |
| **Total** | **3-5 days** | Full migration |

---

## Next Steps

1. Review and approve this migration plan
2. Create a Git branch: `feature/migrate-to-rnr`
3. Begin Phase 1: Setup & Configuration
4. Migrate one feature completely as proof-of-concept
5. Continue with full migration

---

## References

- [React Native Reusables Docs](https://reactnativereusables.com/)
- [NativeWind v4 Docs](https://www.nativewind.dev/)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Expo Tailwind Guide](https://docs.expo.dev/guides/tailwind/)
