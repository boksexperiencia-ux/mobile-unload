/**
 * Mental Load Metrics Aggregation Service
 *
 * Provides daily, weekly, and monthly aggregation of mental load metrics
 * with trend analysis and pattern detection.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  MentalLoadEntry,
  MentalLoadCategory,
  MentalLoadScore,
  WeeklyPattern,
  MonthlyTrend,
  ComparisonData,
} from '../types/mentalLoad';
import type { MetricsSnapshot, StressPointMetric } from './metricsCollectionService';
import { calculateDailyScore } from './mentalLoadService';

/**
 * Aggregation time periods
 */
export enum AggregationPeriod {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
}

/**
 * Daily aggregation data
 */
export interface DailyAggregation {
  date: Date;
  totalLoad: number;
  peakLoadTimes: Date[];
  categoryBreakdown: Map<MentalLoadCategory, {
    load: number;
    percentage: number;
    taskCount: number;
  }>;
  invisibleLaborPercentage: number;
  tasksCompleted: number;
  tasksDelegated: number;
  stressPointsEncountered: number;
  stressPointDetails: StressPointMetric[];
  averageStressLevel: number | null;
  loadVariance: number;
  delegationEffectiveness: number;
  insights: string[];
}

/**
 * Weekly aggregation data
 */
export interface WeeklyAggregation {
  weekStartDate: Date;
  weekEndDate: Date;
  averageLoad: number;
  totalEntries: number;
  dayByDayComparison: DailyComparison[];
  weeklyTrend: 'increasing' | 'stable' | 'decreasing';
  loadVariance: number;
  mostStressfulDays: DayAnalysis[];
  delegationStats: {
    totalDelegated: number;
    successRate: number;
    avgLoadReduction: number;
  };
  categoryDistribution: Map<MentalLoadCategory, number>;
  weekOverWeekChange: ComparisonData;
  insights: string[];
  burnoutRiskTrend: number[];
}

/**
 * Monthly aggregation data
 */
export interface MonthlyAggregation {
  month: number;
  year: number;
  averageLoad: number;
  trend: 'improving' | 'stable' | 'worsening';
  monthOverMonthChange: ComparisonData;
  seasonalPatterns: SeasonalPattern[];
  progressTowardGoals: GoalProgress[];
  longTermImprovements: string[];
  burnoutRiskIndicators: BurnoutIndicator[];
  weeklyBreakdown: WeeklySnapshot[];
  topStressTriggers: StressTrigger[];
  automationOpportunities: AutomationOpportunity[];
  achievements: Achievement[];
}

/**
 * Daily comparison within a week
 */
interface DailyComparison {
  day: string; // Day name
  date: Date;
  load: number;
  comparedToAverage: number; // Percentage difference from weekly average
  stressPoints: number;
  highlights: string[];
}

/**
 * Day analysis for stress patterns
 */
interface DayAnalysis {
  date: Date;
  load: number;
  primaryStressors: string[];
  peakHours: number[];
  recommendations: string[];
}

/**
 * Seasonal pattern detection
 */
interface SeasonalPattern {
  pattern: string;
  frequency: number;
  impact: 'positive' | 'negative' | 'neutral';
  description: string;
}

/**
 * Goal progress tracking
 */
interface GoalProgress {
  goal: string;
  target: number;
  current: number;
  percentageComplete: number;
  projectedCompletion: Date | null;
  status: 'on_track' | 'at_risk' | 'behind' | 'completed';
}

/**
 * Burnout risk indicators
 */
interface BurnoutIndicator {
  indicator: string;
  severity: 'low' | 'medium' | 'high';
  trend: 'improving' | 'stable' | 'worsening';
  recommendation: string;
}

/**
 * Weekly snapshot for monthly view
 */
interface WeeklySnapshot {
  weekNumber: number;
  averageLoad: number;
  highlights: string[];
  challenges: string[];
}

/**
 * Stress trigger analysis
 */
interface StressTrigger {
  trigger: string;
  frequency: number;
  averageImpact: number;
  suggestedMitigation: string;
}

/**
 * Automation opportunity
 */
interface AutomationOpportunity {
  task: string;
  category: MentalLoadCategory;
  frequency: number;
  potentialTimeSaving: number; // minutes per week
  implementationDifficulty: 'easy' | 'medium' | 'hard';
  tools: string[];
}

/**
 * Achievement tracking
 */
interface Achievement {
  title: string;
  description: string;
  dateEarned: Date;
  category: 'delegation' | 'reduction' | 'consistency' | 'improvement';
  icon: string;
}

class MetricsAggregationService {
  private static instance: MetricsAggregationService;
  private readonly STORAGE_KEY_PREFIX = '@mentalLoad:aggregation';

  private constructor() {}

