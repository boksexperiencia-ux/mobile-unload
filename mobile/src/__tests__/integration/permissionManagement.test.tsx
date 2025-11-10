/**
 * Permission Management Flow Integration Test
 *
 * Tests login as parent, navigation to RoleManagementScreen, selecting child member,
 * toggling permissions, saving changes, and verifying permissions updated in Redux.
 *
 * Requirements: 8.1, 8.2, 8.3, 8.4, 8.5
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

// Slices
import authReducer, { setCredentials } from '@/features/auth/store/authSlice';
import gamificationReducer from '@/features/gamification/store/gamificationSlice';
import familyReducer, { setFamily, setMembers, updateMember } from '@/features/family/store/familySlice';

// Screens
import RoleManagementScreen from '@/features/admin/screens/RoleManagementScreen';

// Services
import { permissionService } from '@/services/permissionService';

// Types
import type { User } from '@/features/auth/store/authSlice';
import type { FamilyMember, Family } from '@/features/family/store/familySlice';
import type { Permission } from '@/types/permissions';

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

// Helper to create mock parent user
function createMockParent(overrides?: Partial<User>): User {
  return {
    id: 'parent-123',
    email: 'parent@example.com',
    name: 'Parent User',
    role: 'parent',
    familyId: 'family-123',
    level: 10,
    xp: 1000,
    tickets: 200,
    preferences: {
      mode: 'pro',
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

// Helper to create mock child member
function createMockChild(overrides?: Partial<FamilyMember>): FamilyMember {
  return {
    id: 'child-123',
    userId: 'child-123',
    family_id: 'family-123',
    name: 'Child User',
    role: 'child',
    avatar: 'https://example.com/child-avatar.png',
    joinedAt: '2024-01-01T00:00:00Z',
    permissions: ['missions.complete', 'store.purchase', 'arcade.play'],
    ...overrides,
  };
}

// Helper to create mock family
function createMockFamily(overrides?: Partial<Family>): Family {
  return {
    id: 'family-123',
    name: 'Test Family',
    createdBy: 'parent-123',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    members: [],
    settings: {
      currency: 'USD',
      timezone: 'America/New_York',
      language: 'en',
      weekStartsOn: 0,
      notifications: {
        enabled: true,
        email: true,
        push: true,
      },
      privacy: {
        shareCalendar: true,
        shareBudget: false,
        shareHealth: false,
      },
    },
    ...overrides,
  };
}

describe('Permission Management Flow Integration', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    // Reset permission service before each test
    await permissionService.reset();
    await permissionService.initialize();
  });

  it('should display RoleManagementScreen for parent user', async () => {
    const parent = createMockParent();
    const child = createMockChild();
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Verify screen displays
    await waitFor(() => {
      expect(getByText(/role management/i)).toBeTruthy();
    });
  });

  it('should display list of family members', async () => {
    const parent = createMockParent();
    const child1 = createMockChild({ id: 'child-1', name: 'Child One' });
    const child2 = createMockChild({ id: 'child-2', name: 'Child Two' });
    const family = createMockFamily({ members: [child1, child2] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child1, child2],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Verify both children are displayed
    await waitFor(() => {
      expect(getByText('Child One')).toBeTruthy();
      expect(getByText('Child Two')).toBeTruthy();
    });
  });

  it('should select a child member and display permission matrix', async () => {
    const parent = createMockParent();
    const child = createMockChild();
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Verify permission matrix is displayed
    await waitFor(() => {
      expect(getByText(/permissions/i)).toBeTruthy();
    });
  });

  it('should toggle a permission for child member', async () => {
    const parent = createMockParent();
    const child = createMockChild({
      permissions: ['missions.complete', 'store.purchase'],
    });
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText, getByTestId } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Toggle a permission (e.g., budget.view)
    await waitFor(() => {
      const budgetToggle = getByTestId('permission-toggle-budget.view');
      fireEvent.press(budgetToggle);
    });

    // Verify permission was toggled
    await waitFor(() => {
      const state = store.getState();
      const updatedChild = state.family.members.find((m: FamilyMember) => m.id === 'child-123');
      expect(updatedChild?.permissions).toContain('budget.view');
    });
  });

  it('should save permission changes to Redux', async () => {
    const parent = createMockParent();
    const child = createMockChild({
      permissions: ['missions.complete'],
    });
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText, getByTestId } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Toggle multiple permissions
    await waitFor(async () => {
      const budgetToggle = getByTestId('permission-toggle-budget.view');
      fireEvent.press(budgetToggle);

      const calendarToggle = getByTestId('permission-toggle-calendar.edit');
      fireEvent.press(calendarToggle);
    });

    // Save changes
    const saveButton = getByText(/save/i);
    fireEvent.press(saveButton);

    // Verify changes are saved in Redux
    await waitFor(() => {
      const state = store.getState();
      const updatedChild = state.family.members.find((m: FamilyMember) => m.id === 'child-123');
      expect(updatedChild?.permissions).toContain('budget.view');
      expect(updatedChild?.permissions).toContain('calendar.edit');
    });
  });

  it('should apply role template to member', async () => {
    const parent = createMockParent();
    const child = createMockChild({
      permissions: ['missions.complete'],
    });
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Select role template
    await waitFor(() => {
      const templateSelector = getByText(/select template/i);
      fireEvent.press(templateSelector);
    });

    // Apply "Child" template
    const childTemplate = getByText(/child template/i);
    fireEvent.press(childTemplate);

    // Verify template permissions are applied
    await waitFor(() => {
      const state = store.getState();
      const updatedChild = state.family.members.find((m: FamilyMember) => m.id === 'child-123');
      // Child template should have basic permissions
      expect(updatedChild?.permissions).toContain('missions.complete');
      expect(updatedChild?.permissions).toContain('store.purchase');
      expect(updatedChild?.permissions).toContain('arcade.play');
    });
  });

  it('should validate that at least one parent retains full permissions', async () => {
    const parent = createMockParent();
    const family = createMockFamily({ members: [parent as any] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [parent as any],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText, queryByText } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Try to select parent (should not be allowed to remove own permissions)
    const parentButton = getByText('Parent User');
    fireEvent.press(parentButton);

    // Try to remove critical permissions
    await waitFor(() => {
      const warningMessage = queryByText(/at least one parent/i);
      expect(warningMessage).toBeTruthy();
    });
  });

  it('should show confirmation dialog before applying template', async () => {
    const parent = createMockParent();
    const child = createMockChild();
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Select role template
    await waitFor(() => {
      const templateSelector = getByText(/select template/i);
      fireEvent.press(templateSelector);
    });

    // Try to apply template
    const childTemplate = getByText(/child template/i);
    fireEvent.press(childTemplate);

    // Verify confirmation dialog appears
    await waitFor(() => {
      expect(getByText(/are you sure/i)).toBeTruthy();
    });
  });

  it('should show loading state during save', async () => {
    const parent = createMockParent();
    const child = createMockChild();
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const { getByText, getByTestId } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Toggle a permission
    await waitFor(() => {
      const budgetToggle = getByTestId('permission-toggle-budget.view');
      fireEvent.press(budgetToggle);
    });

    // Save changes
    const saveButton = getByText(/save/i);
    fireEvent.press(saveButton);

    // Verify loading indicator appears
    await waitFor(() => {
      expect(getByText(/saving/i)).toBeTruthy();
    });
  });

  it('should handle errors gracefully', async () => {
    const parent = createMockParent();
    const child = createMockChild();
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    // Mock permission service to throw error
    jest.spyOn(permissionService, 'setCustomPermissions').mockRejectedValueOnce(
      new Error('Failed to save permissions')
    );

    const { getByText, getByTestId } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Toggle a permission
    await waitFor(() => {
      const budgetToggle = getByTestId('permission-toggle-budget.view');
      fireEvent.press(budgetToggle);
    });

    // Save changes
    const saveButton = getByText(/save/i);
    fireEvent.press(saveButton);

    // Verify error message is displayed
    await waitFor(() => {
      expect(getByText(/failed to save/i)).toBeTruthy();
    });
  });

  it('should persist permission changes using permission service', async () => {
    const parent = createMockParent();
    const child = createMockChild({
      permissions: ['missions.complete'],
    });
    const family = createMockFamily({ members: [child] });

    const store = createTestStore({
      auth: {
        user: parent,
        token: 'test-token',
        refreshToken: 'refresh-token',
        isAuthenticated: true,
        isLoading: false,
        error: null,
      },
      family: {
        family,
        currentFamily: family,
        members: [child],
        invitations: [],
        isLoading: false,
        error: null,
      },
    });

    const setCustomPermissionsSpy = jest.spyOn(permissionService, 'setCustomPermissions');

    const { getByText, getByTestId } = render(
      <Provider store={store}>
        <RoleManagementScreen />
      </Provider>
    );

    // Select child member
    const childButton = getByText('Child User');
    fireEvent.press(childButton);

    // Toggle a permission
    await waitFor(() => {
      const budgetToggle = getByTestId('permission-toggle-budget.view');
      fireEvent.press(budgetToggle);
    });

    // Save changes
    const saveButton = getByText(/save/i);
    fireEvent.press(saveButton);

    // Verify permission service was called
    await waitFor(() => {
      expect(setCustomPermissionsSpy).toHaveBeenCalledWith(
        'parent-123',
        'child-123',
        expect.arrayContaining(['missions.complete', 'budget.view']),
        undefined
      );
    });
  });
});
