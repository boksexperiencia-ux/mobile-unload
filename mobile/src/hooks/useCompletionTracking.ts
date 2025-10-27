/**
 * Completion Tracking Hook
 * Provides access to completion tracking functionality throughout the app
 */

import { useState, useEffect, useCallback } from 'react';
import { completionTracker, CompletionStats, FeatureCompletionStatus, TaskStatus } from '../services/completion/completionTracker';

export interface UseCompletionTrackingReturn {
  // Stats
  overallCompletion: CompletionStats;
  featureCompletion: FeatureCompletionStatus;
  
  // Tasks
  allTasks: TaskStatus[];
  remainingTasks: TaskStatus[];
  
  // Summary
  completionSummary: {
    status: 'complete' | 'in-progress' | 'not-started';
    message: string;
    stats: CompletionStats;
    nextSteps: string[];
  };
  
  // Actions
  updateTaskStatus: (taskId: string, completed: boolean) => void;
  refreshData: () => void;
  
  // State
  isLoading: boolean;
  lastUpdated: Date;
}

export const useCompletionTracking = (): UseCompletionTrackingReturn => {
  const [overallCompletion, setOverallCompletion] = useState<CompletionStats>(() => 
    completionTracker.getOverallCompletion()
  );
  
  const [featureCompletion, setFeatureCompletion] = useState<FeatureCompletionStatus>(() => 
    completionTracker.getFeatureCompletion()
  );
  
  const [allTasks, setAllTasks] = useState<TaskStatus[]>(() => 
    completionTracker.getTaskBreakdown()
  );
  
  const [remainingTasks, setRemainingTasks] = useState<TaskStatus[]>(() => 
    completionTracker.getRemainingTasks()
  );
  
  const [completionSummary, setCompletionSummary] = useState(() => 
    completionTracker.getCompletionSummary()
  );
  
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Refresh all data from the completion tracker
  const refreshData = useCallback(() => {
    setIsLoading(true);
    
    try {
      setOverallCompletion(completionTracker.getOverallCompletion());
      setFeatureCompletion(completionTracker.getFeatureCompletion());
      setAllTasks(completionTracker.getTaskBreakdown());
      setRemainingTasks(completionTracker.getRemainingTasks());
      setCompletionSummary(completionTracker.getCompletionSummary());
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error refreshing completion data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update task status and refresh data
  const updateTaskStatus = useCallback((taskId: string, completed: boolean) => {
    try {
      completionTracker.updateTaskStatus(taskId, completed);
      refreshData();
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  }, [refreshData]);

  // Auto-refresh data periodically (every 5 minutes)
  useEffect(() => {
    const interval = setInterval(refreshData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [refreshData]);

  return {
    overallCompletion,
    featureCompletion,
    allTasks,
    remainingTasks,
    completionSummary,
    updateTaskStatus,
    refreshData,
    isLoading,
    lastUpdated,
  };
};

// Utility hooks for specific use cases

/**
 * Hook for getting just the overall completion percentage
 */
export const useOverallProgress = (): {
  percentage: number;
  isComplete: boolean;
  remainingCount: number;
} => {
  const { overallCompletion } = useCompletionTracking();
  
  return {
    percentage: overallCompletion.completionPercentage,
    isComplete: overallCompletion.completionPercentage === 100,
    remainingCount: overallCompletion.remainingTasks,
  };
};

/**
 * Hook for getting feature-specific completion status
 */
export const useFeatureProgress = (feature: keyof FeatureCompletionStatus): CompletionStats => {
  const { featureCompletion } = useCompletionTracking();
  return featureCompletion[feature];
};

/**
 * Hook for getting completion status for dashboard display
 */
export const useCompletionStatus = (): {
  status: 'complete' | 'in-progress' | 'not-started';
  message: string;
  percentage: number;
  nextSteps: string[];
} => {
  const { completionSummary } = useCompletionTracking();
  
  return {
    status: completionSummary.status,
    message: completionSummary.message,
    percentage: completionSummary.stats.completionPercentage,
    nextSteps: completionSummary.nextSteps,
  };
};