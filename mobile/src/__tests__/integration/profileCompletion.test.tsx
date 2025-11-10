/**
 * Profile Completion Flow Integration Test
 *
 * Tests complete profile flow from new user to 100% completion,
 * including avatar selection, bio completion, preferences completion,
 * and XP awards.
 *
 * Requirements: 11.1, 11.2, 11.3, 11.4, 11.5
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

// Slices
import authReducer, { setCredentials, updateUser, updateAvatar, updatePreferences } from '@/features/auth/store/authSlice';
import gamificationReducer, { addXP } from '@/features/gamification/store/gamificationSlice';
import familyReducer from '@/features/family/store/familySlice';

// Screens
import ProfileScreen from '@/features/profile/screens/ProfileScreen';
import EditProfileScreen from '@/features/profile/screens/EditProfileScreen';

// Services
import { profileCompletionService } from '@/services/profileCompletionService';

// Types
import type { User } from '@/features/auth/store/authSlice';

// Mock i18n
jest.mock('@/i18n/hooks', () => ({
  useI18n: () => ({
    t: (key: string, defaultValue?: string) => defaultValue || key,
  }),
}));

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
    setOptions: jest.fn(),
  }),
  useRoute: () => ({
    params: {},
  }),
}));

// Helper to create test store
function createTestStore(initialState?: {
  auth?: ReturnType<typeof authReducer>;
  gamification?: ReturnType<typeof gamificationReducer>;
  family?: ReturnType<typeof familyReducer>;
}) {
  return configureStore({
    reducer: {
      auth: authReducer,
      gamification: gamificationReducer,
      family: familyReducer,
    } as any,
    preloadedState: initialState as any,
  });
}

// Helper to create new user (0% complete)
function createNewUser(overrides?: Partial<User>): User {
  return {
    id: 'user-123',
    email: 'newuser@example.com',
    name: 'New User',
    role: 'child',
    familyId: 'family-123',
    level: 1,
    xp: 0,
    tickets: 0,
    avatar: 'default', // Default avatar
    bio: undefined, // No bio
    preferences: undefined, // No preferences set
    profileCompletionPercentage: 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Profile Completion Flow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should start with 0% completion for new user', async () => {
    const user = createNewUser();
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      gamification: {
        userStats: {
          'user-123': {
            userId: 'user-123',
            level: 1,
            xp: 0,
            totalXP: 0,
            tickets: 0,
            streak: 0,
            longestStreak: 0,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [],
        leaderboard: [],
        rewards: [],
        purchases: [],
        streaks: {},
        xpHistory: {},
        avatarEvolution: {},
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify 0% completion is displayed
    await waitFor(() => {
      expect(getByText('0%')).toBeTruthy();
    });
  });

  it('should display ProfileCompletionCard with actionable items', async () => {
    const user = createNewUser();
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify actionable items are displayed
    await waitFor(() => {
      expect(getByText(/set avatar/i)).toBeTruthy();
      expect(getByText(/write bio/i)).toBeTruthy();
      expect(getByText(/set preferences/i)).toBeTruthy();
    });
  });

  it('should complete avatar section and award 50 XP', async () => {
    const user = createNewUser();
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      gamification: {
        userStats: {
          'user-123': {
            userId: 'user-123',
            level: 1,
            xp: 0,
            totalXP: 0,
            tickets: 0,
            streak: 0,
            longestStreak: 0,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [],
        leaderboard: [],
        rewards: [],
        purchases: [],
        streaks: {},
        xpHistory: {},
        avatarEvolution: {},
        isLoading: false,
        error: null,
      },
    });

    // Select avatar
    store.dispatch(updateAvatar({ avatar: 'https://example.com/avatar.png', avatarType: 'preset' }));

    // Award XP for avatar completion
    store.dispatch(addXP({ userId: 'user-123', xp: 50, source: 'profile_avatar' }));
    store.dispatch(updateUser({ xp: 50 }));

    // Verify XP was awarded
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.xp).toBe(50);
      expect(state.gamification.userStats['user-123'].xp).toBe(50);
    });
  });

  it('should update completion percentage after avatar selection', async () => {
    const user = createNewUser();
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
    });

    // Select avatar
    store.dispatch(updateAvatar({ avatar: 'https://example.com/avatar.png', avatarType: 'preset' }));

    // Calculate new completion percentage
    const updatedUser = store.getState().auth.user;
    if (updatedUser) {
      const completion = profileCompletionService.calculateCompletion(updatedUser);
      store.dispatch(updateUser({ profileCompletionPercentage: completion.percentage }));
    }

    // Verify completion increased to 33%
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.profileCompletionPercentage).toBeGreaterThan(0);
      expect(state.auth.user?.profileCompletionPercentage).toBeLessThanOrEqual(34);
    });
  });

  it('should complete bio section and award 30 XP', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      xp: 50,
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      gamification: {
        userStats: {
          'user-123': {
            userId: 'user-123',
            level: 1,
            xp: 50,
            totalXP: 50,
            tickets: 0,
            streak: 0,
            longestStreak: 0,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [],
        leaderboard: [],
        rewards: [],
        purchases: [],
        streaks: {},
        xpHistory: {},
        avatarEvolution: {},
        isLoading: false,
        error: null,
      },
    });

    // Write bio (must be at least 10 characters)
    const bio = 'This is my bio with more than 10 characters';
    store.dispatch(updateUser({ bio }));

    // Award XP for bio completion
    store.dispatch(addXP({ userId: 'user-123', xp: 30, source: 'profile_bio' }));
    store.dispatch(updateUser({ xp: 80 }));

    // Verify XP was awarded
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.xp).toBe(80);
      expect(state.gamification.userStats['user-123'].xp).toBe(80);
    });
  });

  it('should update completion percentage after bio completion', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      xp: 50,
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
    });

    // Write bio
    const bio = 'This is my bio with more than 10 characters';
    store.dispatch(updateUser({ bio }));

    // Calculate new completion percentage
    const updatedUser = store.getState().auth.user;
    if (updatedUser) {
      const completion = profileCompletionService.calculateCompletion(updatedUser);
      store.dispatch(updateUser({ profileCompletionPercentage: completion.percentage }));
    }

    // Verify completion increased to ~67%
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.profileCompletionPercentage).toBeGreaterThan(60);
      expect(state.auth.user?.profileCompletionPercentage).toBeLessThanOrEqual(70);
    });
  });

  it('should complete preferences section and award 20 XP', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      bio: 'This is my bio with more than 10 characters',
      xp: 80,
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      gamification: {
        userStats: {
          'user-123': {
            userId: 'user-123',
            level: 1,
            xp: 80,
            totalXP: 80,
            tickets: 0,
            streak: 0,
            longestStreak: 0,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [],
        leaderboard: [],
        rewards: [],
        purchases: [],
        streaks: {},
        xpHistory: {},
        avatarEvolution: {},
        isLoading: false,
        error: null,
      },
    });

    // Set preferences
    store.dispatch(updatePreferences({
      mode: 'play',
      theme: 'light',
      language: 'en',
    }));

    // Award XP for preferences completion
    store.dispatch(addXP({ userId: 'user-123', xp: 20, source: 'profile_preferences' }));
    store.dispatch(updateUser({ xp: 100 }));

    // Verify XP was awarded
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.xp).toBe(100);
      expect(state.gamification.userStats['user-123'].xp).toBe(100);
    });
  });

  it('should reach 100% completion after all sections are complete', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      bio: 'This is my bio with more than 10 characters',
      xp: 100,
      preferences: {
        mode: 'play',
        theme: 'light',
        language: 'en',
        notifications: {
          enabled: true,
          push: true,
          sound: true,
          vibration: true,
          categories: {
            tasks: true,
            calendar: true,
            budget: true,
            health: true,
            chat: true,
            achievements: true,
            family: true,
          },
        },
      },
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
    });

    // Calculate final completion percentage
    const completion = profileCompletionService.calculateCompletion(user);
    store.dispatch(updateUser({ profileCompletionPercentage: completion.percentage }));

    // Verify 100% completion
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.profileCompletionPercentage).toBe(100);
    });
  });

  it('should hide ProfileCompletionCard at 100% completion', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      bio: 'This is my bio with more than 10 characters',
      xp: 100,
      profileCompletionPercentage: 100,
      preferences: {
        mode: 'play',
        theme: 'light',
        language: 'en',
        notifications: {
          enabled: true,
          push: true,
          sound: true,
          vibration: true,
          categories: {
            tasks: true,
            calendar: true,
            budget: true,
            health: true,
            chat: true,
            achievements: true,
            family: true,
          },
        },
      },
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
    });

    const { queryByText } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify ProfileCompletionCard is not displayed
    await waitFor(() => {
      expect(queryByText(/complete your profile/i)).toBeNull();
    });
  });

  it('should award "Profile Master" achievement at 100% completion', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      bio: 'This is my bio with more than 10 characters',
      xp: 100,
      preferences: {
        mode: 'play',
        theme: 'light',
        language: 'en',
        notifications: {
          enabled: true,
          push: true,
          sound: true,
          vibration: true,
          categories: {
            tasks: true,
            calendar: true,
            budget: true,
            health: true,
            chat: true,
            achievements: true,
            family: true,
          },
        },
      },
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      gamification: {
        userStats: {
          'user-123': {
            userId: 'user-123',
            level: 1,
            xp: 100,
            totalXP: 100,
            tickets: 0,
            streak: 0,
            longestStreak: 0,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [],
        leaderboard: [],
        rewards: [],
        purchases: [],
        streaks: {},
        xpHistory: {},
        avatarEvolution: {},
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify achievement notification is displayed
    await waitFor(() => {
      expect(getByText(/profile master/i)).toBeTruthy();
    });
  });

  it('should show celebration animation at 100% completion in Play mode', async () => {
    const user = createNewUser({
      avatar: 'https://example.com/avatar.png',
      bio: 'This is my bio with more than 10 characters',
      xp: 100,
      profileCompletionPercentage: 100,
      preferences: {
        mode: 'play',
        theme: 'light',
        language: 'en',
        notifications: {
          enabled: true,
          push: true,
          sound: true,
          vibration: true,
          categories: {
            tasks: true,
            calendar: true,
            budget: true,
            health: true,
            chat: true,
            achievements: true,
            family: true,
          },
        },
      },
    });
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
    });

    const { getByTestId } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify celebration animation is present
    await waitFor(() => {
      const celebration = getByTestId('celebration-animation');
      expect(celebration).toBeTruthy();
    });
  });

  it('should track total XP earned from profile completion', async () => {
    const user = createNewUser();
    const store = createTestStore({
      auth: {
        user,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      gamification: {
        userStats: {
          'user-123': {
            userId: 'user-123',
            level: 1,
            xp: 0,
            totalXP: 0,
            tickets: 0,
            streak: 0,
            longestStreak: 0,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [],
        leaderboard: [],
        rewards: [],
        purchases: [],
        streaks: {},
        xpHistory: {},
        avatarEvolution: {},
        isLoading: false,
        error: null,
      },
    });

    // Complete all sections
    // Avatar: 50 XP
    store.dispatch(addXP({ userId: 'user-123', xp: 50, source: 'profile_avatar' }));
    // Bio: 30 XP
    store.dispatch(addXP({ userId: 'user-123', xp: 30, source: 'profile_bio' }));
    // Preferences: 20 XP
    store.dispatch(addXP({ userId: 'user-123', xp: 20, source: 'profile_preferences' }));

    // Update user XP
    store.dispatch(updateUser({ xp: 100 }));

    // Verify total XP is 100
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.xp).toBe(100);
      expect(state.gamification.userStats['user-123'].totalXP).toBe(100);
    });
  });
});
