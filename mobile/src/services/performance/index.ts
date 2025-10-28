// Performance services exports
export * from './lazyLoading';
export * from './imageOptimization';
export * from './memoryManager';
export * from './pagination';
export * from './animations';
export * from './navigationOptimization';
export * from './performanceMonitoring';
export * from './animationOptimization';
export * from './performanceOptimizer';

// Initialize performance services
export const initializePerformanceServices = async (): Promise<void> => {
  try {
    console.log('Initializing performance services...');
    
    // Initialize image optimization
    const { initializeImageOptimization } = await import('./imageOptimization');
    await initializeImageOptimization();
    
    // Initialize performance monitoring
    const { performanceMonitoring } = await import('./performanceMonitoring');
    performanceMonitoring.startMonitoring();
    
    // Initialize performance optimizer
    const { performanceOptimizer } = await import('./performanceOptimizer');
    await performanceOptimizer.initialize('balanced');
    
    // Preload critical screens - TEMPORARILY DISABLED to fix unknown module error
    // const { preloadCriticalScreens } = await import('./lazyLoading');
    // await preloadCriticalScreens();
    
    console.log('Performance services initialized');
  } catch (error) {
    console.error('Failed to initialize performance services:', error);
  }
};