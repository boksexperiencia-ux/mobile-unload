import { AppState, AppStateStatus, InteractionManager } from 'react-native';
import { performanceMonitoring } from './performanceMonitoring';
import { memoryManager } from './memoryManager';
import { imageCacheManager } from './imageOptimization';
import { navigationOptimization } from './navigationOptimization';
import { animationOptimization } from './animationOptimization';

// Performance optimization levels
export type OptimizationLevel = 'battery' | 'balanced' | 'performance';

// Performance optimization configuration
interface PerformanceConfig {
  level: OptimizationLevel;
  enableLazyLoading: boolean;
  enableImageOptimization: boolean;
  enableMemoryManagement: boolean;
  enableNavigationOptimization: boolean;
  enableAnimationOptimization: boolean;
  maxConcurrentAnimations: number;
  imageQuality: number;
  cacheSize: number; // MB
  memoryThreshold: number; // percentage
}

// Default configurations for different optimization levels
const DEFAULT_CONFIGS: Record<OptimizationLevel, PerformanceConfig> = {
  battery: {
    level: 'battery',
    enableLazyLoading: true,
    enableImageOptimization: true,
    enableMemoryManagement: true,
    enableNavigationOptimization: true,
    enableAnimationOptimization: true,
    maxConcurrentAnimations: 3,
    imageQuality: 0.6,
    cacheSize: 50,
    memoryThreshold: 70,
  },
  balanced: {
    level: 'balanced',
    enableLazyLoading: true,
    enableImageOptimization: true,
    enableMemoryManagement: true,
    enableNavigationOptimization: true,
    enableAnimationOptimization: true,
    maxConcurrentAnimations: 6,
    imageQuality: 0.8,
    cacheSize: 100,
    memoryThreshold: 80,
  },
  performance: {
    level: 'performance',
    enableLazyLoading: false,
    enableImageOptimization: true,
    enableMemoryManagement: false,
    enableNavigationOptimization: true,
    enableAnimationOptimization: false,
    maxConcurrentAnimations: 10,
    imageQuality: 0.9,
    cacheSize: 200,
    memoryThreshold: 90,
  },
};

// Performance optimizer service
class PerformanceOptimizerService {
  private config: PerformanceConfig = DEFAULT_CONFIGS.balanced;
  private isInitialized = false;
  private appStateSubscription: any = null;
  private optimizationInterval: ReturnType<typeof setTimeout> | null = null;
  private listeners: Array<(config: PerformanceConfig) => void> = [];

  // Initialize performance optimizer
  async initialize(level: OptimizationLevel = 'balanced'): Promise<void> {
    if (this.isInitialized) return;

    console.log(`Initializing performance optimizer with level: ${level}`);
    
    this.config = { ...DEFAULT_CONFIGS[level] };
    
    // Start performance monitoring
    if (this.config.enableMemoryManagement) {
      performanceMonitoring.startMonitoring();
    }

    // Setup app state listener
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);

    // Start optimization loop
    this.startOptimizationLoop();

    // Apply initial optimizations
    await this.applyOptimizations();

