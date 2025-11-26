/**
 * Meals Feature Test Utilities
 * Provides render helpers and mock state creators for testing meals components
 */

import React, { PropsWithChildren, ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { NativeBaseProvider } from 'native-base';

// Feature slices
import authSlice, { AuthState } from '../../auth/store/authSlice';
import gamificationSlice, { GamificationState } from '../../gamification/store/gamificationSlice';
import mealsSlice from '../store/mealsSlice';
import mealStatsSlice from '../store/mealStatsSlice';
import mealPreferencesSlice from '../store/preferencesSlice';

// Combined reducer for tests
const testRootReducer = combineReducers({
  auth: authSlice,
  gamification: gamificationSlice,
  meals: mealsSlice,
  mealStats: mealStatsSlice,
  mealPreferences: mealPreferencesSlice,
});

type TestRootState = ReturnType<typeof testRootReducer>;

// NativeBase theme for tests
const inset = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

interface ExtendedRenderOptions extends Omit<RenderOptions, 'queries'> {
  preloadedState?: Partial<TestRootState>;
  store?: ReturnType<typeof configureStore>;
}

/**
 * Renders a component with Redux Provider and NativeBaseProvider
 * @param ui - The component to render
 * @param options - Render options including preloadedState and custom store
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    preloadedState = {} as Partial<TestRootState>,
    store = configureStore({
      reducer: testRootReducer,
      preloadedState,
    }),
    ...renderOptions
  }: ExtendedRenderOptions = {}
) {
  function Wrapper({ children }: PropsWithChildren<object>): React.JSX.Element {
    return (
      <Provider store={store}>
        <NativeBaseProvider initialWindowMetrics={inset}>
          {children}
        </NativeBaseProvider>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}

/**
 * Creates a mock auth state for testing
 * @param overrides - Optional overrides for the default auth state
 */
export function createMockAuthState(overrides?: Partial<AuthState>): AuthState {
  return {
    user: {
      id: 'test-user-1',
      email: 'test@example.com',
      name: 'Test User',
      role: 'parent',
      familyId: 'test-family-1',
      level: 5,
      xp: 1000,
      tickets: 50,
    },
    token: 'mock-token-12345',
    refreshToken: 'mock-refresh-token-12345',
    isAuthenticated: true,
    isLoading: false,
    error: null,
    ...overrides,
  };
}

/**
 * Creates a mock gamification state for testing
 * @param overrides - Optional overrides for the default gamification state
 */
export function createMockGamificationState(overrides?: Partial<GamificationState>): GamificationState {
  return {
    userStats: {
      'test-user-1': {
        userId: 'test-user-1',
        level: 5,
        xp: 1000,
        totalXP: 5000,
        tickets: 50,
        streak: 7,
        longestStreak: 14,
        lastActivityDate: new Date().toISOString(),
        achievements: ['first_meal', 'week_streak'],
        badges: ['chef_beginner', 'meal_planner'],
      },
    },
    leaderboard: [
      {
        userId: 'test-user-1',
        userName: 'Test User',
        level: 5,
        xp: 1000,
        totalXP: 5000,
        rank: 1,
        weeklyXP: 500,
        monthlyXP: 2000,
      },
    ],
    rewards: [
      {
        id: 'reward-1',
        title: 'Test Reward',
        description: 'A test reward',
        icon: 'star',
        cost: 100,
        category: 'digital',
        isAvailable: true,
        isLimited: false,
      },
    ],
    purchases: [],
    streaks: {
      'test-user-1': {
        userId: 'test-user-1',
        currentStreak: 7,
        longestStreak: 14,
        lastActivityDate: new Date().toISOString(),
        streakType: 'daily',
        bonusMultiplier: 1.5,
      },
    },
    xpHistory: {},
    isLoading: false,
    error: null,
    ...overrides,
  };
}

/**
 * Creates a mock meals state for testing
 */
export function createMockMealsState() {
  return {
    mealPlans: [],
    currentWeekPlan: null,
    recipes: [],
    favorites: [],
    shoppingList: [],
    pantryItems: [],
    rotationPresets: [],
    searchResults: [],
    isLoading: false,
    error: null,
    filters: {
      dietary: [],
      cuisine: [],
      prepTime: null,
      difficulty: null,
    },
  };
}
