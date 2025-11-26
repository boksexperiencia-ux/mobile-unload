/**
 * Mental Load Service Layer
 *
 * Comprehensive service for calculating, analyzing, and managing mental load
 * across tasks, calendar events, and family responsibilities.
 */

import type {
  MentalLoadEntry,
  MentalLoadCategory,
  MentalLoadScore,
  CategoryBreakdown,
  StressLevel,
  DailyInsight,
  Recommendation,
  PredictiveAlert,
  WeeklyPattern,
  TimePattern,
} from '../types/mentalLoad';
import type { DelegatedTask } from '@/features/delegation/types';
import type { CalendarEvent, MentalLoadMetrics, LoadIntensity } from '@/features/calendar/types/calendar';
import type { Mission } from '@/features/missions/types';
import type { FamilyMember } from '@/features/family/types/family';

/**
 * Task characteristics that increase mental load
 */
interface TaskCharacteristics {
  priority: 'low' | 'medium' | 'high' | 'urgent';
  complexity: number; // 1-10
  estimatedTime: number; // minutes
  requiresPlanning: boolean;
  requiresCoordination: boolean;
  isRecurring: boolean;
  emotionalWeight: number; // 1-10
  category: string;
  steps?: number;
  deadlineProximity?: number; // hours until deadline
}

/**
 * Invisible labor categories
 */
export enum InvisibleLaborCategory {
  PLANNING = 'planning',
  COORDINATING = 'coordinating',
  REMEMBERING = 'remembering',
  TRACKING = 'tracking',
  EMOTIONAL = 'emotional',
  ANTICIPATING = 'anticipating',
  RESEARCHING = 'researching',
  DECISION_MAKING = 'decision_making',
  HOUSEHOLD_MANAGEMENT = 'household_management',
}

/**
 * Load distribution analysis result
 */
export interface LoadDistribution {
  memberDistribution: Map<string, number>;
  categoryDistribution: Map<string, number>;
  timeDistribution: Map<string, number>; // hourly distribution
  fairnessScore: number; // 0-100
  imbalances: LoadImbalance[];
}

/**
 * Load imbalance detection
 */
export interface LoadImbalance {
  type: 'member' | 'category' | 'time';
  description: string;
  severity: 'low' | 'medium' | 'high';
  affectedParty: string;
  recommendedAction: string;
}

/**
 * Delegation opportunity
 */
export interface DelegationOpportunity {
  taskId: string;
  taskTitle: string;
  currentOwner: string;
  suggestedDelegate: string;
  reason: string;
  estimatedLoadReduction: number; // percentage
  confidence: number; // 0-1
}

/**
 * Mental load prediction
 */
export interface LoadPrediction {
  date: Date;
  predictedScore: number;
  confidence: number;
  factors: string[];
  stressPoints: StressPoint[];
  preventiveActions: string[];
}

/**
 * Stress point in schedule
 */
export interface StressPoint {
  timestamp: Date;
  reason: string;
  intensity: LoadIntensity;
  conflictingItems: string[];
}

// ============= CORE ALGORITHMS =============

/**
 * Calculate the mental load weight for a task based on multiple factors.
 * Returns a normalized score between 0-100.
 */
export function calculateTaskWeight(characteristics: TaskCharacteristics): number {
  let weight = 0;

  // Priority weight (0-40 points)
  const priorityWeights = {
    low: 10,
    medium: 20,
    high: 30,
    urgent: 40,
  };
  weight += priorityWeights[characteristics.priority];

  // Complexity weight (0-20 points)
  weight += (characteristics.complexity / 10) * 20;

  // Time requirement weight (0-15 points)
  const timeWeight = Math.min(characteristics.estimatedTime / 240, 1) * 15; // Max at 4 hours
  weight += timeWeight;

  // Planning requirement (0-10 points)
  if (characteristics.requiresPlanning) {
    weight += 10;
  }

  // Coordination requirement (0-10 points)
  if (characteristics.requiresCoordination) {
    weight += 10;
  }

  // Recurring nature multiplier (adds 20% for recurring tasks)
  if (characteristics.isRecurring) {
    weight *= 1.2;
  }

  // Emotional weight (0-15 points)
  const emotionalPoints = (characteristics.emotionalWeight / 10) * 15;
  weight += emotionalPoints;

  // Category-based adjustments
  const highLoadCategories = ['childcare', 'health', 'finances', 'eldercare', 'medical'];
  if (highLoadCategories.includes(characteristics.category.toLowerCase())) {
    weight *= 1.15; // 15% increase for high-load categories
  }

  // Deadline proximity multiplier
  if (characteristics.deadlineProximity !== undefined) {
    if (characteristics.deadlineProximity <= 24) {
      weight *= 1.3; // 30% increase for tasks due within 24 hours
    } else if (characteristics.deadlineProximity <= 72) {
      weight *= 1.15; // 15% increase for tasks due within 3 days
    }
  }

  // Step complexity
  if (characteristics.steps && characteristics.steps > 3) {
    weight += Math.min(characteristics.steps * 2, 10); // Up to 10 points for multi-step tasks
  }

  // Normalize to 0-100 scale
  return Math.min(Math.round(weight), 100);
}