    this.isInitialized = true;
    console.log('Performance optimizer initialized');
  }

  // Handle app state changes
  private handleAppStateChange = (nextAppState: AppStateStatus) => {
    console.log(`App state changed to: ${nextAppState}`);
    
    if (nextAppState === 'background') {
      this.optimizeForBackground();
    } else if (nextAppState === 'active') {
      this.optimizeForForeground();
    }
  };

  // Start optimization loop
  private startOptimizationLoop(): void {
    if (this.optimizationInterval) {
      clearInterval(this.optimizationInterval);
    }

    // Run optimizations every 30 seconds
    this.optimizationInterval = setInterval(() => {
      this.runPeriodicOptimizations();
    }, 30000);
  }

  // Apply all optimizations based on current config
  private async applyOptimizations(): Promise<void> {
    try {
      console.log('Applying performance optimizations...');

      // Memory management optimizations
      if (this.config.enableMemoryManagement) {
        await this.optimizeMemoryUsage();
      }

      // Image optimization
      if (this.config.enableImageOptimization) {
        await this.optimizeImageCache();
      }

      // Navigation optimization
      if (this.config.enableNavigationOptimization) {
        this.optimizeNavigation();
      }

      // Animation optimization
      if (this.config.enableAnimationOptimization) {
        this.optimizeAnimations();
      }

      console.log('Performance optimizations applied');
    } catch (error) {
      console.error('Error applying optimizations:', error);
    }
  }

  // Optimize memory usage
  private async optimizeMemoryUsage(): Promise<void> {
    const memoryStatus = memoryManager.getMemoryStatus();
    
    if (memoryStatus.usage.usedJSHeapSize && memoryStatus.usage.jsHeapSizeLimit) {
      const percentage = (memoryStatus.usage.usedJSHeapSize / memoryStatus.usage.jsHeapSizeLimit) * 100;
      
      if (percentage > this.config.memoryThreshold) {
        console.log(`Memory usage high (${percentage.toFixed(1)}%), triggering cleanup`);
        await memoryManager.forceCleanup();
      }
    }
  }

  // Optimize image cache
  private async optimizeImageCache(): Promise<void> {
    const cacheSize = await imageCacheManager.getCacheSize();
    const cacheSizeMB = cacheSize / (1024 * 1024);
    
    if (cacheSizeMB > this.config.cacheSize) {
      console.log(`Image cache size (${cacheSizeMB.toFixed(1)}MB) exceeds limit, managing cache`);
      await imageCacheManager.manageCacheSize();
    }
  }

  // Optimize navigation
  private optimizeNavigation(): void {
    navigationOptimization.optimizeNavigation();
  }

  // Optimize animations
  private optimizeAnimations(): void {
    animationOptimization.optimizePerformance();
  }

  // Optimize for background state
  private async optimizeForBackground(): Promise<void> {
    console.log('Optimizing for background state');
    
    // Reduce memory usage
    if (this.config.enableMemoryManagement) {
      await memoryManager.forceCleanup();
    }

    // Clear expired image cache
    if (this.config.enableImageOptimization) {
      await imageCacheManager.clearExpiredCache();
    }

    // Cancel non-critical animations
    if (this.config.enableAnimationOptimization) {
      animationOptimization.cancelAllAnimations();
    }

    // Reduce monitoring frequency
    if (this.optimizationInterval) {
      clearInterval(this.optimizationInterval);
      // Check every 60 seconds in background
      this.optimizationInterval = setInterval(() => {
        this.runPeriodicOptimizations();
      }, 60000);
    }
  }

  // Optimize for foreground state
  private async optimizeForForeground(): Promise<void> {
    console.log('Optimizing for foreground state');
    
    // Resume normal optimization frequency
    this.startOptimizationLoop();
    
    // Apply optimizations
    await this.applyOptimizations();
  }

  // Run periodic optimizations
  private async runPeriodicOptimizations(): Promise<void> {
    try {
      // Check memory usage
      if (this.config.enableMemoryManagement) {
        await this.optimizeMemoryUsage();
      }

      // Manage image cache
      if (this.config.enableImageOptimization) {
        await this.optimizeImageCache();
      }

      // Optimize navigation patterns
      if (this.config.enableNavigationOptimization) {
        this.optimizeNavigation();
      }

      // Optimize animation performance
      if (this.config.enableAnimationOptimization) {
        this.optimizeAnimations();
      }
    } catch (error) {
      console.error('Error in periodic optimizations:', error);
    }
  }

  // Change optimization level
  async setOptimizationLevel(level: OptimizationLevel): Promise<void> {
    console.log(`Changing optimization level to: ${level}`);
    
    const oldConfig = this.config;
    this.config = { ...DEFAULT_CONFIGS[level] };
    
    // Apply new optimizations
    await this.applyOptimizations();
    
    // Notify listeners
    this.listeners.forEach(listener => listener(this.config));
    
    console.log(`Optimization level changed from ${oldConfig.level} to ${level}`);
  }

  // Update specific configuration
  async updateConfig(updates: Partial<PerformanceConfig>): Promise<void> {
    this.config = { ...this.config, ...updates };
    await this.applyOptimizations();
    
    // Notify listeners
    this.listeners.forEach(listener => listener(this.config));
  }

  // Get current configuration
  getConfig(): PerformanceConfig {
    return { ...this.config };
  }

  // Get performance statistics
  getPerformanceStats(): {
    memoryUsage: any;
    cacheSize: number;
    navigationStats: any;
    animationStats: any;
    optimizationLevel: OptimizationLevel;
  } {
    return {
      memoryUsage: memoryManager.getMemoryStatus(),
      cacheSize: 0, // Would be populated by actual cache size
      navigationStats: navigationOptimization.getNavigationStats(),
      animationStats: animationOptimization.getPerformanceStats(),
      optimizationLevel: this.config.level,
    };
  }

  // Add configuration listener
  addConfigListener(callback: (config: PerformanceConfig) => void): () => void {
    this.listeners.push(callback);
    
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Force optimization run
  async forceOptimization(): Promise<void> {
    console.log('Force running all optimizations');
    await this.applyOptimizations();
  }

  // Get optimization recommendations
  getOptimizationRecommendations(): Array<{
    type: string;
    message: string;
    action: () => Promise<void>;
  }> {
    const recommendations: Array<{
      type: string;
      message: string;
      action: () => Promise<void>;
    }> = [];

    const stats = this.getPerformanceStats();
    
    // Memory recommendations
    if (stats.memoryUsage.usage.usedJSHeapSize && stats.memoryUsage.usage.jsHeapSizeLimit) {
      const percentage = (stats.memoryUsage.usage.usedJSHeapSize / stats.memoryUsage.usage.jsHeapSizeLimit) * 100;
      
      if (percentage > 85) {
        recommendations.push({
          type: 'memory',
          message: `High memory usage (${percentage.toFixed(1)}%). Consider clearing cache or reducing concurrent operations.`,
          action: async () => await memoryManager.forceCleanup(),
        });
      }
    }

    // Navigation recommendations
    if (stats.navigationStats.averageLoadTime > 1000) {
      recommendations.push({
        type: 'navigation',
        message: `Slow navigation (${stats.navigationStats.averageLoadTime.toFixed(0)}ms average). Consider enabling screen preloading.`,
        action: async () => this.optimizeNavigation(),
      });
    }

    // Animation recommendations
    if (stats.animationStats.slowAnimations > 0) {
      recommendations.push({
        type: 'animation',
        message: `${stats.animationStats.slowAnimations} slow animations detected. Consider reducing animation complexity.`,
        action: async () => this.optimizeAnimations(),
      });
    }

    return recommendations;
  }

  // Destroy optimizer
  destroy(): void {
    console.log('Destroying performance optimizer');
    
    if (this.optimizationInterval) {
      clearInterval(this.optimizationInterval);
      this.optimizationInterval = null;
    }

    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }

    performanceMonitoring.stopMonitoring();
    
    this.listeners = [];
    this.isInitialized = false;
  }
}

