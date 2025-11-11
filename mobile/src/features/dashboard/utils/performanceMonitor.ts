/**
 * Performance Monitoring Utility
 * Track and log performance metrics for the app grid
 */

import React from 'react';
import { InteractionManager } from 'react-native';

/**
 * Performance metric types
 */
export interface PerformanceMetric {
  name: string;
  duration: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

/**
 * Performance threshold constants (in milliseconds)
 */
export const PerformanceThresholds = {
  GRID_RENDER: 100, // Grid should render in < 100ms
  ICON_RENDER: 16, // Each icon should render in < 16ms (60fps)
  ANIMATION_FRAME: 16, // Animation frame budget (60fps = 16.67ms)
  DRAG_RESPONSE: 50, // Drag should respond in < 50ms
  BADGE_UPDATE: 30, // Badge updates should complete in < 30ms
  STATE_UPDATE: 20, // Redux state updates should complete in < 20ms
};

/**
 * Performance monitoring class
 */
class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private isEnabled: boolean = __DEV__;
  private maxMetrics: number = 100; // Keep last 100 metrics

  /**
   * Enable or disable performance monitoring
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Start a performance measurement
   */
  start(name: string, metadata?: Record<string, any>): () => void {
    if (!this.isEnabled) {
      return () => {};
    }

    const startTime = performance.now();

    // Return end function
    return () => {
      const duration = performance.now() - startTime;
      this.record(name, duration, metadata);
    };
  }

  /**
   * Record a performance metric
   */
  record(name: string, duration: number, metadata?: Record<string, any>): void {
    if (!this.isEnabled) return;

    const metric: PerformanceMetric = {
      name,
      duration,
      timestamp: Date.now(),
      metadata,
    };

    this.metrics.push(metric);

    // Trim old metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics.shift();
    }

    // Log slow operations
    this.checkThresholds(metric);
  }

  /**
   * Check if metric exceeds threshold and log warning
   */
  private checkThresholds(metric: PerformanceMetric): void {
    const thresholdKey = this.getThresholdKey(metric.name);
    if (!thresholdKey) return;

    const threshold = PerformanceThresholds[thresholdKey as keyof typeof PerformanceThresholds];

    if (metric.duration > threshold) {
      console.warn(
        `⚠️ Performance: ${metric.name} took ${metric.duration.toFixed(2)}ms (threshold: ${threshold}ms)`,
        metric.metadata
      );
    }
  }

  /**
   * Get threshold key from metric name
   */
  private getThresholdKey(name: string): string | null {
    if (name.includes('grid_render')) return 'GRID_RENDER';
    if (name.includes('icon_render')) return 'ICON_RENDER';
    if (name.includes('animation')) return 'ANIMATION_FRAME';
    if (name.includes('drag')) return 'DRAG_RESPONSE';
    if (name.includes('badge')) return 'BADGE_UPDATE';
    if (name.includes('state')) return 'STATE_UPDATE';
    return null;
  }

  /**
   * Get all recorded metrics
   */
  getMetrics(filterName?: string): PerformanceMetric[] {
    if (filterName) {
      return this.metrics.filter(m => m.name.includes(filterName));
    }
    return this.metrics;
  }

  /**
   * Get average duration for a metric
   */
  getAverage(name: string): number {
    const metrics = this.getMetrics(name);
    if (metrics.length === 0) return 0;

    const total = metrics.reduce((sum, m) => sum + m.duration, 0);
    return total / metrics.length;
  }

  /**
   * Get 95th percentile for a metric (p95)
   */
  getP95(name: string): number {
    const metrics = this.getMetrics(name);
    if (metrics.length === 0) return 0;

    const sorted = metrics.map(m => m.duration).sort((a, b) => a - b);
    const index = Math.floor(sorted.length * 0.95);
    return sorted[index];
  }

  /**
   * Get max duration for a metric
   */
  getMax(name: string): number {
    const metrics = this.getMetrics(name);
    if (metrics.length === 0) return 0;

    return Math.max(...metrics.map(m => m.duration));
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
  }

  /**
   * Generate performance report
   */
  generateReport(): string {
    const metricNames = [...new Set(this.metrics.map(m => m.name))];

    let report = '📊 Performance Report\n';
    report += '='.repeat(50) + '\n\n';

    metricNames.forEach(name => {
      const avg = this.getAverage(name);
      const p95 = this.getP95(name);
      const max = this.getMax(name);
      const count = this.getMetrics(name).length;

      report += `${name}\n`;
      report += `  Count: ${count}\n`;
      report += `  Avg: ${avg.toFixed(2)}ms\n`;
      report += `  P95: ${p95.toFixed(2)}ms\n`;
      report += `  Max: ${max.toFixed(2)}ms\n`;
      report += '\n';
    });

    return report;
  }

  /**
   * Log performance report to console
   */
  logReport(): void {
    console.log(this.generateReport());
  }
}

/**
 * Singleton instance
 */
export const performanceMonitor = new PerformanceMonitor();

/**
 * React hook for performance monitoring
 */
export const usePerformanceMonitor = (name: string, metadata?: Record<string, any>) => {
  const start = () => performanceMonitor.start(name, metadata);
  return { start };
};

/**
 * HOC for monitoring component render performance
 */
export const withPerformanceMonitoring = <P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
): React.FC<P> => {
  return (props: P) => {
    React.useEffect(() => {
      const end = performanceMonitor.start(`${componentName}_render`);
      return end;
    });

    return React.createElement(Component, props);
  };
};

/**
 * Measure async operation performance
 */
export const measureAsync = async <T,>(
  name: string,
  operation: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> => {
  const end = performanceMonitor.start(name, metadata);

  try {
    const result = await operation();
    return result;
  } finally {
    end();
  }
};

/**
 * Measure sync operation performance
 */
export const measureSync = <T,>(
  name: string,
  operation: () => T,
  metadata?: Record<string, any>
): T => {
  const end = performanceMonitor.start(name, metadata);

  try {
    return operation();
  } finally {
    end();
  }
};

/**
 * Run callback after interactions complete
 * Useful for deferring non-critical work
 */
export const runAfterInteractions = (callback: () => void): void => {
  InteractionManager.runAfterInteractions(callback);
};

/**
 * FPS counter for animations
 */
export class FPSCounter {
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private fps: number = 60;
  private rafId: number | null = null;

  start(): void {
    const measure = () => {
      this.frameCount++;
      const currentTime = performance.now();
      const elapsed = currentTime - this.lastTime;

      if (elapsed >= 1000) {
        this.fps = Math.round((this.frameCount * 1000) / elapsed);
        this.frameCount = 0;
        this.lastTime = currentTime;

        if (this.fps < 50 && __DEV__) {
          console.warn(`⚠️ Low FPS: ${this.fps} fps`);
        }
      }

      this.rafId = requestAnimationFrame(measure);
    };

    this.rafId = requestAnimationFrame(measure);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  getFPS(): number {
    return this.fps;
  }
}

/**
 * Export performance utilities
 */
export default {
  performanceMonitor,
  usePerformanceMonitor,
  withPerformanceMonitoring,
  measureAsync,
  measureSync,
  runAfterInteractions,
  FPSCounter,
  PerformanceThresholds,
};
