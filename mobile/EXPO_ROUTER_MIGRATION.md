# Expo Router Migration Guide

## Overview

The mobile application has been migrated from React Navigation to **Expo Router** following modern React Native best practices and file-based routing.

## New Architecture

### File-Based Routing (`app/` directory)

```
mobile/
├── app/                              # Routes (UI and navigation)
│   ├── _layout.tsx                   # Root layout (theme, providers)
│   ├── index.tsx                     # Entry point with auth redirect
│   ├── (auth)/                       # Authentication group
│   │   ├── _layout.tsx               # Auth layout
│   │   ├── sign-in.tsx               # Sign in screen
│   │   └── sign-up.tsx               # Sign up screen
│   ├── (tabs)/                       # Main app tabs
│   │   ├── _layout.tsx               # Tab navigation layout
│   │   ├── dashboard.tsx             # Home dashboard
│   │   ├── tasks.tsx                 # Tasks screen
│   │   ├── quests.tsx                # Quest board
│   │   ├── achievements.tsx          # Achievements
│   │   └── store.tsx                 # Reward store
│   └── (modals)/                     # Modal screens
│       └── help.tsx                  # Help modal
```

### Feature-Based Architecture (`src/` directory)

```
src/
├── features/                         # Vertical slice by feature
│   ├── auth/                         # Authentication feature
│   ├── missions/                     # Mission management
│   ├── family/                       # Family management
│   └── gamification/                 # Achievements & rewards
├── components/                       # Reusable UI components
│   ├── ui/                          # Atomic components (Button, Input)
│   ├── feedback/                    # Toasts, EmptyState, ErrorBoundary
│   └── form/                        # Form components
├── services/                        # Cross-cutting services
│   ├── api/                         # HTTP client and API calls
│   ├── auth/                        # Authentication service
│   ├── analytics/                   # Analytics service
│   └── storage/                     # Local storage wrapper
├── config/                          # Configuration
│   ├── env.ts                       # Environment variables (Zod validated)
│   ├── theme.ts                     # Design system
│   └── routes.ts                    # Route constants
├── lib/                             # Pure utilities and adapters
├── store/                           # Global state (Zustand)
├── types/                           # TypeScript types
└── test/                            # Test utilities
```

## Key Benefits

### 1. **File-Based Routing**

- Automatic route generation based on file structure
- Type-safe navigation with Expo Router
- Nested layouts and route groups
- Modal and stack navigation patterns

### 2. **Feature-Based Organization**

- Each feature is self-contained
- Clear boundaries between features
- Easier to maintain and scale
- Better code organization

### 3. **Modern Tooling**

- **Zod** for environment variable validation
- **Zustand** for lightweight state management
- **TypeScript** with strict configuration
- **Expo Router** for navigation

### 4. **Clean Architecture Principles**

- Separation of concerns
- Dependency inversion
- Testable components
- Scalable structure

## Configuration Updates

### Environment Variables

Environment variables are now validated using Zod in `src/config/env.ts`:

```typescript
const envSchema = z.object({
  API_BASE_URL: z.string().url(),
  SUPABASE_URL: z.string().url(),
  // ... other variables
});
```

### Theme System

Centralized theme configuration in `src/config/theme.ts`:

```typescript
export const theme = {
  colors: {
    /* ... */
  },
  spacing: {
    /* ... */
  },
  typography: {
    /* ... */
  },
};
```

### Route Constants

Type-safe route definitions in `src/config/routes.ts`:

```typescript
export const routes = {
  auth: {
    signIn: '/(auth)/sign-in',
    signUp: '/(auth)/sign-up',
  },
  // ... other routes
};
```

## Migration Benefits

### Before (React Navigation)

- Manual route configuration
- Complex navigation setup
- Scattered screen files
- Mixed concerns in components

### After (Expo Router)

- Automatic route generation
- File-based navigation
- Organized feature structure
- Clear separation of concerns

## Usage Examples

### Navigation

```typescript
import { router } from 'expo-router';

// Navigate to a screen
router.push('/(tabs)/dashboard');

// Navigate with parameters
router.push('/mission/123');

// Go back
router.back();
```

### Layouts

```typescript
// Root layout with providers
export default function RootLayout() {
  return (
    <QueryClientProvider>
      <ThemeProvider>
        <Stack>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
```

### Route Groups

- `(auth)` - Authentication screens
- `(tabs)` - Main app navigation
- `(modals)` - Modal presentations

## Next Steps

1. **Implement Features**: Add business logic to feature modules
2. **Add Components**: Create reusable UI components
3. **Setup State**: Configure Zustand stores for global state
4. **Add Services**: Implement API services and utilities
5. **Testing**: Add unit and integration tests

## Development Commands

```bash
# Start development server
npm run start

# Run on specific platform
npm run ios
npm run android

# Build for production
npm run build:ios
npm run build:android
```

## Resources

- [Expo Router Documentation](https://expo.github.io/router/)
- [React Native Best Practices](https://reactnative.dev/docs/performance)
- [Zustand State Management](https://github.com/pmndrs/zustand)
- [Zod Validation](https://zod.dev/)
