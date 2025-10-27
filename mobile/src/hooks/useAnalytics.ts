import { useCallback, useEffect, useState } from 'react';
import { 
  analyticsService, 
  UserProperties 
} from '../services/analytics/analyticsService';
import { 
  crashReporting, 
  CrashReport 
} from '../services/analytics/crashReporting';
import { 
  performanceMonitor, 
  PerformanceMetric 
} from '../services/analytics/performanceMonitoring';
import { 
  userFeedbackService,
  FeedbackSubmission,
  FeedbackAttachment 
} from '../services/analytics/userFeedbackService';
import { 
  abTestingService,
  ABTest 
} from '../services/analytics/abTestingService';
import { 
  featureUsageAnalytics,
  FeatureUsage,
  FeatureInsight 
} from '../services/analytics/featureUsageAnalytics';

export interface AnalyticsHook {
  // Analytics
  trackEvent: (name: string, properties?: Record<string, any>) => Promise<void>;
  trackScreenView: (screenName: string, properties?: Record<string, any>) => Promise<void>;
  trackUserAction: (action: string, target: string, properties?: Record<string, any>) => Promise<void>;
  trackFeatureUsage: (feature: string, action: string, properties?: Record<string, any>) => Promise<void>;
  trackConversion: (event: string, value?: number, currency?: string, properties?: Record<string, any>) => Promise<void>;
  setUserProperties: (properties: Partial<UserProperties>) => Promise<void>;
  setUserId: (userId: string) => Promise<void>;
  
  // Crash Reporting
  reportError: (error: Error, context?: Record<string, any>) => Promise<string>;
  addBreadcrumb: (message: string, category?: string, level?: 'debug' | 'info' | 'warning' | 'error', data?: Record<string, any>) => void;
  setUserContext: (userId: string, email?: string, username?: string) => void;
  
  // Performance Monitoring
  startScreenTracking: (screenName: string) => void;
  endScreenTracking: (screenName: string) => void;
  recordMetric: (name: string, value: number, unit: string, tags?: Record<string, string>) => void;
  
  // User Feedback
  submitFeedback: (feedback: Omit<FeedbackSubmission, 'id' | 'deviceInfo' | 'context' | 'status'>) => Promise<string>;
  submitRating: (rating: number, category: string, comment?: string) => Promise<string>;
  submitBugReport: (title: string, description: string, steps: string[], expectedBehavior: string, actualBehavior: string, attachments?: FeedbackAttachment[]) => Promise<string>;
  submitFeatureRequest: (title: string, description: string, useCase: string, priority?: 'low' | 'medium' | 'high') => Promise<string>;
  showFeedbackPrompt: (promptId: string) => Promise<boolean>;
  
  // A/B Testing
  getVariant: (testId: string) => string | null;
  getVariantConfig: (testId: string) => Record<string, any> | null;
  isInTest: (testId: string) => boolean;
  isInControl: (testId: string) => boolean;
  trackABTestConversion: (testId: string, eventName: string, properties?: Record<string, any>) => Promise<void>;
  
  // Feature Usage Analytics
  startFeatureUsage: (featureId: string, featureName: string, category: string, properties?: Record<string, any>) => Promise<string>;
  trackFeatureAction: (sessionId: string, actionId: string, actionName: string, properties?: Record<string, any>) => Promise<void>;
  endFeatureUsage: (sessionId: string, completed?: boolean, exitPoint?: string, properties?: Record<string, any>) => Promise<void>;
  trackFeatureConversion: (featureId: string, eventName: string, sessionId?: string, properties?: Record<string, any>) => Promise<void>;
  getFeatureStats: (featureId: string) => FeatureUsage | null;
  getUsageInsights: () => FeatureInsight[];
  
  // State
  analyticsSummary: any;
  crashReports: CrashReport[];
  performanceSummary: any;
  feedbackAnalytics: any;
  abTestingSummary: any;
  featureUsageStats: FeatureUsage[];
}

