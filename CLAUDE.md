# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**NestQuest Mobile** is a React Native mobile application (iOS & Android) for family management and organization. This is a mobile-first implementation built with Expo, featuring calendar management, budget tracking, task/mission systems, family chat, meal planning, health tracking, and gamification.

**Key Facts:**
- React Native 0.81.5 with Expo SDK ~54.0.21
- File-based routing with Expo Router v6
- TypeScript with strict mode enabled
- Redux Toolkit for state management
- Feature-based architecture with vertical slices
- Offline-first design with Redux Persist
- Multi-language support (English, Spanish, French)
- Comprehensive testing (Jest, Detox E2E)

**Working Directory:** All commands should be run from the `mobile/` directory unless otherwise specified.

## Development Commands

### Running the App
```bash
npm start              # Start Expo dev server
npm run android        # Run on Android
npm run ios            # Run on iOS
```

### Testing
```bash
npm test                    # Run Jest tests (all tests)
npm run test:watch          # Jest watch mode
npm run test:coverage       # Coverage report (70% threshold)
npm run test:ci             # CI mode (no watch, with coverage)
npm run type-check          # TypeScript validation

# E2E Testing
npm run e2e:build:ios      # Build iOS E2E
npm run e2e:test:ios       # Run iOS E2E
npm run e2e:build:android  # Build Android E2E
npm run e2e:test:android   # Run Android E2E
```

### Code Quality
```bash
npm run lint           # ESLint (fails on warnings)
npm run lint:fix       # Auto-fix ESLint issues
```

### Building & Deployment
```bash
npm run build:android      # EAS build for Android
npm run build:ios          # EAS build for iOS
npm run submit:android     # Submit to Play Store
npm run submit:ios         # Submit to App Store
```

### Utilities
```bash
npm run clear:cache          # Clear Metro cache
```

### Diagnostic Scripts

The `mobile/scripts/` directory contains validation and diagnostic tools for advanced analysis:

```bash
# Run scripts directly with node or bash
node scripts/dependency-analyzer.js        # Analyze circular dependencies
node scripts/import-path-validator.js      # Validate import paths
node scripts/module-validation.js          # Check module exports
./scripts/final-validation.sh              # Pre-release validation
```

See `mobile/scripts/README.md` for complete documentation.

## Architecture

### File-Based Routing (Expo Router)

Routes are defined by the file structure in `mobile/app/`. The app uses route groups:

- `(auth)/` - Authentication screens (sign-in, sign-up)
- `(drawer)/` - Main app with drawer navigation
  - `(tabs)/` - Tab navigation (dashboard, tasks, quests, achievements, store)
- `(modals)/` - Modal presentations

**Navigation:** The app uses Expo Router for navigation. Use the navigation utilities from [src/utils/navigation.ts](mobile/src/utils/navigation.ts):

```typescript
import { useNavigation, router } from '@/utils/navigation';

// In components - use the hook
const navigation = useNavigation();
navigation.navigate('/path/to/screen');
navigation.goBack();

// Or use router directly for programmatic navigation
import { router } from '@/utils/navigation';
router.push('/path/to/screen');
router.replace('/path/to/screen');
router.back();
```

**Important Navigation Patterns:**
- Always use `@/utils/navigation` instead of `@react-navigation/native`
- Use file-based routes (e.g., `/missions`, `/budget`, `/calendar`)
- For dynamic routes, use `[id]` syntax: `/missions/[id]`
- Pass params using: `router.push({ pathname: '/missions/[id]', params: { id: '123' } })`

**Root Layout:** [app/_layout.tsx](mobile/app/_layout.tsx) establishes provider hierarchy:
1. **Storage Initialization** - AsyncStorage and offline queue are initialized before app renders
2. Redux Provider + PersistGate
3. NativeBaseProvider (UI components)
4. SafeAreaProvider
5. ThemeProvider
6. AuthProvider

**Note:** The app displays a loading screen with "Initializing NestQuest..." until storage systems are ready. This ensures offline-first capabilities are available from the start.

### Recent Route Structure Development

