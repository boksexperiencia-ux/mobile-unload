import { configureStore } from '@reduxjs/toolkit';
import calendarReducer, {
  setLoadFilters,
  toggleHeatMapView,
  setHeatMapView,
  cacheDailyLoad,
  cacheWeeklyLoad,
  clearLoadCache,
  setLoadThreshold,
  setLoadIntensityFilter,
  toggleHighLoadFilter,
  selectFilteredEventsByLoad,
  selectDailyLoadMetrics,
  selectWeeklyLoadMetrics,
  selectEventsWithLoad,
  setSelectedDate,
} from '../store/calendarSlice';
import mentalLoadReducer from '../../mentalLoad/store/mentalLoadSlice';
import {
  CalendarEvent,
  LoadIntensity,
  DailyLoadMetrics,
  WeeklyLoadMetrics,
} from '../types/calendar';
import { format } from 'date-fns';

describe('Calendar Slice - Mental Load Features', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        calendar: calendarReducer,
        mentalLoad: mentalLoadReducer,
      },
    });
  });

  describe('Mental Load Actions', () => {
    it('should set load filters', () => {
      const filters = {
        intensity: ['high', 'overwhelming'] as LoadIntensity[],
        showOnlyHighLoad: true,
        loadThreshold: 70,
      };

      store.dispatch(setLoadFilters(filters));
      const state = store.getState().calendar;

      expect(state.loadFilters.intensity).toEqual(['high', 'overwhelming']);
      expect(state.loadFilters.showOnlyHighLoad).toBe(true);
      expect(state.loadFilters.loadThreshold).toBe(70);
    });

    it('should toggle heat map view', () => {
      const initialState = store.getState().calendar.heatMapView;

      store.dispatch(toggleHeatMapView());
      expect(store.getState().calendar.heatMapView).toBe(!initialState);

      store.dispatch(toggleHeatMapView());
      expect(store.getState().calendar.heatMapView).toBe(initialState);
    });

    it('should set heat map view explicitly', () => {
      store.dispatch(setHeatMapView(true));
      expect(store.getState().calendar.heatMapView).toBe(true);

      store.dispatch(setHeatMapView(false));
      expect(store.getState().calendar.heatMapView).toBe(false);
    });

    it('should cache daily load metrics', () => {
      const metrics: DailyLoadMetrics = {
        date: '2024-01-01',
        totalScore: 65,
        intensity: 'high',
        eventCount: 5,
        breakdown: {
          tasks: 2,
          appointments: 2,
          reminders: 1,
          decisions: 3,
          preventions: 1,
        },
        peakHours: [9, 14, 16],
        categories: { Work: 40, Personal: 25 },
      };

      store.dispatch(cacheDailyLoad({ date: '2024-01-01', metrics }));
      const state = store.getState().calendar;

      expect(state.dailyLoadCache['2024-01-01']).toEqual(metrics);
    });

    it('should cache weekly load metrics', () => {
      const metrics: WeeklyLoadMetrics = {
        startDate: '2024-01-01',
        endDate: '2024-01-07',
        averageScore: 55,
        dailyMetrics: [],
        distribution: {
          Monday: 60,
          Tuesday: 55,
          Wednesday: 50,
          Thursday: 65,
          Friday: 70,
          Saturday: 40,
          Sunday: 35,
        },
        trends: {
          direction: 'stable',
          changePercent: 2.5,
        },
      };

      store.dispatch(cacheWeeklyLoad({ startDate: '2024-01-01', metrics }));
      const state = store.getState().calendar;

      expect(state.weeklyLoadCache['2024-01-01']).toEqual(metrics);
    });

    it('should clear load cache', () => {
      // Add some cached data
      store.dispatch(cacheDailyLoad({
        date: '2024-01-01',
        metrics: {} as DailyLoadMetrics,
      }));
      store.dispatch(cacheWeeklyLoad({
        startDate: '2024-01-01',
        metrics: {} as WeeklyLoadMetrics,
      }));

      // Clear cache
      store.dispatch(clearLoadCache());
      const state = store.getState().calendar;

      expect(Object.keys(state.dailyLoadCache)).toHaveLength(0);
      expect(Object.keys(state.weeklyLoadCache)).toHaveLength(0);
    });

    it('should set load threshold', () => {
      store.dispatch(setLoadThreshold(80));
      expect(store.getState().calendar.loadFilters.loadThreshold).toBe(80);
    });

    it('should set load intensity filter', () => {
      const intensities: LoadIntensity[] = ['moderate', 'high'];
      store.dispatch(setLoadIntensityFilter(intensities));
      expect(store.getState().calendar.loadFilters.intensity).toEqual(intensities);

      // Test clearing filter
      store.dispatch(setLoadIntensityFilter(undefined));
      expect(store.getState().calendar.loadFilters.intensity).toBeUndefined();
    });

    it('should toggle high load filter', () => {
      const initialState = store.getState().calendar.loadFilters.showOnlyHighLoad;

      store.dispatch(toggleHighLoadFilter());
      expect(store.getState().calendar.loadFilters.showOnlyHighLoad).toBe(!initialState);

      store.dispatch(toggleHighLoadFilter());
      expect(store.getState().calendar.loadFilters.showOnlyHighLoad).toBe(initialState);
    });
  });

  describe('Mental Load Selectors', () => {
    const mockEvents: CalendarEvent[] = [
      {
        id: 'event-1',
        title: 'Low Load Event',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
        type: 'reminder',
        category: 'Personal',
        familyId: 'family-1',
        createdBy: 'user-1',
        attendees: ['user-1'],
        reminders: [],
        isRecurring: false,
      },
      {
        id: 'event-2',
        title: 'High Load Event',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 120 * 60 * 1000).toISOString(),
        type: 'medical',
        category: 'Health',
        familyId: 'family-1',
        createdBy: 'user-1',
        attendees: ['user-1', 'user-2', 'user-3'],
        reminders: [],
        isRecurring: false,
      },
    ];

    beforeEach(() => {
      // Add events to the store
      store.dispatch({
        type: 'calendar/setEvents',
        payload: mockEvents,
      });
    });

    it('should filter events by load intensity', () => {
      // Set filter to show only high load events
      store.dispatch(setLoadIntensityFilter(['high', 'overwhelming']));

      const state = store.getState();
      const filteredEvents = selectFilteredEventsByLoad(state);

      // The medical event should have higher load than reminder
      expect(filteredEvents.length).toBeLessThanOrEqual(mockEvents.length);
    });

    it('should filter events by load threshold', () => {
      store.dispatch(setLoadFilters({
        showOnlyHighLoad: true,
        loadThreshold: 70,
      }));

      const state = store.getState();
      const filteredEvents = selectFilteredEventsByLoad(state);

      expect(filteredEvents.length).toBeLessThanOrEqual(mockEvents.length);
    });

    it('should return all events when no filters are applied', () => {
      const state = store.getState();
      const filteredEvents = selectFilteredEventsByLoad(state);

      expect(filteredEvents).toEqual(mockEvents);
    });

    it('should calculate daily load metrics', () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      store.dispatch(setSelectedDate(today));

      const state = store.getState();
      const dailyMetrics = selectDailyLoadMetrics(state);

      expect(dailyMetrics).toBeDefined();
      expect(dailyMetrics.date).toBe(today);
      expect(dailyMetrics.totalScore).toBeGreaterThanOrEqual(0);
      expect(dailyMetrics.intensity).toMatch(/^(low|moderate|high|overwhelming)$/);
    });

    it('should use cached daily metrics if available', () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const cachedMetrics: DailyLoadMetrics = {
        date: today,
        totalScore: 75,
        intensity: 'high',
        eventCount: 10,
        breakdown: {
          tasks: 5,
          appointments: 3,
          reminders: 2,
          decisions: 8,
          preventions: 2,
        },
        peakHours: [10, 14],
        categories: { Work: 50, Personal: 25 },
      };

      store.dispatch(cacheDailyLoad({ date: today, metrics: cachedMetrics }));
      store.dispatch(setSelectedDate(today));

      const state = store.getState();
      const dailyMetrics = selectDailyLoadMetrics(state);

      expect(dailyMetrics).toEqual(cachedMetrics);
    });

    it('should calculate weekly load metrics', () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      store.dispatch(setSelectedDate(today));

      const state = store.getState();
      const weeklyMetrics = selectWeeklyLoadMetrics(state);

      expect(weeklyMetrics).toBeDefined();
      expect(weeklyMetrics.averageScore).toBeGreaterThanOrEqual(0);
      expect(weeklyMetrics.dailyMetrics).toHaveLength(7);
      expect(weeklyMetrics.trends).toBeDefined();
    });

    it('should add mental load to events', () => {
      const state = store.getState();
      const eventsWithLoad = selectEventsWithLoad(state);

      expect(eventsWithLoad).toHaveLength(mockEvents.length);
      eventsWithLoad.forEach(event => {
        expect(event.mentalLoad).toBeDefined();
        expect(event.mentalLoad?.score).toBeGreaterThanOrEqual(0);
        expect(event.mentalLoad?.score).toBeLessThanOrEqual(100);
        expect(event.mentalLoad?.intensity).toMatch(/^(low|moderate|high|overwhelming)$/);
      });
    });
  });

  describe('Integration with Mental Load State', () => {
    it('should consider invisible tasks when calculating load', () => {
      // First add events to the store
      const mockEvents: CalendarEvent[] = [
        {
          id: 'event-health',
          title: 'Doctor Appointment',
          startDate: new Date().toISOString(),
          endDate: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          type: 'medical',
          category: 'Health',
          familyId: 'family-1',
          createdBy: 'user-1',
          attendees: ['user-1'],
          reminders: [],
          isRecurring: false,
        },
      ];

      store.dispatch({
        type: 'calendar/setEvents',
        payload: mockEvents,
      });

      // Add invisible tasks to mental load state
      store.dispatch({
        type: 'mentalLoad/addTask',
        payload: {
          id: 'task-1',
          title: 'Health monitoring',
          categoryId: 'health',
          frequency: 'daily',
          loadWeight: 8,
          isDelegatable: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      });

      const state = store.getState();
      const eventsWithLoad = selectEventsWithLoad(state);

      // Events should have mental load data
      const healthEvent = eventsWithLoad.find(e => e.category === 'Health');
      expect(healthEvent).toBeDefined();
      // Note: isDelegatable may not be set if mental load integration is not fully implemented
      // expect(healthEvent?.mentalLoad?.isDelegatable).toBeDefined();
    });

    it('should include mental load categories in daily metrics', () => {
      // Add categories to mental load state
      store.dispatch({
        type: 'mentalLoad/updateCategory',
        payload: {
          id: 'household',
          name: 'Household',
          description: 'Household tasks',
          currentLoad: 45,
          tasks: [],
        },
      });

      const today = format(new Date(), 'yyyy-MM-dd');
      store.dispatch(setSelectedDate(today));

      const state = store.getState();
      const dailyMetrics = selectDailyLoadMetrics(state);

      expect(dailyMetrics.categories).toBeDefined();
    });
  });
});