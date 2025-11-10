import { AppState, AppStateStatus, Dimensions } from 'react-native';
import { memoryManager } from './memoryManager';
import { imageCacheManager } from './imageOptimization';

// Performance metrics interfaces
interface PerformanceMetrics {
  timestamp: number;
  memoryUsage: {
    used: number;
    limit: number;
    percentage: number;
  };
  renderMetrics: {
    averageFrameTime: number;
    droppedFrames: number;
    totalFrames: number;
  };
  networkMetrics: {
    requestCount: number;
    averageResponseTime: number;
    failedRequests: number;
  };
  cacheMetrics: {
    imageCache: number;
    totalCacheSize: number;
    hitRate: number;
  };
  batteryMetrics: {
    level: number;
    isCharging: boolean;
  };
  deviceMetrics: {
    screenSize: { width: number; height: number };
    orientation: 'portrait' | 'landscape';
    platform: string;
  };
}

interface PerformanceAlert {
  id: string;
  type: 'memory' | 'performance' | 'network' | 'battery' | 'cache';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: number;
  data?: any;
  action?: () => void;
}

interface ComponentPerformanceData {
  componentName: string;
  renderCount: number;
  averageRenderTime: number;
  totalRenderTime: number;
  mountTime: number;
  lastRenderTime: number;
  memoryImpact: number;
}

// Performance monitoring service
class PerformanceMonitoringService {
  private metrics: PerformanceMetrics[] = [];
  private alerts: PerformanceAlert[] = [];
  private componentMetrics = new Map<string, ComponentPerformanceData>();
  private networkRequests: Array<{ timestamp: number; duration: number; success: boolean }> = [];
  private frameMetrics = { totalFrames: 0, droppedFrames: 0, frameTimes: [] as number[] };
  private isMonitoring = false;
  private monitoringInterval: ReturnType<typeof setTimeout> | null = null;
  private listeners: Array<(metrics: PerformanceMetrics) => void> = [];
  private alertListeners: Array<(alert: PerformanceAlert) => void> = [];
  private appStateSubscription: any = null;

  // Start performance monitoring
  startMonitoring() {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    console.log('Starting performance monitoring...');

    // Monitor metrics every 10 seconds
    this.monitoringInterval = setInterval(() => {
      this.collectMetrics();
    }, 10000);

    // Initial metrics collection
    this.collectMetrics();

    // Setup app state listener
    this.appStateSubscription = AppState.addEventListener('change', this.handleAppStateChange);
  }

  // Stop performance monitoring
  stopMonitoring() {
    if (!this.isMonitoring) return;

    this.isMonitoring = false;
    console.log('Stopping performance monitoring...');

    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    if (this.appStateSubscription && this.appStateSubscription.remove) {
      this.appStateSubscription.remove();
    }
  }

