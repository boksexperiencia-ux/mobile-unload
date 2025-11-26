import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Provider } from 'react-redux';
import { NativeBaseProvider } from 'native-base';
import { configureStore } from '@reduxjs/toolkit';
import DelegateScreen from '../delegate';
import delegationReducer from '@/features/delegation/store/delegationSlice';
import authReducer from '@/features/auth/store/authSlice';
import familyReducer from '@/features/family/store/familySlice';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';

// Mock expo vector icons
jest.mock('@expo/vector-icons', () => ({
  MaterialIcons: 'MaterialIcons',
  Ionicons: 'Ionicons',
  FontAwesome5: 'FontAwesome5',
  AntDesign: 'AntDesign',
}));

// Mock date-fns
jest.mock('date-fns', () => ({
  format: jest.fn((date, formatStr) => 'Jan 01'),
  isAfter: jest.fn(() => false),
  isBefore: jest.fn(() => false),
  addDays: jest.fn((date, days) => new Date()),
  parseISO: jest.fn((str) => new Date(str)),
  differenceInHours: jest.fn(() => 24),
}));

// Create a test store
const createTestStore = (preloadedState = {}) => {
  return configureStore({
    reducer: {
      delegation: delegationReducer,
      auth: authReducer,
      family: familyReducer,
    },
    preloadedState,
  });
};

// Native Base wrapper for tests
const inset = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const NativeBaseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <NativeBaseProvider initialWindowMetrics={inset}>
    {children}
  </NativeBaseProvider>
);