/**
 * Detect and categorize invisible labor in tasks and entries.
 */
export function detectInvisibleLabor(
  entry: MentalLoadEntry | DelegatedTask | CalendarEvent
): {
  isInvisibleLabor: boolean;
  categories: InvisibleLaborCategory[];
  percentage: number;
} {
  const categories: InvisibleLaborCategory[] = [];
  const invisibleKeywords = {
    [InvisibleLaborCategory.PLANNING]: [
      'plan', 'schedule', 'organize', 'prepare', 'arrange', 'coordinate',
      'book', 'reserve', 'research', 'compare', 'budget'
    ],
    [InvisibleLaborCategory.REMEMBERING]: [
      'remember', 'remind', 'track', 'follow up', 'check', 'monitor',
      'keep track', 'don\'t forget', 'birthday', 'anniversary'
    ],
    [InvisibleLaborCategory.EMOTIONAL]: [
      'comfort', 'support', 'listen', 'care', 'worry', 'concern',
      'thank you', 'apologize', 'gift', 'card', 'thoughtful'
    ],
    [InvisibleLaborCategory.ANTICIPATING]: [
      'anticipate', 'prevent', 'prepare for', 'stock up', 'backup',
      'just in case', 'might need', 'could happen', 'prevent'
    ],
    [InvisibleLaborCategory.HOUSEHOLD_MANAGEMENT]: [
      'inventory', 'supplies', 'grocery', 'household', 'maintenance',
      'repair', 'replace', 'restock', 'clean', 'laundry'
    ],
    [InvisibleLaborCategory.COORDINATING]: [
      'coordinate', 'align', 'sync', 'communicate', 'update',
      'inform', 'notify', 'meeting', 'discuss'
    ],
    [InvisibleLaborCategory.RESEARCHING]: [
      'research', 'find', 'look up', 'compare', 'review',
      'investigate', 'learn about', 'figure out'
    ],
    [InvisibleLaborCategory.DECISION_MAKING]: [
      'decide', 'choose', 'select', 'determine', 'evaluate',
      'consider', 'weigh options', 'pros and cons'
    ],
  };

  // Check title and description for invisible labor keywords
  let textToAnalyze = '';
  if ('title' in entry) {
    textToAnalyze += entry.title.toLowerCase() + ' ';
  }
  if ('description' in entry) {
    textToAnalyze += (entry.description || '').toLowerCase();
  }

  // Check mental load category for entries
  if ('category' in entry && entry.category) {
    const mlCategories = ['remembering', 'deciding', 'planning', 'monitoring', 'preventing'];
    if (mlCategories.includes(entry.category as string)) {
      categories.push(InvisibleLaborCategory.PLANNING);
    }
  }

  // Analyze text for invisible labor patterns
  for (const [category, keywords] of Object.entries(invisibleKeywords)) {
    for (const keyword of keywords) {
      if (textToAnalyze.includes(keyword)) {
        const cat = category as InvisibleLaborCategory;
        if (!categories.includes(cat)) {
          categories.push(cat);
        }
      }
    }
  }

  // Check for planning and coordination requirements in delegated tasks
  if ('requiresPlanning' in entry || 'requiresCoordination' in entry) {
    if ((entry as any).requiresPlanning) {
      categories.push(InvisibleLaborCategory.PLANNING);
    }
    if ((entry as any).requiresCoordination) {
      categories.push(InvisibleLaborCategory.COORDINATING);
    }
  }

  // Check for recurring nature (invisible anticipation work)
  if ('isRecurring' in entry && entry.isRecurring) {
    categories.push(InvisibleLaborCategory.ANTICIPATING);
  }

  const isInvisibleLabor = categories.length > 0;
  const percentage = isInvisibleLabor ? Math.min(categories.length * 25, 100) : 0;

  return {
    isInvisibleLabor,
    categories,
    percentage,
  };
}

/**
 * Analyze load distribution across family members, categories, and time.
 */
