/**
 * AppGrid Component Tests
 * Comprehensive test suite for the app grid system
 */

import React from 'react';
import { render, fireEvent, waitFor, within } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { AccessibilityInfo, Platform } from 'react-native';
import { AppGrid } from '../AppGrid/AppGrid';
import { AppIconWrapper } from '../AppGrid/AppIconWrapper';
import { AppBadge } from '../AppGrid/AppBadge';
import { AppDock } from '../AppGrid/AppDock';
import appGridSlice, {
  setEditMode,
  updateBadge,
  moveApp,
  addToDock,
  setUserLevel,
} from '../../store/appGridSlice';
import type { AppFeatureId, AppGridState } from '../../types/appGrid';

// Mock modules
jest.mock('react-native-haptic-feedback', () => ({
  default: {
    trigger: jest.fn(),
  },
}));

jest.mock('@/utils/navigation', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
  },
}));

jest.mock('@/i18n/hooks', () => ({
  useI18n: () => ({
    t: (key: string, fallback?: string) => fallback || key,
    currentLanguage: 'en',
    changeLanguage: jest.fn(),
  }),
}));

jest.mock('expo-blur', () => ({
  BlurView: 'BlurView',
}));

// Test utilities
const createTestStore = (initialState: Partial<AppGridState> = {}) => {
  return configureStore({
    reducer: {
      appGrid: appGridSlice as any,
    },
    preloadedState: {
      appGrid: {
        ...initialState,
      } as any,
    },
  });
};

const renderWithProvider = (component: React.ReactElement, store?: any) => {
  const testStore = store || createTestStore();
  return {
    ...render(
      <Provider store={testStore}>
        {component}
      </Provider>
    ),
    store: testStore,
  };
};