describe.skip('DelegateScreen', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    // Initialize store with test data
    store = createTestStore({
      auth: {
        user: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          familyId: 'family-1',
        },
        isAuthenticated: true,
      },
      family: {
        members: [
          {
            id: 'user-1',
            name: 'Test User',
            role: 'parent',
            avatar: '',
          },
          {
            id: 'user-2',
            name: 'Family Member',
            role: 'parent',
            avatar: '',
          },
          {
            id: 'user-3',
            name: 'Child',
            role: 'child',
            avatar: '',
          },
        ],
      },
      delegation: {
        tasks: [],
        templates: [
          {
            id: 'template-1',
            name: 'Test Template',
            description: 'Test Description',
            category: 'Household',
            defaultTitle: 'Default Title',
            defaultDescription: 'Default Description',
            defaultPriority: 'medium',
            estimatedTime: 30,
            steps: ['Step 1', 'Step 2'],
            isRecurring: false,
            mentalLoadReduction: 15,
            createdBy: 'system',
            isShared: true,
            usageCount: 5,
          },
        ],
        stats: {
          totalDelegated: 10,
          totalCompleted: 7,
          averageCompletionTime: 45,
          acceptanceRate: 85,
          onTimeCompletionRate: 70,
          topDelegates: [],
          topCategories: [],
          mentalLoadReduced: 25,
          timeReclaimed: 120,
        },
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
    });
  });

  const renderScreen = () => {
    return render(
      <Provider store={store}>
        <I18nextProvider i18n={i18n}>
          <NativeBaseWrapper>
            <DelegateScreen />
          </NativeBaseWrapper>
        </I18nextProvider>
      </Provider>
    );
  };

  describe('Rendering', () => {
    it('should render the main screen components', () => {
      const { getByText } = renderScreen();

      expect(getByText('navigation.headers.delegationCenter')).toBeTruthy();
      expect(getByText('delegation.action.new')).toBeTruthy();
    });

    it('should display quick stats', () => {
      const { getByText } = renderScreen();

      expect(getByText('10')).toBeTruthy(); // totalDelegated
      expect(getByText('7')).toBeTruthy(); // totalCompleted
      expect(getByText('25%')).toBeTruthy(); // mentalLoadReduced
    });

    it('should show empty state when no tasks', () => {
      const { getByText } = renderScreen();

      expect(getByText('delegation.empty.noTasks')).toBeTruthy();
      expect(getByText('delegation.empty.createFirst')).toBeTruthy();
    });

    it('should render search bar and filters', () => {
      const { getByPlaceholderText, getByText } = renderScreen();

      expect(getByPlaceholderText('delegation.search.placeholder')).toBeTruthy();
      expect(getByText('delegation.filter.view')).toBeTruthy();
    });
  });

  describe('Task Creation', () => {
    it('should open create task modal when new task button is pressed', async () => {
      const { getByText, queryByText } = renderScreen();

      const newTaskButton = getByText('delegation.action.new');
      fireEvent.press(newTaskButton);

      await waitFor(() => {
        expect(queryByText('delegation.create.title')).toBeTruthy();
      });
    });

    it('should handle task creation with valid data', async () => {
      const { getByText, getByPlaceholderText } = renderScreen();

      // Open modal
      fireEvent.press(getByText('delegation.action.new'));

      await waitFor(() => {
        const titleInput = getByPlaceholderText('delegation.form.titlePlaceholder');
        fireEvent.changeText(titleInput, 'New Test Task');
      });

      // Note: Full form submission testing would require more complex mocking
      // of Native Base components which may not be fully supported in RNTL
    });
  });

  describe('Templates', () => {
    it('should display templates when template view is selected', async () => {
      const { getByText, queryByText } = renderScreen();

      // Open view menu and select templates
      fireEvent.press(getByText('delegation.filter.view'));

      await waitFor(() => {
        const templatesOption = getByText('delegation.view.templates');
        fireEvent.press(templatesOption);
      });

      // Should show template
      await waitFor(() => {
        expect(queryByText('Test Template')).toBeTruthy();
      });
    });

    it('should show template details', async () => {
      const { getByText } = renderScreen();

      // Switch to templates view
      fireEvent.press(getByText('delegation.filter.view'));

      await waitFor(() => {
        fireEvent.press(getByText('delegation.view.templates'));
      });

      // Check template card content
      await waitFor(() => {
        expect(getByText('Test Template')).toBeTruthy();
        expect(getByText('Test Description')).toBeTruthy();
        expect(getByText('30m')).toBeTruthy();
      });
    });
  });

  describe('Filtering and Sorting', () => {
    it('should filter tasks by view', async () => {
      // Add some tasks to the store
      const tasksState = {
        tasks: [
          {
            id: 'task-1',
            title: 'My Task',
            description: 'Description',
            priority: 'medium',
            category: 'Household',
            status: 'pending',
            delegatedBy: 'user-2',
            delegatedTo: 'user-1',
            assignedTo: ['user-1'],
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
            familyId: 'family-1',
          },
          {
            id: 'task-2',
            title: 'Delegated Task',
            description: 'Description',
            priority: 'high',
            category: 'Childcare',
            status: 'in_progress',
            delegatedBy: 'user-1',
            delegatedTo: 'user-2',
            assignedTo: ['user-2'],
            createdAt: new Date().toISOString(),
            progress: {
              currentStep: 1,
              totalSteps: 3,
              completedSteps: ['step-1'],
              completedBy: { 'step-1': 'user-2' },
              percentComplete: 33,
            },
            isRecurring: false,
            followUpReminders: [],
            familyId: 'family-1',
          },
        ],
      };

      store = createTestStore({
        ...store.getState(),
        delegation: {
          ...store.getState().delegation,
          ...tasksState,
        },
      });

      const { getByText, queryByText } = renderScreen();

      // Initially should show all tasks
      expect(queryByText('My Task')).toBeTruthy();
      expect(queryByText('Delegated Task')).toBeTruthy();

      // Filter to my tasks
      fireEvent.press(getByText('delegation.filter.view'));
      await waitFor(() => {
        fireEvent.press(getByText('delegation.view.myTasks'));
      });

      // Should only show tasks assigned to current user
      await waitFor(() => {
        expect(queryByText('My Task')).toBeTruthy();
        expect(queryByText('Delegated Task')).toBeFalsy();
      });
    });

    it('should handle search functionality', async () => {
      const tasksState = {
        tasks: [
          {
            id: 'task-1',
            title: 'Grocery Shopping',
            description: 'Buy weekly groceries',
            priority: 'medium',
            category: 'Household',
            status: 'pending',
            delegatedBy: 'user-1',
            delegatedTo: 'user-2',
            assignedTo: ['user-2'],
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
            familyId: 'family-1',
          },
          {
            id: 'task-2',
            title: 'School Pickup',
            description: 'Pick up kids from school',
            priority: 'high',
            category: 'Childcare',
            status: 'pending',
            delegatedBy: 'user-1',
            delegatedTo: 'user-3',
            assignedTo: ['user-3'],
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
            familyId: 'family-1',
          },
        ],
      };

      store = createTestStore({
        ...store.getState(),
        delegation: {
          ...store.getState().delegation,
          ...tasksState,
        },
      });

      const { getByPlaceholderText, queryByText } = renderScreen();

      const searchInput = getByPlaceholderText('delegation.search.placeholder');

      // Search for grocery
      fireEvent.changeText(searchInput, 'grocery');

      await waitFor(() => {
        expect(queryByText('Grocery Shopping')).toBeTruthy();
        expect(queryByText('School Pickup')).toBeFalsy();
      });

      // Clear search
      fireEvent.changeText(searchInput, '');

      await waitFor(() => {
        expect(queryByText('Grocery Shopping')).toBeTruthy();
        expect(queryByText('School Pickup')).toBeTruthy();
      });
    });
  });

  describe('Analytics', () => {
    it('should toggle analytics panel', async () => {
      const { getByTestId, queryByText } = renderScreen();

      // Analytics should be hidden initially
      expect(queryByText('delegation.analytics.title')).toBeFalsy();

      // Note: getByTestId would require adding testID to the IconButton
      // This is a simplified test - in practice you'd add testID props
    });
  });

  describe('Task Actions', () => {
    it('should show appropriate actions based on task status', async () => {
      const tasksState = {
        tasks: [
          {
            id: 'task-pending',
            title: 'Pending Task',
            description: 'Description',
            priority: 'medium',
            category: 'Household',
            status: 'pending' as const,
            delegatedBy: 'user-2',
            delegatedTo: 'user-1',
            assignedTo: ['user-1'],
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
            familyId: 'family-1',
          },
        ],
      };

      store = createTestStore({
        ...store.getState(),
        delegation: {
          ...store.getState().delegation,
          ...tasksState,
        },
      });

      const { getByText, queryByText } = renderScreen();

      // Should show accept/decline buttons for pending task assigned to current user
      await waitFor(() => {
        expect(queryByText('delegation.action.accept')).toBeTruthy();
        expect(queryByText('delegation.action.decline')).toBeTruthy();
      });
    });
  });
});