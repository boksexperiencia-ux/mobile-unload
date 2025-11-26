import { MentalLoadCalculationService } from '../services/mentalLoadCalculationService';
import {
  CalendarEvent,
  EventType,
  LoadIntensity,
  MentalLoadMetrics,
  DailyLoadMetrics,
  WeeklyLoadMetrics,
  getLoadIntensity,
  LOAD_THRESHOLDS,
} from '../types/calendar';
import { InvisibleTask, MentalLoadCategory } from '../../mentalLoad/store/mentalLoadSlice';
import { format, addDays, startOfWeek } from 'date-fns';

describe('MentalLoadCalculationService', () => {
  const mockEvent: CalendarEvent = {
    id: 'event-1',
    title: 'Doctor Appointment',
    description: 'Annual checkup',
    type: 'medical' as EventType,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    category: 'Health',
    familyId: 'family-1',
    createdBy: 'user-1',
    attendees: ['user-1', 'user-2'],
    reminders: [],
    isRecurring: false,
  };

  const mockInvisibleTasks: InvisibleTask[] = [
    {
      id: 'task-1',
      title: 'Schedule appointments',
      categoryId: 'health',
      frequency: 'monthly',
      loadWeight: 7,
      isDelegatable: true,
      isAutomatable: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const mockCategories: MentalLoadCategory[] = [
    {
      id: 'health',
      name: 'Health',
      description: 'Health management',
      currentLoad: 60,
      tasks: [],
    },
  ];

  describe('calculateEventLoad', () => {
    it('should calculate mental load metrics for an event', () => {
      const result = MentalLoadCalculationService.calculateEventLoad(mockEvent, mockInvisibleTasks);

      expect(result).toBeDefined();
      expect(result.score).toBeGreaterThan(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.intensity).toMatch(/^(low|moderate|high|overwhelming)$/);
      expect(result.factors).toBeDefined();
      expect(result.factors.complexity).toBeGreaterThanOrEqual(0);
      expect(result.factors.complexity).toBeLessThanOrEqual(10);
      expect(result.factors.urgency).toBeGreaterThanOrEqual(0);
      expect(result.factors.urgency).toBeLessThanOrEqual(10);
      expect(result.factors.emotionalWeight).toBeGreaterThanOrEqual(0);
      expect(result.factors.emotionalWeight).toBeLessThanOrEqual(10);
      expect(result.factors.timeRequired).toBeGreaterThan(0);
      expect(result.factors.decisionCount).toBeGreaterThanOrEqual(0);
    });

    it('should identify delegatable tasks', () => {
      const result = MentalLoadCalculationService.calculateEventLoad(mockEvent, mockInvisibleTasks);
      expect(result.isDelegatable).toBe(true);
    });

    it('should mark recurring events as automatable', () => {
      const recurringEvent = { ...mockEvent, isRecurring: true };
      const result = MentalLoadCalculationService.calculateEventLoad(recurringEvent, []);
      expect(result.isAutomatable).toBe(true);
    });

    it('should calculate higher load for medical events', () => {
      const medicalEvent = { ...mockEvent, type: 'medical' as EventType };
      const birthdayEvent = { ...mockEvent, type: 'birthday' as EventType };

      const medicalLoad = MentalLoadCalculationService.calculateEventLoad(medicalEvent);
      const birthdayLoad = MentalLoadCalculationService.calculateEventLoad(birthdayEvent);

      expect(medicalLoad.score).toBeGreaterThan(birthdayLoad.score);
    });
  });

  describe('calculateDailyLoad', () => {
    const today = new Date();
    const events: CalendarEvent[] = [
      mockEvent,
      {
        ...mockEvent,
        id: 'event-2',
        title: 'Team Meeting',
        type: 'meeting' as EventType,
        startDate: today.toISOString(),
        endDate: new Date(today.getTime() + 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        ...mockEvent,
        id: 'event-3',
        title: 'School Pickup',
        type: 'school' as EventType,
        startDate: today.toISOString(),
        endDate: new Date(today.getTime() + 30 * 60 * 1000).toISOString(),
      },
    ];

    it('should calculate daily load metrics', () => {
      const result = MentalLoadCalculationService.calculateDailyLoad(
        today,
        events,
        mockInvisibleTasks,
        mockCategories
      );

      expect(result).toBeDefined();
      expect(result.date).toBe(format(today, 'yyyy-MM-dd'));
      expect(result.totalScore).toBeGreaterThan(0);
      expect(result.intensity).toMatch(/^(low|moderate|high|overwhelming)$/);
      expect(result.eventCount).toBe(3);
      expect(result.breakdown).toBeDefined();
      expect(result.breakdown.appointments).toBeGreaterThan(0);
      expect(result.peakHours).toBeDefined();
      expect(result.categories).toBeDefined();
    });

    it('should identify peak hours correctly', () => {
      const result = MentalLoadCalculationService.calculateDailyLoad(
        today,
        events,
        mockInvisibleTasks,
        mockCategories
      );

      expect(result.peakHours).toBeInstanceOf(Array);
      expect(result.peakHours.length).toBeLessThanOrEqual(3);
    });

    it('should include mental load categories in daily metrics', () => {
      const result = MentalLoadCalculationService.calculateDailyLoad(
        today,
        events,
        mockInvisibleTasks,
        mockCategories
      );

      expect(result.categories['Health']).toBeDefined();
      expect(result.categories['Health']).toBeGreaterThan(0);
    });

    it('should handle empty event list', () => {
      const result = MentalLoadCalculationService.calculateDailyLoad(
        today,
        [],
        [],
        []
      );

      expect(result.totalScore).toBe(0);
      expect(result.eventCount).toBe(0);
      expect(result.intensity).toBe('low');
    });
  });

  describe('calculateWeeklyLoad', () => {
    const weekStart = startOfWeek(new Date());
    const events: CalendarEvent[] = [];

    // Create events for each day of the week
    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i);
      events.push({
        ...mockEvent,
        id: `event-week-${i}`,
        startDate: date.toISOString(),
        endDate: new Date(date.getTime() + 60 * 60 * 1000).toISOString(),
      });
    }

    it('should calculate weekly load metrics', () => {
      const result = MentalLoadCalculationService.calculateWeeklyLoad(
        weekStart,
        events,
        mockInvisibleTasks,
        mockCategories
      );

      expect(result).toBeDefined();
      expect(result.startDate).toBe(format(weekStart, 'yyyy-MM-dd'));
      expect(result.averageScore).toBeGreaterThan(0);
      expect(result.dailyMetrics).toHaveLength(7);
      expect(result.distribution).toBeDefined();
      expect(result.trends).toBeDefined();
      expect(result.trends.direction).toMatch(/^(increasing|stable|decreasing)$/);
    });

    it('should calculate trend direction correctly', () => {
      // Create increasing load pattern
      const increasingEvents = events.map((event, index) => ({
        ...event,
        type: index > 3 ? 'medical' as EventType : 'reminder' as EventType,
      }));

      const result = MentalLoadCalculationService.calculateWeeklyLoad(
        weekStart,
        increasingEvents,
        [],
        []
      );

      expect(result.trends.changePercent).toBeGreaterThanOrEqual(0);
    });

    it('should create day distribution correctly', () => {
      const result = MentalLoadCalculationService.calculateWeeklyLoad(
        weekStart,
        events,
        [],
        []
      );

      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      dayNames.forEach(day => {
        expect(result.distribution[day]).toBeDefined();
        expect(result.distribution[day]).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('aggregateLoadMetrics', () => {
    const dailyMetrics: DailyLoadMetrics[] = [
      {
        date: '2024-01-01',
        totalScore: 30,
        intensity: 'moderate' as LoadIntensity,
        eventCount: 3,
        breakdown: { tasks: 1, appointments: 1, reminders: 1, decisions: 2, preventions: 0 },
        peakHours: [9, 14],
        categories: { Work: 20, Personal: 10 },
      },
      {
        date: '2024-01-02',
        totalScore: 80,
        intensity: 'high' as LoadIntensity,
        eventCount: 5,
        breakdown: { tasks: 2, appointments: 2, reminders: 1, decisions: 4, preventions: 1 },
        peakHours: [10, 15, 18],
        categories: { Work: 50, Health: 30 },
      },
      {
        date: '2024-01-03',
        totalScore: 90,
        intensity: 'overwhelming' as LoadIntensity,
        eventCount: 7,
        breakdown: { tasks: 3, appointments: 3, reminders: 1, decisions: 5, preventions: 2 },
        peakHours: [8, 11, 16],
        categories: { Work: 60, Family: 30 },
      },
    ];

    it('should aggregate load metrics correctly', () => {
      const result = MentalLoadCalculationService.aggregateLoadMetrics(dailyMetrics);

      expect(result.averageScore).toBeCloseTo(66.67, 1);
      expect(result.totalEvents).toBe(15);
      expect(result.highLoadDays).toBe(2);
      expect(result.peakDay).toBeDefined();
      expect(result.peakDay?.totalScore).toBe(90);
    });

    it('should handle empty metrics array', () => {
      const result = MentalLoadCalculationService.aggregateLoadMetrics([]);

      expect(result.averageScore).toBe(0);
      expect(result.totalEvents).toBe(0);
      expect(result.highLoadDays).toBe(0);
      expect(result.peakDay).toBeNull();
    });
  });

  describe('getLoadIntensity', () => {
    it('should return correct intensity for score ranges', () => {
      expect(getLoadIntensity(0)).toBe('low');
      expect(getLoadIntensity(25)).toBe('low');
      expect(getLoadIntensity(26)).toBe('moderate');
      expect(getLoadIntensity(50)).toBe('moderate');
      expect(getLoadIntensity(51)).toBe('high');
      expect(getLoadIntensity(75)).toBe('high');
      expect(getLoadIntensity(76)).toBe('overwhelming');
      expect(getLoadIntensity(100)).toBe('overwhelming');
    });
  });
});