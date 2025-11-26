/**
 * Mental Load Metrics Collection Service
 *
 * Efficiently collects, stores, and manages mental load metrics in a time-series format.
 * Integrates with existing mental load tracking systems while optimizing for performance.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  MentalLoadEntry,
  MentalLoadCategory,
  MentalLoadScore,
  StressLevel,
  PredictiveAlert,
} from '../types/mentalLoad';
import type { DelegatedTask } from '@/features/delegation/types';
import type { CalendarEvent } from '@/features/calendar/types/calendar';
import {
  calculateTaskWeight,
  detectInvisibleLabor,
  calculateDailyScore,
  calculateInvisibleLaborPercentage,
  analyzeLoadDistribution,
  StressPoint,
  LoadDistribution,
} from './mentalLoadService';

/**
 * Time-series data point for mental load metrics
 */
export interface MetricDataPoint {
  timestamp: Date;
  value: number;
  metadata?: Record<string, any>;
}

/**
 * Mental load metrics snapshot
 */
export interface MetricsSnapshot {
  id: string;
  userId: string;
  timestamp: Date;
  metrics: {
    totalLoad: number;
    invisibleLaborPercentage: number;
    tasksCompleted: number;
    tasksDelegated: number;
    stressLevel: StressLevel | null;
    categoryBreakdown: Map<MentalLoadCategory, number>;
    peakLoadTime: Date | null;
    collaborationScore: number; // 0-100, how well tasks are shared
    burnoutRisk: number; // 0-100, risk of burnout
    delegationEffectiveness: number; // 0-100, success rate of delegations
  };
  stressPoints: StressPointMetric[];
  duration: number; // Time window in minutes
}

/**
 * Stress point with enhanced tracking
 */
export interface StressPointMetric extends StressPoint {
  id: string;
  detectedAt: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  rootCause: StressRootCause;
  suggestedInterventions: string[];
  wasAddressed: boolean;
  historicalOccurrences: number;
}

/**
 * Root causes for stress points
 */
export enum StressRootCause {
  OVERLAPPING_TASKS = 'overlapping_tasks',
  LOAD_SPIKE = 'load_spike',
  SUSTAINED_HIGH_LOAD = 'sustained_high_load',
  CATEGORY_OVERLOAD = 'category_overload',
  TIME_CONFLICTS = 'time_conflicts',
  INVISIBLE_LABOR_ACCUMULATION = 'invisible_labor_accumulation',
  DELEGATION_FAILURE = 'delegation_failure',
  DEADLINE_PRESSURE = 'deadline_pressure',
  COORDINATION_BURDEN = 'coordination_burden',
}

/**
 * Batch collection buffer for performance
 */
interface MetricsBuffer {
  entries: MentalLoadEntry[];
  tasks: DelegatedTask[];
  events: CalendarEvent[];
  lastFlush: Date;
  pendingSnapshots: MetricsSnapshot[];
}

/**
 * Export format options
 */
export enum ExportFormat {
  JSON = 'json',
  CSV = 'csv',
  ANALYTICS = 'analytics', // Optimized for analytics tools
}

/**
 * Stress detection thresholds
 */
interface StressThresholds {
  loadSpike: number; // Percentage increase to trigger
  sustainedHighLoad: {
    threshold: number;
    consecutiveDays: number;
  };
  categoryOverload: number; // Percentage of total load
  invisibleLaborRatio: number; // Percentage threshold
}

class MetricsCollectionService {
  private static instance: MetricsCollectionService;
  private buffer: MetricsBuffer;
  private isCollecting: boolean = false;
  private collectionInterval: NodeJS.Timeout | null = null;
  private readonly STORAGE_KEY = '@mentalLoad:metrics';
  private readonly BUFFER_SIZE = 50;
  private readonly FLUSH_INTERVAL = 5 * 60 * 1000; // 5 minutes

  private readonly stressThresholds: StressThresholds = {
    loadSpike: 50, // 50% increase
    sustainedHighLoad: {
      threshold: 75,
      consecutiveDays: 3,
    },
    categoryOverload: 40, // 40% of total load
    invisibleLaborRatio: 60, // 60% invisible labor
  };

  private constructor() {
    this.buffer = {
      entries: [],
      tasks: [],
      events: [],
      lastFlush: new Date(),
      pendingSnapshots: [],
    };
  }