  public static getInstance(): MetricsAggregationService {
    if (!MetricsAggregationService.instance) {
      MetricsAggregationService.instance = new MetricsAggregationService();
    }
    return MetricsAggregationService.instance;
  }

  /**
   * Perform daily aggregation
   */
  public async aggregateDaily(date: Date): Promise<DailyAggregation> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const snapshots = await this.getSnapshotsInRange(startOfDay, endOfDay);

    // Calculate aggregated metrics
    const totalLoad = this.calculateAverageMetric(snapshots, 'totalLoad');
    const peakLoadTimes = this.findPeakLoadTimes(snapshots);
    const categoryBreakdown = this.aggregateCategoryBreakdown(snapshots);
    const invisibleLaborPercentage = this.calculateAverageMetric(snapshots, 'invisibleLaborPercentage');
    const tasksCompleted = this.sumMetric(snapshots, 'tasksCompleted');
    const tasksDelegated = this.sumMetric(snapshots, 'tasksDelegated');
    const stressPoints = this.aggregateStressPoints(snapshots);
    const averageStressLevel = this.calculateAverageStressLevel(snapshots);
    const loadVariance = this.calculateVariance(snapshots, 'totalLoad');
    const delegationEffectiveness = this.calculateAverageMetric(snapshots, 'delegationEffectiveness');

    // Generate insights
    const insights = this.generateDailyInsights({
      totalLoad,
      peakLoadTimes,
      categoryBreakdown,
      invisibleLaborPercentage,
      stressPointsCount: stressPoints.length,
      loadVariance,
    });

    const aggregation: DailyAggregation = {
      date,
      totalLoad,
      peakLoadTimes,
      categoryBreakdown,
      invisibleLaborPercentage,
      tasksCompleted,
      tasksDelegated,
      stressPointsEncountered: stressPoints.length,
      stressPointDetails: stressPoints,
      averageStressLevel,
      loadVariance,
      delegationEffectiveness,
      insights,
    };

    // Store aggregation
    await this.storeAggregation('daily', date, aggregation);

