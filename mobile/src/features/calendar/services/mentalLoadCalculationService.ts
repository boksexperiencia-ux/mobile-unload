import {
  CalendarEvent,
  MentalLoadMetrics,
  DailyLoadMetrics,
  WeeklyLoadMetrics,
  LoadIntensity,
  getLoadIntensity,
  EventType
} from '../types/calendar';
import { InvisibleTask, MentalLoadCategory } from '../../mentalLoad/store/mentalLoadSlice';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, format, parseISO, isWithinInterval } from 'date-fns';

/**
 * Service for calculating mental load metrics for calendar events
 */
export class MentalLoadCalculationService {

  // Event type weights for mental load calculation
  private static readonly EVENT_TYPE_WEIGHTS: Record<EventType, number> = {
    medical: 8,
    medication: 7,
    appointment: 6,
    meeting: 7,
    task: 5,
    school: 6,
    work: 7,
    family: 5,
    event: 4,
    activity: 3,
    birthday: 2,
    reminder: 3,
    other: 3,
  };

  /**
   * Calculate mental load metrics for a single event
   */
  static calculateEventLoad(
    event: CalendarEvent,
    invisibleTasks: InvisibleTask[] = []
  ): MentalLoadMetrics {
    // Base score from event type
    const typeWeight = this.EVENT_TYPE_WEIGHTS[event.type || 'other'];

    // Calculate complexity based on various factors
    const complexity = this.calculateComplexity(event);

    // Calculate urgency based on time until event
    const urgency = this.calculateUrgency(event);

    // Calculate emotional weight based on event type and category
    const emotionalWeight = this.calculateEmotionalWeight(event);

    // Estimate time required
    const timeRequired = this.estimateTimeRequired(event);

    // Count decisions needed
    const decisionCount = this.countDecisions(event);

    // Calculate overall score (0-100)
    const score = Math.min(100,
      (typeWeight * 10) +
      (complexity * 3) +
      (urgency * 3) +
      (emotionalWeight * 2) +
      (timeRequired / 30) + // 30 minutes = 1 point
      (decisionCount * 2)
    );

    // Check if related invisible tasks exist
    const relatedTasks = invisibleTasks.filter(task =>
      task.categoryId === event.category ||
      task.title.toLowerCase().includes(event.title.toLowerCase())
    );

    const isDelegatable = relatedTasks.some(task => task.isDelegatable) ||
                         event.attendees.length > 1;

    const isAutomatable = relatedTasks.some(task => task.isAutomatable) ||
                         event.isRecurring;

    return {
      intensity: getLoadIntensity(score),
      score,
      factors: {
        complexity,
        urgency,
        emotionalWeight,
        timeRequired,
        decisionCount,
      },
      category: event.category,
      isDelegatable,
      isAutomatable,
    };
  }

  /**
   * Calculate daily mental load metrics
   */
  static calculateDailyLoad(
    date: Date | string,
    events: CalendarEvent[],
    invisibleTasks: InvisibleTask[] = [],
    mentalLoadCategories: MentalLoadCategory[] = []
  ): DailyLoadMetrics {
    const targetDate = typeof date === 'string' ? parseISO(date) : date;
    const dayStart = startOfDay(targetDate);
    const dayEnd = endOfDay(targetDate);

    // Filter events for this day
    const dayEvents = events.filter(event => {
      const eventDate = parseISO(event.startDate);
      return isWithinInterval(eventDate, { start: dayStart, end: dayEnd });
    });

    // Calculate metrics for each event
    const eventMetrics = dayEvents.map(event =>
      this.calculateEventLoad(event, invisibleTasks)
    );

    // Calculate total score
    const totalScore = eventMetrics.reduce((sum, metric) => sum + metric.score, 0) /
                      Math.max(1, eventMetrics.length);

    // Count event types
    const breakdown = {
      tasks: dayEvents.filter(e => e.type === 'task').length,
      appointments: dayEvents.filter(e =>
        e.type === 'appointment' || e.type === 'medical' || e.type === 'meeting'
      ).length,
      reminders: dayEvents.filter(e => e.type === 'reminder').length,
      decisions: eventMetrics.reduce((sum, m) => sum + m.factors.decisionCount, 0),
      preventions: invisibleTasks.filter(task => {
        const taskDate = task.nextDue ? parseISO(task.nextDue) : null;
        return taskDate && isWithinInterval(taskDate, { start: dayStart, end: dayEnd });
      }).length,
    };

    // Find peak hours
    const hourlyLoad: Record<number, number> = {};
    dayEvents.forEach(event => {
      const hour = parseISO(event.startDate).getHours();
      const metric = eventMetrics.find(m =>
        dayEvents.find(e => e.id === event.id)
      );
      if (metric) {
        hourlyLoad[hour] = (hourlyLoad[hour] || 0) + metric.score;
      }
    });

    const peakHours = Object.entries(hourlyLoad)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => parseInt(hour));