  public static getInstance(): MetricsCollectionService {
    if (!MetricsCollectionService.instance) {
      MetricsCollectionService.instance = new MetricsCollectionService();
    }
    return MetricsCollectionService.instance;
  }

  /**
   * Start automatic metrics collection
   */
  public startCollection(intervalMs: number = 60000): void {
    if (this.isCollecting) return;

    this.isCollecting = true;
    this.collectionInterval = setInterval(() => {
      this.collectMetrics();
    }, intervalMs);

    // Also set up automatic flushing
    setInterval(() => {
      this.flushBuffer();
    }, this.FLUSH_INTERVAL);
  }

  /**
   * Stop metrics collection
   */
  public stopCollection(): void {
    this.isCollecting = false;
    if (this.collectionInterval) {
      clearInterval(this.collectionInterval);
      this.collectionInterval = null;
    }
    this.flushBuffer(); // Final flush
  }

  /**
   * Collect metrics from various sources
   */
  public async collectMetrics(): Promise<MetricsSnapshot> {
    const snapshot = await this.createSnapshot();

    // Add to buffer
    this.buffer.pendingSnapshots.push(snapshot);

    // Check if buffer needs flushing
    if (this.buffer.pendingSnapshots.length >= this.BUFFER_SIZE) {
      await this.flushBuffer();
    }

    return snapshot;
  }

  /**
   * Create a metrics snapshot from current data
   */
  private async createSnapshot(): Promise<MetricsSnapshot> {
    const now = new Date();
    const userId = await this.getCurrentUserId();

    // Calculate metrics
    const totalLoad = this.calculateCurrentLoad();
    const invisibleLabor = calculateInvisibleLaborPercentage(
      this.buffer.entries,
      this.buffer.tasks,
      this.buffer.events
    );

    const tasksCompleted = this.buffer.tasks.filter(t => t.status === 'completed').length;
    const tasksDelegated = this.buffer.tasks.filter(t => t.delegatedTo !== t.delegatedBy).length;

    const stressLevel = this.calculateAverageStressLevel();
    const categoryBreakdown = this.calculateCategoryBreakdown();
    const peakLoadTime = this.findPeakLoadTime();
    const collaborationScore = this.calculateCollaborationScore();
    const burnoutRisk = this.calculateBurnoutRisk();
    const delegationEffectiveness = this.calculateDelegationEffectiveness();

    // Detect stress points
    const stressPoints = await this.detectStressPoints();

    const snapshot: MetricsSnapshot = {
      id: `snapshot-${Date.now()}`,
      userId,
      timestamp: now,
      metrics: {
        totalLoad,
        invisibleLaborPercentage: invisibleLabor,
        tasksCompleted,
        tasksDelegated,
        stressLevel,
        categoryBreakdown,
        peakLoadTime,
        collaborationScore,
        burnoutRisk,
        delegationEffectiveness,
      },
      stressPoints,
      duration: 60, // Default 60-minute window
    };

    return snapshot;
  }