  // Handle app state changes
  private handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'background') {
      // Reduce monitoring frequency in background
      this.reduceMonitoringFrequency();
    } else if (nextAppState === 'active') {
      // Resume normal monitoring
      this.resumeNormalMonitoring();
    }
  };

  // Reduce monitoring frequency for background
  private reduceMonitoringFrequency() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      // Monitor every 30 seconds in background
      this.monitoringInterval = setInterval(() => {
        this.collectMetrics();
      }, 30000);
    }
  }

  // Resume normal monitoring frequency
  private resumeNormalMonitoring() {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      // Monitor every 10 seconds when active
      this.monitoringInterval = setInterval(() => {
        this.collectMetrics();
      }, 10000);
    }
  }

  // Collect performance metrics
  private async collectMetrics() {
    try {
      const timestamp = Date.now();
      const memoryStatus = memoryManager.getMemoryStatus();
      const imageCacheSize = await imageCacheManager.getCacheSize();
      const { width, height } = Dimensions.get('window');

      const metrics: PerformanceMetrics = {
        timestamp,
        memoryUsage: {
          used: memoryStatus.usage.usedJSHeapSize || 0,
          limit: memoryStatus.usage.jsHeapSizeLimit || 0,
          percentage: memoryStatus.usage.usedJSHeapSize && memoryStatus.usage.jsHeapSizeLimit
            ? (memoryStatus.usage.usedJSHeapSize / memoryStatus.usage.jsHeapSizeLimit) * 100
            : 0,
        },
        renderMetrics: {
          averageFrameTime: this.calculateAverageFrameTime(),
          droppedFrames: this.frameMetrics.droppedFrames,
          totalFrames: this.frameMetrics.totalFrames,
        },
        networkMetrics: {
          requestCount: this.networkRequests.length,
          averageResponseTime: this.calculateAverageResponseTime(),
          failedRequests: this.networkRequests.filter(req => !req.success).length,
        },
        cacheMetrics: {
          imageCache: imageCacheSize,
          totalCacheSize: imageCacheSize, // Can be extended for other caches
          hitRate: this.calculateCacheHitRate(),
        },
        batteryMetrics: {
          level: 1, // Placeholder - would need native module
          isCharging: false, // Placeholder - would need native module
        },
        deviceMetrics: {
          screenSize: { width, height },
          orientation: width > height ? 'landscape' : 'portrait',
          platform: 'react-native',
        },
      };

      this.metrics.push(metrics);
      
      // Keep only last 100 metrics
      if (this.metrics.length > 100) {
        this.metrics = this.metrics.slice(-100);
      }

      // Check for performance issues
      this.checkPerformanceAlerts(metrics);

      // Notify listeners
      this.listeners.forEach(listener => listener(metrics));

    } catch (error) {
      console.error('Error collecting performance metrics:', error);
    }
  }

  // Calculate average frame time
  private calculateAverageFrameTime(): number {
    if (this.frameMetrics.frameTimes.length === 0) return 0;
    
    const sum = this.frameMetrics.frameTimes.reduce((a, b) => a + b, 0);
    return sum / this.frameMetrics.frameTimes.length;
  }

  // Calculate average response time
  private calculateAverageResponseTime(): number {
    if (this.networkRequests.length === 0) return 0;
    
    const sum = this.networkRequests.reduce((a, b) => a + b.duration, 0);
    return sum / this.networkRequests.length;
  }

  // Calculate cache hit rate
  private calculateCacheHitRate(): number {
    // Placeholder implementation - would need actual cache hit/miss tracking
    return 0.85; // 85% hit rate as example
  }

  // Check for performance alerts
  private checkPerformanceAlerts(metrics: PerformanceMetrics) {
    const alerts: PerformanceAlert[] = [];

    // Memory alerts
    if (metrics.memoryUsage.percentage > 90) {
      alerts.push({
        id: `memory-critical-${Date.now()}`,
        type: 'memory',
        severity: 'critical',
        message: `Critical memory usage: ${metrics.memoryUsage.percentage.toFixed(1)}%`,
        timestamp: Date.now(),
        data: metrics.memoryUsage,
        action: () => memoryManager.forceCleanup(),
      });
    } else if (metrics.memoryUsage.percentage > 80) {
      alerts.push({
        id: `memory-high-${Date.now()}`,
        type: 'memory',
        severity: 'high',
        message: `High memory usage: ${metrics.memoryUsage.percentage.toFixed(1)}%`,
        timestamp: Date.now(),
        data: metrics.memoryUsage,
        action: () => memoryManager.forceCleanup(),
      });
    }

    // Performance alerts
    if (metrics.renderMetrics.averageFrameTime > 33) { // 30 FPS threshold
      alerts.push({
        id: `performance-low-fps-${Date.now()}`,
        type: 'performance',
        severity: 'medium',
        message: `Low frame rate: ${(1000 / metrics.renderMetrics.averageFrameTime).toFixed(1)} FPS`,
        timestamp: Date.now(),
        data: metrics.renderMetrics,
      });
    }

    // Network alerts
    if (metrics.networkMetrics.averageResponseTime > 2000) {
      alerts.push({
        id: `network-slow-${Date.now()}`,
        type: 'network',
        severity: 'medium',
        message: `Slow network responses: ${metrics.networkMetrics.averageResponseTime.toFixed(0)}ms average`,
        timestamp: Date.now(),
        data: metrics.networkMetrics,
      });
    }

    // Cache alerts
    const cacheSizeMB = metrics.cacheMetrics.totalCacheSize / (1024 * 1024);
    if (cacheSizeMB > 100) {
      alerts.push({
        id: `cache-large-${Date.now()}`,
        type: 'cache',
        severity: 'medium',
        message: `Large cache size: ${cacheSizeMB.toFixed(1)}MB`,
        timestamp: Date.now(),
        data: metrics.cacheMetrics,
        action: () => imageCacheManager.manageCacheSize(),
      });
    }

    // Add alerts and notify listeners
    alerts.forEach(alert => {
      this.alerts.push(alert);
      this.alertListeners.forEach(listener => listener(alert));
    });

    // Keep only last 50 alerts
    if (this.alerts.length > 50) {
      this.alerts = this.alerts.slice(-50);
    }
  }

  // Record component performance
  recordComponentPerformance(
    componentName: string,
    renderTime: number,
    mountTime?: number
  ) {
    const existing = this.componentMetrics.get(componentName);
    
    if (existing) {
      existing.renderCount++;
      existing.totalRenderTime += renderTime;
      existing.averageRenderTime = existing.totalRenderTime / existing.renderCount;
      existing.lastRenderTime = renderTime;
    } else {
      this.componentMetrics.set(componentName, {
        componentName,
        renderCount: 1,
        averageRenderTime: renderTime,
        totalRenderTime: renderTime,
        mountTime: mountTime || 0,
        lastRenderTime: renderTime,
        memoryImpact: 0, // Would need memory tracking
      });
    }

    // Log slow components
    if (renderTime > 100) {
      console.warn(`Slow component render: ${componentName} took ${renderTime.toFixed(2)}ms`);
    }
  }

  // Record network request
  recordNetworkRequest(duration: number, success: boolean) {
    this.networkRequests.push({
      timestamp: Date.now(),
      duration,
      success,
    });

    // Keep only last 100 requests
    if (this.networkRequests.length > 100) {
      this.networkRequests = this.networkRequests.slice(-100);
    }
  }

  // Record frame metrics
  recordFrameMetrics(frameTime: number, dropped: boolean = false) {
    this.frameMetrics.totalFrames++;
    if (dropped) {
      this.frameMetrics.droppedFrames++;
    }

    this.frameMetrics.frameTimes.push(frameTime);
    
    // Keep only last 60 frame times (1 second at 60fps)
    if (this.frameMetrics.frameTimes.length > 60) {
      this.frameMetrics.frameTimes = this.frameMetrics.frameTimes.slice(-60);
    }
  }

  // Get current metrics
  getCurrentMetrics(): PerformanceMetrics | null {
    return this.metrics.length > 0 ? this.metrics[this.metrics.length - 1] : null;
  }

  // Get all metrics
  getAllMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  // Get metrics for time range
  getMetricsForTimeRange(startTime: number, endTime: number): PerformanceMetrics[] {
    return this.metrics.filter(
      metric => metric.timestamp >= startTime && metric.timestamp <= endTime
    );
  }

  // Get component performance data
  getComponentMetrics(): ComponentPerformanceData[] {
    return Array.from(this.componentMetrics.values());
  }

  // Get slow components
  getSlowComponents(): ComponentPerformanceData[] {
    return Array.from(this.componentMetrics.values())
      .filter(component => component.averageRenderTime > 50)
      .sort((a, b) => b.averageRenderTime - a.averageRenderTime);
  }

  // Get alerts
  getAlerts(): PerformanceAlert[] {
    return [...this.alerts];
  }

  // Get active alerts
  getActiveAlerts(): PerformanceAlert[] {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    return this.alerts.filter(alert => alert.timestamp > fiveMinutesAgo);
  }

  // Clear alerts
  clearAlerts() {
    this.alerts = [];
  }

  // Dismiss alert
  dismissAlert(alertId: string) {
    this.alerts = this.alerts.filter(alert => alert.id !== alertId);
  }

  // Add metrics listener
  addMetricsListener(callback: (metrics: PerformanceMetrics) => void): () => void {
    this.listeners.push(callback);
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Add alert listener
  addAlertListener(callback: (alert: PerformanceAlert) => void): () => void {
    this.alertListeners.push(callback);
    return () => {
      const index = this.alertListeners.indexOf(callback);
      if (index > -1) {
        this.alertListeners.splice(index, 1);
      }
    };
  }

  // Generate performance report
  generatePerformanceReport(): {
    summary: any;
    recommendations: string[];
    metrics: PerformanceMetrics[];
    components: ComponentPerformanceData[];
    alerts: PerformanceAlert[];
  } {
    const currentMetrics = this.getCurrentMetrics();
    const slowComponents = this.getSlowComponents();
    const activeAlerts = this.getActiveAlerts();

    const recommendations: string[] = [];

    // Generate recommendations based on metrics
    if (currentMetrics) {
      if (currentMetrics.memoryUsage.percentage > 80) {
        recommendations.push('Consider reducing memory usage by clearing caches or optimizing components');
      }
      
      if (currentMetrics.renderMetrics.averageFrameTime > 33) {
        recommendations.push('Optimize rendering performance to achieve 30+ FPS');
      }
      
      if (currentMetrics.networkMetrics.averageResponseTime > 1000) {
        recommendations.push('Optimize network requests or implement better caching');
      }
    }

    if (slowComponents.length > 0) {
      recommendations.push(`Optimize slow components: ${slowComponents.slice(0, 3).map(c => c.componentName).join(', ')}`);
    }

    return {
      summary: {
        totalMetrics: this.metrics.length,
        totalComponents: this.componentMetrics.size,
        totalAlerts: this.alerts.length,
        activeAlerts: activeAlerts.length,
        slowComponents: slowComponents.length,
        averageMemoryUsage: this.metrics.length > 0 
          ? this.metrics.reduce((sum, m) => sum + m.memoryUsage.percentage, 0) / this.metrics.length 
          : 0,
      },
      recommendations,
      metrics: this.metrics,
      components: Array.from(this.componentMetrics.values()),
      alerts: this.alerts,
    };
  }

  // Reset all metrics
  reset() {
    this.metrics = [];
    this.alerts = [];
    this.componentMetrics.clear();
    this.networkRequests = [];
    this.frameMetrics = { totalFrames: 0, droppedFrames: 0, frameTimes: [] };
  }
}