export function analyzeLoadDistribution(
  entries: MentalLoadEntry[],
  tasks: DelegatedTask[],
  events: CalendarEvent[],
  familyMembers: FamilyMember[]
): LoadDistribution {
  const memberDistribution = new Map<string, number>();
  const categoryDistribution = new Map<string, number>();
  const timeDistribution = new Map<string, number>();
  const imbalances: LoadImbalance[] = [];

  // Initialize member distribution
  familyMembers.forEach(member => {
    memberDistribution.set(member.id, 0);
  });

  // Process mental load entries
  entries.forEach(entry => {
    const weight = calculateEntryWeight(entry);

    // Add to member distribution
    const currentMemberLoad = memberDistribution.get(entry.userId) || 0;
    memberDistribution.set(entry.userId, currentMemberLoad + weight);

    // Add to category distribution
    const currentCategoryLoad = categoryDistribution.get(entry.category) || 0;
    categoryDistribution.set(entry.category, currentCategoryLoad + weight);

    // Add to time distribution (hourly)
    const hour = new Date(entry.timestamp).getHours().toString();
    const currentHourLoad = timeDistribution.get(hour) || 0;
    timeDistribution.set(hour, currentHourLoad + weight);
  });

  // Process delegated tasks
  tasks.forEach(task => {
    const weight = calculateTaskWeight({
      priority: task.priority,
      complexity: task.progress?.totalSteps || 3,
      estimatedTime: task.estimatedTime || 30,
      requiresPlanning: false,
      requiresCoordination: task.assignedTo.length > 1,
      isRecurring: task.isRecurring,
      emotionalWeight: 5,
      category: task.category,
      steps: task.progress?.totalSteps,
    });

    // Add to delegator's load (they still carry mental load)
    const delegatorLoad = memberDistribution.get(task.delegatedBy) || 0;
    memberDistribution.set(task.delegatedBy, delegatorLoad + weight * 0.3); // 30% remains with delegator

    // Add to delegate's load
    const delegateLoad = memberDistribution.get(task.delegatedTo) || 0;
    memberDistribution.set(task.delegatedTo, delegateLoad + weight * 0.7); // 70% goes to delegate
  });

  // Process calendar events
  events.forEach(event => {
    const weight = event.mentalLoad?.score || calculateEventWeight(event);

    // Distribute load among attendees
    const loadPerPerson = weight / Math.max(event.attendees.length, 1);
    event.attendees.forEach(attendeeId => {
      const currentLoad = memberDistribution.get(attendeeId) || 0;
      memberDistribution.set(attendeeId, currentLoad + loadPerPerson);
    });

    // Add to category distribution
    const currentCategoryLoad = categoryDistribution.get(event.category) || 0;
    categoryDistribution.set(event.category, currentCategoryLoad + weight);
  });

  // Calculate fairness score
  const loads = Array.from(memberDistribution.values());
  const avgLoad = loads.reduce((sum, load) => sum + load, 0) / loads.length;
  const variance = loads.reduce((sum, load) => sum + Math.pow(load - avgLoad, 2), 0) / loads.length;
  const stdDev = Math.sqrt(variance);
  const fairnessScore = Math.max(0, 100 - (stdDev / avgLoad) * 100);

  // Detect imbalances
  memberDistribution.forEach((load, memberId) => {
    const member = familyMembers.find(m => m.id === memberId);
    if (!member) return;

    const deviationPercent = ((load - avgLoad) / avgLoad) * 100;

    if (deviationPercent > 50) {
      imbalances.push({
        type: 'member',
        description: `${member.name} carries ${Math.round(deviationPercent)}% more load than average`,
        severity: deviationPercent > 100 ? 'high' : 'medium',
        affectedParty: memberId,
        recommendedAction: 'Consider delegating tasks to other family members',
      });
    } else if (deviationPercent < -50) {
      imbalances.push({
        type: 'member',
        description: `${member.name} carries ${Math.round(Math.abs(deviationPercent))}% less load than average`,
        severity: 'low',
        affectedParty: memberId,
        recommendedAction: 'This member has capacity for additional responsibilities',
      });
    }
  });

  // Detect category imbalances
  const totalCategoryLoad = Array.from(categoryDistribution.values()).reduce((sum, load) => sum + load, 0);
  categoryDistribution.forEach((load, category) => {
    const percentage = (load / totalCategoryLoad) * 100;
    if (percentage > 30) {
      imbalances.push({
        type: 'category',
        description: `${category} tasks consume ${Math.round(percentage)}% of total mental load`,
        severity: percentage > 50 ? 'high' : 'medium',
        affectedParty: category,
        recommendedAction: `Focus on automating or streamlining ${category} tasks`,
      });
    }
  });

  // Detect time imbalances
  const peakHours: number[] = [];
  timeDistribution.forEach((load, hour) => {
    const hourNum = parseInt(hour);
    if (load > avgLoad * 2) {
      peakHours.push(hourNum);
    }
  });

  if (peakHours.length > 0) {
    imbalances.push({
      type: 'time',
      description: `High load concentration at ${peakHours.join(', ')}:00`,
      severity: peakHours.length > 3 ? 'high' : 'medium',
      affectedParty: peakHours.join(','),
      recommendedAction: 'Redistribute tasks to less busy time periods',
    });
  }

  return {
    memberDistribution,
    categoryDistribution,
    timeDistribution,
    fairnessScore,
    imbalances,
  };
}