// Export singleton instance
export const performanceOptimizer = new PerformanceOptimizerService();

import React from 'react';

// React hook for performance optimization
export const usePerformanceOptimizer = () => {
  const [config, setConfig] = React.useState(performanceOptimizer.getConfig());
  const [stats, setStats] = React.useState(performanceOptimizer.getPerformanceStats());

  React.useEffect(() => {
    // Initialize optimizer
    performanceOptimizer.initialize();

    // Setup listeners
    const unsubscribeConfig = performanceOptimizer.addConfigListener(setConfig);

    // Update stats periodically
    const interval = setInterval(() => {
      setStats(performanceOptimizer.getPerformanceStats());
    }, 5000);

    return () => {
      unsubscribeConfig();
      clearInterval(interval);
    };
  }, []);

  const setOptimizationLevel = React.useCallback(async (level: OptimizationLevel) => {
    await performanceOptimizer.setOptimizationLevel(level);
  }, []);

  const forceOptimization = React.useCallback(async () => {
    await performanceOptimizer.forceOptimization();
  }, []);

  const getRecommendations = React.useCallback(() => {
    return performanceOptimizer.getOptimizationRecommendations();
  }, []);

  return {
    config,
    stats,
    setOptimizationLevel,
    forceOptimization,
    getRecommendations,
  };
};