The app recently underwent significant expansion of the drawer navigation routes. Many new screen files have been added to `app/(drawer)/` including:
- Budget management screens (overview, goals, transactions, recommendations)
- Calendar features (events, reminders, export)
- Health tracking (records, medication tracker)
- Meal planning (planner, recipes, grocery lists)
- Notification system (settings, analytics, testing)
- Settings screens (accessibility, security, parental controls, household)
- And many more feature screens

These new routes represent the full feature set of the NestQuest app and are currently being integrated.

### Feature-Based Organization

Each feature is self-contained in `mobile/src/features/[feature-name]/`:

```
features/[feature-name]/
├── components/     # Feature UI components
├── store/         # Redux slice
├── types/         # TypeScript definitions
├── hooks/         # Custom hooks
├── services/      # API/business logic
└── __tests__/     # Tests
```

**Available Features:**
- `auth` - Authentication & user management
- `budget` - Budget management, transactions
- `calendar` - Family calendar, events, reminders
- `chat` - Family messaging
- `missions` - Task/quest system
- `gamification` - Points, achievements, rewards
- `family` - Member management
- `health` - Health records, medication tracking
- `meals` - Meal planning, recipes, grocery lists
- `arcade` - Family games
- `analytics` - Progress tracking
- `settings` - App configuration
- `onboarding` - User onboarding flows
- `notifications` - Push notifications
- `help` - Help & support

### State Management

**Redux Toolkit** with Redux Persist:
- Store configuration: [src/store/index.ts](mobile/src/store/index.ts)
- Feature slices in `features/[name]/store/`
- Offline-first with AsyncStorage persistence
- Custom middleware: localStorage, optimisticUpdate, network, lightweightLogger (dev only)
- Type-safe hooks: `useAppDispatch`, `useAppSelector`

**Pattern:**
```typescript
import { useAppDispatch, useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';

const user = useAppSelector(selectUser);
const dispatch = useAppDispatch();
```

### Path Aliases

TypeScript and Babel are configured with path aliases:

```typescript
@/*          -> ./src/*
```

**Always use `@/` imports** for consistency. Babel module-resolver ensures correct resolution.

### Component Structure

Components are organized by purpose in `mobile/src/components/`:

- `ui/` - Atomic UI components (Button, Input, Card)
- `dashboard/` - Dashboard-specific components
- `common/` - Shared components
- `forms/` - Form components
- `layout/` - Layout components
- `charts/` - Data visualization
- `media/` - Media components
- `debug/` - Development tools
- `performance/` - Performance monitoring

### Services Layer

Cross-cutting services in `mobile/src/services/`:

- **analytics** - Event tracking, feature flags, A/B testing
- **storage** - Offline database, local persistence
- **performance** - Monitoring, metrics, optimization
- **notifications** - Push & local notifications
- **sync** - Offline sync, conflict resolution
- **aiRecommendations** - Smart suggestions
- **gamification** - Points, achievements
- **renewal** - Budget & calendar renewals

**Import Pattern:** Services use defensive imports with try-catch for graceful degradation.

## Important Patterns & Conventions

### Internationalization (i18n)

All user-facing text MUST use i18n:

```typescript
import { useTranslation } from 'react-i18next';

const { t } = useTranslation();
return <Text>{t('key.path')}</Text>;
```

Translation files: `mobile/src/i18n/locales/{en,es,fr}/`

### Offline-First Design

- Redux Persist automatically syncs state to AsyncStorage
- Use optimistic updates for better UX
- Handle network failures gracefully
- Sync middleware resolves conflicts

### Theme & Styling

- NativeBase for UI components
- Custom theme in [src/config/theme.ts](mobile/src/config/theme.ts)
- ThemeContext for dynamic theme switching
- Use design tokens (colors, spacing, typography)

### Error Handling

- Defensive coding with try-catch blocks
- Graceful degradation for missing services
- Console warnings in dev mode
- User-friendly error messages

### Performance

- Lazy loading for heavy components
- Performance monitoring service
- React.memo for expensive components
- Avoid unnecessary re-renders

## Configuration Files

### Environment Variables
- `.env.example` - Template for environment vars
- Validated with Zod schemas in [src/config/env.ts](mobile/src/config/env.ts)

### App Configuration
- `mobile/app.json` - Expo app configuration
- Bundle ID: `com.nestquest.mobile`
- URL scheme: `nestquest`