/**
 * Detect tasks that can be delegated to reduce mental load.
 */
export function detectDelegationOpportunities(
  tasks: (DelegatedTask | Mission | CalendarEvent)[],
  currentOwner: string,
  familyMembers: FamilyMember[],
  memberLoads: Map<string, number>
): DelegationOpportunity[] {
  const opportunities: DelegationOpportunity[] = [];
  const avgLoad = Array.from(memberLoads.values()).reduce((sum, load) => sum + load, 0) / memberLoads.size;
  const ownerLoad = memberLoads.get(currentOwner) || 0;

  // Only suggest delegation if owner's load is above average
  if (ownerLoad <= avgLoad) {
    return opportunities;
  }

  // Find members with capacity
  const membersWithCapacity = familyMembers.filter(member => {
    const memberLoad = memberLoads.get(member.id) || 0;
    return member.id !== currentOwner && memberLoad < avgLoad * 0.8; // 20% below average
  });

  if (membersWithCapacity.length === 0) {
    return opportunities;
  }

  // Analyze each task for delegation potential
  tasks.forEach(task => {
    let taskId = '';
    let taskTitle = '';
    let canDelegate = false;
    let complexity = 5;

    if ('delegatedBy' in task) {
      // DelegatedTask
      taskId = task.id;
      taskTitle = task.title;
      canDelegate = task.delegatedBy === currentOwner && task.status !== 'completed';
      complexity = task.estimatedTime ? Math.min(task.estimatedTime / 30, 10) : 5;
    } else if ('difficulty' in task) {
      // Mission
      const mission = task as Mission;
      taskId = mission.id;
      taskTitle = mission.title;
      canDelegate = mission.createdBy === currentOwner && mission.status !== 'completed';
      complexity = mission.difficulty === 'hard' ? 8 : mission.difficulty === 'medium' ? 5 : 3;
    } else if ('attendees' in task) {
      // CalendarEvent
      const event = task as CalendarEvent;
      taskId = event.id;
      taskTitle = event.title;
      canDelegate = event.createdBy === currentOwner && event.attendees.length === 1;
      complexity = event.mentalLoad?.factors.complexity || 5;
    }

    if (!canDelegate) {
      return;
    }

    // Find best delegate based on capacity and skills
    const bestDelegate = membersWithCapacity.reduce((best, member) => {
      const memberLoad = memberLoads.get(member.id) || 0;
      const bestLoad = memberLoads.get(best.id) || 0;
      return memberLoad < bestLoad ? member : best;
    });

    // Calculate estimated load reduction
    const taskWeight = calculateTaskWeight({
      priority: 'medium',
      complexity,
      estimatedTime: 30,
      requiresPlanning: false,
      requiresCoordination: false,
      isRecurring: false,
      emotionalWeight: 5,
      category: 'general',
    });

    const estimatedReduction = (taskWeight / ownerLoad) * 100;

    // Determine confidence based on task characteristics
    let confidence = 0.7; // Base confidence

    // Adjust confidence based on complexity
    if (complexity <= 3) confidence += 0.2;
    else if (complexity >= 7) confidence -= 0.2;

    // Adjust based on delegate's experience
    if (bestDelegate.role === 'parent') confidence += 0.1;

    opportunities.push({
      taskId,
      taskTitle,
      currentOwner,
      suggestedDelegate: bestDelegate.id,
      reason: `${bestDelegate.name} has ${Math.round(((avgLoad - (memberLoads.get(bestDelegate.id) || 0)) / avgLoad) * 100)}% less load than average`,
      estimatedLoadReduction: Math.round(estimatedReduction),
      confidence: Math.min(Math.max(confidence, 0), 1),
    });
  });

  // Sort by estimated load reduction (highest first)
  opportunities.sort((a, b) => b.estimatedLoadReduction - a.estimatedLoadReduction);

  // Return top 5 opportunities
  return opportunities.slice(0, 5);
}

