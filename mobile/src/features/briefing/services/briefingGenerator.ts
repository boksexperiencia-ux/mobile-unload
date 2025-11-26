import {
  BriefingContent,
  BriefingSection,
  BriefingItem,
  BriefingSettings,
  BriefingVariant
} from '../types';

// Priority weights for different factors
const PRIORITY_WEIGHTS = {
  URGENCY: 0.35,        // How soon is the deadline
  IMPORTANCE: 0.25,     // Task/event importance level
  COGNITIVE_LOAD: 0.20, // Mental effort required
  DEPENDENCIES: 0.10,   // Blocking other tasks
  USER_PATTERN: 0.10,   // Based on user behavior
};

// Time urgency thresholds (in hours)
const URGENCY_THRESHOLDS = {
  CRITICAL: 2,    // Less than 2 hours
  HIGH: 6,        // Less than 6 hours
  MEDIUM: 24,     // Less than 24 hours
  LOW: 72,        // Less than 72 hours
};

export interface AggregatedData {
  tasks: any[];
  events: any[];
  delegations: any[];
  meals: any[];
  health: any[];
  budget: any[];
  family: any[];
  mentalLoad: any;
}

export interface PriorityScore {
  total: number;
  urgency: number;
  importance: number;
  cognitiveLoad: number;
  dependencies: number;
  userPattern: number;
}

export class BriefingGenerator {
  private settings: BriefingSettings;
  private variant: BriefingVariant;

  constructor(settings: BriefingSettings, variant: BriefingVariant = 'morning') {
    this.settings = settings;
    this.variant = variant;
  }

  /**
   * Generate a complete briefing based on aggregated data
   */
  async generate(
    userId: string,
    familyId: string,
    data: AggregatedData
  ): Promise<BriefingContent> {
    const sections = await this.generateSections(data);
    const sortedSections = this.prioritizeSections(sections);
    const overallPriority = this.calculateOverallPriority(sortedSections);

    return {
      id: `briefing-${Date.now()}`,
      userId,
      familyId,
      variant: this.variant,
      generatedAt: new Date().toISOString(),
      scheduledFor: this.getScheduledTime(),
      sections: sortedSections,
      priority: overallPriority,
      readStatus: false,
      deliveryStatus: 'pending',
      estimatedReadTime: this.calculateReadTime(sortedSections),
    };
  }

  /**
   * Generate sections based on settings and data
   */
  private async generateSections(data: AggregatedData): Promise<BriefingSection[]> {
    const sections: BriefingSection[] = [];

    // Mental Load Summary
    if (this.settings.includeSections.mentalLoadSummary && data.mentalLoad) {
      const section = this.generateMentalLoadSection(data.mentalLoad);
      if (section) sections.push(section);
    }

    // Today's Tasks
    if (this.settings.includeSections.todaysTasks && data.tasks.length > 0) {
      const section = this.generateTasksSection(data.tasks);
      if (section) sections.push(section);
    }

    // Upcoming Events
    if (this.settings.includeSections.upcomingEvents && data.events.length > 0) {
      const section = this.generateEventsSection(data.events);
      if (section) sections.push(section);
    }

    // Delegated Tasks
    if (this.settings.includeSections.delegatedTasks && data.delegations.length > 0) {
      const section = this.generateDelegationsSection(data.delegations);
      if (section) sections.push(section);
    }

    // Meal Plan
    if (this.settings.includeSections.mealPlan && data.meals.length > 0) {
      const section = this.generateMealPlanSection(data.meals);
      if (section) sections.push(section);
    }

    // Budget Update
    if (this.settings.includeSections.budgetUpdate && data.budget.length > 0) {
      const section = this.generateBudgetSection(data.budget);
      if (section) sections.push(section);
    }

    // Family Updates
    if (this.settings.includeSections.familyUpdates && data.family.length > 0) {
      const section = this.generateFamilySection(data.family);
      if (section) sections.push(section);
    }

    // Health Reminders
    if (this.settings.includeSections.healthReminders && data.health.length > 0) {
      const section = this.generateHealthSection(data.health);
      if (section) sections.push(section);
    }

    return sections;
  }