### TypeScript
- Extends `expo/tsconfig.base`
- Strict mode enabled
- Path aliases configured

### ESLint
- Extends `@react-native/eslint-config`
- Relaxed rules for mobile development
- TypeScript and React Native plugins enabled

### Jest
- Preset: `jest-expo`
- 70% coverage threshold (branches, functions, lines, statements)
- Path alias support

### Detox
- iOS: iPhone 14 simulator
- Android: Pixel_7_API_33 emulator

## Critical Considerations

### Security
- Never commit API keys or secrets
- Use Expo SecureStore for sensitive data
- Validate all user inputs with Zod
- Be aware of OWASP Mobile Top 10

### Native Modules
Access native features via Expo modules:
- Calendar: `expo-calendar`
- Notifications: `expo-notifications`
- Storage: `expo-sqlite`, `expo-secure-store`
- Auth: `expo-local-authentication`
- Media: `expo-image-picker`, `expo-document-picker`

### Testing Requirements
- Unit tests for business logic
- Integration tests for features
- E2E tests for critical flows
- Maintain 70% coverage threshold

### Common Pitfalls
1. **Don't bypass file-based routing** - routes are defined by file structure in `app/`
2. **Don't use React Navigation hooks directly** - always import from `@/utils/navigation`
3. **Don't skip i18n** - all text must be translatable
4. **Don't ignore TypeScript errors** - strict mode is enforced
5. **Don't create deep component hierarchies** - keep it flat
6. **Don't forget offline scenarios** - app must work offline
7. **Don't import without path aliases** - use `@/` imports
8. **Don't use old navigation patterns** - the app has fully migrated to Expo Router

## Development Workflow

### Adding a New Feature
1. Create feature folder in `src/features/[name]/`
2. Create Redux slice in `features/[name]/store/`
3. Add route in `app/` if needed
4. Update route constants in [src/config/routes.ts](mobile/src/config/routes.ts)
5. Add i18n keys in `src/i18n/locales/`
6. Write tests in `__tests__/`

### Adding a New Screen
1. Create file in `app/` following file-based routing conventions
2. Use route groups: `(auth)`, `(drawer)`, `(tabs)`, `(modals)`
3. Import navigation from `@/utils/navigation`:
   ```typescript
   import { useNavigation, router } from '@/utils/navigation';
   ```
4. Use Expo Router navigation patterns:
   - `router.push('/screen-name')` for navigation
   - `router.back()` for going back
   - `router.replace('/screen-name')` for replacing the current screen
5. Implement screen component in `src/features/[name]/components/` or `src/screens/`

### Debugging
- Use React Native Debugger
- Enable performance dashboard in dev mode
- Check Metro bundler output
- Use `npm run clear:cache` if modules fail to load

## Project Structure

```
mobile-gofam/
├── mobile/                    # Main mobile app
│   ├── app/                  # Expo Router (file-based routes)
│   │   ├── _layout.tsx       # Root layout with providers
│   │   ├── index.tsx         # Entry point
│   │   ├── (auth)/           # Auth screens
│   │   ├── (drawer)/         # Drawer navigation
│   │   │   └── (tabs)/       # Tab navigation
│   │   └── (modals)/         # Modal screens
│   │
│   ├── src/
│   │   ├── features/         # Feature modules (vertical slices)
│   │   ├── components/       # Reusable UI components
│   │   ├── services/         # Cross-cutting services
│   │   ├── store/            # Redux store config
│   │   ├── hooks/            # Custom React hooks
│   │   ├── config/           # App configuration
│   │   ├── i18n/             # Internationalization
│   │   ├── navigation/       # Navigation helpers
│   │   ├── types/            # TypeScript types
│   │   ├── contexts/         # React Context providers
│   │   └── utils/            # Utilities
│   │
│   ├── android/              # Android native code
│   ├── ios/                  # iOS native code
│   ├── scripts/              # Build & validation scripts
│   └── e2e/                  # E2E tests
│
└── .kiro/specs/              # Project specifications
```

## Additional Resources

- Project specs: `.kiro/specs/`
- App store materials: `mobile/app-store/`
- Launch checklist: `mobile/scripts/launch-checklist.md`