/**
 * Predict future mental load based on patterns and upcoming events.
 */
export function predictFutureLoad(
  historicalEntries: MentalLoadEntry[],
  upcomingEvents: CalendarEvent[],
  recurringTasks: DelegatedTask[],
  targetDate: Date
): LoadPrediction {
  const prediction: LoadPrediction = {
    date: targetDate,
    predictedScore: 0,
    confidence: 0,
    factors: [],
    stressPoints: [],
    preventiveActions: [],
  };

  // Analyze historical patterns for the same day of week
  const dayOfWeek = targetDate.getDay();
  const relevantHistorical = historicalEntries.filter(entry => {
    const entryDate = new Date(entry.timestamp);
    return entryDate.getDay() === dayOfWeek;
  });

  // Calculate base load from historical average
  if (relevantHistorical.length > 0) {
    const historicalScores = relevantHistorical.map(entry => calculateEntryWeight(entry));
    const avgHistoricalScore = historicalScores.reduce((sum, score) => sum + score, 0) / historicalScores.length;
    prediction.predictedScore += avgHistoricalScore * 0.4; // 40% weight from history
    prediction.factors.push(`Historical average for ${getDayName(dayOfWeek)}`);
    prediction.confidence += 0.3;
  }

  // Add load from scheduled events
  const dayEvents = upcomingEvents.filter(event => {
    const eventDate = new Date(event.startDate);
    return isSameDay(eventDate, targetDate);
  });

  let eventLoad = 0;
  dayEvents.forEach(event => {
    const weight = event.mentalLoad?.score || calculateEventWeight(event);
    eventLoad += weight;

    // Check for stress points (overlapping events, high-load events)
    if (weight > 70) {
      prediction.stressPoints.push({
        timestamp: new Date(event.startDate),
        reason: `High-load event: ${event.title}`,
        intensity: 'high',
        conflictingItems: [event.id],
      });
    }
  });

  if (eventLoad > 0) {
    prediction.predictedScore += eventLoad * 0.4; // 40% weight from events
    prediction.factors.push(`${dayEvents.length} scheduled events`);
    prediction.confidence += 0.3;
  }

  // Add load from recurring tasks
  const recurringLoad = recurringTasks
    .filter(task => {
      if (!task.recurrencePattern) return false;
      // Simple check - would need more complex recurrence logic in production
      return task.recurrencePattern.type === 'daily' ||
        (task.recurrencePattern.type === 'weekly' &&
         task.recurrencePattern.daysOfWeek?.includes(dayOfWeek));
    })
    .reduce((sum, task) => {
      return sum + calculateTaskWeight({
        priority: task.priority,
        complexity: 5,
        estimatedTime: task.estimatedTime || 30,
        requiresPlanning: false,
        requiresCoordination: false,
        isRecurring: true,
        emotionalWeight: 5,
        category: task.category,
      });
    }, 0);

  if (recurringLoad > 0) {
    prediction.predictedScore += recurringLoad * 0.2; // 20% weight from recurring tasks
    prediction.factors.push('Recurring tasks');
    prediction.confidence += 0.1;
  }

  // Detect conflict stress points
  const overlappingEvents = findOverlappingEvents(dayEvents);
  overlappingEvents.forEach(overlap => {
    prediction.stressPoints.push({
      timestamp: overlap.timestamp,
      reason: 'Overlapping events',
      intensity: 'moderate',
      conflictingItems: overlap.eventIds,
    });
  });

  // Normalize predicted score
  prediction.predictedScore = Math.min(Math.round(prediction.predictedScore), 100);

  // Generate preventive actions based on prediction
  if (prediction.predictedScore > 75) {
    prediction.preventiveActions.push(
      'Consider delegating non-critical tasks',
      'Block time for breaks between high-load activities',
      'Prepare materials and decisions in advance'
    );
  }

  if (prediction.stressPoints.length > 2) {
    prediction.preventiveActions.push(
      'Reschedule or combine overlapping commitments',
      'Identify tasks that can be moved to other days'
    );
  }

  if (recurringLoad > 30) {
    prediction.preventiveActions.push(
      'Review recurring tasks for automation opportunities',
      'Batch similar recurring tasks together'
    );
  }

  // Adjust confidence based on data availability
  prediction.confidence = Math.min(prediction.confidence, 0.9); // Cap at 90%

  return prediction;
}

