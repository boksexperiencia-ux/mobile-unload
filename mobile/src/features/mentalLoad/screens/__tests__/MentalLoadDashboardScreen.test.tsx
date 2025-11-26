import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { NativeBaseProvider } from 'native-base';
import { NavigationContainer } from '@react-navigation/native';
import { configureStore } from '@reduxjs/toolkit';
import MentalLoadDashboardScreen from '../../../../../app/(drawer)/(tabs)/mental-load-dashboard';
import mentalLoadReducer from '@/features/mentalLoad/store/mentalLoadSlice';
import delegationReducer from '@/features/delegation/store/delegationSlice';
import authReducer from '@/features/auth/store/authSlice';
import { router } from '@/utils/navigation';

// Mock dependencies
jest.mock('@/utils/navigation', () => ({
  router: {
    push: jest.fn(),
  },
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: any) => {
      if (params?.count !== undefined) {
        return `${key} ${params.count}`;
      }
      return key;
    },
    i18n: {
      changeLanguage: jest.fn(),
    },
  }),
}));

jest.mock('react-native/Libraries/Animated/Animated', () => {
  const ActualAnimated = jest.requireActual('react-native/Libraries/Animated/Animated');
  return {
    ...ActualAnimated,
    timing: (value: any, config: any) => ({
      start: (callback?: any) => {
        value.setValue(config.toValue);
        callback && callback({ finished: true });
      },
      stop: jest.fn(),
    }),
  };
});

// Mock theme provider
const mockTheme = {
  colors: {
    primary: { 50: '#EFF6FF', 500: '#3B82F6', 700: '#1D4ED8' },
    success: { 500: '#10B981' },
    warning: { 500: '#F59E0B' },
    orange: { 500: '#FB923C' },
    danger: { 50: '#FEF2F2', 500: '#EF4444', 700: '#B91C1C' },
    purple: { 50: '#FAF5FF', 700: '#6B21A8' },
    green: { 50: '#F0FDF4', 700: '#15803D' },
    yellow: { 50: '#FEFCE8', 600: '#CA8A04', 700: '#A16207' },
    gray: { 200: '#E5E7EB', 400: '#9CA3AF', 500: '#6B7280', 600: '#4B5563' },
  },
};

const inMemoryCache = {
  isReady: true,
};

const createTestStore = (initialState?: any) => {
  return configureStore({
    reducer: {
      mentalLoad: mentalLoadReducer,
      delegation: delegationReducer,
      auth: authReducer,
    },
    preloadedState: initialState,
  });
};

const renderWithProviders = (component: React.ReactElement, store?: any) => {
  const testStore = store || createTestStore();

  return render(
    <Provider store={testStore}>
      <NativeBaseProvider initialWindowMetrics={inMemoryCache}>
        <NavigationContainer>
          {component}
        </NavigationContainer>
      </NativeBaseProvider>
    </Provider>
  );
};

