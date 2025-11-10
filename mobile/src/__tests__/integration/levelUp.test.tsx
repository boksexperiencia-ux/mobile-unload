/**
 * Level-Up Flow Integration Test
 *
 * Tests XP gain that triggers level-up, LevelUpEvent queued in Redux,
 * LevelUpModal displays, modal dismiss and celebration marking, and
 * rewards awarded.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

// Slices
import authReducer, { setCredentials, updateUser } from '@/features/auth/store/authSlice';
import gamificationReducer, {
  addXP,
  queueLevelUp,
  celebrateLevelUp,
  addTickets,
} from '@/features/gamification/store/gamificationSlice';
import familyReducer from '@/features/family/store/familySlice';

// Components
import ProfileScreen from '@/features/profile/screens/ProfileScreen';

// Types
import type { User } from '@/features/auth/store/authSlice';
import type { LevelUpEvent } from '@/features/gamification/store/gamificationSlice';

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

// Helper to create mock user
function createMockUser(overrides?: Partial<User>): User {
  return {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    role: 'parent',
    familyId: 'family-123',
    level: 5,
    xp: 450, // Close to level 6 (500 XP)
    tickets: 100,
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
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Level-Up Flow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should trigger level-up when XP threshold is reached', async () => {
    const user = createMockUser({ level: 5, xp: 450 });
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
            level: 5,
            xp: 450,
            totalXP: 450,
            tickets: 100,
            streak: 3,
            longestStreak: 5,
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

    // Gain XP that triggers level-up (50 XP to reach 500)
    store.dispatch(addXP({ userId: 'user-123', xp: 50, source: 'mission' }));

    // Update user level in auth slice
    store.dispatch(updateUser({ level: 6, xp: 500 }));

    // Verify level increased
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.level).toBe(6);
      expect(state.gamification.userStats['user-123'].level).toBe(6);
    });
  });

  it('should queue LevelUpEvent in Redux when level increases', async () => {
    const user = createMockUser({ level: 5, xp: 450 });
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
            level: 5,
            xp: 450,
            totalXP: 450,
            tickets: 100,
            streak: 3,
            longestStreak: 5,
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

    // Create level-up event
    const levelUpEvent: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: {
        tickets: 10,
        unlockedAvatars: ['avatar-6'],
        unlockedFeatures: ['feature-6'],
      },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

    // Queue level-up event
    store.dispatch(queueLevelUp(levelUpEvent));

    // Verify event is queued
    await waitFor(() => {
      const state = store.getState();
      expect(state.gamification.levelUpQueue).toHaveLength(1);
      expect(state.gamification.levelUpQueue[0].toLevel).toBe(6);
      expect(state.gamification.levelUpQueue[0].celebrated).toBe(false);
    });
  });

  it('should display LevelUpModal when level-up event is queued', async () => {
    const user = createMockUser({ level: 6, xp: 500 });
    const levelUpEvent: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: {
        tickets: 10,
        unlockedAvatars: ['avatar-6'],
      },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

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
            level: 6,
            xp: 500,
            totalXP: 500,
            tickets: 110,
            streak: 3,
            longestStreak: 5,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [levelUpEvent],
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

    // Verify modal displays with level-up information
    await waitFor(() => {
      expect(getByText(/level 6/i)).toBeTruthy();
    });
  });

  it('should show confetti animation in Play mode', async () => {
    const user = createMockUser({ level: 6, xp: 500 });
    const levelUpEvent: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: {
        tickets: 10,
      },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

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
            level: 6,
            xp: 500,
            totalXP: 500,
            tickets: 110,
            streak: 3,
            longestStreak: 5,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [levelUpEvent],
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

    const { getByTestId } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify confetti animation is present (Play mode)
    await waitFor(() => {
      const confetti = getByTestId('confetti-animation');
      expect(confetti).toBeTruthy();
    });
  });

  it('should show minimal toast in Pro mode instead of full modal', async () => {
    const mockUser = createMockUser({ level: 6, xp: 500 });
    const user: User = { ...mockUser, preferences: { ...mockUser.preferences!, mode: 'pro' as const } };
    const levelUpEvent: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: {
        tickets: 10,
      },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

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
            level: 6,
            xp: 500,
            totalXP: 500,
            tickets: 110,
            streak: 3,
            longestStreak: 5,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [levelUpEvent],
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

    const { queryByTestId, getByText } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify no confetti in Pro mode
    await waitFor(() => {
      const confetti = queryByTestId('confetti-animation');
      expect(confetti).toBeNull();
    });

    // Verify toast notification is shown
    await waitFor(() => {
      expect(getByText(/level 6/i)).toBeTruthy();
    });
  });

  it('should mark event as celebrated when modal is dismissed', async () => {
    const user = createMockUser({ level: 6, xp: 500 });
    const levelUpEvent: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: {
        tickets: 10,
      },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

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
            level: 6,
            xp: 500,
            totalXP: 500,
            tickets: 110,
            streak: 3,
            longestStreak: 5,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [levelUpEvent],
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

    // Find and press dismiss button
    const dismissButton = getByText(/continue/i);
    fireEvent.press(dismissButton);

    // Verify event is marked as celebrated
    await waitFor(() => {
      const state = store.getState();
      const event = state.gamification.levelUpQueue.find((e: LevelUpEvent) => e.toLevel === 6);
      expect(event?.celebrated).toBe(true);
    });
  });

  it('should award tickets as rewards', async () => {
    const user = createMockUser({ level: 5, xp: 450, tickets: 100 });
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
            level: 5,
            xp: 450,
            totalXP: 450,
            tickets: 100,
            streak: 3,
            longestStreak: 5,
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

    // Award tickets
    store.dispatch(addTickets({ userId: 'user-123', tickets: 10 }));

    // Update user tickets in auth slice
    store.dispatch(updateUser({ tickets: 110 }));

    // Verify tickets were awarded
    await waitFor(() => {
      const state = store.getState();
      expect(state.auth.user?.tickets).toBe(110);
      expect(state.gamification.userStats['user-123'].tickets).toBe(110);
    });
  });

  it('should display rewards in level-up modal', async () => {
    const user = createMockUser({ level: 6, xp: 500 });
    const levelUpEvent: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: {
        tickets: 10,
        unlockedAvatars: ['avatar-6', 'avatar-7'],
        unlockedFeatures: ['feature-6'],
      },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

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
            level: 6,
            xp: 500,
            totalXP: 500,
            tickets: 110,
            streak: 3,
            longestStreak: 5,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [levelUpEvent],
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

    // Verify rewards are displayed
    await waitFor(() => {
      expect(getByText(/10 tickets/i)).toBeTruthy();
      expect(getByText(/2 new avatars/i)).toBeTruthy();
      expect(getByText(/1 new feature/i)).toBeTruthy();
    });
  });

  it('should handle multiple queued level-ups', async () => {
    const user = createMockUser({ level: 7, xp: 700 });
    const levelUpEvent1: LevelUpEvent = {
      fromLevel: 5,
      toLevel: 6,
      xpGained: 50,
      rewards: { tickets: 10 },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };
    const levelUpEvent2: LevelUpEvent = {
      fromLevel: 6,
      toLevel: 7,
      xpGained: 100,
      rewards: { tickets: 15 },
      timestamp: new Date().toISOString(),
      celebrated: false,
    };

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
            level: 7,
            xp: 700,
            totalXP: 700,
            tickets: 125,
            streak: 3,
            longestStreak: 5,
            lastActivityDate: '2024-01-01',
            achievements: [],
            badges: [],
          },
        },
        levelUpQueue: [levelUpEvent1, levelUpEvent2],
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

    // Verify first level-up is shown
    await waitFor(() => {
      expect(getByText(/level 6/i)).toBeTruthy();
    });

    // Dismiss first modal
    const dismissButton = getByText(/continue/i);
    fireEvent.press(dismissButton);

    // Verify second level-up is shown
    await waitFor(() => {
      expect(getByText(/level 7/i)).toBeTruthy();
    });
  });
});