/**
 * Generate smart recommendations for reducing mental load.
 */
export function generateRecommendations(
  entries: MentalLoadEntry[],
  loadDistribution: LoadDistribution,
  delegationOpportunities: DelegationOpportunity[]
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  let recommendationId = 1;

  // Analyze category patterns for automation opportunities
  loadDistribution.categoryDistribution.forEach((load, category) => {
    const categoryPercentage = (load / getTotalLoad(loadDistribution.categoryDistribution)) * 100;

    if (categoryPercentage > 25) {
      // High-load category - suggest automation
      recommendations.push({
        id: `rec-${recommendationId++}`,
        type: 'automate',
        category: category as MentalLoadCategory,
        title: `Automate ${category} tasks`,
        description: `${category} tasks consume ${Math.round(categoryPercentage)}% of your mental load. Consider automation tools and templates.`,
        impact: 'high',
        effort: 'medium',
        estimatedReduction: Math.round(categoryPercentage * 0.3), // Could reduce by 30%
        steps: [
          {
            order: 1,
            description: `Identify repetitive ${category} tasks`,
            isComplete: false,
          },
          {
            order: 2,
            description: 'Research automation tools or apps',
            isComplete: false,
            resources: [
              {
                type: 'article',
                title: 'Top automation tools for families',
                url: 'https://example.com/automation-tools',
              },
            ],
          },
          {
            order: 3,
            description: 'Set up automation for highest-frequency tasks',
            isComplete: false,
          },
        ],
        examples: [
          'Set up automatic bill payments',
          'Use meal planning apps with grocery lists',
          'Create calendar templates for recurring events',
        ],
        status: 'new',
      });
    }
  });

  // Suggest delegation based on opportunities
  if (delegationOpportunities.length > 0) {
    const topOpportunity = delegationOpportunities[0];
    recommendations.push({
      id: `rec-${recommendationId++}`,
      type: 'delegate',
      category: 'administrative' as MentalLoadCategory,
      title: 'Delegate high-load tasks',
      description: `You can reduce your mental load by ${topOpportunity.estimatedLoadReduction}% by delegating "${topOpportunity.taskTitle}"`,
      impact: 'high',
      effort: 'low',
      estimatedReduction: topOpportunity.estimatedLoadReduction,
      steps: [
        {
          order: 1,
          description: 'Review task requirements and instructions',
          isComplete: false,
        },
        {
          order: 2,
          description: `Discuss delegation with suggested family member`,
          isComplete: false,
        },
        {
          order: 3,
          description: 'Transfer task ownership and provide support',
          isComplete: false,
        },
      ],
      examples: [
        'Delegate grocery shopping to partner',
        'Assign age-appropriate chores to children',
        'Share appointment scheduling responsibilities',
      ],
      status: 'new',
    });
  }

  // Suggest batching for fragmented tasks
  const fragmentedCategories = identifyFragmentedWork(entries);
  if (fragmentedCategories.length > 0) {
    recommendations.push({
      id: `rec-${recommendationId++}`,
      type: 'batch',
      category: fragmentedCategories[0] as MentalLoadCategory,
      title: `Batch ${fragmentedCategories[0]} tasks`,
      description: `You handle ${fragmentedCategories[0]} tasks throughout the day. Batching them could reduce context switching.`,
      impact: 'medium',
      effort: 'low',
      estimatedReduction: 15,
      steps: [
        {
          order: 1,
          description: `Identify all ${fragmentedCategories[0]} tasks`,
          isComplete: false,
        },
        {
          order: 2,
          description: 'Schedule dedicated time blocks',
          isComplete: false,
        },
        {
          order: 3,
          description: 'Process similar tasks together',
          isComplete: false,
        },
      ],
      examples: [
        'Check and respond to all emails twice daily',
        'Plan all meals for the week in one session',
        'Handle all phone calls in a designated time block',
      ],
      status: 'new',
    });
  }

  return recommendations;
}

// ============= HELPER FUNCTIONS =============

/**
 * Calculate weight for a mental load entry.
 */
function calculateEntryWeight(entry: MentalLoadEntry): number {
  let weight = 30; // Base weight

  // Add stress level component
  if (entry.stressLevel) {
    weight += entry.stressLevel * 10;
  }

  // Add duration component
  if (entry.duration) {
    weight += Math.min(entry.duration / 10, 20); // Cap at 20 points
  }

  // Category multipliers
  const highLoadCategories: MentalLoadCategory[] = ['deciding', 'preventing', 'emotional'];
  if (highLoadCategories.includes(entry.category)) {
    weight *= 1.2;
  }

  // Sentiment adjustment
  if (entry.sentiment === 'negative') {
    weight *= 1.15;
  }

  return Math.min(Math.round(weight), 100);
}