export const useAnalytics = (): AnalyticsHook => {
  const [analyticsSummary, setAnalyticsSummary] = useState(analyticsService.getAnalyticsSummary());
  const [crashReports, setCrashReports] = useState<CrashReport[]>(crashReporting.getCrashReports());
  const [performanceSummary, setPerformanceSummary] = useState(performanceMonitor.getPerformanceSummary());
  const [feedbackAnalytics, setFeedbackAnalytics] = useState(userFeedbackService.getFeedbackAnalytics());
  const [abTestingSummary, setABTestingSummary] = useState(abTestingService.getABTestingSummary());
  const [featureUsageStats, setFeatureUsageStats] = useState<FeatureUsage[]>(featureUsageAnalytics.getAllFeatureStats());

  // Update summaries periodically
  useEffect(() => {
    const updateSummaries = () => {
      setAnalyticsSummary(analyticsService.getAnalyticsSummary());
      setCrashReports(crashReporting.getCrashReports());
      setPerformanceSummary(performanceMonitor.getPerformanceSummary());
      setFeedbackAnalytics(userFeedbackService.getFeedbackAnalytics());
      setABTestingSummary(abTestingService.getABTestingSummary());
      setFeatureUsageStats(featureUsageAnalytics.getAllFeatureStats());
    };

    const interval = setInterval(updateSummaries, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // Analytics methods
  const trackEvent = useCallback(async (name: string, properties?: Record<string, any>): Promise<void> => {
    await analyticsService.trackEvent(name, properties);
  }, []);

  const trackScreenView = useCallback(async (screenName: string, properties?: Record<string, any>): Promise<void> => {
    await analyticsService.trackScreenView(screenName, properties);
  }, []);

  const trackUserAction = useCallback(async (action: string, target: string, properties?: Record<string, any>): Promise<void> => {
    await analyticsService.trackUserAction(action, target, properties);
  }, []);

  const trackFeatureUsage = useCallback(async (feature: string, action: string, properties?: Record<string, any>): Promise<void> => {
    await analyticsService.trackFeatureUsage(feature, action, properties);
  }, []);

  const trackConversion = useCallback(async (event: string, value?: number, currency?: string, properties?: Record<string, any>): Promise<void> => {
    await analyticsService.trackConversion(event, value, currency, properties);
  }, []);

  const setUserProperties = useCallback(async (properties: Partial<UserProperties>): Promise<void> => {
    await analyticsService.setUserProperties(properties);
  }, []);

  const setUserId = useCallback(async (userId: string): Promise<void> => {
    await analyticsService.setUserId(userId);
  }, []);

  // Crash reporting methods
  const reportError = useCallback(async (error: Error, context?: Record<string, any>): Promise<string> => {
    return crashReporting.reportCrash(error, context);
  }, []);

  const addBreadcrumb = useCallback((
    message: string, 
    category: string = 'default', 
    level: 'debug' | 'info' | 'warning' | 'error' = 'info', 
    data?: Record<string, any>
  ): void => {
    crashReporting.addBreadcrumb(message, category, level, data);
  }, []);

  const setUserContext = useCallback((userId: string, email?: string, username?: string): void => {
    crashReporting.setUserContext(userId, email, username);
  }, []);

  // Performance monitoring methods
  const startScreenTracking = useCallback((screenName: string): void => {
    performanceMonitor.startScreenTracking(screenName);
  }, []);

  const endScreenTracking = useCallback((screenName: string): void => {
    performanceMonitor.endScreenTracking(screenName);
  }, []);

  const recordMetric = useCallback((name: string, value: number, unit: string, tags?: Record<string, string>): void => {
    performanceMonitor.recordMetric(name, value, unit, tags);
  }, []);

  // User Feedback methods
  const submitFeedback = useCallback(async (feedback: Omit<FeedbackSubmission, 'id' | 'deviceInfo' | 'context' | 'status'>): Promise<string> => {
    return userFeedbackService.submitFeedback(feedback);
  }, []);

  const submitRating = useCallback(async (rating: number, category: string, comment?: string): Promise<string> => {
    return userFeedbackService.submitRating(rating, category, comment);
  }, []);

  const submitBugReport = useCallback(async (
    title: string,
    description: string,
    steps: string[],
    expectedBehavior: string,
    actualBehavior: string,
    attachments?: FeedbackAttachment[]
  ): Promise<string> => {
    return userFeedbackService.submitBugReport(title, description, steps, expectedBehavior, actualBehavior, attachments);
  }, []);

  const submitFeatureRequest = useCallback(async (
    title: string,
    description: string,
    useCase: string,
    priority: 'low' | 'medium' | 'high' = 'medium'
  ): Promise<string> => {
    return userFeedbackService.submitFeatureRequest(title, description, useCase, priority);
  }, []);

  const showFeedbackPrompt = useCallback(async (promptId: string): Promise<boolean> => {
    return userFeedbackService.showFeedbackPrompt(promptId);
  }, []);

  // A/B Testing methods
  const getVariant = useCallback((testId: string): string | null => {
    return abTestingService.getVariant(testId);
  }, []);

  const getVariantConfig = useCallback((testId: string): Record<string, any> | null => {
    return abTestingService.getVariantConfig(testId);
  }, []);

  const isInTest = useCallback((testId: string): boolean => {
    return abTestingService.isInTest(testId);
  }, []);

  const isInControl = useCallback((testId: string): boolean => {
    return abTestingService.isInControl(testId);
  }, []);

  const trackABTestConversion = useCallback(async (testId: string, eventName: string, properties?: Record<string, any>): Promise<void> => {
    return abTestingService.trackConversion(testId, eventName, properties);
  }, []);

  // Feature Usage Analytics methods
  const startFeatureUsage = useCallback(async (
    featureId: string,
    featureName: string,
    category: string,
    properties?: Record<string, any>
  ): Promise<string> => {
    const userProps = analyticsService.getAnalyticsSummary().userProperties;
    return featureUsageAnalytics.startFeatureUsage(featureId, featureName, category, userProps?.userId, properties);
  }, []);

  const trackFeatureAction = useCallback(async (
    sessionId: string,
    actionId: string,
    actionName: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    return featureUsageAnalytics.trackFeatureAction(sessionId, actionId, actionName, properties);
  }, []);

  const endFeatureUsage = useCallback(async (
    sessionId: string,
    completed: boolean = false,
    exitPoint?: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    return featureUsageAnalytics.endFeatureUsage(sessionId, completed, exitPoint, properties);
  }, []);

  const trackFeatureConversion = useCallback(async (
    featureId: string,
    eventName: string,
    sessionId?: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    return featureUsageAnalytics.trackFeatureConversion(featureId, eventName, sessionId, properties);
  }, []);

  const getFeatureStats = useCallback((featureId: string): FeatureUsage | null => {
    return featureUsageAnalytics.getFeatureStats(featureId);
  }, []);

  const getUsageInsights = useCallback((): FeatureInsight[] => {
    return featureUsageAnalytics.getUsageInsights();
  }, []);

  return {
    // Analytics
    trackEvent,
    trackScreenView,
    trackUserAction,
    trackFeatureUsage,
    trackConversion,
    setUserProperties,
    setUserId,
    
    // Crash Reporting
    reportError,
    addBreadcrumb,
    setUserContext,
    
    // Performance Monitoring
    startScreenTracking,
    endScreenTracking,
    recordMetric,
    
    // User Feedback
    submitFeedback,
    submitRating,
    submitBugReport,
    submitFeatureRequest,
    showFeedbackPrompt,
    
    // A/B Testing
    getVariant,
    getVariantConfig,
    isInTest,
    isInControl,
    trackABTestConversion,
    
    // Feature Usage Analytics
    startFeatureUsage,
    trackFeatureAction,
    endFeatureUsage,
    trackFeatureConversion,
    getFeatureStats,
    getUsageInsights,
    
    // State
    analyticsSummary,
    crashReports,
    performanceSummary,
    feedbackAnalytics,
    abTestingSummary,
    featureUsageStats,
  };
};

// Screen tracking hook
export const useScreenTracking = (screenName: string) => {
  const { startScreenTracking, endScreenTracking, trackScreenView } = useAnalytics();

  useEffect(() => {
    startScreenTracking(screenName);
    trackScreenView(screenName);

    return () => {
      endScreenTracking(screenName);
    };
  }, [screenName, startScreenTracking, endScreenTracking, trackScreenView]);
};

// Error boundary hook
export const useErrorBoundary = () => {
  const { reportError, addBreadcrumb } = useAnalytics();

  const captureError = useCallback((error: Error, errorInfo?: any) => {
    addBreadcrumb('Error boundary caught error', 'error', 'error', errorInfo);
    reportError(error, { errorBoundary: true, ...errorInfo });
  }, [reportError, addBreadcrumb]);

  return { captureError };
};