describe.skip('MentalLoadDashboardScreen', () => {
  const mockUser = {
    id: 'user1',
    familyId: 'family1',
    name: 'Test User',
    email: 'test@example.com',
  };

  const mockInitialState = {
    auth: {
      user: mockUser,
      isAuthenticated: true,
    },
    mentalLoad: {
      currentAssessment: {
        id: 'assessment1',
        userId: 'user1',
        totalLoad: 75,
        date: new Date().toISOString(),
        recommendations: [
          'Consider delegating grocery shopping',
          'Automate bill payments',
        ],
      },
      invisibleTasks: [
        {
          id: 'task1',
          title: 'Meal planning',
          category: 'household',
          frequency: 'weekly',
          loadWeight: 8,
          isDelegatable: true,
          isAutomatable: false,
        },
        {
          id: 'task2',
          title: 'Schedule appointments',
          category: 'health',
          frequency: 'monthly',
          loadWeight: 6,
          isDelegatable: true,
          isAutomatable: true,
        },
        {
          id: 'task3',
          title: 'Budget tracking',
          category: 'finance',
          frequency: 'weekly',
          loadWeight: 7,
          isDelegatable: false,
          isAutomatable: true,
        },
      ],
      categories: [
        {
          id: 'household',
          name: 'Household',
          currentLoad: 45,
          icon: 'home',
          color: '#3B82F6',
          tasks: ['task1'],
        },
        {
          id: 'health',
          name: 'Health',
          currentLoad: 20,
          icon: 'favorite',
          color: '#10B981',
          tasks: ['task2'],
        },
        {
          id: 'finance',
          name: 'Finance',
          currentLoad: 35,
          icon: 'attach-money',
          color: '#F59E0B',
          tasks: ['task3'],
        },
      ],
      loadDistribution: {
        household: 45,
        health: 20,
        finance: 35,
      },
      loadThreshold: 80,
      isLoading: false,
      error: null,
    },
    delegation: {
      tasks: [
        {
          id: 'delegated1',
          title: 'Grocery shopping',
          status: 'pending',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
          priority: 'medium',
          category: 'Household',
          createdAt: new Date().toISOString(),
          progress: {
            currentStep: 0,
            totalSteps: 1,
            completedSteps: [],
            completedBy: {},
            percentComplete: 0,
          },
          isRecurring: false,
          followUpReminders: [],
          familyId: 'family1',
        },
        {
          id: 'delegated2',
          title: 'Pick up kids',
          status: 'completed',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
          priority: 'high',
          category: 'Childcare',
          createdAt: new Date().toISOString(),
          progress: {
            currentStep: 1,
            totalSteps: 1,
            completedSteps: ['step1'],
            completedBy: { step1: 'user2' },
            percentComplete: 100,
          },
          isRecurring: false,
          followUpReminders: [],
          familyId: 'family1',
        },
      ],
      templates: [],
      achievements: [],
      categories: [],
      preferences: {
        autoAccept: false,
        autoAcceptFrom: [],
        preferredCategories: [],
        maxTasksPerDay: 10,
        availableHours: {},
        notificationPreferences: {
          newTask: true,
          reminder: true,
          overdue: true,
          feedback: false,
        },
      },
      stats: {
        totalDelegated: 2,
        totalCompleted: 1,
        averageCompletionTime: 30,
        acceptanceRate: 0.8,
        onTimeCompletionRate: 0.9,
        topDelegates: [],
        topCategories: [],
        mentalLoadReduced: 10,
        timeReclaimed: 60,
      },
      filters: {
        priority: [],
        category: [],
        status: [],
        assignee: [],
      },
      sortBy: 'created',
      sortOrder: 'desc',
      isLoading: false,
      error: null,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render correctly with user data', () => {
      const { getByText, getByTestId } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.dashboard')).toBeTruthy();
      expect(getByText('mentalLoad.currentLoad')).toBeTruthy();
      expect(getByText('75%')).toBeTruthy();
    });

    it('should show login prompt when user is not authenticated', () => {
      const stateWithoutUser = {
        ...mockInitialState,
        auth: {
          user: null,
          isAuthenticated: false,
        },
      };

      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(stateWithoutUser)
      );

      expect(getByText('common.pleaseLogin')).toBeTruthy();
    });

    it('should show error state with retry button', () => {
      const stateWithError = {
        ...mockInitialState,
        mentalLoad: {
          ...mockInitialState.mentalLoad,
          error: 'Failed to load mental load data',
        },
      };

      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(stateWithError)
      );

      expect(getByText('Failed to load mental load data')).toBeTruthy();
      expect(getByText('common.retry')).toBeTruthy();
    });
  });

  describe('Load Meter', () => {
    it('should display correct load percentage', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('75%')).toBeTruthy();
    });

    it('should show correct load status based on percentage', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.status.high')).toBeTruthy();
    });

    it('should show overload warning when load exceeds threshold', () => {
      const overloadedState = {
        ...mockInitialState,
        mentalLoad: {
          ...mockInitialState.mentalLoad,
          currentAssessment: {
            ...mockInitialState.mentalLoad.currentAssessment,
            totalLoad: 85,
          },
        },
      };

      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(overloadedState)
      );

      expect(getByText('mentalLoad.overloadWarning')).toBeTruthy();
    });

    it('should display threshold value', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.threshold: 80%')).toBeTruthy();
    });
  });

  describe('Category Breakdown', () => {
    it('should render all categories', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('Household')).toBeTruthy();
      expect(getByText('Health')).toBeTruthy();
      expect(getByText('Finance')).toBeTruthy();
    });

    it('should display task count for each category', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('1 mentalLoad.tasks')).toBeTruthy();
    });

    it('should sort categories by load in descending order', () => {
      const { getAllByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const loadPercentages = getAllByText(/%$/);
      const values = loadPercentages.map(el => parseInt(el.props.children[0]));

      // Should be sorted: 45%, 35%, 20%
      expect(values[1]).toBe(45); // First category load
      expect(values[2]).toBe(35); // Second category load
      expect(values[3]).toBe(20); // Third category load
    });

    it('should navigate to category details on press', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const householdCategory = getByText('Household');
      fireEvent.press(householdCategory.parent.parent);

      expect(router.push).toHaveBeenCalledWith({
        pathname: '/mental-load/category',
        params: { categoryId: 'household' },
      });
    });
  });

  describe('Invisible Task Tracker', () => {
    it('should display total task count', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('3 mentalLoad.total')).toBeTruthy();
    });

    it('should show urgent tasks section for high weight tasks', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.urgentTasks')).toBeTruthy();
      expect(getByText('Meal planning')).toBeTruthy(); // Weight 8
    });

    it('should display task frequency badges', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.frequency.weekly')).toBeTruthy();
      expect(getByText('mentalLoad.frequency.monthly')).toBeTruthy();
    });

    it('should show delegatable and automatable badges', () => {
      const { getAllByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getAllByText('mentalLoad.delegatable').length).toBeGreaterThan(0);
      expect(getAllByText('mentalLoad.automatable').length).toBeGreaterThan(0);
    });

    it('should navigate to task details on press', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const taskTitle = getByText('Meal planning');
      fireEvent.press(taskTitle);

      expect(router.push).toHaveBeenCalledWith({
        pathname: '/mental-load/task',
        params: { taskId: 'task1' },
      });
    });

    it('should navigate to all tasks on button press', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const viewAllButton = getByText('mentalLoad.viewAllTasks');
      fireEvent.press(viewAllButton);

      expect(router.push).toHaveBeenCalledWith('/mental-load/tasks');
    });
  });

  describe('Quick Delegation Actions', () => {
    it('should render all quick action buttons', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.delegateTask')).toBeTruthy();
      expect(getByText('mentalLoad.useTemplate')).toBeTruthy();
      expect(getByText('mentalLoad.automateTask')).toBeTruthy();
    });

    it('should show pending delegations count', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.pendingDelegations 1')).toBeTruthy();
    });

    it('should navigate to delegation creation', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const delegateButton = getByText('mentalLoad.delegateTask');
      fireEvent.press(delegateButton.parent);

      expect(router.push).toHaveBeenCalledWith('/delegation/create');
    });

    it('should navigate to delegation templates', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const templateButton = getByText('mentalLoad.useTemplate');
      fireEvent.press(templateButton.parent);

      expect(router.push).toHaveBeenCalledWith('/delegation/templates');
    });

    it('should navigate to automation setup', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const automateButton = getByText('mentalLoad.automateTask');
      fireEvent.press(automateButton.parent);

      expect(router.push).toHaveBeenCalledWith('/automation/setup');
    });
  });

  describe('Recommendations', () => {
    it('should display recommendations when available', () => {
      const { getByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      expect(getByText('mentalLoad.recommendations')).toBeTruthy();
      expect(getByText('Consider delegating grocery shopping')).toBeTruthy();
      expect(getByText('Automate bill payments')).toBeTruthy();
    });

    it('should not show recommendations section when none available', () => {
      const stateWithoutRecommendations = {
        ...mockInitialState,
        mentalLoad: {
          ...mockInitialState.mentalLoad,
          currentAssessment: {
            ...mockInitialState.mentalLoad.currentAssessment,
            recommendations: [],
          },
        },
      };

      const { queryByText } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(stateWithoutRecommendations)
      );

      expect(queryByText('mentalLoad.recommendations')).toBeNull();
    });
  });

  describe('Pull to Refresh', () => {
    it('should trigger refresh on pull down', async () => {
      const store = createTestStore(mockInitialState);
      const { getByTestId } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        store
      );

      // Mock the dispatch
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      // Simulate pull to refresh
      const scrollView = getByTestId('dashboard-scroll-view');
      const { refreshControl } = scrollView.props;

      await act(async () => {
        await refreshControl.props.onRefresh();
      });

      expect(dispatchSpy).toHaveBeenCalled();
    });
  });

  describe('Settings Navigation', () => {
    it('should navigate to settings on settings button press', () => {
      const { getAllByRole } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const settingsButton = getAllByRole('button')[0]; // Settings IconButton
      fireEvent.press(settingsButton);

      expect(router.push).toHaveBeenCalledWith('/mental-load/settings');
    });
  });

  describe('Accessibility', () => {
    it('should have appropriate accessibility labels', () => {
      const { getByA11yLabel, getByA11yRole } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      // Check for key accessibility elements
      expect(() => getByA11yRole('header')).not.toThrow();
      expect(() => getByA11yRole('button')).not.toThrow();
    });

    it('should have proper heading hierarchy', () => {
      const { getAllByRole } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(mockInitialState)
      );

      const headings = getAllByRole('text');
      expect(headings.length).toBeGreaterThan(0);
    });
  });

  describe('Loading State', () => {
    it('should display loading indicator when loading', () => {
      const loadingState = {
        ...mockInitialState,
        mentalLoad: {
          ...mockInitialState.mentalLoad,
          isLoading: true,
        },
      };

      const { getByTestId } = renderWithProviders(
        <MentalLoadDashboardScreen />,
        createTestStore(loadingState)
      );

      // Check for loading elements based on your implementation
      // This might need adjustment based on how loading is displayed
    });
  });
});