/**
 * Calculate weight for a calendar event.
 */
function calculateEventWeight(event: CalendarEvent): number {
  if (event.mentalLoad?.score) {
    return event.mentalLoad.score;
  }

  // Calculate based on event characteristics
  const duration = (new Date(event.endDate).getTime() - new Date(event.startDate).getTime()) / (1000 * 60); // minutes
  const attendeeCount = event.attendees.length;

  let weight = 20; // Base weight

  // Duration component
  weight += Math.min(duration / 15, 30); // Cap at 30 points

  // Coordination component (more attendees = more coordination)
  weight += Math.min(attendeeCount * 5, 20);

  // Event type multipliers
  const highLoadTypes = ['medical', 'appointment', 'meeting'];
  if (event.type && highLoadTypes.includes(event.type)) {
    weight *= 1.3;
  }

  return Math.min(Math.round(weight), 100);
}

/**
 * Check if two dates are the same day.
 */
function isSameDay(date1: Date, date2: Date): boolean {
  return date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate();
}

/**
 * Get day name from day number.
 */
function getDayName(dayNumber: number): string {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayNumber];
}

/**
 * Find overlapping events in a day.
 */
function findOverlappingEvents(events: CalendarEvent[]): Array<{ timestamp: Date; eventIds: string[] }> {
  const overlaps: Array<{ timestamp: Date; eventIds: string[] }> = [];

  for (let i = 0; i < events.length; i++) {
    for (let j = i + 1; j < events.length; j++) {
      const event1Start = new Date(events[i].startDate).getTime();
      const event1End = new Date(events[i].endDate).getTime();
      const event2Start = new Date(events[j].startDate).getTime();
      const event2End = new Date(events[j].endDate).getTime();

      // Check for overlap
      if ((event1Start < event2End) && (event2Start < event1End)) {
        overlaps.push({
          timestamp: new Date(Math.max(event1Start, event2Start)),
          eventIds: [events[i].id, events[j].id],
        });
      }
    }
  }

  return overlaps;
}

/**
 * Get total load from distribution map.
 */
function getTotalLoad(distribution: Map<string, number>): number {
  return Array.from(distribution.values()).reduce((sum, load) => sum + load, 0);
}

/**
 * Identify fragmented work patterns.
 */
function identifyFragmentedWork(entries: MentalLoadEntry[]): string[] {
  const categoryTimes = new Map<string, Set<number>>();

  entries.forEach(entry => {
    const hour = new Date(entry.timestamp).getHours();
    if (!categoryTimes.has(entry.category)) {
      categoryTimes.set(entry.category, new Set());
    }
    categoryTimes.get(entry.category)!.add(hour);
  });

  // Find categories that appear in many different hours (fragmented)
  const fragmentedCategories: string[] = [];
  categoryTimes.forEach((hours, category) => {
    if (hours.size > 4) { // Appears in more than 4 different hours
      fragmentedCategories.push(category);
    }
  });

  return fragmentedCategories;
}

/**
 * Calculate percentage of invisible labor in total load.
 */
export function calculateInvisibleLaborPercentage(
  entries: MentalLoadEntry[],
  tasks: DelegatedTask[],
  events: CalendarEvent[]
): number {
  let totalLoad = 0;
  let invisibleLoad = 0;

  // Process entries
  entries.forEach(entry => {
    const weight = calculateEntryWeight(entry);
    totalLoad += weight;

    const { isInvisibleLabor, percentage } = detectInvisibleLabor(entry);
    if (isInvisibleLabor) {
      invisibleLoad += weight * (percentage / 100);
    }
  });

  // Process tasks
  tasks.forEach(task => {
    const weight = calculateTaskWeight({
      priority: task.priority,
      complexity: 5,
      estimatedTime: task.estimatedTime || 30,
      requiresPlanning: false,
      requiresCoordination: false,
      isRecurring: task.isRecurring,
      emotionalWeight: 5,
      category: task.category,
    });
    totalLoad += weight;

    const { isInvisibleLabor, percentage } = detectInvisibleLabor(task);
    if (isInvisibleLabor) {
      invisibleLoad += weight * (percentage / 100);
    }
  });

  // Process events
  events.forEach(event => {
    const weight = calculateEventWeight(event);
    totalLoad += weight;

    const { isInvisibleLabor, percentage } = detectInvisibleLabor(event);
    if (isInvisibleLabor) {
      invisibleLoad += weight * (percentage / 100);
    }
  });

  return totalLoad > 0 ? (invisibleLoad / totalLoad) * 100 : 0;
}