    return aggregation;
  }

  /**
   * Perform weekly aggregation
   */
  public async aggregateWeekly(weekStartDate: Date): Promise<WeeklyAggregation> {
    const weekEndDate = new Date(weekStartDate);
    weekEndDate.setDate(weekEndDate.getDate() + 6);

    const snapshots = await this.getSnapshotsInRange(weekStartDate, weekEndDate);
    const dailyAggregations = await this.getDailyAggregationsForWeek(weekStartDate);

    // Calculate weekly metrics
    const averageLoad = this.calculateAverageMetric(snapshots, 'totalLoad');
    const totalEntries = snapshots.length;
    const dayByDayComparison = this.createDayByDayComparison(dailyAggregations, averageLoad);
    const weeklyTrend = this.detectWeeklyTrend(dailyAggregations);
    const loadVariance = this.calculateLoadVariance(dailyAggregations);
    const mostStressfulDays = this.identifyMostStressfulDays(dailyAggregations);
    const delegationStats = this.calculateWeeklyDelegationStats(snapshots);
    const categoryDistribution = this.aggregateCategoryDistribution(snapshots);

    // Compare with previous week
    const previousWeekStart = new Date(weekStartDate);
    previousWeekStart.setDate(previousWeekStart.getDate() - 7);
    const previousWeekAgg = await this.getWeeklyAggregation(previousWeekStart);
    const weekOverWeekChange = this.createComparison(averageLoad, previousWeekAgg?.averageLoad || averageLoad);

    // Track burnout risk trend
    const burnoutRiskTrend = snapshots
      .map(s => s.metrics.burnoutRisk)
      .filter(risk => risk !== undefined);

    // Generate insights
    const insights = this.generateWeeklyInsights({
      averageLoad,
      trend: weeklyTrend,
      loadVariance,
      mostStressfulDays,
      delegationStats,
      weekOverWeekChange,
    });

    const aggregation: WeeklyAggregation = {
      weekStartDate,
      weekEndDate,
      averageLoad,
      totalEntries,
      dayByDayComparison,
      weeklyTrend,
      loadVariance,
      mostStressfulDays,
      delegationStats,
      categoryDistribution,
      weekOverWeekChange,
      insights,
      burnoutRiskTrend,
    };

    // Store aggregation
    await this.storeAggregation('weekly', weekStartDate, aggregation);

    return aggregation;
  }

  /**
   * Perform monthly aggregation
   */
  public async aggregateMonthly(month: number, year: number): Promise<MonthlyAggregation> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const snapshots = await this.getSnapshotsInRange(startDate, endDate);
    const weeklyAggregations = await this.getWeeklyAggregationsForMonth(month, year);

    // Calculate monthly metrics
    const averageLoad = this.calculateAverageMetric(snapshots, 'totalLoad');
    const trend = this.detectMonthlyTrend(weeklyAggregations);

    // Compare with previous month
    const previousMonth = month === 1 ? 12 : month - 1;
    const previousYear = month === 1 ? year - 1 : year;
    const previousMonthAgg = await this.getMonthlyAggregation(previousMonth, previousYear);
    const monthOverMonthChange = this.createComparison(averageLoad, previousMonthAgg?.averageLoad || averageLoad);

    // Detect patterns and improvements
    const seasonalPatterns = this.detectSeasonalPatterns(snapshots, month);
    const progressTowardGoals = await this.calculateGoalProgress(snapshots);
    const longTermImprovements = this.identifyLongTermImprovements(snapshots, previousMonthAgg);
    const burnoutRiskIndicators = this.analyzeBurnoutRisk(snapshots);
    const weeklyBreakdown = this.createWeeklyBreakdown(weeklyAggregations);
    const topStressTriggers = this.identifyTopStressTriggers(snapshots);
    const automationOpportunities = this.findAutomationOpportunities(snapshots);
    const achievements = await this.checkAchievements(snapshots, month, year);

    const aggregation: MonthlyAggregation = {
      month,
      year,
      averageLoad,
      trend,
      monthOverMonthChange,
      seasonalPatterns,
      progressTowardGoals,
      longTermImprovements,
      burnoutRiskIndicators,
      weeklyBreakdown,
      topStressTriggers,
      automationOpportunities,
      achievements,
    };

    // Store aggregation
    await this.storeAggregation('monthly', startDate, aggregation);

    return aggregation;
  }

  // Private helper methods

  private async getSnapshotsInRange(startDate: Date, endDate: Date): Promise<MetricsSnapshot[]> {
    try {
      const key = '@mentalLoad:metrics';
      const data = await AsyncStorage.getItem(key);
      if (!data) return [];

      const allSnapshots: MetricsSnapshot[] = JSON.parse(data);

      return allSnapshots.filter(s => {
        const timestamp = new Date(s.timestamp);
        return timestamp >= startDate && timestamp <= endDate;
      });
    } catch (error) {
      console.error('Failed to get snapshots:', error);
      return [];
    }
  }

  private calculateAverageMetric(snapshots: MetricsSnapshot[], metric: string): number {
    if (snapshots.length === 0) return 0;

    const sum = snapshots.reduce((total, snapshot) => {
      const value = this.getNestedValue(snapshot.metrics, metric);
      return total + (typeof value === 'number' ? value : 0);
    }, 0);

    return sum / snapshots.length;
  }

  private sumMetric(snapshots: MetricsSnapshot[], metric: string): number {
    return snapshots.reduce((total, snapshot) => {
      const value = this.getNestedValue(snapshot.metrics, metric);
      return total + (typeof value === 'number' ? value : 0);
    }, 0);
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private calculateVariance(snapshots: MetricsSnapshot[], metric: string): number {
    if (snapshots.length === 0) return 0;

    const values = snapshots.map(s => {
      const value = this.getNestedValue(s.metrics, metric);
      return typeof value === 'number' ? value : 0;
    });

    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDifferences = values.map(val => Math.pow(val - mean, 2));
    const variance = squaredDifferences.reduce((sum, val) => sum + val, 0) / values.length;

    return variance;
  }

  private findPeakLoadTimes(snapshots: MetricsSnapshot[]): Date[] {
    const peakTimes: Date[] = [];
    const threshold = this.calculateAverageMetric(snapshots, 'totalLoad') * 1.5;

    snapshots.forEach(snapshot => {
      if (snapshot.metrics.totalLoad > threshold && snapshot.metrics.peakLoadTime) {
        peakTimes.push(snapshot.metrics.peakLoadTime);
      }
    });

    return peakTimes;
  }

  private aggregateCategoryBreakdown(snapshots: MetricsSnapshot[]): Map<MentalLoadCategory, any> {
    const aggregated = new Map<MentalLoadCategory, {
      load: number;
      percentage: number;
      taskCount: number;
    }>();

    const categoryTotals = new Map<MentalLoadCategory, number>();
    let totalLoad = 0;

    snapshots.forEach(snapshot => {
      snapshot.metrics.categoryBreakdown.forEach((count, category) => {
        const current = categoryTotals.get(category) || 0;
        categoryTotals.set(category, current + count);
        totalLoad += count;
      });
    });

    categoryTotals.forEach((count, category) => {
      aggregated.set(category, {
        load: count,
        percentage: totalLoad > 0 ? (count / totalLoad) * 100 : 0,
        taskCount: count,
      });
    });

    return aggregated;
  }

  private aggregateStressPoints(snapshots: MetricsSnapshot[]): StressPointMetric[] {
    const allStressPoints: StressPointMetric[] = [];

    snapshots.forEach(snapshot => {
      allStressPoints.push(...snapshot.stressPoints);
    });

    // Remove duplicates based on ID
    const uniqueStressPoints = Array.from(
      new Map(allStressPoints.map(sp => [sp.id, sp])).values()
    );

    return uniqueStressPoints;
  }

  private calculateAverageStressLevel(snapshots: MetricsSnapshot[]): number | null {
    const stressLevels = snapshots
      .map(s => s.metrics.stressLevel)
      .filter(level => level !== null) as number[];

    if (stressLevels.length === 0) return null;

    const sum = stressLevels.reduce((total, level) => total + level, 0);
    return sum / stressLevels.length;
  }

  private generateDailyInsights(data: any): string[] {
    const insights: string[] = [];

    if (data.totalLoad > 75) {
      insights.push('High mental load detected - consider delegating tasks');
    }

    if (data.invisibleLaborPercentage > 60) {
      insights.push(`${Math.round(data.invisibleLaborPercentage)}% of your work is invisible labor`);
    }

    if (data.stressPointsCount > 3) {
      insights.push(`${data.stressPointsCount} stress points encountered today`);
    }

    if (data.loadVariance > 500) {
      insights.push('Load fluctuated significantly throughout the day');
    }

    // Category-specific insights
    data.categoryBreakdown.forEach((details: any, category: string) => {
      if (details.percentage > 40) {
        insights.push(`${category} dominated today's mental load at ${Math.round(details.percentage)}%`);
      }
    });

    return insights;
  }

  private async getDailyAggregationsForWeek(weekStartDate: Date): Promise<DailyAggregation[]> {
    const aggregations: DailyAggregation[] = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStartDate);
      date.setDate(date.getDate() + i);

      const key = this.getAggregationKey('daily', date);
      const data = await AsyncStorage.getItem(key);

      if (data) {
        aggregations.push(JSON.parse(data));
      } else {
        // If no stored aggregation, create one on the fly
        const aggregation = await this.aggregateDaily(date);
        aggregations.push(aggregation);
      }
    }

    return aggregations;
  }

  private createDayByDayComparison(
    dailyAggregations: DailyAggregation[],
    weeklyAverage: number
  ): DailyComparison[] {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    return dailyAggregations.map(agg => {
      const dayOfWeek = new Date(agg.date).getDay();
      const comparedToAverage = weeklyAverage > 0
        ? ((agg.totalLoad - weeklyAverage) / weeklyAverage) * 100
        : 0;

      const highlights: string[] = [];
      if (agg.totalLoad > weeklyAverage * 1.2) {
        highlights.push('Above average load');
      }
      if (agg.delegationEffectiveness > 80) {
        highlights.push('Effective delegation');
      }
      if (agg.stressPointsEncountered === 0) {
        highlights.push('No stress points');
      }

      return {
        day: dayNames[dayOfWeek],
        date: agg.date,
        load: agg.totalLoad,
        comparedToAverage,
        stressPoints: agg.stressPointsEncountered,
        highlights,
      };
    });
  }

  private detectWeeklyTrend(dailyAggregations: DailyAggregation[]): 'increasing' | 'stable' | 'decreasing' {
    if (dailyAggregations.length < 3) return 'stable';

    const loads = dailyAggregations.map(agg => agg.totalLoad);
    const firstHalf = loads.slice(0, Math.floor(loads.length / 2));
    const secondHalf = loads.slice(Math.floor(loads.length / 2));

    const firstHalfAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    const percentageChange = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

    if (percentageChange > 10) return 'increasing';
    if (percentageChange < -10) return 'decreasing';
    return 'stable';
  }

  private calculateLoadVariance(dailyAggregations: DailyAggregation[]): number {
    if (dailyAggregations.length === 0) return 0;

    const loads = dailyAggregations.map(agg => agg.totalLoad);
    const mean = loads.reduce((sum, val) => sum + val, 0) / loads.length;
    const squaredDifferences = loads.map(val => Math.pow(val - mean, 2));

    return squaredDifferences.reduce((sum, val) => sum + val, 0) / loads.length;
  }

  private identifyMostStressfulDays(dailyAggregations: DailyAggregation[]): DayAnalysis[] {
    // Sort by total load and take top 3
    const sorted = [...dailyAggregations].sort((a, b) => b.totalLoad - a.totalLoad);
    const top3 = sorted.slice(0, 3);

    return top3.map(agg => {
      const primaryStressors = agg.stressPointDetails
        .map(sp => sp.rootCause)
        .filter((value, index, self) => self.indexOf(value) === index);

      const peakHours = agg.peakLoadTimes.map(time => new Date(time).getHours());

      const recommendations: string[] = [];
      if (agg.invisibleLaborPercentage > 60) {
        recommendations.push('Make invisible work visible');
      }
      if (agg.delegationEffectiveness < 50) {
        recommendations.push('Improve delegation process');
      }
      if (agg.stressPointsEncountered > 3) {
        recommendations.push('Address recurring stress triggers');
      }

      return {
        date: agg.date,
        load: agg.totalLoad,
        primaryStressors,
        peakHours,
        recommendations,
      };
    });
  }

  private calculateWeeklyDelegationStats(snapshots: MetricsSnapshot[]): any {
    const totalDelegated = this.sumMetric(snapshots, 'tasksDelegated');
    const avgEffectiveness = this.calculateAverageMetric(snapshots, 'delegationEffectiveness');

    // Calculate load reduction from delegation
    const withDelegation = this.calculateAverageMetric(snapshots, 'totalLoad');
    const estimatedWithoutDelegation = withDelegation * 1.3; // Estimate 30% increase without delegation
    const avgLoadReduction = ((estimatedWithoutDelegation - withDelegation) / estimatedWithoutDelegation) * 100;

    return {
      totalDelegated,
      successRate: avgEffectiveness,
      avgLoadReduction: Math.round(avgLoadReduction),
    };
  }

  private aggregateCategoryDistribution(snapshots: MetricsSnapshot[]): Map<MentalLoadCategory, number> {
    const distribution = new Map<MentalLoadCategory, number>();

    snapshots.forEach(snapshot => {
      snapshot.metrics.categoryBreakdown.forEach((count, category) => {
        const current = distribution.get(category) || 0;
        distribution.set(category, current + count);
      });
    });

    return distribution;
  }

  private createComparison(current: number, previous: number): ComparisonData {
    const change = current - previous;
    const changePercent = previous > 0 ? (change / previous) * 100 : 0;

    let trend: 'improving' | 'stable' | 'worsening';
    if (changePercent < -10) trend = 'improving';
    else if (changePercent > 10) trend = 'worsening';
    else trend = 'stable';

    let interpretation: string;
    if (trend === 'improving') {
      interpretation = `Mental load decreased by ${Math.abs(Math.round(changePercent))}%`;
    } else if (trend === 'worsening') {
      interpretation = `Mental load increased by ${Math.round(changePercent)}%`;
    } else {
      interpretation = 'Mental load remained stable';
    }

    return {
      current,
      previous,
      change,
      changePercent,
      trend,
      interpretation,
    };
  }

  private generateWeeklyInsights(data: any): string[] {
    const insights: string[] = [];

    // Trend insight
    if (data.trend === 'increasing') {
      insights.push('Mental load increased throughout the week');
    } else if (data.trend === 'decreasing') {
      insights.push('Successfully reduced mental load this week');
    }

    // Variance insight
    if (data.loadVariance > 200) {
      insights.push('Inconsistent load levels - consider better distribution');
    }

    // Delegation insight
    if (data.delegationStats.successRate > 80) {
      insights.push(`Delegation success rate: ${Math.round(data.delegationStats.successRate)}%`);
    }

    // Comparison insight
    if (data.weekOverWeekChange.trend === 'improving') {
      insights.push(data.weekOverWeekChange.interpretation);
    }

    // Stress day insight
    if (data.mostStressfulDays.length > 0) {
      const worstDay = data.mostStressfulDays[0];
      insights.push(`Most stressful: ${new Date(worstDay.date).toLocaleDateString()}`);
    }

    return insights;
  }

  private async getWeeklyAggregation(weekStartDate: Date): Promise<WeeklyAggregation | null> {
    const key = this.getAggregationKey('weekly', weekStartDate);
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  private async getWeeklyAggregationsForMonth(month: number, year: number): Promise<WeeklyAggregation[]> {
    const aggregations: WeeklyAggregation[] = [];
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const currentWeekStart = new Date(startDate);
    currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay()); // Start on Sunday

    while (currentWeekStart <= endDate) {
      const key = this.getAggregationKey('weekly', currentWeekStart);
      const data = await AsyncStorage.getItem(key);

      if (data) {
        aggregations.push(JSON.parse(data));
      }

      currentWeekStart.setDate(currentWeekStart.getDate() + 7);
    }

    return aggregations;
  }

  private detectMonthlyTrend(weeklyAggregations: WeeklyAggregation[]): 'improving' | 'stable' | 'worsening' {
    if (weeklyAggregations.length < 2) return 'stable';

    const loads = weeklyAggregations.map(agg => agg.averageLoad);
    const firstHalf = loads.slice(0, Math.floor(loads.length / 2));
    const secondHalf = loads.slice(Math.floor(loads.length / 2));

    const firstHalfAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondHalfAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;

    const percentageChange = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;

    if (percentageChange > 10) return 'worsening';
    if (percentageChange < -10) return 'improving';
    return 'stable';
  }

  private async getMonthlyAggregation(month: number, year: number): Promise<MonthlyAggregation | null> {
    const date = new Date(year, month - 1, 1);
    const key = this.getAggregationKey('monthly', date);
    const data = await AsyncStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  }

  private detectSeasonalPatterns(snapshots: MetricsSnapshot[], month: number): SeasonalPattern[] {
    const patterns: SeasonalPattern[] = [];

    // Check for end-of-month patterns
    const endOfMonthSnapshots = snapshots.filter(s => {
      const date = new Date(s.timestamp);
      return date.getDate() > 25;
    });

    if (endOfMonthSnapshots.length > 0) {
      const endOfMonthAvg = this.calculateAverageMetric(endOfMonthSnapshots, 'totalLoad');
      const overallAvg = this.calculateAverageMetric(snapshots, 'totalLoad');

      if (endOfMonthAvg > overallAvg * 1.2) {
        patterns.push({
          pattern: 'End-of-month surge',
          frequency: endOfMonthSnapshots.length,
          impact: 'negative',
          description: 'Mental load increases significantly at month end',
        });
      }
    }

    // Check for day-of-week patterns
    const dayPatterns = this.analyzeDayOfWeekPatterns(snapshots);
    patterns.push(...dayPatterns);

    return patterns;
  }

  private analyzeDayOfWeekPatterns(snapshots: MetricsSnapshot[]): SeasonalPattern[] {
    const patterns: SeasonalPattern[] = [];
    const dayData = new Map<number, number[]>();

    snapshots.forEach(snapshot => {
      const dayOfWeek = new Date(snapshot.timestamp).getDay();
      if (!dayData.has(dayOfWeek)) {
        dayData.set(dayOfWeek, []);
      }
      dayData.get(dayOfWeek)!.push(snapshot.metrics.totalLoad);
    });

    const overallAvg = this.calculateAverageMetric(snapshots, 'totalLoad');

    dayData.forEach((loads, day) => {
      const dayAvg = loads.reduce((sum, val) => sum + val, 0) / loads.length;
      const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day];

      if (dayAvg > overallAvg * 1.3) {
        patterns.push({
          pattern: `${dayName} overload`,
          frequency: loads.length,
          impact: 'negative',
          description: `${dayName}s consistently show higher mental load`,
        });
      } else if (dayAvg < overallAvg * 0.7) {
        patterns.push({
          pattern: `${dayName} recovery`,
          frequency: loads.length,
          impact: 'positive',
          description: `${dayName}s provide mental load relief`,
        });
      }
    });

    return patterns;
  }

  private async calculateGoalProgress(snapshots: MetricsSnapshot[]): Promise<GoalProgress[]> {
    // This would typically fetch user-defined goals from storage
    // For now, using default goals
    const goals: GoalProgress[] = [
      {
        goal: 'Reduce average mental load',
        target: 60,
        current: this.calculateAverageMetric(snapshots, 'totalLoad'),
        percentageComplete: 0,
        projectedCompletion: null,
        status: 'on_track',
      },
      {
        goal: 'Increase delegation rate',
        target: 30,
        current: this.calculateDelegationRate(snapshots),
        percentageComplete: 0,
        projectedCompletion: null,
        status: 'on_track',
      },
      {
        goal: 'Reduce invisible labor',
        target: 40,
        current: this.calculateAverageMetric(snapshots, 'invisibleLaborPercentage'),
        percentageComplete: 0,
        projectedCompletion: null,
        status: 'on_track',
      },
    ];

    // Calculate progress for each goal
    goals.forEach(goal => {
      if (goal.target > goal.current) {
        // Goal is to reduce (lower is better)
        goal.percentageComplete = Math.max(0, (1 - (goal.current / goal.target)) * 100);
      } else {
        // Goal is to increase (higher is better)
        goal.percentageComplete = Math.min(100, (goal.current / goal.target) * 100);
      }

      // Determine status
      if (goal.percentageComplete >= 100) {
        goal.status = 'completed';
      } else if (goal.percentageComplete >= 70) {
        goal.status = 'on_track';
      } else if (goal.percentageComplete >= 40) {
        goal.status = 'at_risk';
      } else {
        goal.status = 'behind';
      }

      // Project completion (simplified)
      if (goal.status === 'on_track' && goal.percentageComplete < 100) {
        const daysToComplete = Math.ceil((100 - goal.percentageComplete) / 2); // 2% per day estimate
        goal.projectedCompletion = new Date();
        goal.projectedCompletion.setDate(goal.projectedCompletion.getDate() + daysToComplete);
      }
    });

    return goals;
  }

  private calculateDelegationRate(snapshots: MetricsSnapshot[]): number {
    const totalTasks = this.sumMetric(snapshots, 'tasksCompleted');
    const delegatedTasks = this.sumMetric(snapshots, 'tasksDelegated');

    return totalTasks > 0 ? (delegatedTasks / totalTasks) * 100 : 0;
  }

  private identifyLongTermImprovements(
    currentSnapshots: MetricsSnapshot[],
    previousMonth: MonthlyAggregation | null
  ): string[] {
    const improvements: string[] = [];

    const currentAvgLoad = this.calculateAverageMetric(currentSnapshots, 'totalLoad');
    const currentBurnoutRisk = this.calculateAverageMetric(currentSnapshots, 'burnoutRisk');
    const currentDelegation = this.calculateAverageMetric(currentSnapshots, 'delegationEffectiveness');

    if (previousMonth) {
      if (currentAvgLoad < previousMonth.averageLoad * 0.9) {
        improvements.push('Reduced average mental load by 10% or more');
      }

      if (currentBurnoutRisk < 30) {
        improvements.push('Maintained low burnout risk');
      }
    }

    if (currentDelegation > 80) {
      improvements.push('Achieved high delegation effectiveness');
    }

    // Check for consistency improvements
    const variance = this.calculateVariance(currentSnapshots, 'totalLoad');
    if (variance < 100) {
      improvements.push('Improved load consistency');
    }

    return improvements;
  }

  private analyzeBurnoutRisk(snapshots: MetricsSnapshot[]): BurnoutIndicator[] {
    const indicators: BurnoutIndicator[] = [];

    const avgBurnoutRisk = this.calculateAverageMetric(snapshots, 'burnoutRisk');
    const burnoutTrend = this.detectBurnoutTrend(snapshots);

    // Overall burnout risk
    indicators.push({
      indicator: 'Overall burnout risk',
      severity: avgBurnoutRisk > 70 ? 'high' : avgBurnoutRisk > 40 ? 'medium' : 'low',
      trend: burnoutTrend,
      recommendation: avgBurnoutRisk > 70
        ? 'Immediate intervention needed - consider professional support'
        : avgBurnoutRisk > 40
        ? 'Monitor closely and implement stress reduction strategies'
        : 'Maintain current practices',
    });

    // Sustained high load indicator
    const highLoadDays = snapshots.filter(s => s.metrics.totalLoad > 75).length;
    if (highLoadDays > snapshots.length * 0.5) {
      indicators.push({
        indicator: 'Sustained high load',
        severity: 'high',
        trend: 'worsening',
        recommendation: 'Redistribute tasks and schedule regular breaks',
      });
    }

    // Invisible labor indicator
    const avgInvisibleLabor = this.calculateAverageMetric(snapshots, 'invisibleLaborPercentage');
    if (avgInvisibleLabor > 60) {
      indicators.push({
        indicator: 'High invisible labor',
        severity: avgInvisibleLabor > 75 ? 'high' : 'medium',
        trend: 'stable',
        recommendation: 'Make invisible work visible and share responsibilities',
      });
    }

    return indicators;
  }

  private detectBurnoutTrend(snapshots: MetricsSnapshot[]): 'improving' | 'stable' | 'worsening' {
    if (snapshots.length < 7) return 'stable';

    const firstWeek = snapshots.slice(0, 7);
    const lastWeek = snapshots.slice(-7);

    const firstWeekAvg = this.calculateAverageMetric(firstWeek, 'burnoutRisk');
    const lastWeekAvg = this.calculateAverageMetric(lastWeek, 'burnoutRisk');

    const change = lastWeekAvg - firstWeekAvg;

    if (change > 10) return 'worsening';
    if (change < -10) return 'improving';
    return 'stable';
  }

  private createWeeklyBreakdown(weeklyAggregations: WeeklyAggregation[]): WeeklySnapshot[] {
    return weeklyAggregations.map((agg, index) => ({
      weekNumber: index + 1,
      averageLoad: agg.averageLoad,
      highlights: agg.insights.slice(0, 2),
      challenges: agg.mostStressfulDays.slice(0, 2).map(day =>
        `High load on ${new Date(day.date).toLocaleDateString()}`
      ),
    }));
  }

  private identifyTopStressTriggers(snapshots: MetricsSnapshot[]): StressTrigger[] {
    const triggerCounts = new Map<string, { count: number; totalImpact: number }>();

    snapshots.forEach(snapshot => {
      snapshot.stressPoints.forEach(sp => {
        const current = triggerCounts.get(sp.rootCause) || { count: 0, totalImpact: 0 };
        const impact = sp.severity === 'critical' ? 4 : sp.severity === 'high' ? 3 : sp.severity === 'medium' ? 2 : 1;

        triggerCounts.set(sp.rootCause, {
          count: current.count + 1,
          totalImpact: current.totalImpact + impact,
        });
      });
    });

    const triggers: StressTrigger[] = [];

    triggerCounts.forEach((data, trigger) => {
      triggers.push({
        trigger,
        frequency: data.count,
        averageImpact: data.totalImpact / data.count,
        suggestedMitigation: this.getMitigationForTrigger(trigger),
      });
    });

    // Sort by frequency and return top 5
    return triggers.sort((a, b) => b.frequency - a.frequency).slice(0, 5);
  }

  private getMitigationForTrigger(trigger: string): string {
    const mitigations: Record<string, string> = {
      'overlapping_tasks': 'Improve scheduling and time blocking',
      'load_spike': 'Implement gradual task distribution',
      'sustained_high_load': 'Schedule regular recovery periods',
      'category_overload': 'Focus on automation and delegation',
      'time_conflicts': 'Use better calendar management',
      'invisible_labor_accumulation': 'Create visibility systems',
      'delegation_failure': 'Improve delegation training and communication',
    };

    return mitigations[trigger] || 'Review and optimize process';
  }

  private findAutomationOpportunities(snapshots: MetricsSnapshot[]): AutomationOpportunity[] {
    const opportunities: AutomationOpportunity[] = [];

    // Analyze category frequencies
    const categoryFrequencies = new Map<MentalLoadCategory, number>();

    snapshots.forEach(snapshot => {
      snapshot.metrics.categoryBreakdown.forEach((count, category) => {
        const current = categoryFrequencies.get(category) || 0;
        categoryFrequencies.set(category, current + count);
      });
    });

    // Identify high-frequency categories
    categoryFrequencies.forEach((frequency, category) => {
      if (frequency > snapshots.length * 2) { // More than 2 tasks per snapshot average
        opportunities.push(this.createAutomationOpportunity(category, frequency));
      }
    });

    return opportunities.sort((a, b) => b.potentialTimeSaving - a.potentialTimeSaving).slice(0, 5);
  }

  private createAutomationOpportunity(
    category: MentalLoadCategory,
    frequency: number
  ): AutomationOpportunity {
    const opportunityMap: Record<string, AutomationOpportunity> = {
      'administrative': {
        task: 'Administrative tasks',
        category: 'administrative' as MentalLoadCategory,
        frequency,
        potentialTimeSaving: frequency * 15,
        implementationDifficulty: 'easy',
        tools: ['Calendly', 'Zapier', 'IFTTT'],
      },
      'planning': {
        task: 'Planning and scheduling',
        category: 'planning' as MentalLoadCategory,
        frequency,
        potentialTimeSaving: frequency * 20,
        implementationDifficulty: 'medium',
        tools: ['Google Calendar', 'Trello', 'Notion'],
      },
      'monitoring': {
        task: 'Monitoring and tracking',
        category: 'monitoring' as MentalLoadCategory,
        frequency,
        potentialTimeSaving: frequency * 10,
        implementationDifficulty: 'easy',
        tools: ['Dashboards', 'Alerts', 'Reports'],
      },
    };

    return opportunityMap[category] || {
      task: `${category} tasks`,
      category,
      frequency,
      potentialTimeSaving: frequency * 10,
      implementationDifficulty: 'medium',
      tools: ['Research automation tools'],
    };
  }

  private async checkAchievements(
    snapshots: MetricsSnapshot[],
    month: number,
    year: number
  ): Promise<Achievement[]> {
    const achievements: Achievement[] = [];

    const avgLoad = this.calculateAverageMetric(snapshots, 'totalLoad');
    const delegationRate = this.calculateDelegationRate(snapshots);

    // Check for low load achievement
    if (avgLoad < 50) {
      achievements.push({
        title: 'Load Master',
        description: 'Maintained low mental load throughout the month',
        dateEarned: new Date(year, month - 1, 28),
        category: 'reduction',
        icon: 'trophy',
      });
    }

    // Check for delegation achievement
    if (delegationRate > 40) {
      achievements.push({
        title: 'Delegation Expert',
        description: 'Successfully delegated 40% or more of tasks',
        dateEarned: new Date(year, month - 1, 28),
        category: 'delegation',
        icon: 'handshake',
      });
    }

    // Check for consistency achievement
    const variance = this.calculateVariance(snapshots, 'totalLoad');
    if (variance < 100) {
      achievements.push({
        title: 'Steady State',
        description: 'Maintained consistent mental load levels',
        dateEarned: new Date(year, month - 1, 28),
        category: 'consistency',
        icon: 'balance',
      });
    }

    return achievements;
  }

  private async storeAggregation(
    type: string,
    date: Date,
    data: DailyAggregation | WeeklyAggregation | MonthlyAggregation
  ): Promise<void> {
    const key = this.getAggregationKey(type, date);
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to store ${type} aggregation:`, error);
    }
  }

  private getAggregationKey(type: string, date: Date): string {
    const dateStr = date.toISOString().split('T')[0];
    return `${this.STORAGE_KEY_PREFIX}:${type}:${dateStr}`;
  }
}

export default MetricsAggregationService.getInstance();