    // Calculate category distribution
    const categories: Record<string, number> = {};
    eventMetrics.forEach(metric => {
      if (metric.category) {
        categories[metric.category] = (categories[metric.category] || 0) + metric.score;
      }
    });

    // Add mental load categories
    mentalLoadCategories.forEach(cat => {
      if (!categories[cat.name]) {
        categories[cat.name] = cat.currentLoad;
      }
    });

    return {
      date: format(targetDate, 'yyyy-MM-dd'),
      totalScore,
      intensity: getLoadIntensity(totalScore),
      eventCount: dayEvents.length,
      breakdown,
      peakHours,
      categories,
    };
  }

  /**
   * Calculate weekly mental load metrics
   */
  static calculateWeeklyLoad(
    startDate: Date | string,
    events: CalendarEvent[],
    invisibleTasks: InvisibleTask[] = [],
    mentalLoadCategories: MentalLoadCategory[] = []
  ): WeeklyLoadMetrics {
    const weekStart = startOfWeek(typeof startDate === 'string' ? parseISO(startDate) : startDate);
    const weekEnd = endOfWeek(weekStart);

    // Calculate daily metrics for each day of the week
    const dailyMetrics: DailyLoadMetrics[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(day.getDate() + i);
      dailyMetrics.push(
        this.calculateDailyLoad(day, events, invisibleTasks, mentalLoadCategories)
      );
    }

    // Calculate average score
    const averageScore = dailyMetrics.reduce((sum, day) => sum + day.totalScore, 0) / 7;

    // Create day distribution
    const distribution: Record<string, number> = {};
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    dailyMetrics.forEach((day, index) => {
      distribution[dayNames[index]] = day.totalScore;
    });

    // Analyze trends
    const firstHalfAvg = dailyMetrics.slice(0, 3).reduce((sum, d) => sum + d.totalScore, 0) / 3;
    const secondHalfAvg = dailyMetrics.slice(4, 7).reduce((sum, d) => sum + d.totalScore, 0) / 3;
    const changePercent = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

    const direction = changePercent > 5 ? 'increasing' :
                      changePercent < -5 ? 'decreasing' : 'stable';

    return {
      startDate: format(weekStart, 'yyyy-MM-dd'),
      endDate: format(weekEnd, 'yyyy-MM-dd'),
      averageScore,
      dailyMetrics,
      distribution,
      trends: {
        direction,
        changePercent: Math.abs(changePercent),
      },
    };
  }

  /**
   * Calculate complexity score (0-10)
   */
  private static calculateComplexity(event: CalendarEvent): number {
    let complexity = 0;

    // More attendees = more complex
    complexity += Math.min(3, event.attendees.length);

    // Recurring events are more complex to manage
    if (event.isRecurring) complexity += 2;

    // Multiple reminders suggest complexity
    complexity += Math.min(2, event.reminders.length);

    // Medical and work events are typically more complex
    if (event.type === 'medical' || event.type === 'work' || event.type === 'meeting') {
      complexity += 2;
    }

    // All-day events require more planning
    if (event.isAllDay) complexity += 1;

    return Math.min(10, complexity);
  }

  /**
   * Calculate urgency score (0-10)
   */
  private static calculateUrgency(event: CalendarEvent): number {
    const now = new Date();
    const eventDate = parseISO(event.startDate);
    const hoursUntilEvent = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilEvent < 0) return 0; // Past event
    if (hoursUntilEvent < 24) return 10; // Today
    if (hoursUntilEvent < 48) return 8; // Tomorrow
    if (hoursUntilEvent < 72) return 6; // Day after tomorrow
    if (hoursUntilEvent < 168) return 4; // This week
    if (hoursUntilEvent < 336) return 2; // Next week

    return 1; // Further out
  }

  /**
   * Calculate emotional weight (0-10)
   */
  private static calculateEmotionalWeight(event: CalendarEvent): number {
    const highEmotionalTypes: EventType[] = ['medical', 'family', 'school'];
    const mediumEmotionalTypes: EventType[] = ['appointment', 'meeting', 'work'];

    if (highEmotionalTypes.includes(event.type || 'other')) return 7;
    if (mediumEmotionalTypes.includes(event.type || 'other')) return 5;

    // Birthday and family events carry emotional weight
    if (event.type === 'birthday' || event.category === 'Family') return 6;

    return 3; // Default
  }

  /**
   * Estimate time required in minutes
   */
  private static estimateTimeRequired(event: CalendarEvent): number {
    const start = parseISO(event.startDate);
    const end = parseISO(event.endDate);
    const eventDuration = (end.getTime() - start.getTime()) / (1000 * 60);

    // Add preparation time based on event type
    let prepTime = 0;
    switch (event.type) {
      case 'medical':
      case 'appointment':
        prepTime = 30; // Travel + waiting
        break;
      case 'meeting':
      case 'work':
        prepTime = 15; // Preparation
        break;
      case 'family':
      case 'event':
        prepTime = 45; // Planning + preparation
        break;
      default:
        prepTime = 10;
    }

    return eventDuration + prepTime;
  }

  /**
   * Count decisions needed for the event
   */
  private static countDecisions(event: CalendarEvent): number {
    let decisions = 0;

    // Location requires transportation decisions
    if (event.location) decisions += 2;

    // Multiple attendees require coordination
    decisions += Math.min(3, Math.floor(event.attendees.length / 2));

    // Recurring events need scheduling decisions
    if (event.isRecurring) decisions += 1;

    // Certain types require more decisions
    if (event.type === 'medical' || event.type === 'appointment') decisions += 2;
    if (event.type === 'family' || event.type === 'event') decisions += 3;

    return decisions;
  }

  /**
   * Aggregate load metrics for multiple days
   */
  static aggregateLoadMetrics(
    dailyMetrics: DailyLoadMetrics[]
  ): {
    averageScore: number;
    totalEvents: number;
    highLoadDays: number;
    peakDay: DailyLoadMetrics | null;
  } {
    if (dailyMetrics.length === 0) {
      return {
        averageScore: 0,
        totalEvents: 0,
        highLoadDays: 0,
        peakDay: null,
      };
    }

    const averageScore = dailyMetrics.reduce((sum, d) => sum + d.totalScore, 0) / dailyMetrics.length;
    const totalEvents = dailyMetrics.reduce((sum, d) => sum + d.eventCount, 0);
    const highLoadDays = dailyMetrics.filter(d => d.intensity === 'high' || d.intensity === 'overwhelming').length;
    const peakDay = dailyMetrics.reduce((peak, day) =>
      !peak || day.totalScore > peak.totalScore ? day : peak
    , null as DailyLoadMetrics | null);

    return {
      averageScore,
      totalEvents,
      highLoadDays,
      peakDay,
    };
  }
}