// Export singleton instance
export const performanceMonitoring = new PerformanceMonitoringService();

// React hook for performance monitoring
import React from 'react';

export const usePerformanceMonitoring = () => {
  const [currentMetrics, setCurrentMetrics] = React.useState<PerformanceMetrics | null>(null);
  const [alerts, setAlerts] = React.useState<PerformanceAlert[]>([]);

  React.useEffect(() => {
    // Start monitoring
    performanceMonitoring.startMonitoring();

    // Setup listeners
    const unsubscribeMetrics = performanceMonitoring.addMetricsListener(setCurrentMetrics);
    const unsubscribeAlerts = performanceMonitoring.addAlertListener((alert) => {
      setAlerts(prev => [...prev, alert]);
    });

    return () => {
      unsubscribeMetrics();
      unsubscribeAlerts();
      performanceMonitoring.stopMonitoring();
    };
  }, []);

  const recordComponentPerformance = React.useCallback(
    (componentName: string, renderTime: number, mountTime?: number) => {
      performanceMonitoring.recordComponentPerformance(componentName, renderTime, mountTime);
    },
    []
  );

  const recordNetworkRequest = React.useCallback(
    (duration: number, success: boolean) => {
      performanceMonitoring.recordNetworkRequest(duration, success);
    },
    []
  );

  const generateReport = React.useCallback(() => {
    return performanceMonitoring.generatePerformanceReport();
  }, []);

  return {
    currentMetrics,
    alerts: performanceMonitoring.getActiveAlerts(),
    allMetrics: performanceMonitoring.getAllMetrics(),
    componentMetrics: performanceMonitoring.getComponentMetrics(),
    slowComponents: performanceMonitoring.getSlowComponents(),
    recordComponentPerformance,
    recordNetworkRequest,
    generateReport,
    clearAlerts: performanceMonitoring.clearAlerts,
    dismissAlert: performanceMonitoring.dismissAlert,
  };
};