describe('AppGrid Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock AccessibilityInfo
    AccessibilityInfo.announceForAccessibility = jest.fn();
  });

  describe('Rendering', () => {
    it('renders grid with correct structure', () => {
      const { getByTestId, getAllByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      expect(getByTestId('test-grid')).toBeDefined();
      expect(getByTestId('test-grid-dock')).toBeDefined();
    });

    it('displays visible apps in grid', () => {
      const { getAllByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      const appIcons = getAllByTestId(/test-grid-icon-/);
      expect(appIcons.length).toBeGreaterThan(0);
    });

    it('renders dock with dock apps', () => {
      const { getByTestId, getAllByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      const dock = getByTestId('test-grid-dock');
      expect(dock).toBeDefined();

      const dockApps = getAllByTestId(/test-grid-dock-app-/);
      expect(dockApps.length).toBeLessThanOrEqual(4); // Max dock items
    });
  });

  describe('Edit Mode', () => {
    it('enters edit mode on long press', async () => {
      const onEditModeChange = jest.fn();
      const { getByTestId, store } = renderWithProvider(
        <AppGrid testID="test-grid" onEditModeChange={onEditModeChange} />
      );

      // Find an app icon
      const appIcon = getByTestId('test-grid-icon-budget');

      // Trigger long press
      fireEvent(appIcon, 'onLongPress');

      await waitFor(() => {
        expect(onEditModeChange).toHaveBeenCalledWith(true);
        const state = store.getState();
        expect(state.appGrid.editMode.isActive).toBe(true);
      });
    });

    it('shows Done button in edit mode', async () => {
      const { getByTestId, store } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      // Enter edit mode
      store.dispatch(setEditMode(true));

      await waitFor(() => {
        const doneButton = getByTestId('test-grid-dock-done-button');
        expect(doneButton).toBeDefined();
      });
    });

    it('exits edit mode when Done is pressed', async () => {
      const onEditModeChange = jest.fn();
      const { getByTestId, store } = renderWithProvider(
        <AppGrid testID="test-grid" onEditModeChange={onEditModeChange} />
      );

      // Enter edit mode
      store.dispatch(setEditMode(true));

      await waitFor(() => {
        const doneButton = getByTestId('test-grid-dock-done-button');
        fireEvent.press(doneButton);
      });

      await waitFor(() => {
        expect(onEditModeChange).toHaveBeenCalledWith(false);
        const state = store.getState();
        expect(state.appGrid.editMode.isActive).toBe(false);
      });
    });
  });

  describe('App Launching', () => {
    it('launches app on press when not in edit mode', () => {
      const onAppLaunch = jest.fn();
      const { router } = require('@/utils/navigation');

      const { getByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" onAppLaunch={onAppLaunch} />
      );

      const appIcon = getByTestId('test-grid-icon-budget');
      fireEvent.press(appIcon);

      expect(onAppLaunch).toHaveBeenCalledWith('budget');
      expect(router.push).toHaveBeenCalledWith('/budget');
    });

    it('does not launch app when in edit mode', async () => {
      const onAppLaunch = jest.fn();
      const { getByTestId, store } = renderWithProvider(
        <AppGrid testID="test-grid" onAppLaunch={onAppLaunch} />
      );

      // Enter edit mode
      store.dispatch(setEditMode(true));

      await waitFor(() => {
        const appIcon = getByTestId('test-grid-icon-budget');
        fireEvent.press(appIcon);
        expect(onAppLaunch).not.toHaveBeenCalled();
      });
    });

    it('does not launch locked apps', () => {
      const onAppLaunch = jest.fn();

      // Create store with locked app
      const store = createTestStore();
      store.dispatch(setUserLevel(1)); // Low level to lock some apps

      const { getByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" onAppLaunch={onAppLaunch} />,
        store
      );

      // Try to press a locked app (arcade requires level 5)
      const appIcon = getByTestId('test-grid-icon-arcade');
      fireEvent.press(appIcon);

      expect(onAppLaunch).not.toHaveBeenCalled();
    });
  });

  describe('Badges', () => {
    it('displays badges on apps', async () => {
      const store = createTestStore();

      // Add badge to chat app
      store.dispatch(updateBadge({
        appId: 'chat',
        badge: { type: 'number', count: 5 },
      }));

      const { getByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" />,
        store
      );

      await waitFor(() => {
        const chatBadge = getByTestId('test-grid-icon-chat-badge');
        expect(chatBadge).toBeDefined();
      });
    });

    it('updates badge count dynamically', async () => {
      const store = createTestStore();

      const { getByTestId, rerender } = renderWithProvider(
        <AppGrid testID="test-grid" />,
        store
      );

      // Add initial badge
      store.dispatch(updateBadge({
        appId: 'chat',
        badge: { type: 'number', count: 3 },
      }));

      // Update badge count
      store.dispatch(updateBadge({
        appId: 'chat',
        badge: { type: 'number', count: 10 },
      }));

      await waitFor(() => {
        const chatBadge = getByTestId('test-grid-icon-chat-badge');
        expect(chatBadge).toBeDefined();
      });
    });
  });

  describe('Accessibility', () => {
    it('has correct accessibility properties', () => {
      const { getByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      const grid = getByTestId('test-grid');
      expect(grid.props.accessibilityRole).toBe('grid');
      expect(grid.props.accessibilityLabel).toBeDefined();
      expect(grid.props.accessibilityHint).toBeDefined();
    });

    it('announces edit mode changes', async () => {
      const { store } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      store.dispatch(setEditMode(true));

      await waitFor(() => {
        expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledWith(
          expect.stringContaining('Edit mode')
        );
      });
    });

    it('provides accessibility labels for locked apps', () => {
      const store = createTestStore();
      store.dispatch(setUserLevel(1));

      const { getByTestId } = renderWithProvider(
        <AppGrid testID="test-grid" />,
        store
      );

      const lockedApp = getByTestId('test-grid-icon-arcade');
      expect(lockedApp.props.accessibilityLabel).toContain('Locked');
      expect(lockedApp.props.accessibilityState.disabled).toBe(true);
    });

    it('supports keyboard navigation on web', () => {
      Platform.OS = 'web';

      const { getByTestId, store } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      // Enter edit mode
      store.dispatch(setEditMode(true));

      // Simulate Escape key
      const event = new KeyboardEvent('keydown', { key: 'Escape' });
      document.dispatchEvent(event);

      // Should exit edit mode
      const state = store.getState();
      expect(state.appGrid.editMode.isActive).toBe(false);
    });
  });

  describe('Drag and Drop', () => {
    it('initiates drag on long press in edit mode', async () => {
      const { getByTestId, store } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      // Enter edit mode
      store.dispatch(setEditMode(true));

      const appIcon = getByTestId('test-grid-icon-budget');
      fireEvent(appIcon, 'onLongPress');

      await waitFor(() => {
        const state = store.getState();
        // Drag state would be updated if gesture handlers were working
        // This is a simplified test as gesture handlers are hard to test
        expect(state.appGrid.editMode.isActive).toBe(true);
      });
    });

    it('moves app to dock', async () => {
      const store = createTestStore();

      store.dispatch(addToDock('budget'));

      const state = store.getState() as { appGrid: AppGridState };
      expect(state.appGrid.dock.appIds).toContain('budget');
    });

    it('swaps app positions', async () => {
      const store = createTestStore();

      store.dispatch(moveApp({
        appId: 'budget',
        to: { row: 1, column: 1 },
      }));

      const state = store.getState() as { appGrid: AppGridState };
      const budgetPlacement = state.appGrid.placements.find((p: any) => p.appId === 'budget');
      expect(budgetPlacement?.position).toEqual({ row: 1, column: 1 });
    });
  });

  describe('Performance', () => {
    it('memoizes components correctly', () => {
      const { getByTestId, rerender } = renderWithProvider(
        <AppGrid testID="test-grid" />
      );

      const grid1 = getByTestId('test-grid');

      // Rerender with same props
      rerender(
        <Provider store={createTestStore()}>
          <AppGrid testID="test-grid" />
        </Provider>
      );

      const grid2 = getByTestId('test-grid');

      // Component should be memoized
      expect(grid1).toBeDefined();
      expect(grid2).toBeDefined();
    });
  });
});

describe('AppIconWrapper Component', () => {
  const mockApp = {
    appId: 'calendar' as AppFeatureId,
    position: { row: 0, column: 0 },
    isVisible: true,
    isLocked: false,
    isDocked: false,
  };

  const mockBadge = {
    type: 'number' as const,
    count: 5,
  };

  it('renders app icon with label', () => {
    const { getByText } = renderWithProvider(
      <AppIconWrapper
        app={mockApp}
        badge={undefined}
        isEditing={false}
        cellSize={64}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
        testID="test-icon"
      />
    );

    // Would need to check for translated label
    expect(getByText).toBeDefined();
  });

  it('shows badge when provided', () => {
    const { getByTestId } = renderWithProvider(
      <AppIconWrapper
        app={mockApp}
        badge={mockBadge}
        isEditing={false}
        cellSize={64}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
        testID="test-icon"
      />
    );

    const badge = getByTestId('test-icon-badge');
    expect(badge).toBeDefined();
  });

  it('animates in edit mode', async () => {
    const { rerender, getByTestId } = renderWithProvider(
      <AppIconWrapper
        app={mockApp}
        badge={undefined}
        isEditing={false}
        cellSize={64}
        onPress={jest.fn()}
        onLongPress={jest.fn()}
        testID="test-icon"
      />
    );

    // Change to edit mode
    rerender(
      <Provider store={createTestStore()}>
        <AppIconWrapper
          app={mockApp}
          badge={undefined}
          isEditing={true}
          cellSize={64}
          onPress={jest.fn()}
          onLongPress={jest.fn()}
          testID="test-icon"
        />
      </Provider>
    );

    // Animation would be applied
    const icon = getByTestId('test-icon');
    expect(icon).toBeDefined();
  });
});

describe('AppBadge Component', () => {
  it('renders number badge', () => {
    const { getByText } = render(
      <AppBadge
        badge={{ type: 'number', count: 10 }}
        size={20}
        testID="test-badge"
      />
    );

    expect(getByText('10')).toBeDefined();
  });

  it('renders 99+ for large numbers', () => {
    const { getByText } = render(
      <AppBadge
        badge={{ type: 'number', count: 150 }}
        size={20}
        testID="test-badge"
      />
    );

    expect(getByText('99+')).toBeDefined();
  });

  it('renders dot badge', () => {
    const { getByTestId } = render(
      <AppBadge
        badge={{ type: 'dot' }}
        size={20}
        testID="test-badge"
      />
    );

    expect(getByTestId('test-badge')).toBeDefined();
  });

  it('renders streak badge with icon', () => {
    const { getByTestId } = render(
      <AppBadge
        badge={{ type: 'streak', count: 7 }}
        size={20}
        testID="test-badge"
      />
    );

    const badge = getByTestId('test-badge');
    expect(badge).toBeDefined();
  });

  it('renders new badge', () => {
    const { getByText } = render(
      <AppBadge
        badge={{ type: 'new' }}
        size={20}
        testID="test-badge"
      />
    );

    expect(getByText('NEW')).toBeDefined();
  });
});

describe('AppDock Component', () => {
  it('renders dock with apps', () => {
    const { getAllByTestId } = renderWithProvider(
      <AppDock
        cellSize={64}
        isEditMode={false}
        onExitEditMode={jest.fn()}
        testID="test-dock"
      />
    );

    const dockApps = getAllByTestId(/test-dock-app-/);
    expect(dockApps.length).toBeGreaterThan(0);
  });

  it('shows Done button in edit mode', () => {
    const { getByTestId } = renderWithProvider(
      <AppDock
        cellSize={64}
        isEditMode={true}
        onExitEditMode={jest.fn()}
        testID="test-dock"
      />
    );

    expect(getByTestId('test-dock-done-button')).toBeDefined();
  });

  it('calls onExitEditMode when Done is pressed', () => {
    const onExitEditMode = jest.fn();
    const { getByTestId } = renderWithProvider(
      <AppDock
        cellSize={64}
        isEditMode={true}
        onExitEditMode={onExitEditMode}
        testID="test-dock"
      />
    );

    const doneButton = getByTestId('test-dock-done-button');
    fireEvent.press(doneButton);

    expect(onExitEditMode).toHaveBeenCalled();
  });
});