  /**
   * Calculate priority score for an item
   */
  private calculatePriorityScore(item: any): PriorityScore {
    const scores = {
      urgency: this.calculateUrgencyScore(item),
      importance: this.calculateImportanceScore(item),
      cognitiveLoad: this.calculateCognitiveLoadScore(item),
      dependencies: this.calculateDependencyScore(item),
      userPattern: this.calculateUserPatternScore(item),
    };

    const total =
      scores.urgency * PRIORITY_WEIGHTS.URGENCY +
      scores.importance * PRIORITY_WEIGHTS.IMPORTANCE +
      scores.cognitiveLoad * PRIORITY_WEIGHTS.COGNITIVE_LOAD +
      scores.dependencies * PRIORITY_WEIGHTS.DEPENDENCIES +
      scores.userPattern * PRIORITY_WEIGHTS.USER_PATTERN;

    return {
      total,
      ...scores,
    };
  }

  /**
   * Calculate urgency score based on deadline
   */
  private calculateUrgencyScore(item: any): number {
    if (!item.dueDate && !item.startDate) return 0.5;

    const targetDate = new Date(item.dueDate || item.startDate);
    const now = new Date();
    const hoursUntil = (targetDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntil < 0) return 1.0; // Overdue
    if (hoursUntil < URGENCY_THRESHOLDS.CRITICAL) return 0.95;
    if (hoursUntil < URGENCY_THRESHOLDS.HIGH) return 0.8;
    if (hoursUntil < URGENCY_THRESHOLDS.MEDIUM) return 0.6;
    if (hoursUntil < URGENCY_THRESHOLDS.LOW) return 0.4;
    return 0.2;
  }

  /**
   * Calculate importance score based on priority and category
   */
  private calculateImportanceScore(item: any): number {
    const priorityScores: Record<string, number> = {
      critical: 1.0,
      high: 0.8,
      medium: 0.5,
      low: 0.3,
    };

    const categoryScores: Record<string, number> = {
      health: 0.9,
      financial: 0.85,
      family: 0.8,
      work: 0.75,
      personal: 0.6,
      routine: 0.4,
    };

    const priorityScore = priorityScores[item.priority?.toLowerCase()] || 0.5;
    const categoryScore = categoryScores[item.category?.toLowerCase()] || 0.5;

    return (priorityScore + categoryScore) / 2;
  }

  /**
   * Calculate cognitive load score
   */
  private calculateCognitiveLoadScore(item: any): number {
    const complexityScores: Record<string, number> = {
      high: 0.9,
      medium: 0.5,
      low: 0.2,
    };

    const complexity = item.complexity || item.estimatedEffort;
    return complexityScores[complexity?.toLowerCase()] || 0.5;
  }

  /**
   * Calculate dependency score
   */
  private calculateDependencyScore(item: any): number {
    if (item.blockedBy && item.blockedBy.length > 0) return 0.1;
    if (item.blocks && item.blocks.length > 0) return 0.9;
    if (item.dependencies && item.dependencies.length > 0) return 0.7;
    return 0.5;
  }

  /**
   * Calculate user pattern score
   */
  private calculateUserPatternScore(item: any): number {
    // This would typically analyze user behavior patterns
    // For now, using a simple completion rate
    if (item.completionRate !== undefined) {
      return 1 - item.completionRate; // Higher score for lower completion rates
    }
    return 0.5;
  }

  /**
   * Generate Mental Load section
   */
  private generateMentalLoadSection(mentalLoadData: any): BriefingSection | null {
    const loadLevel = mentalLoadData.currentAssessment?.totalLoad || 0;
    const trend = mentalLoadData.trend || 'stable';

    const items: BriefingItem[] = [];

    // Add high-load categories
    if (mentalLoadData.categories) {
      Object.entries(mentalLoadData.categories).forEach(([category, data]: [string, any]) => {
        if (data.score > 70) {
          items.push({
            id: `load-${category}`,
            text: `${category}: ${data.score}% load`,
            urgent: data.score > 85,
            category,
            metric: data.score,
          });
        }
      });
    }

    // Generate content based on variant
    let content = '';
    if (this.variant === 'morning') {
      content = `Your mental load is at ${loadLevel}%. ${
        loadLevel > 70
          ? 'Consider delegating tasks to maintain balance today.'
          : 'You have good capacity for today\'s activities.'
      }`;
    } else {
      content = `Today's mental load ${
        trend === 'increasing' ? 'increased' : trend === 'decreasing' ? 'decreased' : 'remained stable'
      } at ${loadLevel}%. ${
        loadLevel > 70
          ? 'Tomorrow, focus on delegation and simplification.'
          : 'You managed today\'s load well.'
      }`;
    }

    return {
      id: 'mental-load',
      type: 'mentalLoadSummary',
      title: this.variant === 'morning' ? 'Mental Load Status' : 'Today\'s Mental Load',
      content,
      items,
      priority: loadLevel > 70 ? 1 : 3,
      actionRequired: loadLevel > 80,
      insights: this.generateMentalLoadInsights(mentalLoadData),
    };
  }

