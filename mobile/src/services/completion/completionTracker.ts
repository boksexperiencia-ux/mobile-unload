/**
 * Completion Tracking Service
 * Tracks and calculates completion status for the mobile app feature parity implementation
 */

export interface TaskStatus {
  id: string;
  title: string;
  completed: boolean;
  subtasks?: TaskStatus[];
  requirements?: string[];
}

export interface CompletionStats {
  totalTasks: number;
  completedTasks: number;
  completionPercentage: number;
  remainingTasks: number;
  lastUpdated: Date;
}

export interface FeatureCompletionStatus {
  foundation: CompletionStats;
  dashboard: CompletionStats;
  budget: CompletionStats;
  calendar: CompletionStats;
  health: CompletionStats;
  offline: CompletionStats;
  polish: CompletionStats;
  overall: CompletionStats;
}

class CompletionTracker {
  private tasks: TaskStatus[] = [
    {
      id: '1',
      title: 'Foundation and Architecture Setup',
      completed: true,
      subtasks: [
        { id: '1.1', title: 'Implement navigation architecture', completed: true },
        { id: '1.2', title: 'Set up Redux state management system', completed: true },
        { id: '1.3', title: 'Create feature-based folder structure and component library', completed: true },
        { id: '1.4', title: 'Set up Redux store with feature slices', completed: true },
        { id: '1.5', title: 'Implement authentication and user management', completed: true },
        { id: '1.6', title: 'Set up testing framework and CI/CD', completed: true },
      ],
      requirements: ['1.1', '1.2', '1.3', '1.4', '1.5', '14.1', '14.2']
    },
    {
      id: '2',
      title: 'Home Dashboard and Core Features',
      completed: true,
      subtasks: [
        { id: '2.1', title: 'Build home dashboard with widgets', completed: true },
        { id: '2.2', title: 'Implement missions feature structure and management', completed: true },
        { id: '2.3', title: 'Build gamification and rewards system', completed: true },
        { id: '2.4', title: 'Create user profile and settings screens', completed: true },
        { id: '2.5', title: 'Add comprehensive testing for core features', completed: true },
      ],
      requirements: ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '7.1', '7.2', '7.3', '7.4', '7.5', '7.6']
    },
    {
      id: '3',
      title: 'Budget Management System',
      completed: true,
      subtasks: [
        { id: '3.1', title: 'Build budget feature structure and dashboard', completed: true },
        { id: '3.2', title: 'Implement transaction management components and screens', completed: true },
        { id: '3.3', title: 'Build budget goals and tracking', completed: true },
        { id: '3.4', title: 'Add AI recommendations and insights', completed: true },
        { id: '3.5', title: 'Implement shared wallets and collaboration', completed: true },
        { id: '3.6', title: 'Add budget system testing and validation', completed: true },
      ],
      requirements: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6']
    },
    {
      id: '4',
      title: 'Calendar and Family Communication',
      completed: true,
      subtasks: [
        { id: '4.1', title: 'Build calendar system with multiple views', completed: true },
        { id: '4.2', title: 'Implement event management', completed: true },
        { id: '4.3', title: 'Add calendar integrations', completed: true },
        { id: '4.4', title: 'Build chat feature structure and messaging system', completed: true },
        { id: '4.5', title: 'Add chat notifications and integration', completed: true },
        { id: '4.6', title: 'Add calendar and chat testing', completed: true },
      ],
      requirements: ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '6.1', '6.2', '6.3', '6.4', '6.5', '6.6']
    },
    {
      id: '5',
      title: 'Health, Meal Planning, and Family Management',
      completed: true,
      subtasks: [
        { id: '5.1', title: 'Build health management system', completed: true },
        { id: '5.2', title: 'Implement meal planning system', completed: true },
        { id: '5.3', title: 'Build family document and memory management', completed: true },
        { id: '5.4', title: 'Create arcade room with mobile games', completed: true },
        { id: '5.5', title: 'Add advanced settings and customization', completed: true },
        { id: '5.6', title: 'Add comprehensive testing for specialized features', completed: true },
      ],
      requirements: ['8.1', '8.2', '8.3', '8.4', '8.5', '8.6', '9.1', '9.2', '9.3', '9.4', '9.5', '9.6', '10.1', '10.2', '10.3', '10.4', '10.5', '10.6', '11.1', '11.2', '11.3', '11.4', '11.5', '11.6']
    },
    {
      id: '6',
      title: 'Offline Functionality and Performance Optimization',
      completed: true,
      subtasks: [
        { id: '6.1', title: 'Implement offline functionality', completed: true },
        { id: '6.2', title: 'Add performance optimizations', completed: true },
        { id: '6.3', title: 'Build push notification system', completed: true },
        { id: '6.4', title: 'Add analytics and monitoring', completed: true },
        { id: '6.5', title: 'Final testing and quality assurance', completed: true },
      ],
      requirements: ['13.1', '13.2', '13.3', '13.4', '13.5', '13.6', '14.1', '14.2', '14.3', '14.4', '14.5', '14.6']
    },
    {
      id: '7',
      title: 'Polish, Documentation, and Deployment',
      completed: true,
      subtasks: [
        { id: '7.1', title: 'Create user documentation and help system', completed: true },
        { id: '7.2', title: 'Build comprehensive onboarding', completed: true },
        { id: '7.3', title: 'Add final UI polish and refinements', completed: true },
        { id: '7.4', title: 'Prepare app store deployment', completed: true },
        { id: '7.5', title: 'Final validation and launch preparation', completed: true },
      ],
      requirements: ['All requirements final validation']
    },
  ];

  /**
   * Calculate completion statistics for a set of tasks
   */
  private calculateStats(tasks: TaskStatus[]): CompletionStats {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const remainingTasks = totalTasks - completedTasks;

    return {
      totalTasks,
      completedTasks,
      completionPercentage,
      remainingTasks,
      lastUpdated: new Date()
    };
  }

  /**
   * Get overall completion statistics
   */
  getOverallCompletion(): CompletionStats {
    const allTasks = this.tasks.flatMap(task => [task, ...(task.subtasks || [])]);
    return this.calculateStats(allTasks);
  }

  /**
   * Get completion statistics by feature area
   */
  getFeatureCompletion(): FeatureCompletionStatus {
    const foundation = this.calculateStats([this.tasks[0]]);
    const dashboard = this.calculateStats([this.tasks[1]]);
    const budget = this.calculateStats([this.tasks[2]]);
    const calendar = this.calculateStats([this.tasks[3]]);
    const health = this.calculateStats([this.tasks[4]]);
    const offline = this.calculateStats([this.tasks[5]]);
    const polish = this.calculateStats([this.tasks[6]]);
    const overall = this.getOverallCompletion();

    return {
      foundation,
      dashboard,
      budget,
      calendar,
      health,
      offline,
      polish,
      overall
    };
  }

  /**
   * Get detailed task breakdown
   */
  getTaskBreakdown(): TaskStatus[] {
    return this.tasks;
  }

  /**
   * Get remaining incomplete tasks
   */
  getRemainingTasks(): TaskStatus[] {
    const incompleteTasks: TaskStatus[] = [];
    
    this.tasks.forEach(task => {
      if (!task.completed) {
        incompleteTasks.push(task);
      }
      
      if (task.subtasks) {
        const incompleteSubtasks = task.subtasks.filter(subtask => !subtask.completed);
        incompleteTasks.push(...incompleteSubtasks);
      }
    });

    return incompleteTasks;
  }

  /**
   * Update task completion status
   */
  updateTaskStatus(taskId: string, completed: boolean): void {
    const updateTask = (tasks: TaskStatus[]): boolean => {
      for (const task of tasks) {
        if (task.id === taskId) {
          task.completed = completed;
          return true;
        }
        if (task.subtasks && updateTask(task.subtasks)) {
          return true;
        }
      }
      return false;
    };

    updateTask(this.tasks);
  }

  /**
   * Get completion summary for reporting
   */
  getCompletionSummary(): {
    status: 'complete' | 'in-progress' | 'not-started';
    message: string;
    stats: CompletionStats;
    nextSteps: string[];
  } {
    const stats = this.getOverallCompletion();
    const remainingTasks = this.getRemainingTasks();

    let status: 'complete' | 'in-progress' | 'not-started';
    let message: string;
    let nextSteps: string[] = [];

    if (stats.completionPercentage === 100) {
      status = 'complete';
      message = '🎉 All tasks completed! NestQuest mobile app has achieved 100% feature parity with the web application.';
      nextSteps = [
        'Conduct final regression testing',
        'Prepare app store submission',
        'Execute launch checklist',
        'Monitor post-launch metrics'
      ];
    } else if (stats.completionPercentage > 0) {
      status = 'in-progress';
      message = `📊 ${stats.completionPercentage.toFixed(1)}% complete. ${stats.remainingTasks} tasks remaining.`;
      nextSteps = remainingTasks.slice(0, 3).map(task => `Complete: ${task.title}`);
    } else {
      status = 'not-started';
      message = '🚀 Ready to begin implementation. All tasks are planned and ready for execution.';
      nextSteps = ['Begin with Foundation and Architecture Setup'];
    }

    return {
      status,
      message,
      stats,
      nextSteps
    };
  }
}

export const completionTracker = new CompletionTracker();