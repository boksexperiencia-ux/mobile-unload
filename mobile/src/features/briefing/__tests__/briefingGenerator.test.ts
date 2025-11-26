import { BriefingGenerator, AggregatedData } from '../services/briefingGenerator';
import { BriefingSettings } from '../types';

describe('BriefingGenerator', () => {
  let generator: BriefingGenerator;
  let defaultSettings: BriefingSettings;
  let mockData: AggregatedData;

  beforeEach(() => {
    defaultSettings = {
      enabled: true,
      deliveryTime: '07:00:00',
      eveningDeliveryTime: '20:00:00',
      deliveryMethod: 'notification',
      includeSections: {
        todaysTasks: true,
        upcomingEvents: true,
        mentalLoadSummary: true,
        delegatedTasks: true,
        mealPlan: true,
        budgetUpdate: false,
        familyUpdates: false,
        weatherInfo: false,
        healthReminders: true,
      },
      weekendSchedule: true,
      language: 'en',
      briefingLength: 'medium',
      enableMorningBriefing: true,
      enableEveningBriefing: false,
    };

    mockData = {
      tasks: [
        {
          id: 'task-1',
          title: 'Complete project report',
          dueDate: new Date().toISOString(),
          priority: 'high',
          category: 'work',
          completed: false,
          assignedTo: 'John',
        },
        {
          id: 'task-2',
          title: 'Buy groceries',
          dueDate: new Date().toISOString(),
          priority: 'medium',
          category: 'personal',
          completed: false,
          assignedTo: 'Jane',
        },
      ],
      events: [
        {
          id: 'event-1',
          title: 'Team meeting',
          startDate: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
          endDate: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
          category: 'work',
          requiresPreparation: true,
        },
      ],
      delegations: [
        {
          id: 'delegation-1',
          task: 'Clean the garage',
          status: 'pending',
          assignedTo: 'Mike',
          assignedFrom: 'John',
          priority: 'low',
          dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        },
      ],
      meals: [
        {
          id: 'meal-1',
          date: new Date().toISOString(),
          mealType: 'Breakfast',
          recipeName: 'Pancakes',
          plannedTime: '08:00',
          prepTime: 20,
          servings: 4,
        },
        {
          id: 'meal-2',
          date: new Date().toISOString(),
          mealType: 'Lunch',
          recipeName: 'Chicken Salad',
          plannedTime: '12:30',
          prepTime: 15,
          servings: 4,
        },
      ],
      health: [
        {
          id: 'health-1',
          type: 'medication',
          name: 'Vitamin D',
          time: '09:00',
          description: 'Take daily vitamin',
        },
      ],
      budget: [],
      family: [],
      mentalLoad: {
        currentAssessment: {
          totalLoad: 75,
          timestamp: new Date().toISOString(),
        },
        trend: 'increasing',
        categories: {
          household: { score: 80 },
          childcare: { score: 65 },
          work: { score: 75 },
        },
      },
    };
  });

  describe('Morning Briefing Generation', () => {
    beforeEach(() => {
      generator = new BriefingGenerator(defaultSettings, 'morning');
    });

    test('should generate a complete morning briefing', async () => {
      const briefing = await generator.generate('user-1', 'family-1', mockData);

      expect(briefing).toBeDefined();
      expect(briefing.userId).toBe('user-1');
      expect(briefing.familyId).toBe('family-1');
      expect(briefing.variant).toBe('morning');
      expect(briefing.sections).toBeInstanceOf(Array);
      expect(briefing.priority).toBeDefined();
      expect(briefing.estimatedReadTime).toBeGreaterThan(0);
    });

    test('should include enabled sections only', async () => {
      const briefing = await generator.generate('user-1', 'family-1', mockData);

      const sectionTypes = briefing.sections.map(s => s.type);

      // Should include enabled sections
      expect(sectionTypes).toContain('mentalLoadSummary');
      expect(sectionTypes).toContain('todaysTasks');
      expect(sectionTypes).toContain('upcomingEvents');
      expect(sectionTypes).toContain('mealPlan');

      // Should not include disabled sections
      expect(sectionTypes).not.toContain('budgetUpdate');
      expect(sectionTypes).not.toContain('familyUpdates');
    });

    test('should prioritize sections correctly', async () => {
      const briefing = await generator.generate('user-1', 'family-1', mockData);

      // Mental load should be high priority when load > 70
      const mentalLoadSection = briefing.sections.find(s => s.type === 'mentalLoadSummary');
      expect(mentalLoadSection?.priority).toBe(1);

      // Tasks should have higher priority than meals
      const tasksIndex = briefing.sections.findIndex(s => s.type === 'todaysTasks');
      const mealsIndex = briefing.sections.findIndex(s => s.type === 'mealPlan');
      if (tasksIndex !== -1 && mealsIndex !== -1) {
        expect(tasksIndex).toBeLessThan(mealsIndex);
      }
    });

    test('should calculate overall priority correctly', async () => {
      const briefing = await generator.generate('user-1', 'family-1', mockData);

      // With high mental load (75%) and urgent tasks, priority should be high
      expect(['high', 'critical']).toContain(briefing.priority);
    });

    test('should handle empty data gracefully', async () => {
      const emptyData: AggregatedData = {
        tasks: [],
        events: [],
        delegations: [],
        meals: [],
        health: [],
        budget: [],
        family: [],
        mentalLoad: null,
      };

      const briefing = await generator.generate('user-1', 'family-1', emptyData);

      expect(briefing).toBeDefined();
      expect(briefing.sections.length).toBe(0);
      expect(briefing.priority).toBe('low');
    });
  });

  describe('Evening Briefing Generation', () => {
    beforeEach(() => {
      generator = new BriefingGenerator(defaultSettings, 'evening');
    });

    test('should generate evening-specific content', async () => {
      // Add completed tasks for evening summary
      const eveningData = {
        ...mockData,
        tasks: [
          ...mockData.tasks,
          {
            id: 'task-3',
            title: 'Finish presentation',
            dueDate: new Date().toISOString(),
            priority: 'high',
            category: 'work',
            completed: true,
            completedAt: new Date().toISOString(),
            assignedTo: 'John',
          },
        ],
      };

      const briefing = await generator.generate('user-1', 'family-1', eveningData);

      expect(briefing.variant).toBe('evening');

      // Evening briefing should include completed tasks
      const tasksSection = briefing.sections.find(s => s.type === 'todaysTasks');
      expect(tasksSection?.title).toContain('Summary');
    });

    test('should show tomorrow\'s events in evening briefing', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const eveningData = {
        ...mockData,
        events: [
          {
            id: 'event-2',
            title: 'Tomorrow meeting',
            startDate: tomorrow.toISOString(),
            endDate: new Date(tomorrow.getTime() + 60 * 60 * 1000).toISOString(),
            category: 'work',
          },
        ],
      };

      const briefing = await generator.generate('user-1', 'family-1', eveningData);

      const eventsSection = briefing.sections.find(s => s.type === 'upcomingEvents');
      expect(eventsSection?.title).toContain('Tomorrow');
    });
  });

  describe('Priority Algorithm', () => {
    beforeEach(() => {
      generator = new BriefingGenerator(defaultSettings, 'morning');
    });

    test('should calculate urgency score based on deadlines', async () => {
      const urgentTask = {
        ...mockData.tasks[0],
        dueDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour from now
      };

      const briefing = await generator.generate('user-1', 'family-1', {
        ...mockData,
        tasks: [urgentTask],
      });

      const tasksSection = briefing.sections.find(s => s.type === 'todaysTasks');
      expect(tasksSection?.items?.[0].urgent).toBe(true);
    });

    test('should identify action-required sections', async () => {
      const highLoadData = {
        ...mockData,
        mentalLoad: {
          currentAssessment: {
            totalLoad: 85,
            timestamp: new Date().toISOString(),
          },
          trend: 'increasing',
          categories: {
            household: { score: 90 },
          },
        },
      };

      const briefing = await generator.generate('user-1', 'family-1', highLoadData);

      const mentalLoadSection = briefing.sections.find(s => s.type === 'mentalLoadSummary');
      expect(mentalLoadSection?.actionRequired).toBe(true);
    });
  });

  describe('Briefing Length Settings', () => {
    test('should limit items based on briefing length - short', async () => {
      const shortSettings = {
        ...defaultSettings,
        briefingLength: 'short' as const,
      };
      generator = new BriefingGenerator(shortSettings, 'morning');

      const manyTasks = Array.from({ length: 10 }, (_, i) => ({
        id: `task-${i}`,
        title: `Task ${i}`,
        dueDate: new Date().toISOString(),
        priority: 'medium',
        completed: false,
      }));

      const briefing = await generator.generate('user-1', 'family-1', {
        ...mockData,
        tasks: manyTasks,
      });

      const tasksSection = briefing.sections.find(s => s.type === 'todaysTasks');
      expect(tasksSection?.items?.length).toBeLessThanOrEqual(3);
    });

    test('should include more items for detailed briefing', async () => {
      const detailedSettings = {
        ...defaultSettings,
        briefingLength: 'detailed' as const,
      };
      generator = new BriefingGenerator(detailedSettings, 'morning');

      const manyTasks = Array.from({ length: 15 }, (_, i) => ({
        id: `task-${i}`,
        title: `Task ${i}`,
        dueDate: new Date().toISOString(),
        priority: 'medium',
        completed: false,
      }));

      const briefing = await generator.generate('user-1', 'family-1', {
        ...mockData,
        tasks: manyTasks,
      });

      const tasksSection = briefing.sections.find(s => s.type === 'todaysTasks');
      expect(tasksSection?.items?.length).toBeLessThanOrEqual(10);
    });
  });

  describe('Mental Load Insights', () => {
    beforeEach(() => {
      generator = new BriefingGenerator(defaultSettings, 'morning');
    });

    test('should generate insights for high mental load', async () => {
      const highLoadData = {
        ...mockData,
        mentalLoad: {
          currentAssessment: {
            totalLoad: 82,
            timestamp: new Date().toISOString(),
          },
          trend: 'increasing',
          categories: {
            household: { score: 75 },
            childcare: { score: 85 },
          },
        },
      };

      const briefing = await generator.generate('user-1', 'family-1', highLoadData);

      const mentalLoadSection = briefing.sections.find(s => s.type === 'mentalLoadSummary');
      expect(mentalLoadSection?.insights).toBeDefined();
      expect(mentalLoadSection?.insights?.length).toBeGreaterThan(0);
      expect(mentalLoadSection?.insights?.[0]).toContain('critically high');
    });
  });

  describe('Read Time Calculation', () => {
    beforeEach(() => {
      generator = new BriefingGenerator(defaultSettings, 'morning');
    });

    test('should calculate estimated read time', async () => {
      const briefing = await generator.generate('user-1', 'family-1', mockData);

      expect(briefing.estimatedReadTime).toBeDefined();
      expect(briefing.estimatedReadTime).toBeGreaterThan(0);
      expect(briefing.estimatedReadTime).toBeLessThan(10); // Should be reasonable
    });
  });
});