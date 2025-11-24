/**
 * Performance Monitoring Utility
 * Tracks screen load times, render performance, and optimization metrics
 */

import { InteractionManager, Platform } from 'react-native';

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

// Note: PerformanceObserver is not available in React Native
// Using InteractionManager and performance.now() for performance tracking instead

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetric> = new Map();
  // private observers: PerformanceObserver[] = []; // Not available in React Native

  /**
   * Start tracking a performance metric
   */
  startMeasure(name: string, metadata?: Record<string, any>): void {
    this.metrics.set(name, {
      name,
      startTime: performance.now(),
      metadata,
    });
  }

  /**
   * End tracking and calculate duration
   */
  endMeasure(name: string): number | null {
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`Performance metric "${name}" not found`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    metric.endTime = endTime;
    metric.duration = duration;

    // Log if duration exceeds threshold (2 seconds)
    if (duration > 2000) {
      console.warn(`Performance warning: "${name}" took ${duration.toFixed(2)}ms`);
    }

    return duration;
  }

  /**
   * Get a specific metric
   */
  getMetric(name: string): PerformanceMetric | undefined {
    return this.metrics.get(name);
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): PerformanceMetric[] {
    return Array.from(this.metrics.values());
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics.clear();
  }

  /**
   * Measure screen transition time
   */
  measureScreenTransition(screenName: string): Promise<number> {
    return new Promise((resolve) => {
      const startTime = performance.now();

      InteractionManager.runAfterInteractions(() => {
        const duration = performance.now() - startTime;
        console.log(`Screen "${screenName}" transition took ${duration.toFixed(2)}ms`);
        resolve(duration);
      });
    });
  }

  /**
   * Track component render time
   */
  trackRenderTime(componentName: string, renderFn: () => void): void {
    const startTime = performance.now();
    renderFn();
    const duration = performance.now() - startTime;

    if (duration > 16.67) {
      // Exceeds 60fps frame budget
      console.warn(
        `Render warning: "${componentName}" took ${duration.toFixed(2)}ms (exceeds 60fps budget)`
      );
    }
  }

  /**
   * Measure async operation
   */
  async measureAsync<T>(
    name: string,
    operation: () => Promise<T>
  ): Promise<T> {
    this.startMeasure(name);
    try {
      const result = await operation();
      this.endMeasure(name);
      return result;
    } catch (error) {
      this.endMeasure(name);
      throw error;
    }
  }

  /**
   * Report performance summary
   */
  reportSummary(): void {
    const metrics = this.getAllMetrics();

    if (metrics.length === 0) {
      console.log('No performance metrics recorded');
      return;
    }

    console.log('\n=== Performance Summary ===');
    metrics.forEach((metric) => {
      if (metric.duration) {
        console.log(
          `${metric.name}: ${metric.duration.toFixed(2)}ms`,
          metric.metadata ? JSON.stringify(metric.metadata) : ''
        );
      }
    });
    console.log('===========================\n');
  }
}

// Singleton instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * Hook to measure component mount time
 */
export const useMountTime = (componentName: string): (() => void) => {
  const mountTime = performance.now();

  // Log on unmount
  return () => {
    const duration = performance.now() - mountTime;
    console.log(`Component "${componentName}" was mounted for ${duration.toFixed(2)}ms`);
  };
};

/**
 * Decorator to measure function execution time
 */
export function measurePerformance(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
  const originalMethod = descriptor.value;

  descriptor.value = function (...args: any[]) {
    const startTime = performance.now();
    const result = originalMethod.apply(this, args);
    const duration = performance.now() - startTime;

    if (duration > 100) {
      console.warn(`Method "${propertyKey}" took ${duration.toFixed(2)}ms`);
    }

    return result;
  };

  return descriptor;
}

/**
 * Check if app is running in low-performance mode
 */
export const shouldReduceMotion = (): boolean => {
  // On web, check prefers-reduced-motion
  if (Platform.OS === 'web') {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // On mobile, we could check device capabilities
  // For now, return false
  return false;
};

/**
 * Optimize image loading based on network and device
 */
export const getOptimizedImageSize = (
  originalWidth: number,
  originalHeight: number,
  maxWidth: number = 400
): { width: number; height: number } => {
  if (originalWidth <= maxWidth) {
    return { width: originalWidth, height: originalHeight };
  }

  const ratio = maxWidth / originalWidth;
  return {
    width: maxWidth,
    height: Math.round(originalHeight * ratio),
  };
};

/**
 * Throttle function calls for performance
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  let previous = 0;

  return function (this: any, ...args: Parameters<T>) {
    const now = Date.now();
    const remaining = wait - (now - previous);

    if (remaining <= 0 || remaining > wait) {
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
      previous = now;
      func.apply(this, args);
    } else if (!timeout) {
      timeout = setTimeout(() => {
        previous = Date.now();
        timeout = null;
        func.apply(this, args);
      }, remaining);
    }
  };
}

/**
 * Debounce function calls for performance
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function (this: any, ...args: Parameters<T>) {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}

/**
 * Memoize expensive calculations
 */
export function memoize<T extends (...args: any[]) => any>(
  func: T
): T {
  const cache = new Map<string, ReturnType<T>>();

  return ((...args: Parameters<T>): ReturnType<T> => {
    const key = JSON.stringify(args);

    if (cache.has(key)) {
      return cache.get(key)!;
    }

    const result = func(...args);
    cache.set(key, result);
    return result;
  }) as T;
}

/**
 * Measure bundle size impact
 */
export const logBundleStats = (): void => {
  if (__DEV__) {
    console.log('\n=== Bundle Stats ===');
    console.log(`Platform: ${Platform.OS}`);
    console.log(`Environment: ${__DEV__ ? 'Development' : 'Production'}`);
    console.log('====================\n');
  }
};
