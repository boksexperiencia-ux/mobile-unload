/**
 * Test Utilities for Meals Feature
 * Provides common test setup and helper functions
 */

import React from 'react';
import { render, RenderOptions } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { NativeBaseProvider } from 'native-base';
import { configureStore, PreloadedState } from '@reduxjs/toolkit';

// Import reducers
import mealsReducer from '../../store/mealsSlice';
import mealStatsReducer from '../../store/mealStatsSlice';
import gamificationReducer from '@/features/gamification/store/gamificationSlice';
import authReducer from '@/features/auth/store/authSlice';

// Define the root state type
interface RootState {
  meals: ReturnType<typeof mealsReducer>;
  mealStats: ReturnType<typeof mealStatsReducer>;
  gamification: ReturnType<typeof gamificationReducer>;
  auth: ReturnType<typeof authReducer>;
}

/**
 * Create a test store with optional preloaded state
 */
export const createTestStore = (preloadedState?: PreloadedState<RootState>) => {
  return configureStore({
    reducer: {
      meals: mealsReducer,
      mealStats: mealStatsReducer,
      gamification: gamificationReducer,
      auth: authReducer,
    },
    preloadedState,
  });
};

/**
 * NativeBase initial window metrics for testing
 */
export const inset = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/**
 * Custom render function with all necessary providers
 */
interface ExtendedRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: PreloadedState<RootState>;
  store?: ReturnType<typeof createTestStore>;
}

export const renderWithProviders = (
  component: React.ReactElement,
  {
    preloadedState,
    store = createTestStore(preloadedState),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <NativeBaseProvider initialWindowMetrics={inset}>
        {children}
      </NativeBaseProvider>
    </Provider>
  );

  return {
    store,
    ...render(component, { wrapper: Wrapper, ...renderOptions }),
  };
};

/**
 * Wait for async updates
 */
export const waitForUpdates = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

/**
 * Create mock auth state
 */
export const createMockAuthState = (overrides = {}) => ({
  user: {
    id: 'test-user-001',
    name: 'Test User',
    email: 'test@example.com',
    familyId: 'test-family-001',
  },
  token: 'test-token',
  isAuthenticated: true,
  loading: false,
  error: null,
  ...overrides,
});

/**
 * Create mock gamification state
 */
export const createMockGamificationState = (userId = 'test-user-001', overrides = {}) => ({
  userStats: {
    [userId]: {
      userId,
      totalXP: 0,
      level: 1,
      tickets: 0,
      achievements: [],
      badges: [],
      rewards: [],
      updatedAt: new Date().toISOString(),
      ...overrides,
    },
  },
  loading: false,
  error: null,
});

/**
 * Re-export everything from React Testing Library
 */
export * from '@testing-library/react-native';
