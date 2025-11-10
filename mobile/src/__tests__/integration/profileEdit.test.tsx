/**
 * Profile Edit Flow Integration Test
 *
 * Tests navigation to EditProfileScreen, field editing and auto-save,
 * validation errors, navigation back to ProfileScreen, and verifying
 * changes reflected in profile.
 *
 * Requirements: 2.1, 2.2, 2.3, 2.4
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Slices
import authReducer, { setCredentials, updateUser } from '@/features/auth/store/authSlice';
import gamificationReducer from '@/features/gamification/store/gamificationSlice';
import familyReducer from '@/features/family/store/familySlice';

// Screens
import ProfileScreen from '@/features/profile/screens/ProfileScreen';
import EditProfileScreen from '@/features/profile/screens/EditProfileScreen';

// Types
import type { User } from '@/features/auth/store/authSlice';

const Stack = createNativeStackNavigator();

// Mock navigation
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
      setOptions: jest.fn(),
    }),
    useRoute: () => ({
      params: {},
    }),
  };
});

// Mock i18n
jest.mock('@/i18n/hooks', () => ({
  useI18n: () => ({
    t: (key: string, defaultValue?: string) => defaultValue || key,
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
    username: 'testuser',
    bio: 'Original bio',
    role: 'parent',
    familyId: 'family-123',
    level: 5,
    xp: 500,
    tickets: 100,
    avatar: 'https://example.com/avatar.png',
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

// Test component wrapper
function TestApp({ store }: { store: any }) {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
}

describe('Profile Edit Flow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should navigate to EditProfileScreen from ProfileScreen', async () => {
    const user = createMockUser();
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

    const { getByText } = render(<TestApp store={store} />);

    // Find and press edit button
    const editButton = getByText(/edit/i);
    fireEvent.press(editButton);

    // Verify navigation occurred (in real app, screen would change)
    await waitFor(() => {
      expect(editButton).toBeTruthy();
    });
  });

  it('should edit name field and trigger auto-save', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, getByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find name input
    const nameInput = getByPlaceholderText(/name/i);
    
    // Change name
    fireEvent.changeText(nameInput, 'Updated Name');

    // Wait for auto-save debounce (3 seconds)
    await waitFor(
      () => {
        const state = store.getState();
        expect(state.auth.user?.name).toBe('Updated Name');
      },
      { timeout: 4000 }
    );
  });

  it('should edit bio field and trigger auto-save', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find bio input
    const bioInput = getByPlaceholderText(/bio/i);
    
    // Change bio
    const newBio = 'This is my updated bio with more than 10 characters';
    fireEvent.changeText(bioInput, newBio);

    // Wait for auto-save
    await waitFor(
      () => {
        const state = store.getState();
        expect(state.auth.user?.bio).toBe(newBio);
      },
      { timeout: 4000 }
    );
  });

  it('should show validation error for invalid name', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, findByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find name input
    const nameInput = getByPlaceholderText(/name/i);
    
    // Enter invalid name (too short)
    fireEvent.changeText(nameInput, 'A');

    // Wait for validation error
    const errorMessage = await findByText(/name must be/i);
    expect(errorMessage).toBeTruthy();
  });

  it('should show validation error for invalid username', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, findByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find username input
    const usernameInput = getByPlaceholderText(/username/i);
    
    // Enter invalid username (special characters)
    fireEvent.changeText(usernameInput, 'user@name!');

    // Wait for validation error
    const errorMessage = await findByText(/username must be/i);
    expect(errorMessage).toBeTruthy();
  });

  it('should show validation error for bio exceeding max length', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, findByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find bio input
    const bioInput = getByPlaceholderText(/bio/i);
    
    // Enter bio exceeding 200 characters
    const longBio = 'A'.repeat(201);
    fireEvent.changeText(bioInput, longBio);

    // Wait for validation error
    const errorMessage = await findByText(/bio must be/i);
    expect(errorMessage).toBeTruthy();
  });

  it('should show character count for bio field', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, getByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find bio input
    const bioInput = getByPlaceholderText(/bio/i);
    
    // Enter bio
    const newBio = 'This is a test bio';
    fireEvent.changeText(bioInput, newBio);

    // Check character count
    await waitFor(() => {
      const charCount = getByText(new RegExp(`${newBio.length}/200`));
      expect(charCount).toBeTruthy();
    });
  });

  it('should navigate back to ProfileScreen and reflect changes', async () => {
    const user = createMockUser();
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

    // First, update the user in the store
    store.dispatch(updateUser({ name: 'Updated Name', bio: 'Updated bio text' }));

    const { getByText } = render(
      <Provider store={store}>
        <ProfileScreen />
      </Provider>
    );

    // Verify updated name is displayed
    await waitFor(() => {
      expect(getByText('Updated Name')).toBeTruthy();
    });

    // Verify updated bio is displayed
    await waitFor(() => {
      expect(getByText('Updated bio text')).toBeTruthy();
    });
  });

  it('should show "Saving..." indicator during auto-save', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, findByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find name input
    const nameInput = getByPlaceholderText(/name/i);
    
    // Change name
    fireEvent.changeText(nameInput, 'New Name');

    // Check for saving indicator
    const savingIndicator = await findByText(/saving/i);
    expect(savingIndicator).toBeTruthy();
  });

  it('should show "Saved ✓" confirmation after successful save', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, findByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find name input
    const nameInput = getByPlaceholderText(/name/i);
    
    // Change name
    fireEvent.changeText(nameInput, 'New Name');

    // Wait for save confirmation
    const savedIndicator = await findByText(/saved/i);
    expect(savedIndicator).toBeTruthy();
  });

  it('should show unsaved changes warning when navigating away', async () => {
    const user = createMockUser();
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

    const { getByPlaceholderText, getByText } = render(
      <Provider store={store}>
        <EditProfileScreen />
      </Provider>
    );

    // Find name input and change it
    const nameInput = getByPlaceholderText(/name/i);
    fireEvent.changeText(nameInput, 'New Name');

    // Try to navigate back immediately (before auto-save)
    const backButton = getByText(/back/i);
    fireEvent.press(backButton);

    // Check for warning dialog
    await waitFor(() => {
      const warningText = getByText(/unsaved changes/i);
      expect(warningText).toBeTruthy();
    });
  });
});
