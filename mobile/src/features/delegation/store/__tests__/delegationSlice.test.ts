import { configureStore } from '@reduxjs/toolkit';
import delegationReducer, {
  fetchDelegatedTasks,
  createDelegatedTask,
  createTaskFromTemplate,
  acceptTask,
  updateTaskStatus,
  completeTask,
  scheduleFollowUp,
  provideTaskFeedback,
  updateDelegationPreferences,
  calculateDelegationStats,
  migrateMissionsToTasks,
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
  setAchievements,
  unlockAchievement,
  setFilters,
  setSortBy,
  setSortOrder,
  setPreferences,
  setStats,
  setError,
  clearError,
  selectDelegationState,
  selectDelegatedTasks,
  selectMyTasks,
  selectTasksIDelegated,
  selectPendingTasks,
  selectOverdueTasks,
  selectTemplates,
  selectPreferences,
  selectStats,
  selectTaskById,
  DelegatedTask,
  DelegationTemplate,
  DelegationState,
  DelegationPreferences,
  TaskProgress,
  FollowUpReminder,
} from '../delegationSlice';

describe('delegationSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        delegation: delegationReducer,
      },
    });
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = store.getState().delegation;

      expect(state.tasks).toEqual([]);
      expect(state.templates).toHaveLength(4); // Default templates
      expect(state.achievements).toEqual([]);
      expect(state.categories).toContain('Household');
      expect(state.categories).toContain('Childcare');
      expect(state.preferences.autoAccept).toBe(false);
      expect(state.stats.totalDelegated).toBe(0);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should have default templates configured', () => {
      const state = store.getState().delegation;
      const templateIds = state.templates.map(t => t.id);

      expect(templateIds).toContain('grocery-shopping');
      expect(templateIds).toContain('school-pickup');
      expect(templateIds).toContain('meal-prep');
      expect(templateIds).toContain('laundry');
    });

    it('should have default preferences configured', () => {
      const state = store.getState().delegation;
      const prefs = state.preferences;

      expect(prefs.maxTasksPerDay).toBe(10);
      expect(prefs.availableHours.monday).toEqual({ start: '09:00', end: '17:00' });
      expect(prefs.notificationPreferences.newTask).toBe(true);
      expect(prefs.notificationPreferences.reminder).toBe(true);
    });
  });

  describe('Synchronous Actions', () => {
    describe('Task Management', () => {
      it('should set loading state', () => {
        store.dispatch(setLoading(true));
        expect(store.getState().delegation.isLoading).toBe(true);

        store.dispatch(setLoading(false));
        expect(store.getState().delegation.isLoading).toBe(false);
      });

      it('should set tasks', () => {
        const tasks: DelegatedTask[] = [
          {
            id: 'task1',
            title: 'Test Task 1',
            description: 'Description 1',
            priority: 'high',
            category: 'Household',
            status: 'pending',
            delegatedBy: 'user1',
            delegatedTo: 'user2',
            assignedTo: ['user2'],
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
            familyId: 'family1',
          },
        ];

        store.dispatch(setTasks(tasks));
        expect(store.getState().delegation.tasks).toEqual(tasks);
      });

      it('should add a task and update stats', () => {
        const task: DelegatedTask = {
          id: 'task1',
          title: 'New Task',
          description: 'Test description',
          priority: 'medium',
          category: 'Household',
          status: 'pending',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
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
          mentalLoadReduction: 10,
        };

        store.dispatch(addTask(task));
        const state = store.getState().delegation;

        expect(state.tasks).toContainEqual(task);
        expect(state.stats.totalDelegated).toBe(1);
        expect(state.stats.mentalLoadReduced).toBe(10);
      });

      it('should update an existing task', () => {
        const task: DelegatedTask = {
          id: 'task1',
          title: 'Original Task',
          description: 'Original description',
          priority: 'low',
          category: 'Household',
          status: 'pending',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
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
        };

        store.dispatch(addTask(task));

        const updatedTask = { ...task, title: 'Updated Task', priority: 'high' as const };
        store.dispatch(updateTask(updatedTask));

        const state = store.getState().delegation;
        const storedTask = state.tasks.find(t => t.id === 'task1');

        expect(storedTask?.title).toBe('Updated Task');
        expect(storedTask?.priority).toBe('high');
      });

      it('should remove a task', () => {
        const task: DelegatedTask = {
          id: 'task1',
          title: 'Task to Remove',
          description: 'Test',
          priority: 'medium',
          category: 'Household',
          status: 'pending',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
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
        };

        store.dispatch(addTask(task));
        expect(store.getState().delegation.tasks).toHaveLength(1);

        store.dispatch(removeTask('task1'));
        expect(store.getState().delegation.tasks).toHaveLength(0);
      });

      it('should update task progress and auto-complete at 100%', () => {
        const task: DelegatedTask = {
          id: 'task1',
          title: 'Task with Progress',
          description: 'Test',
          priority: 'medium',
          category: 'Household',
          status: 'in_progress',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
          createdAt: new Date().toISOString(),
          progress: {
            currentStep: 1,
            totalSteps: 3,
            completedSteps: ['step1'],
            completedBy: { step1: 'user2' },
            percentComplete: 33,
          },
          isRecurring: false,
          followUpReminders: [],
          familyId: 'family1',
        };

        store.dispatch(addTask(task));

        // Update progress to 100%
        const completeProgress: TaskProgress = {
          currentStep: 3,
          totalSteps: 3,
          completedSteps: ['step1', 'step2', 'step3'],
          completedBy: { step1: 'user2', step2: 'user2', step3: 'user2' },
          percentComplete: 100,
        };

        store.dispatch(updateTaskProgress({ taskId: 'task1', progress: completeProgress }));

        const state = store.getState().delegation;
        const updatedTask = state.tasks.find(t => t.id === 'task1');

        expect(updatedTask?.progress.percentComplete).toBe(100);
        expect(updatedTask?.status).toBe('completed');
        expect(updatedTask?.completedAt).toBeDefined();
        expect(state.stats.totalCompleted).toBe(1);
      });
    });

    describe('Template Management', () => {
      it('should add a template', () => {
        const template: DelegationTemplate = {
          id: 'custom-template',
          name: 'Custom Template',
          description: 'A custom task template',
          category: 'Other',
          defaultTitle: 'Custom Task',
          defaultDescription: 'Custom task description',
          defaultPriority: 'low',
          estimatedTime: 30,
          isRecurring: false,
          createdBy: 'user1',
          isShared: true,
          usageCount: 0,
        };

        store.dispatch(addTemplate(template));
        const state = store.getState().delegation;

        expect(state.templates).toContainEqual(template);
        expect(state.templates).toHaveLength(5); // 4 default + 1 custom
      });

      it('should update a template', () => {
        const template: DelegationTemplate = {
          id: 'custom-template',
          name: 'Original Template',
          description: 'Original description',
          category: 'Other',
          defaultTitle: 'Original',
          defaultDescription: 'Original',
          defaultPriority: 'low',
          estimatedTime: 30,
          isRecurring: false,
          createdBy: 'user1',
          isShared: true,
          usageCount: 0,
        };

        store.dispatch(addTemplate(template));

        const updatedTemplate = { ...template, name: 'Updated Template', estimatedTime: 45 };
        store.dispatch(updateTemplate(updatedTemplate));

        const state = store.getState().delegation;
        const storedTemplate = state.templates.find(t => t.id === 'custom-template');

        expect(storedTemplate?.name).toBe('Updated Template');
        expect(storedTemplate?.estimatedTime).toBe(45);
      });

      it('should remove a template', () => {
        const template: DelegationTemplate = {
          id: 'to-remove',
          name: 'Template to Remove',
          description: 'Test',
          category: 'Other',
          defaultTitle: 'Test',
          defaultDescription: 'Test',
          defaultPriority: 'low',
          estimatedTime: 30,
          isRecurring: false,
          createdBy: 'user1',
          isShared: true,
          usageCount: 0,
        };

        store.dispatch(addTemplate(template));
        expect(store.getState().delegation.templates).toHaveLength(5);

        store.dispatch(removeTemplate('to-remove'));
        expect(store.getState().delegation.templates).toHaveLength(4);
        expect(store.getState().delegation.templates).not.toContainEqual(
          expect.objectContaining({ id: 'to-remove' })
        );
      });

      it('should increment template usage count', () => {
        const initialUsage = store.getState().delegation.templates[0].usageCount;

        store.dispatch(incrementTemplateUsage('grocery-shopping'));

        const state = store.getState().delegation;
        const template = state.templates.find(t => t.id === 'grocery-shopping');

        expect(template?.usageCount).toBe(initialUsage + 1);
      });
    });

    describe('Achievements', () => {
      it('should set achievements', () => {
        const achievements = [
          {
            id: 'achievement1',
            title: 'First Delegation',
            description: 'Delegate your first task',
            icon: 'trophy',
            category: 'delegation',
            requirements: [{ type: 'tasks_delegated' as const, target: 1 }],
            reward: { xp: 100, tickets: 10 },
            progress: 0,
            maxProgress: 1,
          },
        ];

        store.dispatch(setAchievements(achievements));
        expect(store.getState().delegation.achievements).toEqual(achievements);
      });

      it('should unlock an achievement', () => {
        const achievement = {
          id: 'achievement1',
          title: 'Test Achievement',
          description: 'Test',
          icon: 'star',
          category: 'test',
          requirements: [],
          reward: { xp: 50, tickets: 5 },
          progress: 1,
          maxProgress: 1,
        };

        store.dispatch(setAchievements([achievement]));
        store.dispatch(unlockAchievement('achievement1'));

        const state = store.getState().delegation;
        const unlockedAchievement = state.achievements.find(a => a.id === 'achievement1');

        expect(unlockedAchievement?.unlockedAt).toBeDefined();
      });
    });

    describe('Filters and Sorting', () => {
      it('should set filters', () => {
        const filters = {
          priority: ['high', 'urgent'],
          category: ['Household'],
          status: ['pending', 'in_progress'],
          assignee: ['user1', 'user2'],
        };

        store.dispatch(setFilters(filters));
        expect(store.getState().delegation.filters).toEqual(filters);
      });

      it('should set sort by', () => {
        store.dispatch(setSortBy('priority'));
        expect(store.getState().delegation.sortBy).toBe('priority');

        store.dispatch(setSortBy('dueDate'));
        expect(store.getState().delegation.sortBy).toBe('dueDate');
      });

      it('should set sort order', () => {
        store.dispatch(setSortOrder('asc'));
        expect(store.getState().delegation.sortOrder).toBe('asc');

        store.dispatch(setSortOrder('desc'));
        expect(store.getState().delegation.sortOrder).toBe('desc');
      });
    });

    describe('Preferences and Stats', () => {
      it('should set preferences', () => {
        const preferences: DelegationPreferences = {
          autoAccept: true,
          autoAcceptFrom: ['user1', 'user2'],
          preferredCategories: ['Household', 'Childcare'],
          maxTasksPerDay: 5,
          availableHours: {
            monday: { start: '10:00', end: '18:00' },
            tuesday: { start: '10:00', end: '18:00' },
            wednesday: { start: '10:00', end: '18:00' },
            thursday: { start: '10:00', end: '18:00' },
            friday: { start: '10:00', end: '16:00' },
            saturday: { start: '12:00', end: '16:00' },
            sunday: { start: '12:00', end: '16:00' },
          },
          notificationPreferences: {
            newTask: true,
            reminder: false,
            overdue: true,
            feedback: true,
          },
        };

        store.dispatch(setPreferences(preferences));
        expect(store.getState().delegation.preferences).toEqual(preferences);
      });

      it('should set stats', () => {
        const stats = {
          totalDelegated: 50,
          totalCompleted: 45,
          averageCompletionTime: 35,
          acceptanceRate: 0.9,
          onTimeCompletionRate: 0.85,
          topDelegates: [{ userId: 'user1', count: 25, rating: 4.5 }],
          topCategories: [{ category: 'Household', count: 20 }],
          mentalLoadReduced: 250,
          timeReclaimed: 1500,
        };

        store.dispatch(setStats(stats));
        expect(store.getState().delegation.stats).toEqual(stats);
      });
    });

    describe('Error Handling', () => {
      it('should set error and clear loading', () => {
        store.dispatch(setLoading(true));
        store.dispatch(setError('Test error message'));

        const state = store.getState().delegation;
        expect(state.error).toBe('Test error message');
        expect(state.isLoading).toBe(false);
      });

      it('should clear error', () => {
        store.dispatch(setError('Test error'));
        expect(store.getState().delegation.error).toBe('Test error');

        store.dispatch(clearError());
        expect(store.getState().delegation.error).toBeNull();
      });
    });
  });

  describe('Async Actions', () => {
    describe('createDelegatedTask', () => {
      it('should create a new delegated task', async () => {
        const taskData = {
          title: 'New Async Task',
          description: 'Created via async action',
          priority: 'high' as const,
          category: 'Household',
          status: 'pending' as const,
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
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
          mentalLoadReduction: 15,
        };

        const result = await store.dispatch(createDelegatedTask({ task: taskData }));

        expect(result.type).toBe('delegation/createTask/fulfilled');
        const createdTask = result.payload as DelegatedTask;

        expect(createdTask).toMatchObject(taskData);
        expect(createdTask.id).toBeDefined();
        expect(createdTask.createdAt).toBeDefined();

        const state = store.getState().delegation;
        expect(state.tasks).toContainEqual(createdTask);
        expect(state.stats.totalDelegated).toBe(1);
        expect(state.stats.mentalLoadReduced).toBe(15);
      });
    });

    describe('createTaskFromTemplate', () => {
      it('should create task from template', async () => {
        const result = await store.dispatch(
          createTaskFromTemplate({
            templateId: 'grocery-shopping',
            assignedTo: 'user2',
            dueDate: '2024-12-01T10:00:00Z',
          })
        );

        expect(result.type).toBe('delegation/createFromTemplate/fulfilled');
        const createdTask = result.payload as DelegatedTask;

        expect(createdTask.title).toBe('Get groceries for the week');
        expect(createdTask.category).toBe('Household');
        expect(createdTask.priority).toBe('medium');
        expect(createdTask.delegationTemplate).toBe('grocery-shopping');
        expect(createdTask.estimatedTime).toBe(60);
        expect(createdTask.mentalLoadReduction).toBe(15);

        const state = store.getState().delegation;
        expect(state.tasks).toContainEqual(createdTask);

        // Check template usage was incremented
        const template = state.templates.find(t => t.id === 'grocery-shopping');
        expect(template?.usageCount).toBe(1);
      });

      it('should throw error for non-existent template', async () => {
        const result = await store.dispatch(
          createTaskFromTemplate({
            templateId: 'non-existent',
            assignedTo: 'user2',
          })
        );

        expect(result.type).toBe('delegation/createFromTemplate/rejected');
        expect(result.error.message).toBe('Template not found');
      });
    });

    describe('Task Status Updates', () => {
      beforeEach(async () => {
        const task = {
          title: 'Test Task',
          description: 'Test',
          priority: 'medium' as const,
          category: 'Household',
          status: 'pending' as const,
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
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
        };

        await store.dispatch(createDelegatedTask({ task }));
      });

      it('should accept a task', async () => {
        const taskId = store.getState().delegation.tasks[0].id;

        const result = await store.dispatch(
          acceptTask({ taskId, userId: 'user2' })
        );

        expect(result.type).toBe('delegation/acceptTask/fulfilled');

        const state = store.getState().delegation;
        const task = state.tasks.find(t => t.id === taskId);

        expect(task?.status).toBe('accepted');
        expect(task?.acceptedAt).toBeDefined();
      });

      it('should update task status', async () => {
        const taskId = store.getState().delegation.tasks[0].id;

        const result = await store.dispatch(
          updateTaskStatus({ taskId, status: 'in_progress' })
        );

        expect(result.type).toBe('delegation/updateTaskStatus/fulfilled');

        const state = store.getState().delegation;
        const task = state.tasks.find(t => t.id === taskId);

        expect(task?.status).toBe('in_progress');
      });

      it('should complete a task', async () => {
        const taskId = store.getState().delegation.tasks[0].id;

        // First add estimated time to the task
        const task = store.getState().delegation.tasks[0];
        store.dispatch(updateTask({ ...task, estimatedTime: 60 }));

        const result = await store.dispatch(
          completeTask({ taskId, userId: 'user2', actualTime: 45 })
        );

        expect(result.type).toBe('delegation/completeTask/fulfilled');

        const state = store.getState().delegation;
        const completedTask = state.tasks.find(t => t.id === taskId);

        expect(completedTask?.status).toBe('completed');
        expect(completedTask?.completedAt).toBeDefined();
        expect(completedTask?.actualTime).toBe(45);
        expect(state.stats.totalCompleted).toBe(1);
        expect(state.stats.timeReclaimed).toBe(60); // Estimated time is reclaimed
      });
    });

    describe('Follow-up and Feedback', () => {
      let taskId: string;

      beforeEach(async () => {
        const task = {
          title: 'Test Task',
          description: 'Test',
          priority: 'medium' as const,
          category: 'Household',
          status: 'pending' as const,
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2'],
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
        };

        const result = await store.dispatch(createDelegatedTask({ task }));
        taskId = (result.payload as DelegatedTask).id;
      });

      it('should schedule follow-up reminder', async () => {
        const reminder = {
          scheduledFor: '2024-12-01T15:00:00Z',
          type: 'standard' as const,
          message: 'Please check on task progress',
        };

        const result = await store.dispatch(
          scheduleFollowUp({ taskId, reminder })
        );

        expect(result.type).toBe('delegation/scheduleFollowUp/fulfilled');

        const state = store.getState().delegation;
        const task = state.tasks.find(t => t.id === taskId);

        expect(task?.followUpReminders).toHaveLength(1);
        expect(task?.followUpReminders[0]).toMatchObject({
          ...reminder,
          sent: false,
        });
        expect(task?.followUpReminders[0].id).toBeDefined();
      });

      it('should provide task feedback', async () => {
        const feedback = {
          rating: 5 as const,
          comment: 'Great job!',
          difficulty: 'as_expected' as const,
          timeAccuracy: 'accurate' as const,
          wouldDelegateAgain: true,
          providedBy: 'user1',
        };

        const result = await store.dispatch(
          provideTaskFeedback({ taskId, feedback })
        );

        expect(result.type).toBe('delegation/provideFeedback/fulfilled');

        const state = store.getState().delegation;
        const task = state.tasks.find(t => t.id === taskId);

        expect(task?.feedback).toMatchObject(feedback);
        expect(task?.feedback?.providedAt).toBeDefined();
      });
    });

    describe('Preferences and Stats', () => {
      it('should update delegation preferences', async () => {
        const newPreferences = {
          autoAccept: true,
          maxTasksPerDay: 5,
          preferredCategories: ['Household', 'Meals'],
        };

        const result = await store.dispatch(
          updateDelegationPreferences(newPreferences)
        );

        expect(result.type).toBe('delegation/updatePreferences/fulfilled');

        const state = store.getState().delegation;
        expect(state.preferences.autoAccept).toBe(true);
        expect(state.preferences.maxTasksPerDay).toBe(5);
        expect(state.preferences.preferredCategories).toEqual(['Household', 'Meals']);
      });

      it('should calculate delegation stats', async () => {
        const result = await store.dispatch(
          calculateDelegationStats({ familyId: 'family1', period: 'week' })
        );

        expect(result.type).toBe('delegation/calculateStats/fulfilled');

        const state = store.getState().delegation;
        expect(state.stats).toBeDefined();
      });
    });

    describe('Mission Migration', () => {
      it('should migrate missions to delegated tasks', async () => {
        const missions = [
          {
            id: 'mission1',
            title: 'Mission Task 1',
            description: 'Mission description',
            difficulty: 'hard',
            category: 'Household',
            status: 'completed',
            createdBy: 'user1',
            assignedTo: ['user2'],
            createdAt: '2024-01-01T10:00:00Z',
            dueDate: '2024-01-15T10:00:00Z',
            progress: {
              currentStep: 3,
              totalSteps: 3,
            },
            familyId: 'family1',
            reward: { xp: 100 },
          },
          {
            id: 'mission2',
            title: 'Mission Task 2',
            description: 'Another mission',
            difficulty: 'medium',
            category: 'Childcare',
            status: 'in_progress',
            createdBy: 'user1',
            assignedTo: ['user3'],
            createdAt: '2024-01-05T10:00:00Z',
            dueDate: '2024-01-20T10:00:00Z',
            progress: {
              currentStep: 1,
              totalSteps: 2,
            },
            familyId: 'family1',
            reward: { xp: 50 },
          },
        ];

        const result = await store.dispatch(migrateMissionsToTasks(missions));

        expect(result.type).toBe('delegation/migrateMissions/fulfilled');

        const state = store.getState().delegation;
        expect(state.tasks).toHaveLength(2);

        const migratedTask1 = state.tasks.find(t => t.id === 'mission1');
        expect(migratedTask1?.title).toBe('Mission Task 1');
        expect(migratedTask1?.priority).toBe('high'); // hard -> high
        expect(migratedTask1?.status).toBe('completed');
        expect(migratedTask1?.progress.percentComplete).toBe(100);
        expect(migratedTask1?.mentalLoadReduction).toBe(10); // xp/10

        const migratedTask2 = state.tasks.find(t => t.id === 'mission2');
        expect(migratedTask2?.priority).toBe('medium');
        expect(migratedTask2?.status).toBe('in_progress');
        expect(migratedTask2?.progress.percentComplete).toBe(50); // 1/2
      });

      it('should handle mission with expired status', async () => {
        const missions = [
          {
            id: 'expired-mission',
            title: 'Expired Mission',
            description: 'This mission expired',
            difficulty: 'easy',
            category: 'Other',
            status: 'expired',
            createdBy: 'user1',
            createdAt: '2024-01-01T10:00:00Z',
            progress: {
              currentStep: 0,
              totalSteps: 1,
            },
            familyId: 'family1',
          },
        ];

        await store.dispatch(migrateMissionsToTasks(missions));

        const state = store.getState().delegation;
        const migratedTask = state.tasks.find(t => t.id === 'expired-mission');

        expect(migratedTask?.status).toBe('overdue');
        expect(migratedTask?.priority).toBe('low'); // easy -> low
        expect(migratedTask?.delegatedTo).toBe(''); // No assignee
        expect(migratedTask?.mentalLoadReduction).toBe(5); // Default value
      });
    });
  });

  describe('Selectors', () => {
    beforeEach(() => {
      const tasks: DelegatedTask[] = [
        {
          id: 'task1',
          title: 'Task 1',
          description: 'Description 1',
          priority: 'high',
          category: 'Household',
          status: 'pending',
          delegatedBy: 'user1',
          delegatedTo: 'user2',
          assignedTo: ['user2', 'user3'],
          createdAt: '2024-01-01T10:00:00Z',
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
          id: 'task2',
          title: 'Task 2',
          description: 'Description 2',
          priority: 'medium',
          category: 'Childcare',
          status: 'overdue',
          delegatedBy: 'user2',
          delegatedTo: 'user1',
          assignedTo: ['user1'],
          createdAt: '2024-01-02T10:00:00Z',
          dueDate: '2024-01-10T10:00:00Z',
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
          id: 'task3',
          title: 'Task 3',
          description: 'Description 3',
          priority: 'low',
          category: 'Meals',
          status: 'completed',
          delegatedBy: 'user1',
          delegatedTo: 'user3',
          assignedTo: ['user3'],
          createdAt: '2024-01-03T10:00:00Z',
          completedAt: '2024-01-05T10:00:00Z',
          progress: {
            currentStep: 1,
            totalSteps: 1,
            completedSteps: ['step1'],
            completedBy: { step1: 'user3' },
            percentComplete: 100,
          },
          isRecurring: false,
          followUpReminders: [],
          familyId: 'family1',
        },
      ];

      store.dispatch(setTasks(tasks));
    });

    it('should select delegation state', () => {
      const state = { delegation: store.getState().delegation };
      const selected = selectDelegationState(state);
      expect(selected).toEqual(state.delegation);
    });

    it('should select all delegated tasks', () => {
      const state = { delegation: store.getState().delegation };
      const tasks = selectDelegatedTasks(state);
      expect(tasks).toHaveLength(3);
    });

    it('should select my tasks', () => {
      const state = { delegation: store.getState().delegation };

      const user1Tasks = selectMyTasks('user1')(state);
      expect(user1Tasks).toHaveLength(1);
      expect(user1Tasks[0].id).toBe('task2');

      const user2Tasks = selectMyTasks('user2')(state);
      expect(user2Tasks).toHaveLength(1);
      expect(user2Tasks[0].id).toBe('task1');

      const user3Tasks = selectMyTasks('user3')(state);
      expect(user3Tasks).toHaveLength(2); // task1 and task3
    });

    it('should select tasks I delegated', () => {
      const state = { delegation: store.getState().delegation };

      const user1Delegated = selectTasksIDelegated('user1')(state);
      expect(user1Delegated).toHaveLength(2); // task1 and task3

      const user2Delegated = selectTasksIDelegated('user2')(state);
      expect(user2Delegated).toHaveLength(1); // task2
    });

    it('should select pending tasks', () => {
      const state = { delegation: store.getState().delegation };
      const pendingTasks = selectPendingTasks(state);

      expect(pendingTasks).toHaveLength(1);
      expect(pendingTasks[0].id).toBe('task1');
    });

    it('should select overdue tasks', () => {
      const state = { delegation: store.getState().delegation };
      const overdueTasks = selectOverdueTasks(state);

      expect(overdueTasks).toHaveLength(1);
      expect(overdueTasks[0].id).toBe('task2');
    });

    it('should select templates', () => {
      const state = { delegation: store.getState().delegation };
      const templates = selectTemplates(state);

      expect(templates).toHaveLength(4);
      expect(templates.map(t => t.id)).toContain('grocery-shopping');
    });

    it('should select preferences', () => {
      const state = { delegation: store.getState().delegation };
      const preferences = selectPreferences(state);

      expect(preferences.autoAccept).toBe(false);
      expect(preferences.maxTasksPerDay).toBe(10);
    });

    it('should select stats', () => {
      const state = { delegation: store.getState().delegation };
      const stats = selectStats(state);

      expect(stats.totalDelegated).toBe(0);
      expect(stats.totalCompleted).toBe(0);
    });

    it('should select task by ID', () => {
      const state = { delegation: store.getState().delegation };

      const task1 = selectTaskById('task1')(state);
      expect(task1?.title).toBe('Task 1');

      const nonExistent = selectTaskById('non-existent')(state);
      expect(nonExistent).toBeUndefined();
    });
  });
});