  /**
   * Advanced stress point detection
   */
  private async detectStressPoints(): Promise<StressPointMetric[]> {
    const stressPoints: StressPointMetric[] = [];
    const now = new Date();

    // 1. Check for overlapping high-priority tasks
    const overlappingTasks = this.detectOverlappingHighPriorityTasks();
    overlappingTasks.forEach(overlap => {
      stressPoints.push({
        id: `sp-${Date.now()}-${Math.random()}`,
        timestamp: overlap.timestamp,
        reason: 'Multiple urgent tasks at same time',
        intensity: 'high',
        conflictingItems: overlap.taskIds,
        detectedAt: now,
        severity: overlap.count > 3 ? 'critical' : 'high',
        rootCause: StressRootCause.OVERLAPPING_TASKS,
        suggestedInterventions: [
          'Reschedule non-critical tasks',
          'Delegate urgent items if possible',
          'Request deadline extensions',
        ],
        wasAddressed: false,
        historicalOccurrences: 0, // Would need historical data
      });
    });

    // 2. Detect load spikes
    const loadSpike = await this.detectLoadSpike();
    if (loadSpike) {
      stressPoints.push({
        id: `sp-${Date.now()}-spike`,
        timestamp: loadSpike.timestamp,
        reason: `Load increased by ${loadSpike.percentage}%`,
        intensity: loadSpike.percentage > 75 ? 'high' : 'moderate',
        conflictingItems: [],
        detectedAt: now,
        severity: loadSpike.percentage > 100 ? 'critical' : 'high',
        rootCause: StressRootCause.LOAD_SPIKE,
        suggestedInterventions: [
          'Take a break to reset',
          'Postpone non-essential activities',
          'Ask for help from family members',
        ],
        wasAddressed: false,
        historicalOccurrences: loadSpike.previousOccurrences,
      });
    }

    // 3. Check for sustained high load
    const sustainedLoad = await this.checkSustainedHighLoad();
    if (sustainedLoad) {
      stressPoints.push({
        id: `sp-${Date.now()}-sustained`,
        timestamp: now,
        reason: `${sustainedLoad.days} consecutive days above threshold`,
        intensity: 'high',
        conflictingItems: [],
        detectedAt: now,
        severity: sustainedLoad.days > 5 ? 'critical' : 'high',
        rootCause: StressRootCause.SUSTAINED_HIGH_LOAD,
        suggestedInterventions: [
          'Schedule a rest day',
          'Review and reduce commitments',
          'Implement systematic delegation',
          'Consider professional support',
        ],
        wasAddressed: false,
        historicalOccurrences: sustainedLoad.previousOccurrences,
      });
    }

    // 4. Category overload detection
    const categoryOverloads = this.detectCategoryOverload();
    categoryOverloads.forEach(overload => {
      stressPoints.push({
        id: `sp-${Date.now()}-cat-${overload.category}`,
        timestamp: now,
        reason: `${overload.category} consuming ${overload.percentage}% of mental load`,
        intensity: 'moderate',
        conflictingItems: [],
        detectedAt: now,
        severity: overload.percentage > 50 ? 'high' : 'medium',
        rootCause: StressRootCause.CATEGORY_OVERLOAD,
        suggestedInterventions: [
          `Automate ${overload.category} tasks`,
          `Delegate ${overload.category} responsibilities`,
          `Batch ${overload.category} activities`,
        ],
        wasAddressed: false,
        historicalOccurrences: 0,
      });
    });

    // 5. Time conflicts
    const timeConflicts = this.detectTimeConflicts();
    timeConflicts.forEach(conflict => {
      stressPoints.push({
        id: `sp-${Date.now()}-time-${conflict.timestamp.getTime()}`,
        timestamp: conflict.timestamp,
        reason: 'Schedule conflict creating coordination burden',
        intensity: 'moderate',
        conflictingItems: conflict.eventIds,
        detectedAt: now,
        severity: 'medium',
        rootCause: StressRootCause.TIME_CONFLICTS,
        suggestedInterventions: [
          'Reschedule conflicting events',
          'Combine related activities',
          'Use virtual attendance when possible',
        ],
        wasAddressed: false,
        historicalOccurrences: 0,
      });
    });

    // 6. Invisible labor accumulation
    const invisibleLaborRatio = calculateInvisibleLaborPercentage(
      this.buffer.entries,
      this.buffer.tasks,
      this.buffer.events
    );

    if (invisibleLaborRatio > this.stressThresholds.invisibleLaborRatio) {
      stressPoints.push({
        id: `sp-${Date.now()}-invisible`,
        timestamp: now,
        reason: `Invisible labor at ${Math.round(invisibleLaborRatio)}% of total`,
        intensity: 'moderate',
        conflictingItems: [],
        detectedAt: now,
        severity: invisibleLaborRatio > 75 ? 'high' : 'medium',
        rootCause: StressRootCause.INVISIBLE_LABOR_ACCUMULATION,
        suggestedInterventions: [
          'Make invisible work visible to family',
          'Create shared responsibility lists',
          'Implement recognition systems',
        ],
        wasAddressed: false,
        historicalOccurrences: 0,
      });
    }

    // 7. Delegation failures
    const delegationFailures = this.detectDelegationFailures();
    if (delegationFailures.length > 0) {
      stressPoints.push({
        id: `sp-${Date.now()}-delegation`,
        timestamp: now,
        reason: `${delegationFailures.length} delegation failures`,
        intensity: 'low',
        conflictingItems: delegationFailures.map(f => f.taskId),
        detectedAt: now,
        severity: 'low',
        rootCause: StressRootCause.DELEGATION_FAILURE,
        suggestedInterventions: [
          'Review delegation process',
          'Provide clearer instructions',
          'Match tasks to skills better',
        ],
        wasAddressed: false,
        historicalOccurrences: 0,
      });
    }

    return stressPoints;
  }

