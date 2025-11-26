import { configureStore } from '@reduxjs/toolkit';
import delegationReducer, {
  setLoading,
  setTasks,
  addTask,
  updateTask,
  removeTask,
  updateTaskProgress,
  addTemplate,
  updateTemplate,
  removeTemplate,
  incrementTemplateUsage,
  setFilters,
  setSortBy,
  setSortOrder,
  setError,
  clearError,
  createDelegatedTask,
  createTaskFromTemplate,
  acceptTask,
  updateTaskStatus,
  completeTask,
  DelegatedTask,
  DelegationTemplate,
  DelegationState,
} from '../store/delegationSlice';

describe('delegationSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        delegation: delegationReducer,
      },
    });
  });

  describe('Basic Actions', () => {
    it('should handle setLoading', () => {
      store.dispatch(setLoading(true));
      expect(store.getState().delegation.isLoading).toBe(true);

      store.dispatch(setLoading(false));
      expect(store.getState().delegation.isLoading).toBe(false);
    });

    it('should handle setError and clearError', () => {
      const errorMessage = 'Test error';
      store.dispatch(setError(errorMessage));
      expect(store.getState().delegation.error).toBe(errorMessage);
      expect(store.getState().delegation.isLoading).toBe(false);

      store.dispatch(clearError());
      expect(store.getState().delegation.error).toBeNull();
    });

    it('should handle setSortBy and setSortOrder', () => {
      store.dispatch(setSortBy('priority'));
      expect(store.getState().delegation.sortBy).toBe('priority');

      store.dispatch(setSortOrder('asc'));
      expect(store.getState().delegation.sortOrder).toBe('asc');
    });

    it('should handle setFilters', () => {
      const filters = {
        priority: ['high', 'urgent'],
        category: ['Household'],
      };
      store.dispatch(setFilters(filters));

      const state = store.getState().delegation;
      expect(state.filters.priority).toEqual(['high', 'urgent']);
      expect(state.filters.category).toEqual(['Household']);
    });
  });

  describe('Task Management', () => {
    const mockTask: DelegatedTask = {
      id: 'task-1',
      title: 'Test Task',
      description: 'Test Description',
      priority: 'medium',
      category: 'Household',
      status: 'pending',
      delegatedBy: 'user-1',
      delegatedTo: 'user-2',
      assignedTo: ['user-2'],
      createdAt: new Date().toISOString(),
      progress: {
        currentStep: 0,
        totalSteps: 3,
        completedSteps: [],
        completedBy: {},
        percentComplete: 0,
      },
      isRecurring: false,
      followUpReminders: [],
      familyId: 'family-1',
      mentalLoadReduction: 15,
    };

    it('should handle setTasks', () => {
      const tasks = [mockTask];
      store.dispatch(setTasks(tasks));
      expect(store.getState().delegation.tasks).toEqual(tasks);
    });

    it('should handle addTask and update stats', () => {
      store.dispatch(addTask(mockTask));

      const state = store.getState().delegation;
      expect(state.tasks).toHaveLength(1);
      expect(state.tasks[0]).toEqual(mockTask);
      expect(state.stats.totalDelegated).toBe(1);
      expect(state.stats.mentalLoadReduced).toBe(15);
    });

    it('should handle updateTask', () => {
      store.dispatch(addTask(mockTask));

      const updatedTask = { ...mockTask, title: 'Updated Task' };
      store.dispatch(updateTask(updatedTask));

      const state = store.getState().delegation;
      expect(state.tasks[0].title).toBe('Updated Task');
    });

    it('should handle removeTask', () => {
      store.dispatch(addTask(mockTask));
      expect(store.getState().delegation.tasks).toHaveLength(1);

      store.dispatch(removeTask(mockTask.id));
      expect(store.getState().delegation.tasks).toHaveLength(0);
    });

    it('should handle updateTaskProgress and auto-complete', () => {
      store.dispatch(addTask(mockTask));

      const completeProgress = {
        currentStep: 3,
        totalSteps: 3,
        completedSteps: ['step1', 'step2', 'step3'],
        completedBy: { step1: 'user-2', step2: 'user-2', step3: 'user-2' },
        percentComplete: 100,
      };

      store.dispatch(updateTaskProgress({ taskId: mockTask.id, progress: completeProgress }));

      const state = store.getState().delegation;
      const task = state.tasks[0];
      expect(task.progress.percentComplete).toBe(100);
      expect(task.status).toBe('completed');
      expect(task.completedAt).toBeDefined();
      expect(state.stats.totalCompleted).toBe(1);
    });
  });

  describe('Template Management', () => {
    const mockTemplate: DelegationTemplate = {
      id: 'template-1',
      name: 'Test Template',
      description: 'Template Description',
      category: 'Household',
      defaultTitle: 'Default Task Title',
      defaultDescription: 'Default Description',
      defaultPriority: 'medium',
      estimatedTime: 30,
      steps: ['Step 1', 'Step 2'],
      isRecurring: false,
      mentalLoadReduction: 20,
      createdBy: 'user-1',
      isShared: true,
      usageCount: 0,
    };

    it('should handle addTemplate', () => {
      store.dispatch(addTemplate(mockTemplate));

      const state = store.getState().delegation;
      const addedTemplate = state.templates.find(t => t.id === mockTemplate.id);
      expect(addedTemplate).toEqual(mockTemplate);
    });

    it('should handle updateTemplate', () => {
      store.dispatch(addTemplate(mockTemplate));

      const updatedTemplate = { ...mockTemplate, name: 'Updated Template' };
      store.dispatch(updateTemplate(updatedTemplate));

      const state = store.getState().delegation;
      const template = state.templates.find(t => t.id === mockTemplate.id);
      expect(template?.name).toBe('Updated Template');
    });

    it('should handle removeTemplate', () => {
      store.dispatch(addTemplate(mockTemplate));

      store.dispatch(removeTemplate(mockTemplate.id));

      const state = store.getState().delegation;
      const template = state.templates.find(t => t.id === mockTemplate.id);
      expect(template).toBeUndefined();
    });

    it('should handle incrementTemplateUsage', () => {
      store.dispatch(addTemplate(mockTemplate));

      store.dispatch(incrementTemplateUsage(mockTemplate.id));

      const state = store.getState().delegation;
      const template = state.templates.find(t => t.id === mockTemplate.id);
      expect(template?.usageCount).toBe(1);
    });
  });

  describe('Async Thunks', () => {
    it('should handle createDelegatedTask', async () => {
      const newTaskData = {
        title: 'New Task',
        description: 'Description',
        priority: 'high' as const,
        category: 'Household',
        status: 'pending' as const,
        delegatedBy: 'user-1',
        delegatedTo: 'user-2',
        assignedTo: ['user-2'],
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
        mentalLoadReduction: 10,
      };

      await store.dispatch(createDelegatedTask({ task: newTaskData }));

      const state = store.getState().delegation;
      expect(state.tasks).toHaveLength(1);
      expect(state.tasks[0].title).toBe('New Task');
      expect(state.stats.totalDelegated).toBe(1);
      expect(state.stats.mentalLoadReduced).toBe(10);
    });

    it('should handle acceptTask', async () => {
      const task: DelegatedTask = {
        ...mockTask,
        id: 'task-accept',
        status: 'pending',
      };
      store.dispatch(addTask(task));

      await store.dispatch(acceptTask({ taskId: task.id, userId: 'user-2' }));

      const state = store.getState().delegation;
      const acceptedTask = state.tasks.find(t => t.id === task.id);
      expect(acceptedTask?.status).toBe('accepted');
      expect(acceptedTask?.acceptedAt).toBeDefined();
    });

    it('should handle updateTaskStatus', async () => {
      const task: DelegatedTask = {
        ...mockTask,
        id: 'task-status',
        status: 'accepted',
      };
      store.dispatch(addTask(task));

      await store.dispatch(updateTaskStatus({ taskId: task.id, status: 'in_progress' }));

      const state = store.getState().delegation;
      const updatedTask = state.tasks.find(t => t.id === task.id);
      expect(updatedTask?.status).toBe('in_progress');
    });

    it('should handle completeTask', async () => {
      const task: DelegatedTask = {
        ...mockTask,
        id: 'task-complete',
        status: 'in_progress',
        estimatedTime: 30,
      };
      store.dispatch(addTask(task));

      await store.dispatch(completeTask({
        taskId: task.id,
        userId: 'user-2',
        actualTime: 25
      }));

      const state = store.getState().delegation;
      const completedTask = state.tasks.find(t => t.id === task.id);
      expect(completedTask?.status).toBe('completed');
      expect(completedTask?.completedAt).toBeDefined();
      expect(completedTask?.actualTime).toBe(25);
      expect(state.stats.totalCompleted).toBe(1);
      expect(state.stats.timeReclaimed).toBe(30);
    });

    it('should handle createTaskFromTemplate', async () => {
      // Default templates are already in initial state
      const templateId = 'grocery-shopping';

      await store.dispatch(createTaskFromTemplate({
        templateId,
        assignedTo: 'user-2',
        dueDate: '2025-12-01',
      }));

      const state = store.getState().delegation;
      expect(state.tasks).toHaveLength(1);

      const createdTask = state.tasks[0];
      expect(createdTask.title).toBe('Get groceries for the week');
      expect(createdTask.category).toBe('Household');
      expect(createdTask.delegationTemplate).toBe(templateId);
      expect(createdTask.dueDate).toBe('2025-12-01');

      // Check template usage was incremented
      const template = state.templates.find(t => t.id === templateId);
      expect(template?.usageCount).toBe(1);
    });
  });

  describe('Selectors', () => {
    beforeEach(() => {
      const tasks: DelegatedTask[] = [
        {
          ...mockTask,
          id: 'task-1',
          status: 'pending',
          delegatedBy: 'user-1',
          assignedTo: ['user-2'],
        },
        {
          ...mockTask,
          id: 'task-2',
          status: 'in_progress',
          delegatedBy: 'user-2',
          assignedTo: ['user-1'],
        },
        {
          ...mockTask,
          id: 'task-3',
          status: 'completed',
          delegatedBy: 'user-1',
          assignedTo: ['user-3'],
        },
        {
          ...mockTask,
          id: 'task-4',
          status: 'overdue',
          delegatedBy: 'user-3',
          assignedTo: ['user-1'],
        },
      ];

      store.dispatch(setTasks(tasks));
    });

    it('should select pending tasks', () => {
      const state = store.getState().delegation;
      const pendingTasks = state.tasks.filter(t => t.status === 'pending');
      expect(pendingTasks).toHaveLength(1);
      expect(pendingTasks[0].id).toBe('task-1');
    });

    it('should select overdue tasks', () => {
      const state = store.getState().delegation;
      const overdueTasks = state.tasks.filter(t => t.status === 'overdue');
      expect(overdueTasks).toHaveLength(1);
      expect(overdueTasks[0].id).toBe('task-4');
    });

    it('should select tasks by assignee', () => {
      const state = store.getState().delegation;
      const user1Tasks = state.tasks.filter(t => t.assignedTo.includes('user-1'));
      expect(user1Tasks).toHaveLength(2);
      expect(user1Tasks.map(t => t.id)).toContain('task-2');
      expect(user1Tasks.map(t => t.id)).toContain('task-4');
    });

    it('should select tasks delegated by user', () => {
      const state = store.getState().delegation;
      const user1DelegatedTasks = state.tasks.filter(t => t.delegatedBy === 'user-1');
      expect(user1DelegatedTasks).toHaveLength(2);
      expect(user1DelegatedTasks.map(t => t.id)).toContain('task-1');
      expect(user1DelegatedTasks.map(t => t.id)).toContain('task-3');
    });
  });
});

// Mock task for testing
const mockTask: DelegatedTask = {
  id: 'task-test',
  title: 'Test Task',
  description: 'Test Description',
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
  mentalLoadReduction: 10,
};