  /**
   * Generate Tasks section
   */
  private generateTasksSection(tasks: any[]): BriefingSection | null {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let relevantTasks: any[];
    let title: string;
    let content: string;

    if (this.variant === 'morning') {
      // Morning: Show today's tasks
      relevantTasks = tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        return taskDate >= today && taskDate < tomorrow && !task.completed;
      });
      title = 'Today\'s Tasks';
      content = `${relevantTasks.length} tasks scheduled for today`;
    } else {
      // Evening: Show completed and pending tasks
      const completedToday = tasks.filter(task => {
        const completedDate = task.completedAt ? new Date(task.completedAt) : null;
        return completedDate && completedDate >= today && completedDate < tomorrow;
      });
      const stillPending = tasks.filter(task => {
        const taskDate = new Date(task.dueDate);
        return taskDate >= today && taskDate < tomorrow && !task.completed;
      });

      relevantTasks = [...stillPending, ...completedToday];
      title = 'Today\'s Task Summary';
      content = `Completed ${completedToday.length} of ${completedToday.length + stillPending.length} tasks`;
    }

    if (relevantTasks.length === 0) return null;

    // Sort tasks by priority score
    const tasksWithPriority = relevantTasks.map(task => ({
      ...task,
      priorityScore: this.calculatePriorityScore(task),
    }));
    tasksWithPriority.sort((a, b) => b.priorityScore.total - a.priorityScore.total);

    // Create items based on briefing length
    const maxItems = this.settings.briefingLength === 'short' ? 3 :
                     this.settings.briefingLength === 'medium' ? 5 : 10;

    const items: BriefingItem[] = tasksWithPriority.slice(0, maxItems).map(task => ({
      id: task.id,
      text: task.title,
      time: task.dueTime,
      assignedTo: task.assignedTo,
      completed: task.completed,
      urgent: task.priority === 'high' || task.priorityScore.urgency > 0.8,
      link: `/missions/${task.id}`,
      category: task.category,
      priorityScore: task.priorityScore.total,
    }));

    return {
      id: 'tasks',
      type: 'todaysTasks',
      title,
      content,
      items,
      priority: tasksWithPriority.some(t => t.priorityScore.urgency > 0.8) ? 1 : 2,
      actionRequired: tasksWithPriority.some(t => !t.completed && t.priorityScore.urgency > 0.8),
      stats: {
        total: relevantTasks.length,
        completed: relevantTasks.filter(t => t.completed).length,
        highPriority: relevantTasks.filter(t => t.priority === 'high').length,
      },
    };
  }

  /**
   * Generate Events section
   */
  private generateEventsSection(events: any[]): BriefingSection | null {
    const now = new Date();
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    let relevantEvents: any[];
    let title: string;
    let content: string;

    if (this.variant === 'morning') {
      // Morning: Show upcoming events for the day
      relevantEvents = events.filter(event => {
        const eventStart = new Date(event.startDate);
        return eventStart >= now && eventStart <= endOfDay;
      });
      title = 'Today\'s Events';
      content = `${relevantEvents.length} events scheduled`;
    } else {
      // Evening: Show tomorrow's events
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const tomorrowEnd = new Date(tomorrow);
      tomorrowEnd.setHours(23, 59, 59, 999);

      relevantEvents = events.filter(event => {
        const eventStart = new Date(event.startDate);
        return eventStart >= tomorrow && eventStart <= tomorrowEnd;
      });
      title = 'Tomorrow\'s Events';
      content = `${relevantEvents.length} events scheduled for tomorrow`;
    }

    if (relevantEvents.length === 0) return null;

    // Sort events by start time
    relevantEvents.sort((a, b) =>
      new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    const maxItems = this.settings.briefingLength === 'short' ? 3 :
                     this.settings.briefingLength === 'medium' ? 5 : 10;

    const items: BriefingItem[] = relevantEvents.slice(0, maxItems).map(event => ({
      id: event.id,
      text: event.title,
      time: new Date(event.startDate).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      }),
      location: event.location,
      attendees: event.attendees,
      link: `/calendar/events/${event.id}`,
      category: event.category,
    }));

    return {
      id: 'events',
      type: 'upcomingEvents',
      title,
      content,
      items,
      priority: 2,
      actionRequired: relevantEvents.some(e => e.requiresPreparation),
    };
  }

  /**
   * Generate Delegations section
   */
  private generateDelegationsSection(delegations: any[]): BriefingSection | null {
    const activeDelegations = delegations.filter(d =>
      d.status === 'pending' || d.status === 'in_progress'
    );

    if (activeDelegations.length === 0) return null;

    const items: BriefingItem[] = activeDelegations.map(delegation => ({
      id: delegation.id,
      text: delegation.task,
      assignedTo: delegation.assignedTo,
      assignedFrom: delegation.assignedFrom,
      status: delegation.status,
      dueDate: delegation.dueDate,
      urgent: delegation.priority === 'high',
      link: `/delegate/${delegation.id}`,
    }));

    const content = this.variant === 'morning'
      ? `${activeDelegations.length} active delegations to track`
      : `${activeDelegations.filter(d => d.status === 'completed').length} delegations completed today`;

    return {
      id: 'delegations',
      type: 'delegatedTasks',
      title: 'Delegated Tasks',
      content,
      items,
      priority: 3,
      actionRequired: activeDelegations.some(d => d.followUpRequired),
    };
  }

  /**
   * Generate Meal Plan section
   */
  private generateMealPlanSection(meals: any[]): BriefingSection | null {
    const today = new Date();
    const todaysMeals = meals.filter(meal => {
      const mealDate = new Date(meal.date);
      return mealDate.toDateString() === today.toDateString();
    });

    if (todaysMeals.length === 0) return null;

    const items: BriefingItem[] = todaysMeals.map(meal => ({
      id: meal.id,
      text: `${meal.mealType}: ${meal.recipeName || meal.name}`,
      time: meal.plannedTime,
      prepTime: meal.prepTime,
      servings: meal.servings,
      link: `/meals/planner`,
    }));

    const content = this.variant === 'morning'
      ? `${todaysMeals.length} meals planned for today`
      : 'Today\'s meal plan summary';

    return {
      id: 'meals',
      type: 'mealPlan',
      title: this.variant === 'morning' ? 'Today\'s Meal Plan' : 'Meal Summary',
      content,
      items,
      priority: 5,
      actionRequired: todaysMeals.some(m => !m.ingredientsReady),
    };
  }

  /**
   * Generate Budget section
   */
  private generateBudgetSection(budgetData: any[]): BriefingSection | null {
    const recentTransactions = budgetData.filter(t => {
      const transDate = new Date(t.date);
      const daysSince = (Date.now() - transDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince <= 1;
    });

    const items: BriefingItem[] = [];

    // Add budget alerts
    if (budgetData.some(b => b.type === 'alert')) {
      const alerts = budgetData.filter(b => b.type === 'alert');
      alerts.forEach(alert => {
        items.push({
          id: alert.id,
          text: alert.message,
          urgent: alert.severity === 'high',
          category: 'budget-alert',
        });
      });
    }

    // Add spending summary
    const todaysSpending = recentTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    if (todaysSpending > 0) {
      items.push({
        id: 'spending-today',
        text: `Today's spending: $${todaysSpending.toFixed(2)}`,
        category: 'budget-summary',
      });
    }

    if (items.length === 0) return null;

    return {
      id: 'budget',
      type: 'budgetUpdate',
      title: 'Budget Update',
      content: `${items.length} budget items to review`,
      items,
      priority: 4,
      actionRequired: items.some(i => i.urgent),
    };
  }

  /**
   * Generate Family section
   */
  private generateFamilySection(familyData: any[]): BriefingSection | null {
    const updates = familyData.filter(item => item.type === 'update' || item.type === 'achievement');

    if (updates.length === 0) return null;

    const items: BriefingItem[] = updates.map(update => ({
      id: update.id,
      text: update.message,
      member: update.memberName,
      category: update.type,
      link: update.link,
    }));

    return {
      id: 'family',
      type: 'familyUpdates',
      title: 'Family Updates',
      content: `${updates.length} family updates`,
      items,
      priority: 6,
      actionRequired: false,
    };
  }

  /**
   * Generate Health section
   */
  private generateHealthSection(healthData: any[]): BriefingSection | null {
    const reminders = healthData.filter(item =>
      item.type === 'medication' || item.type === 'appointment' || item.type === 'reminder'
    );

    if (reminders.length === 0) return null;

    const items: BriefingItem[] = reminders.map(reminder => ({
      id: reminder.id,
      text: reminder.description || reminder.name,
      time: reminder.time,
      category: reminder.type,
      urgent: reminder.priority === 'high',
      link: `/health/${reminder.type}/${reminder.id}`,
    }));

    return {
      id: 'health',
      type: 'healthReminders',
      title: 'Health Reminders',
      content: `${reminders.length} health reminders`,
      items,
      priority: 2,
      actionRequired: reminders.some(r => r.urgent),
    };
  }

  /**
   * Generate insights for mental load
   */
  private generateMentalLoadInsights(mentalLoadData: any): string[] {
    const insights: string[] = [];
    const load = mentalLoadData.currentAssessment?.totalLoad || 0;

    if (load > 80) {
      insights.push('Your mental load is critically high. Immediate delegation recommended.');
    } else if (load > 60) {
      insights.push('Mental load is elevated. Consider redistributing some responsibilities.');
    }

    // Add category-specific insights
    if (mentalLoadData.categories?.household?.score > 70) {
      insights.push('Household tasks are overwhelming. Share chores with family members.');
    }
    if (mentalLoadData.categories?.childcare?.score > 70) {
      insights.push('Childcare load is high. Consider arranging support or playdates.');
    }

    return insights;
  }

  /**
   * Sort sections by priority
   */
  private prioritizeSections(sections: BriefingSection[]): BriefingSection[] {
    return sections.sort((a, b) => {
      // First sort by actionRequired
      if (a.actionRequired && !b.actionRequired) return -1;
      if (!a.actionRequired && b.actionRequired) return 1;

      // Then by priority number
      return a.priority - b.priority;
    });
  }

  /**
   * Calculate overall briefing priority
   */
  private calculateOverallPriority(sections: BriefingSection[]): 'low' | 'medium' | 'high' | 'critical' {
    const hasUrgentAction = sections.some(s => s.actionRequired);
    const avgPriority = sections.reduce((sum, s) => sum + s.priority, 0) / sections.length;

    if (hasUrgentAction && avgPriority <= 2) return 'critical';
    if (hasUrgentAction || avgPriority <= 3) return 'high';
    if (avgPriority <= 5) return 'medium';
    return 'low';
  }

  /**
   * Calculate estimated read time
   */
  private calculateReadTime(sections: BriefingSection[]): number {
    const wordsPerMinute = 200;
    let totalWords = 0;

    sections.forEach(section => {
      // Count words in content
      totalWords += section.content.split(' ').length;

      // Count words in items
      section.items?.forEach(item => {
        totalWords += item.text.split(' ').length;
      });
    });

    return Math.ceil(totalWords / wordsPerMinute);
  }

  /**
   * Get scheduled time for briefing
   */
  private getScheduledTime(): string {
    const scheduled = new Date();
    const [hours, minutes] = this.settings.deliveryTime.split(':').map(Number);
    scheduled.setHours(hours, minutes, 0, 0);

    if (this.variant === 'evening') {
      scheduled.setHours(scheduled.getHours() + 12); // Evening variant
    }

    return scheduled.toISOString();
  }
}

export default BriefingGenerator;