  /**
   * Detect overlapping high-priority tasks
   */
  private detectOverlappingHighPriorityTasks(): Array<{ timestamp: Date; taskIds: string[]; count: number }> {
    const overlaps: Array<{ timestamp: Date; taskIds: string[]; count: number }> = [];

    const highPriorityTasks = this.buffer.tasks.filter(t =>
      t.priority === 'high' || t.priority === 'urgent'
    );

    // Group by due date
    const tasksByDate = new Map<string, DelegatedTask[]>();
    highPriorityTasks.forEach(task => {
      if (task.dueDate) {
        const dateKey = new Date(task.dueDate).toDateString();
        if (!tasksByDate.has(dateKey)) {
          tasksByDate.set(dateKey, []);
        }
        tasksByDate.get(dateKey)!.push(task);
      }
    });

    // Find dates with multiple high-priority tasks
    tasksByDate.forEach((tasks, dateStr) => {
      if (tasks.length > 1) {
        overlaps.push({
          timestamp: new Date(dateStr),
          taskIds: tasks.map(t => t.id),
          count: tasks.length,
        });
      }
    });

    return overlaps;
  }

  /**
   * Detect load spike
   */
  private async detectLoadSpike(): Promise<{ timestamp: Date; percentage: number; previousOccurrences: number } | null> {
    const recentMetrics = await this.getRecentMetrics(24 * 60 * 60 * 1000); // Last 24 hours
    if (recentMetrics.length < 2) return null;

    const currentLoad = this.calculateCurrentLoad();
    const avgLoad = recentMetrics.reduce((sum, m) => sum + m.metrics.totalLoad, 0) / recentMetrics.length;

    const percentageIncrease = ((currentLoad - avgLoad) / avgLoad) * 100;

    if (percentageIncrease > this.stressThresholds.loadSpike) {
      // Count previous occurrences
      const previousSpikes = recentMetrics.filter(m => {
        const spike = ((m.metrics.totalLoad - avgLoad) / avgLoad) * 100;
        return spike > this.stressThresholds.loadSpike;
      });

      return {
        timestamp: new Date(),
        percentage: Math.round(percentageIncrease),
        previousOccurrences: previousSpikes.length,
      };
    }

    return null;
  }

  /**
   * Check for sustained high load
   */
  private async checkSustainedHighLoad(): Promise<{ days: number; previousOccurrences: number } | null> {
    const metrics = await this.getRecentMetrics(7 * 24 * 60 * 60 * 1000); // Last 7 days

    let consecutiveDays = 0;
    let maxConsecutive = 0;

    // Group by day and check threshold
    const dailyMetrics = this.groupMetricsByDay(metrics);

    dailyMetrics.forEach(dayMetrics => {
      const avgLoad = dayMetrics.reduce((sum, m) => sum + m.metrics.totalLoad, 0) / dayMetrics.length;
      if (avgLoad > this.stressThresholds.sustainedHighLoad.threshold) {
        consecutiveDays++;
        maxConsecutive = Math.max(maxConsecutive, consecutiveDays);
      } else {
        consecutiveDays = 0;
      }
    });

    if (maxConsecutive >= this.stressThresholds.sustainedHighLoad.consecutiveDays) {
      // Count previous occurrences in the last month
      const monthMetrics = await this.getRecentMetrics(30 * 24 * 60 * 60 * 1000);
      const previousOccurrences = this.countSustainedHighLoadOccurrences(monthMetrics);

      return {
        days: maxConsecutive,
        previousOccurrences,
      };
    }

    return null;
  }

  /**
   * Detect category overload
   */
  private detectCategoryOverload(): Array<{ category: string; percentage: number }> {
    const overloads: Array<{ category: string; percentage: number }> = [];
    const totalLoad = this.calculateCurrentLoad();
    if (totalLoad === 0) return overloads;

    const categoryBreakdown = this.calculateCategoryBreakdown();

    categoryBreakdown.forEach((load, category) => {
      const percentage = (load / totalLoad) * 100;
      if (percentage > this.stressThresholds.categoryOverload) {
        overloads.push({ category, percentage: Math.round(percentage) });
      }
    });

    return overloads;
  }