/**
 * Generate predictive alerts for high-load periods.
 */
export function generatePredictiveAlerts(
  predictions: LoadPrediction[],
  threshold: number = 75
): PredictiveAlert[] {
  const alerts: PredictiveAlert[] = [];
  let alertId = 1;

  predictions.forEach(prediction => {
    if (prediction.predictedScore > threshold && prediction.confidence > 0.6) {
      alerts.push({
        id: `alert-${alertId++}`,
        type: 'high_load_expected',
        title: `High mental load expected on ${prediction.date.toLocaleDateString()}`,
        message: `Predicted load score of ${prediction.predictedScore} based on ${prediction.factors.join(', ')}`,
        predictedTime: prediction.date,
        confidence: prediction.confidence,
        preventiveActions: prediction.preventiveActions,
        dismissed: false,
      });
    }

    // Alert for stress points
    if (prediction.stressPoints.length > 2) {
      alerts.push({
        id: `alert-${alertId++}`,
        type: 'pattern_detected',
        title: `Multiple stress points detected`,
        message: `${prediction.stressPoints.length} potential conflicts identified for ${prediction.date.toLocaleDateString()}`,
        predictedTime: prediction.date,
        confidence: 0.8,
        preventiveActions: [
          'Review and reschedule conflicting commitments',
          'Delegate or postpone non-critical tasks',
          'Build in buffer time between activities',
        ],
        dismissed: false,
      });
    }
  });

  return alerts;
}

/**
 * Calculate daily mental load score.
 */
export function calculateDailyScore(
  entries: MentalLoadEntry[],
  tasks: DelegatedTask[],
  events: CalendarEvent[],
  date: Date
): MentalLoadScore {
  const dayEntries = entries.filter(entry => isSameDay(new Date(entry.timestamp), date));
  const dayTasks = tasks.filter(task => task.dueDate && isSameDay(new Date(task.dueDate), date));
  const dayEvents = events.filter(event => isSameDay(new Date(event.startDate), date));

  // Calculate components
  const volume = dayEntries.length + dayTasks.length + dayEvents.length;
  const complexity = dayEntries.reduce((sum, entry) => sum + (entry.duration || 10), 0) / 60; // hours
  const stress = dayEntries.reduce((sum, entry) => sum + (entry.stressLevel || 3), 0) / dayEntries.length || 3;
  const duration = dayEntries.reduce((sum, entry) => sum + (entry.duration || 0), 0);
  const variety = new Set([
    ...dayEntries.map(e => e.category),
    ...dayTasks.map(t => t.category),
    ...dayEvents.map(e => e.category),
  ]).size;

  // Calculate total score
  const score = Math.min(
    (volume * 5) + // Each item adds 5 points
    (complexity * 10) + // Each hour adds 10 points
    (stress * 10) + // Stress level multiplier
    (variety * 3), // Category variety adds complexity
    100
  );

  // Generate category breakdown
  const categoryMap = new Map<string, number>();
  dayEntries.forEach(entry => {
    const current = categoryMap.get(entry.category) || 0;
    categoryMap.set(entry.category, current + 1);
  });

  const breakdown: CategoryBreakdown[] = Array.from(categoryMap.entries()).map(([category, count]) => ({
    category: category as MentalLoadCategory,
    count,
    percentage: (count / dayEntries.length) * 100,
    totalMinutes: dayEntries
      .filter(e => e.category === category)
      .reduce((sum, e) => sum + (e.duration || 0), 0),
    averageStress: dayEntries
      .filter(e => e.category === category)
      .reduce((sum, e) => sum + (e.stressLevel || 3), 0) / count,
    topSubcategories: [],
    trend: 'stable', // Would need historical data to determine
  }));

  // Generate insights
  const insights: DailyInsight[] = [];
  if (score > 75) {
    insights.push({
      id: 'high-load',
      type: 'alert',
      priority: 'high',
      title: 'High mental load detected',
      description: 'Consider delegating or rescheduling non-critical tasks',
      actionable: true,
      action: {
        label: 'View delegation options',
        type: 'navigate',
        target: '/delegate',
      },
    });
  }

  return {
    date,
    score: Math.round(score),
    components: {
      volume,
      complexity,
      stress,
      duration,
      variety,
    },
    breakdown,
    insights,
    comparison: {
      yesterday: 0, // Would need historical data
      lastWeek: 0,
      average: 50,
    },
  };
}