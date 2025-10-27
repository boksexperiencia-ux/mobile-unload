// Analytics services exports
export * from './analyticsService';
export * from './crashReporting';
export * from './performanceMonitoring';
export * from './userFeedbackService';
export * from './abTestingService';
export * from './featureUsageAnalytics';

// Initialize analytics services
export const initializeAnalyticsServices = async (): Promise<void> => {
  try {
    console.log('Initializing analytics services...');
    
    // Initialize analytics service
    const { analyticsService } = await import('./analyticsService');
    await analyticsService.initialize({
      enabled: true,
      batchSize: 20,
      flushInterval: 30000,
    });
    
    // Initialize crash reporting
    const { crashReporting } = await import('./crashReporting');
    await crashReporting.initialize({
      enabled: true,
      maxBreadcrumbs: 50,
      autoSend: true,
    });
    
    // Initialize performance monitoring
    const { performanceMonitor } = await import('./performanceMonitoring');
    await performanceMonitor.initialize();
    
    // Initialize user feedback service
    const { userFeedbackService } = await import('./userFeedbackService');
    await userFeedbackService.initialize({
      enabled: true,
      autoPrompts: true,
      maxPendingSubmissions: 50,
    });
    
    // Initialize A/B testing service
    const { abTestingService } = await import('./abTestingService');
    await abTestingService.initialize({
      enabled: true,
      autoAssign: true,
      persistAssignments: true,
    });
    
    // Initialize feature usage analytics
    const { featureUsageAnalytics } = await import('./featureUsageAnalytics');
    await featureUsageAnalytics.initialize();
    
    console.log('Analytics services initialized');
  } catch (error) {
    console.error('Failed to initialize analytics services:', error);
  }
};