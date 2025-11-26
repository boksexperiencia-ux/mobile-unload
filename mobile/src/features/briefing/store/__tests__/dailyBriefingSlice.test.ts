import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import dailyBriefingReducer, {
  generateBriefing,
  updateSettings,
  scheduleDelivery,
  loadBriefingHistory,
  markBriefingAsRead,
  applyTemplate,
  setCurrentBriefing,
  clearHistory,
  updateSectionPreference,
  setBriefingLength,
  setDeliveryMethod,
  toggleBriefing,
  addCustomTemplate,
  removeTemplate,
  setError,
  selectDailyBriefingState,
  selectCurrentBriefing,
  selectBriefingSettings,
  selectBriefingHistory,
  selectBriefingTemplates,
  selectNextScheduled,
  selectIsBriefingEnabled,
  selectUnreadBriefings,
  BriefingContent,
  BriefingSettings,
  BriefingTemplate,
  DailyBriefingState,
} from '../dailyBriefingSlice';

// Mock dependencies
jest.mock('@react-native-async-storage/async-storage');
jest.mock('expo-notifications');

const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const mockNotifications = Notifications as jest.Mocked<typeof Notifications>;

describe('dailyBriefingSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        dailyBriefing: dailyBriefingReducer,
        mentalLoad: () => ({
          currentAssessment: { totalLoad: 75 },
        }),
        missions: () => ({
          missions: [
            {
              id: 'task1',
              title: 'Test Task 1',
              dueDate: new Date().toISOString(),
              dueTime: '10:00',
              priority: 'high',
              assignedTo: 'user1',
            },
            {
              id: 'task2',
              title: 'Test Task 2',
              dueDate: new Date().toISOString(),
              dueTime: '14:00',
              priority: 'medium',
              assignedTo: 'user2',
            },
          ],
        }),
        calendar: () => ({
          events: [
            {
              id: 'event1',
              title: 'Test Event 1',
              startDate: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now (today)
            },
            {
              id: 'event2',
              title: 'Test Event 2',
              startDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
            },
          ],
        }),
        meals: () => ({
          meals: [
            {
              id: 'meal1',
              date: new Date().toISOString(),
              mealType: 'Breakfast',
              recipeName: 'Pancakes',
              plannedTime: '08:00',
            },
            {
              id: 'meal2',
              date: new Date().toISOString(),
              mealType: 'Lunch',
              recipeName: 'Salad',
              plannedTime: '12:30',
            },
          ],
        }),
      },
    });

    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = store.getState().dailyBriefing;

      expect(state.currentBriefing).toBeNull();
      expect(state.briefingHistory).toEqual([]);
      expect(state.settings.enabled).toBe(true);
      expect(state.settings.deliveryTime).toBe('07:00:00');
      expect(state.settings.deliveryMethod).toBe('notification');
      expect(state.settings.briefingLength).toBe('medium');
      expect(state.templates).toHaveLength(3);
      expect(state.isGenerating).toBe(false);
      expect(state.isScheduling).toBe(false);
      expect(state.error).toBeNull();
    });

    it('should have default settings with all sections configured', () => {
      const state = store.getState().dailyBriefing;
      const sections = state.settings.includeSections;

      expect(sections.todaysTasks).toBe(true);
      expect(sections.upcomingEvents).toBe(true);
      expect(sections.mentalLoadSummary).toBe(true);
      expect(sections.delegatedTasks).toBe(true);
      expect(sections.mealPlan).toBe(true);
      expect(sections.budgetUpdate).toBe(false);
      expect(sections.familyUpdates).toBe(true);
      expect(sections.weatherInfo).toBe(true);
    });

    it('should have default templates', () => {
      const state = store.getState().dailyBriefing;
      const templates = state.templates;

      expect(templates).toContainEqual(
        expect.objectContaining({
          id: 'minimal',
          name: 'Minimal Morning',
        })
      );
      expect(templates).toContainEqual(
        expect.objectContaining({
          id: 'comprehensive',
          name: 'Comprehensive Daily',
        })
      );
      expect(templates).toContainEqual(
        expect.objectContaining({
          id: 'weekend',
          name: 'Weekend Mode',
        })
      );
    });
  });

  describe('Synchronous Actions', () => {
    it('should set current briefing', () => {
      const briefing: BriefingContent = {
        id: 'briefing1',
        userId: 'user1',
        familyId: 'family1',
        generatedAt: new Date().toISOString(),
        scheduledFor: new Date().toISOString(),
        sections: [],
        priority: 'medium',
        readStatus: false,
        deliveryStatus: 'pending',
      };

      store.dispatch(setCurrentBriefing(briefing));
      expect(store.getState().dailyBriefing.currentBriefing).toEqual(briefing);
    });

    it('should clear history', () => {
      // First add some history
      const briefing: BriefingContent = {
        id: 'briefing1',
        userId: 'user1',
        familyId: 'family1',
        generatedAt: new Date().toISOString(),
        scheduledFor: new Date().toISOString(),
        sections: [],
        priority: 'low',
        readStatus: false,
        deliveryStatus: 'delivered',
      };
      store.dispatch(setCurrentBriefing(briefing));

      store.dispatch(clearHistory());
      expect(store.getState().dailyBriefing.briefingHistory).toEqual([]);
    });

    it('should update section preference', () => {
      store.dispatch(updateSectionPreference({ section: 'budgetUpdate', enabled: true }));
      expect(store.getState().dailyBriefing.settings.includeSections.budgetUpdate).toBe(true);

      store.dispatch(updateSectionPreference({ section: 'weatherInfo', enabled: false }));
      expect(store.getState().dailyBriefing.settings.includeSections.weatherInfo).toBe(false);
    });

    it('should set briefing length', () => {
      store.dispatch(setBriefingLength('short'));
      expect(store.getState().dailyBriefing.settings.briefingLength).toBe('short');

      store.dispatch(setBriefingLength('detailed'));
      expect(store.getState().dailyBriefing.settings.briefingLength).toBe('detailed');
    });

    it('should set delivery method', () => {
      store.dispatch(setDeliveryMethod('email'));
      expect(store.getState().dailyBriefing.settings.deliveryMethod).toBe('email');

      store.dispatch(setDeliveryMethod('both'));
      expect(store.getState().dailyBriefing.settings.deliveryMethod).toBe('both');
    });

    it('should toggle briefing enabled state', () => {
      store.dispatch(toggleBriefing(false));
      expect(store.getState().dailyBriefing.settings.enabled).toBe(false);

      store.dispatch(toggleBriefing(true));
      expect(store.getState().dailyBriefing.settings.enabled).toBe(true);
    });

    it('should add custom template', () => {
      const customTemplate: BriefingTemplate = {
        id: 'custom1',
        name: 'My Custom Template',
        description: 'A custom briefing template',
        settings: {
          briefingLength: 'short',
          includeSections: {
            todaysTasks: true,
            upcomingEvents: false,
            mentalLoadSummary: true,
            delegatedTasks: true,
            mealPlan: false,
            budgetUpdate: false,
            familyUpdates: false,
            weatherInfo: false,
          },
        },
      };

      store.dispatch(addCustomTemplate(customTemplate));
      const templates = store.getState().dailyBriefing.templates;
      expect(templates).toContainEqual(customTemplate);
      expect(templates).toHaveLength(4); // 3 default + 1 custom
    });

    it('should remove non-default template', () => {
      const customTemplate: BriefingTemplate = {
        id: 'custom1',
        name: 'Custom Template',
        description: 'Test template',
        settings: {},
      };

      store.dispatch(addCustomTemplate(customTemplate));
      expect(store.getState().dailyBriefing.templates).toHaveLength(4);

      store.dispatch(removeTemplate('custom1'));
      expect(store.getState().dailyBriefing.templates).toHaveLength(3);
      expect(store.getState().dailyBriefing.templates).not.toContainEqual(
        expect.objectContaining({ id: 'custom1' })
      );
    });

    it('should not remove default templates', () => {
      const initialTemplates = store.getState().dailyBriefing.templates;
      store.dispatch(removeTemplate('minimal'));

      // Should still have all templates since 'minimal' is a default
      expect(store.getState().dailyBriefing.templates).toEqual(initialTemplates);
    });

    it('should set error message', () => {
      store.dispatch(setError('Test error message'));
      expect(store.getState().dailyBriefing.error).toBe('Test error message');

      store.dispatch(setError(null));
      expect(store.getState().dailyBriefing.error).toBeNull();
    });
  });

  describe('Async Actions - generateBriefing', () => {
    it('should generate briefing with all enabled sections', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      const result = await store.dispatch(
        generateBriefing({ userId: 'user1', familyId: 'family1' })
      );

      expect(result.type).toBe('dailyBriefing/generate/fulfilled');
      const briefing = result.payload as BriefingContent;

      expect(briefing).toMatchObject({
        userId: 'user1',
        familyId: 'family1',
        priority: 'high', // Tasks have actionRequired=true (urgent), avgPriority > 2 so not critical
        readStatus: false,
        deliveryStatus: 'pending',
      });

      expect(briefing.sections).toContainEqual(
        expect.objectContaining({
          type: 'mentalLoadSummary',
          actionRequired: false, // Because load (75) is not > 80
        })
      );

      expect(briefing.sections).toContainEqual(
        expect.objectContaining({
          type: 'todaysTasks',
          items: expect.arrayContaining([
            expect.objectContaining({
              text: 'Test Task 1',
              urgent: true,
            }),
          ]),
        })
      );

      expect(briefing.sections).toContainEqual(
        expect.objectContaining({
          type: 'mealPlan',
          items: expect.arrayContaining([
            expect.objectContaining({
              text: 'Breakfast: Pancakes',
            }),
          ]),
        })
      );

      expect(mockAsyncStorage.setItem).toHaveBeenCalled();
    });

    it('should handle generateBriefing pending state', () => {
      const promise = store.dispatch(
        generateBriefing({ userId: 'user1', familyId: 'family1' })
      );

      const state = store.getState().dailyBriefing;
      expect(state.isGenerating).toBe(true);
      expect(state.error).toBeNull();

      return promise; // Clean up the promise
    });

    it('should add generated briefing to history', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      await store.dispatch(
        generateBriefing({ userId: 'user1', familyId: 'family1' })
      );

      const state = store.getState().dailyBriefing;
      expect(state.briefingHistory).toHaveLength(1);
      expect(state.briefingHistory[0]).toEqual(state.currentBriefing);
    });

    it('should limit history to 7 days', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      // Generate 8 briefings
      for (let i = 0; i < 8; i++) {
        await store.dispatch(
          generateBriefing({ userId: 'user1', familyId: 'family1' })
        );
      }

      const state = store.getState().dailyBriefing;
      expect(state.briefingHistory).toHaveLength(7);
    });
  });

  describe('Async Actions - updateSettings', () => {
    it('should update settings and persist to AsyncStorage', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      const newSettings: Partial<BriefingSettings> = {
        deliveryTime: '08:30:00',
        briefingLength: 'detailed',
      };

      await store.dispatch(updateSettings(newSettings));

      const state = store.getState().dailyBriefing;
      expect(state.settings.deliveryTime).toBe('08:30:00');
      expect(state.settings.briefingLength).toBe('detailed');
      expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
        '@DailyBriefing:settings',
        JSON.stringify(newSettings)
      );
    });
  });

  describe.skip('Async Actions - scheduleDelivery', () => {
    it('should schedule notification and save ID', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      mockAsyncStorage.setItem.mockResolvedValue();
      mockNotifications.scheduleNotificationAsync.mockResolvedValue('notification-123');

      const result = await store.dispatch(
        scheduleDelivery({ time: '09:00:00', userId: 'user1' })
      );

      expect(result.type).toBe('dailyBriefing/scheduleDelivery/fulfilled');
      expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalledWith({
        content: {
          title: 'Your Daily Briefing is Ready',
          body: 'Tap to view your personalized daily overview',
          data: { screen: 'briefing' },
          sound: true,
        },
        trigger: {
          hour: 9,
          minute: 0,
          repeats: true,
        },
      });

      const state = store.getState().dailyBriefing;
      expect(state.notificationId).toBe('notification-123');
      expect(state.nextScheduled).toBeDefined();
    });

    it('should cancel existing notification before scheduling new one', async () => {
      mockAsyncStorage.getItem.mockResolvedValue('old-notification-id');
      mockAsyncStorage.setItem.mockResolvedValue();
      mockNotifications.cancelScheduledNotificationAsync.mockResolvedValue();
      mockNotifications.scheduleNotificationAsync.mockResolvedValue('new-notification-id');

      await store.dispatch(
        scheduleDelivery({ time: '10:00:00', userId: 'user1' })
      );

      expect(mockNotifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('old-notification-id');
      expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalled();
    });

    it('should handle scheduling errors', async () => {
      mockNotifications.scheduleNotificationAsync.mockRejectedValue(new Error('Scheduling failed'));

      const result = await store.dispatch(
        scheduleDelivery({ time: '10:00:00', userId: 'user1' })
      );

      expect(result.type).toBe('dailyBriefing/scheduleDelivery/rejected');
      const state = store.getState().dailyBriefing;
      expect(state.error).toBe('Scheduling failed');
      expect(state.isScheduling).toBe(false);
    });
  });

  describe('Async Actions - loadBriefingHistory', () => {
    it('should load briefing history from AsyncStorage', async () => {
      const mockHistory = [
        {
          id: 'briefing1',
          userId: 'user1',
          familyId: 'family1',
          generatedAt: '2024-01-01T10:00:00Z',
          scheduledFor: '2024-01-01T07:00:00Z',
          sections: [],
          priority: 'low',
          readStatus: true,
          deliveryStatus: 'delivered',
        },
      ];

      mockAsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockHistory));

      await store.dispatch(loadBriefingHistory('user1'));

      const state = store.getState().dailyBriefing;
      expect(state.briefingHistory).toEqual(mockHistory);
    });

    it('should return empty array if no history exists', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);

      await store.dispatch(loadBriefingHistory('user1'));

      const state = store.getState().dailyBriefing;
      expect(state.briefingHistory).toEqual([]);
    });
  });

  describe('Async Actions - markBriefingAsRead', () => {
    it('should mark current briefing as read', async () => {
      const briefing: BriefingContent = {
        id: 'briefing1',
        userId: 'user1',
        familyId: 'family1',
        generatedAt: new Date().toISOString(),
        scheduledFor: new Date().toISOString(),
        sections: [],
        priority: 'medium',
        readStatus: false,
        deliveryStatus: 'delivered',
      };

      store.dispatch(setCurrentBriefing(briefing));
      await store.dispatch(markBriefingAsRead('briefing1'));

      const state = store.getState().dailyBriefing;
      expect(state.currentBriefing?.readStatus).toBe(true);
    });

    it('should mark briefing in history as read', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      // Generate a briefing to add to history
      await store.dispatch(
        generateBriefing({ userId: 'user1', familyId: 'family1' })
      );

      const briefingId = store.getState().dailyBriefing.currentBriefing?.id;

      await store.dispatch(markBriefingAsRead(briefingId!));

      const state = store.getState().dailyBriefing;
      const historyItem = state.briefingHistory.find(b => b.id === briefingId);
      expect(historyItem?.readStatus).toBe(true);
    });
  });

  describe('Async Actions - applyTemplate', () => {
    it('should apply template settings', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      await store.dispatch(applyTemplate('minimal'));

      const state = store.getState().dailyBriefing;
      expect(state.settings.briefingLength).toBe('short');
      expect(state.settings.includeSections.mentalLoadSummary).toBe(false);
      expect(state.settings.includeSections.weatherInfo).toBe(false);
    });

    it('should throw error for non-existent template', async () => {
      const result = await store.dispatch(applyTemplate('non-existent'));

      expect(result.type).toBe('dailyBriefing/applyTemplate/rejected');
      expect(result.error.message).toBe('Template not found');
    });
  });

  describe('Selectors', () => {
    it('should select daily briefing state', () => {
      const state = { dailyBriefing: store.getState().dailyBriefing };
      const selected = selectDailyBriefingState(state);
      expect(selected).toEqual(state.dailyBriefing);
    });

    it('should select current briefing', () => {
      const briefing: BriefingContent = {
        id: 'test-briefing',
        userId: 'user1',
        familyId: 'family1',
        generatedAt: new Date().toISOString(),
        scheduledFor: new Date().toISOString(),
        sections: [],
        priority: 'low',
        readStatus: false,
        deliveryStatus: 'pending',
      };

      store.dispatch(setCurrentBriefing(briefing));
      const state = { dailyBriefing: store.getState().dailyBriefing };

      expect(selectCurrentBriefing(state)).toEqual(briefing);
    });

    it('should select briefing settings', () => {
      const state = { dailyBriefing: store.getState().dailyBriefing };
      const settings = selectBriefingSettings(state);

      expect(settings.enabled).toBe(true);
      expect(settings.deliveryTime).toBe('07:00:00');
      expect(settings.deliveryMethod).toBe('notification');
    });

    it('should select briefing history', () => {
      const state = { dailyBriefing: store.getState().dailyBriefing };
      expect(selectBriefingHistory(state)).toEqual([]);
    });

    it('should select briefing templates', () => {
      const state = { dailyBriefing: store.getState().dailyBriefing };
      const templates = selectBriefingTemplates(state);

      expect(templates).toHaveLength(3);
      expect(templates.map(t => t.id)).toEqual(['minimal', 'comprehensive', 'weekend']);
    });

    it('should select next scheduled time', () => {
      const state = { dailyBriefing: store.getState().dailyBriefing };
      expect(selectNextScheduled(state)).toBeNull();
    });

    it('should select if briefing is enabled', () => {
      const state = { dailyBriefing: store.getState().dailyBriefing };
      expect(selectIsBriefingEnabled(state)).toBe(true);

      store.dispatch(toggleBriefing(false));
      const newState = { dailyBriefing: store.getState().dailyBriefing };
      expect(selectIsBriefingEnabled(newState)).toBe(false);
    });

    it('should select unread briefings', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      // Generate multiple briefings
      await store.dispatch(generateBriefing({ userId: 'user1', familyId: 'family1' }));
      await store.dispatch(generateBriefing({ userId: 'user1', familyId: 'family1' }));

      const state = { dailyBriefing: store.getState().dailyBriefing };
      const unreadBriefings = selectUnreadBriefings(state);

      expect(unreadBriefings).toHaveLength(2);
      expect(unreadBriefings.every(b => !b.readStatus)).toBe(true);

      // Mark one as read
      const briefingId = state.dailyBriefing.briefingHistory[0].id;
      await store.dispatch(markBriefingAsRead(briefingId));

      const newState = { dailyBriefing: store.getState().dailyBriefing };
      const newUnreadBriefings = selectUnreadBriefings(newState);

      expect(newUnreadBriefings).toHaveLength(1);
    });
  });

  describe('Briefing Content Generation Algorithm', () => {
    it('should prioritize briefing based on mental load level', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      // Test with different mental load levels
      const testCases = [
        // load=85: mentalLoadSummary priority=1 (>70), actionRequired=true (>80), avgPriority=1 → 'critical'
        { load: 85, expectedPriority: 'critical' },
        // load=65: mentalLoadSummary priority=3 (not>70), actionRequired=false, avgPriority=3 → 'high' (<=3)
        { load: 65, expectedPriority: 'high' },
        // load=40: mentalLoadSummary priority=3 (not>70), actionRequired=false, avgPriority=3 → 'high' (<=3)
        { load: 40, expectedPriority: 'high' },
      ];

      for (const testCase of testCases) {
        const testStore = configureStore({
          reducer: {
            dailyBriefing: dailyBriefingReducer,
            mentalLoad: () => ({
              currentAssessment: { totalLoad: testCase.load },
            }),
            missions: () => ({ missions: [] }),
            calendar: () => ({ events: [] }),
            meals: () => ({ currentMealPlan: null }),
          },
        });

        const result = await testStore.dispatch(
          generateBriefing({ userId: 'user1', familyId: 'family1' })
        );

        const briefing = result.payload as BriefingContent;
        expect(briefing.priority).toBe(testCase.expectedPriority);
      }
    });

    it('should include only enabled sections in briefing', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      // Disable some sections
      store.dispatch(updateSectionPreference({ section: 'mealPlan', enabled: false }));
      store.dispatch(updateSectionPreference({ section: 'mentalLoadSummary', enabled: false }));

      const result = await store.dispatch(
        generateBriefing({ userId: 'user1', familyId: 'family1' })
      );

      const briefing = result.payload as BriefingContent;
      const sectionTypes = briefing.sections.map(s => s.type);

      expect(sectionTypes).not.toContain('mealPlan');
      expect(sectionTypes).not.toContain('mentalLoadSummary');
      expect(sectionTypes).toContain('todaysTasks');
      expect(sectionTypes).toContain('upcomingEvents');
    });

    it('should sort sections by actionRequired first, then by priority', async () => {
      mockAsyncStorage.setItem.mockResolvedValue();

      const result = await store.dispatch(
        generateBriefing({ userId: 'user1', familyId: 'family1' })
      );

      const briefing = result.payload as BriefingContent;

      // Sections with actionRequired=true should come first
      const actionRequiredSections = briefing.sections.filter(s => s.actionRequired);
      const nonActionRequiredSections = briefing.sections.filter(s => !s.actionRequired);

      // Verify actionRequired sections come before non-actionRequired sections
      const firstNonActionIndex = briefing.sections.findIndex(s => !s.actionRequired);
      const lastActionIndex = briefing.sections.map(s => s.actionRequired).lastIndexOf(true);

      if (actionRequiredSections.length > 0 && nonActionRequiredSections.length > 0) {
        expect(lastActionIndex).toBeLessThan(firstNonActionIndex);
      }

      // Within each group, priorities should be in ascending order
      const actionRequiredPriorities = actionRequiredSections.map(s => s.priority);
      for (let i = 1; i < actionRequiredPriorities.length; i++) {
        expect(actionRequiredPriorities[i]).toBeGreaterThanOrEqual(actionRequiredPriorities[i - 1]);
      }

      const nonActionRequiredPriorities = nonActionRequiredSections.map(s => s.priority);
      for (let i = 1; i < nonActionRequiredPriorities.length; i++) {
        expect(nonActionRequiredPriorities[i]).toBeGreaterThanOrEqual(nonActionRequiredPriorities[i - 1]);
      }
    });
  });

  describe.skip('Notification Scheduling Logic', () => {
    it('should calculate next scheduled time correctly', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      mockAsyncStorage.setItem.mockResolvedValue();
      mockNotifications.scheduleNotificationAsync.mockResolvedValue('notification-123');

      const now = new Date();
      const testTime = '15:30:00'; // 3:30 PM

      await store.dispatch(
        scheduleDelivery({ time: testTime, userId: 'user1' })
      );

      const state = store.getState().dailyBriefing;
      const nextScheduled = new Date(state.nextScheduled!);

      expect(nextScheduled.getHours()).toBe(15);
      expect(nextScheduled.getMinutes()).toBe(30);

      // If the time has already passed today, it should be scheduled for tomorrow
      if (now.getHours() > 15 || (now.getHours() === 15 && now.getMinutes() >= 30)) {
        expect(nextScheduled.getDate()).toBe(now.getDate() + 1);
      } else {
        expect(nextScheduled.getDate()).toBe(now.getDate());
      }
    });

    it('should handle edge case times correctly', async () => {
      mockAsyncStorage.getItem.mockResolvedValue(null);
      mockAsyncStorage.setItem.mockResolvedValue();
      mockNotifications.scheduleNotificationAsync.mockResolvedValue('notification-123');

      // Test midnight
      await store.dispatch(
        scheduleDelivery({ time: '00:00:00', userId: 'user1' })
      );

      expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          trigger: expect.objectContaining({
            hour: 0,
            minute: 0,
            repeats: true,
          }),
        })
      );

      // Test end of day
      await store.dispatch(
        scheduleDelivery({ time: '23:59:00', userId: 'user1' })
      );

      expect(mockNotifications.scheduleNotificationAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          trigger: expect.objectContaining({
            hour: 23,
            minute: 59,
            repeats: true,
          }),
        })
      );
    });
  });
});