  /**
   * Detect time conflicts
   */
  private detectTimeConflicts(): Array<{ timestamp: Date; eventIds: string[] }> {
    const conflicts: Array<{ timestamp: Date; eventIds: string[] }> = [];

    // Sort events by start time
    const sortedEvents = [...this.buffer.events].sort((a, b) =>
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    for (let i = 0; i < sortedEvents.length - 1; i++) {
      const event1End = new Date(sortedEvents[i].endDate).getTime();
      const event2Start = new Date(sortedEvents[i + 1].startDate).getTime();

      // Check if events overlap or are too close (less than 15 minutes apart)
      if (event1End > event2Start || (event2Start - event1End) < 15 * 60 * 1000) {
        conflicts.push({
          timestamp: new Date(event2Start),
          eventIds: [sortedEvents[i].id, sortedEvents[i + 1].id],
        });
      }
    }

    return conflicts;
  }

  /**
   * Detect delegation failures
   */
  private detectDelegationFailures(): Array<{ taskId: string; reason: string }> {
    const failures: Array<{ taskId: string; reason: string }> = [];

    this.buffer.tasks.forEach(task => {
      // Check if task was delegated but not completed on time
      if (task.delegatedTo !== task.delegatedBy) {
        if (task.status === 'declined') {
          failures.push({ taskId: task.id, reason: 'declined' });
        } else if (task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed') {
          failures.push({ taskId: task.id, reason: 'overdue' });
        }
      }
    });

    return failures;
  }

  /**
   * Export metrics in various formats
   */
  public async exportMetrics(
    startDate: Date,
    endDate: Date,
    format: ExportFormat
  ): Promise<string> {
    const metrics = await this.getMetricsRange(startDate, endDate);

    switch (format) {
      case ExportFormat.JSON:
        return JSON.stringify(metrics, null, 2);

      case ExportFormat.CSV:
        return this.convertToCSV(metrics);

      case ExportFormat.ANALYTICS:
        return this.convertToAnalyticsFormat(metrics);

      default:
        throw new Error(`Unsupported export format: ${format}`);
    }
  }

  /**
   * Convert metrics to CSV format
   */
  private convertToCSV(metrics: MetricsSnapshot[]): string {
    const headers = [
      'Timestamp',
      'Total Load',
      'Invisible Labor %',
      'Tasks Completed',
      'Tasks Delegated',
      'Stress Level',
      'Collaboration Score',
      'Burnout Risk',
      'Delegation Effectiveness',
      'Peak Load Time',
      'Stress Points Count',
    ];

    const rows = metrics.map(m => [
      m.timestamp.toISOString(),
      m.metrics.totalLoad,
      m.metrics.invisibleLaborPercentage,
      m.metrics.tasksCompleted,
      m.metrics.tasksDelegated,
      m.metrics.stressLevel || 'N/A',
      m.metrics.collaborationScore,
      m.metrics.burnoutRisk,
      m.metrics.delegationEffectiveness,
      m.metrics.peakLoadTime?.toISOString() || 'N/A',
      m.stressPoints.length,
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  /**
   * Convert to analytics-optimized format
   */
  private convertToAnalyticsFormat(metrics: MetricsSnapshot[]): string {
    const analyticsData = {
      summary: {
        totalSnapshots: metrics.length,
        dateRange: {
          start: metrics[0]?.timestamp,
          end: metrics[metrics.length - 1]?.timestamp,
        },
        averages: this.calculateAverages(metrics),
      },
      timeSeries: metrics.map(m => ({
        t: m.timestamp.getTime(),
        load: m.metrics.totalLoad,
        stress: m.metrics.stressLevel,
        burnout: m.metrics.burnoutRisk,
      })),
      categories: this.aggregateCategoryData(metrics),
      stressAnalysis: this.analyzeStressPatterns(metrics),
    };

    return JSON.stringify(analyticsData);
  }

  // Helper methods

  private async getCurrentUserId(): Promise<string> {
    // In production, get from auth context
    return 'current-user-id';
  }

  private calculateCurrentLoad(): number {
    // Implementation using mentalLoadService
    const score = calculateDailyScore(
      this.buffer.entries,
      this.buffer.tasks,
      this.buffer.events,
      new Date()
    );
    return score.score;
  }

  private calculateAverageStressLevel(): StressLevel | null {
    const stressLevels = this.buffer.entries
      .filter(e => e.stressLevel)
      .map(e => e.stressLevel!);

    if (stressLevels.length === 0) return null;

    const avg = stressLevels.reduce((sum, level) => sum + level, 0) / stressLevels.length;
    return Math.round(avg) as StressLevel;
  }

  private calculateCategoryBreakdown(): Map<MentalLoadCategory, number> {
    const breakdown = new Map<MentalLoadCategory, number>();

    this.buffer.entries.forEach(entry => {
      const current = breakdown.get(entry.category) || 0;
      breakdown.set(entry.category, current + 1);
    });

    return breakdown;
  }

  private findPeakLoadTime(): Date | null {
    if (this.buffer.entries.length === 0) return null;

    const hourlyLoad = new Map<number, number>();

    this.buffer.entries.forEach(entry => {
      const hour = new Date(entry.timestamp).getHours();
      const current = hourlyLoad.get(hour) || 0;
      hourlyLoad.set(hour, current + 1);
    });

    let maxHour = -1;
    let maxLoad = 0;

    hourlyLoad.forEach((load, hour) => {
      if (load > maxLoad) {
        maxLoad = load;
        maxHour = hour;
      }
    });

    if (maxHour === -1) return null;

    const peakTime = new Date();
    peakTime.setHours(maxHour, 0, 0, 0);
    return peakTime;
  }

  private calculateCollaborationScore(): number {
    const totalTasks = this.buffer.tasks.length;
    if (totalTasks === 0) return 100;

    const delegatedTasks = this.buffer.tasks.filter(t => t.delegatedTo !== t.delegatedBy);
    const sharedEvents = this.buffer.events.filter(e => e.attendees.length > 1);

    const delegationRate = (delegatedTasks.length / totalTasks) * 50;
    const sharingRate = (sharedEvents.length / Math.max(this.buffer.events.length, 1)) * 50;

    return Math.min(Math.round(delegationRate + sharingRate), 100);
  }

  private calculateBurnoutRisk(): number {
    let risk = 0;

    // Factor 1: Current load (0-40 points)
    const currentLoad = this.calculateCurrentLoad();
    risk += (currentLoad / 100) * 40;

    // Factor 2: Stress level (0-30 points)
    const avgStress = this.calculateAverageStressLevel();
    if (avgStress) {
      risk += (avgStress / 5) * 30;
    }

    // Factor 3: Invisible labor ratio (0-20 points)
    const invisibleRatio = calculateInvisibleLaborPercentage(
      this.buffer.entries,
      this.buffer.tasks,
      this.buffer.events
    );
    risk += (invisibleRatio / 100) * 20;

    // Factor 4: Task overdue rate (0-10 points)
    const overdueTasks = this.buffer.tasks.filter(t =>
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed'
    );
    const overdueRate = overdueTasks.length / Math.max(this.buffer.tasks.length, 1);
    risk += overdueRate * 10;

    return Math.min(Math.round(risk), 100);
  }

  private calculateDelegationEffectiveness(): number {
    const delegatedTasks = this.buffer.tasks.filter(t => t.delegatedTo !== t.delegatedBy);
    if (delegatedTasks.length === 0) return 100;

    const successfulDelegations = delegatedTasks.filter(t =>
      t.status === 'completed' || t.status === 'in_progress'
    );

    return Math.round((successfulDelegations.length / delegatedTasks.length) * 100);
  }

  private async flushBuffer(): Promise<void> {
    if (this.buffer.pendingSnapshots.length === 0) return;

    try {
      // Get existing metrics
      const existingData = await AsyncStorage.getItem(this.STORAGE_KEY);
      const existing = existingData ? JSON.parse(existingData) : [];

      // Append new snapshots
      const updated = [...existing, ...this.buffer.pendingSnapshots];

      // Keep only last 30 days of data
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 30);
      const filtered = updated.filter(s => new Date(s.timestamp) > cutoffDate);

      // Save back
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));

      // Clear buffer
      this.buffer.pendingSnapshots = [];
      this.buffer.lastFlush = new Date();
    } catch (error) {
      console.error('Failed to flush metrics buffer:', error);
    }
  }

  private async getRecentMetrics(timeWindowMs: number): Promise<MetricsSnapshot[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];

      const metrics: MetricsSnapshot[] = JSON.parse(data);
      const cutoff = new Date(Date.now() - timeWindowMs);

      return metrics.filter(m => new Date(m.timestamp) > cutoff);
    } catch (error) {
      console.error('Failed to get recent metrics:', error);
      return [];
    }
  }

  private async getMetricsRange(startDate: Date, endDate: Date): Promise<MetricsSnapshot[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];

      const metrics: MetricsSnapshot[] = JSON.parse(data);

      return metrics.filter(m => {
        const timestamp = new Date(m.timestamp);
        return timestamp >= startDate && timestamp <= endDate;
      });
    } catch (error) {
      console.error('Failed to get metrics range:', error);
      return [];
    }
  }

  private groupMetricsByDay(metrics: MetricsSnapshot[]): MetricsSnapshot[][] {
    const grouped = new Map<string, MetricsSnapshot[]>();

    metrics.forEach(metric => {
      const dateKey = new Date(metric.timestamp).toDateString();
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(metric);
    });

    return Array.from(grouped.values());
  }

  private countSustainedHighLoadOccurrences(metrics: MetricsSnapshot[]): number {
    const dailyMetrics = this.groupMetricsByDay(metrics);
    let occurrences = 0;
    let consecutiveDays = 0;

    dailyMetrics.forEach(dayMetrics => {
      const avgLoad = dayMetrics.reduce((sum, m) => sum + m.metrics.totalLoad, 0) / dayMetrics.length;
      if (avgLoad > this.stressThresholds.sustainedHighLoad.threshold) {
        consecutiveDays++;
        if (consecutiveDays >= this.stressThresholds.sustainedHighLoad.consecutiveDays) {
          occurrences++;
        }
      } else {
        consecutiveDays = 0;
      }
    });

    return occurrences;
  }

  private calculateAverages(metrics: MetricsSnapshot[]): Record<string, number> {
    if (metrics.length === 0) return {};

    const sums = {
      totalLoad: 0,
      invisibleLaborPercentage: 0,
      tasksCompleted: 0,
      tasksDelegated: 0,
      collaborationScore: 0,
      burnoutRisk: 0,
      delegationEffectiveness: 0,
    };

    metrics.forEach(m => {
      sums.totalLoad += m.metrics.totalLoad;
      sums.invisibleLaborPercentage += m.metrics.invisibleLaborPercentage;
      sums.tasksCompleted += m.metrics.tasksCompleted;
      sums.tasksDelegated += m.metrics.tasksDelegated;
      sums.collaborationScore += m.metrics.collaborationScore;
      sums.burnoutRisk += m.metrics.burnoutRisk;
      sums.delegationEffectiveness += m.metrics.delegationEffectiveness;
    });

    const count = metrics.length;
    return Object.fromEntries(
      Object.entries(sums).map(([key, value]) => [key, value / count])
    );
  }

  private aggregateCategoryData(metrics: MetricsSnapshot[]): Record<string, any> {
    const categoryTotals = new Map<string, number>();

    metrics.forEach(m => {
      m.metrics.categoryBreakdown.forEach((count, category) => {
        const current = categoryTotals.get(category) || 0;
        categoryTotals.set(category, current + count);
      });
    });

    return Object.fromEntries(categoryTotals);
  }

  private analyzeStressPatterns(metrics: MetricsSnapshot[]): Record<string, any> {
    const stressPointsByType = new Map<string, number>();
    const stressPointsBySeverity = new Map<string, number>();

    metrics.forEach(m => {
      m.stressPoints.forEach(sp => {
        // By root cause
        const currentByType = stressPointsByType.get(sp.rootCause) || 0;
        stressPointsByType.set(sp.rootCause, currentByType + 1);

        // By severity
        const currentBySeverity = stressPointsBySeverity.get(sp.severity) || 0;
        stressPointsBySeverity.set(sp.severity, currentBySeverity + 1);
      });
    });

    return {
      byType: Object.fromEntries(stressPointsByType),
      bySeverity: Object.fromEntries(stressPointsBySeverity),
      total: metrics.reduce((sum, m) => sum + m.stressPoints.length, 0),
    };
  }

  /**
   * Add mental load entry to buffer
   */
  public addEntry(entry: MentalLoadEntry): void {
    this.buffer.entries.push(entry);
  }

  /**
   * Add task to buffer
   */
  public addTask(task: DelegatedTask): void {
    this.buffer.tasks.push(task);
  }

  /**
   * Add event to buffer
   */
  public addEvent(event: CalendarEvent): void {
    this.buffer.events.push(event);
  }

  /**
   * Clear the buffer
   */
  public clearBuffer(): void {
    this.buffer = {
      entries: [],
      tasks: [],
      events: [],
      lastFlush: new Date(),
      pendingSnapshots: [],
    };
  }
}

export default MetricsCollectionService.getInstance();