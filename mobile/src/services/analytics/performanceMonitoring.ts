import { InteractionManager, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { analyticsService } from './analyticsService';

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: number;
  tags: Record<string, string>;
  context?: Record<string, any>;
}

export interface ScreenPerformance {
  screenName: string;
  loadTime: number;
  renderTime: number;
  interactionTime: number;
  memoryUsage?: number;
  timestamp: number;
}

export interface APIPerformance {
  endpoint: string;
  method: string;
  duration: number;
  status: number;
  size?: number;
  timestamp: number;
}

export interface AppPerformance {
  appStartTime: number;
  jsLoadTime: number;
  firstScreenTime: number;
  memoryWarnings: number;
  crashCount: number;
  timestamp: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private screenMetrics: ScreenPerformance[] = [];
  private apiMetrics: APIPerformance[] = [];
  private appStartTime: number = Date.now();
  private screenStartTimes: Map<string, number> = new Map();
  private apiStartTimes: Map<string, number> = new Map();
  private isInitialized = false;

  // Initialize performance monitoring
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      // Load stored metrics
      await this.loadStoredMetrics();

      // Setup performance observers
      this.setupPerformanceObservers();

      // Track app start performance
      this.trackAppStart();

      this.isInitialized = true;
      console.log('Performance monitoring initialized');
    } catch (error) {
      console.error('Failed to initialize performance monitoring:', error);
      throw error;
    }
  }

  // Setup performance observers
  private setupPerformanceObservers(): void {
    // Monitor memory warnings
    if (Platform.OS === 'ios') {
      // iOS memory warnings would be handled by native module
      // For now, we'll simulate with periodic memory checks
      setInterval(() => {
        this.checkMemoryUsage();
      }, 30000); // Check every 30 seconds
    }

    // Monitor interaction delays
    this.monitorInteractionDelays();
  }

  // Track app start performance
  private trackAppStart(): void {
    const jsLoadTime = Date.now() - this.appStartTime;
    
    this.recordMetric('app_start_js_load_time', jsLoadTime, 'ms', {
      platform: Platform.OS,
    });

    // Track first screen render time
    InteractionManager.runAfterInteractions(() => {
      const firstScreenTime = Date.now() - this.appStartTime;
      this.recordMetric('app_start_first_screen_time', firstScreenTime, 'ms', {
        platform: Platform.OS,
      });
    });
  }

  // Record performance metric
  recordMetric(
    name: string,
    value: number,
    unit: string,
    tags: Record<string, string> = {},
    context?: Record<string, any>
  ): void {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: Date.now(),
      tags: {
        platform: Platform.OS,
        ...tags,
      },
      context,
    };

    this.metrics.push(metric);

    // Limit stored metrics
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-500);
    }

    // Track in analytics
    analyticsService.trackPerformance(name, value, unit, { tags, ...context });

    console.log(`Performance metric: ${name} = ${value}${unit}`, tags);
  }

  // Start screen performance tracking
  startScreenTracking(screenName: string): void {
    this.screenStartTimes.set(screenName, Date.now());
  }

  // End screen performance tracking
  endScreenTracking(screenName: string): void {
    const startTime = this.screenStartTimes.get(screenName);
    if (!startTime) return;

    const loadTime = Date.now() - startTime;
    this.screenStartTimes.delete(screenName);

    // Measure render time after interactions complete
    InteractionManager.runAfterInteractions(() => {
      const renderTime = Date.now() - startTime;
      
      const screenMetric: ScreenPerformance = {
        screenName,
        loadTime,
        renderTime,
        interactionTime: renderTime - loadTime,
        timestamp: Date.now(),
      };

      this.screenMetrics.push(screenMetric);

      // Limit stored metrics
      if (this.screenMetrics.length > 100) {
        this.screenMetrics = this.screenMetrics.slice(-50);
      }

      // Record individual metrics
      this.recordMetric('screen_load_time', loadTime, 'ms', { screen: screenName });
      this.recordMetric('screen_render_time', renderTime, 'ms', { screen: screenName });
      this.recordMetric('screen_interaction_time', renderTime - loadTime, 'ms', { screen: screenName });
    });
  }

  // Start API performance tracking
  startAPITracking(endpoint: string, method: string): string {
    const trackingId = `${method}_${endpoint}_${Date.now()}`;
    this.apiStartTimes.set(trackingId, Date.now());
    return trackingId;
  }

  // End API performance tracking
  endAPITracking(trackingId: string, status: number, size?: number): void {
    const startTime = this.apiStartTimes.get(trackingId);
    if (!startTime) return;

    const duration = Date.now() - startTime;
    this.apiStartTimes.delete(trackingId);

    // Extract endpoint and method from tracking ID
    const [method, ...endpointParts] = trackingId.split('_');
    const endpoint = endpointParts.slice(0, -1).join('_');

    const apiMetric: APIPerformance = {
      endpoint,
      method,
      duration,
      status,
      size,
      timestamp: Date.now(),
    };

    this.apiMetrics.push(apiMetric);

    // Limit stored metrics
    if (this.apiMetrics.length > 200) {
      this.apiMetrics = this.apiMetrics.slice(-100);
    }

    // Record metrics
    this.recordMetric('api_request_duration', duration, 'ms', {
      endpoint,
      method,
      status: status.toString(),
    });

    if (size) {
      this.recordMetric('api_response_size', size, 'bytes', {
        endpoint,
        method,
      });
    }

    // Track slow APIs
    if (duration > 5000) { // 5 seconds
      this.recordMetric('api_slow_request', duration, 'ms', {
        endpoint,
        method,
        status: status.toString(),
      });
    }
  }

  // Check memory usage
  private checkMemoryUsage(): void {
    try {
      if ((global as any).performance && (global.performance as any).memory) {
        const memory = (global.performance as any).memory;
        const usedMemory = memory.usedJSHeapSize;
        const totalMemory = memory.totalJSHeapSize;
        const memoryLimit = memory.jsHeapSizeLimit;

        this.recordMetric('memory_used', usedMemory, 'bytes');
        this.recordMetric('memory_total', totalMemory, 'bytes');
        this.recordMetric('memory_limit', memoryLimit, 'bytes');

        const memoryUsagePercent = (usedMemory / memoryLimit) * 100;
        this.recordMetric('memory_usage_percent', memoryUsagePercent, 'percent');

        // Track memory warnings
        if (memoryUsagePercent > 80) {
          this.recordMetric('memory_warning', memoryUsagePercent, 'percent', {
            level: memoryUsagePercent > 90 ? 'critical' : 'high',
          });
        }
      }
    } catch (error) {
      console.error('Error checking memory usage:', error);
    }
  }

  // Monitor interaction delays
  private monitorInteractionDelays(): void {
    // This would typically be implemented with native modules
    // For now, we'll track basic interaction responsiveness
    let lastInteractionTime = Date.now();

    const checkResponsiveness = () => {
      const now = Date.now();
      const delay = now - lastInteractionTime;
      
      if (delay > 100) { // More than 100ms delay
        this.recordMetric('interaction_delay', delay, 'ms', {
          level: delay > 500 ? 'critical' : delay > 200 ? 'high' : 'medium',
        });
      }
      
      lastInteractionTime = now;
    };

    // Check responsiveness periodically
    setInterval(checkResponsiveness, 1000);
  }

  // Track frame rate
  trackFrameRate(fps: number): void {
    this.recordMetric('frame_rate', fps, 'fps');

    // Track dropped frames
    if (fps < 50) { // Below 50 FPS
      this.recordMetric('dropped_frames', 60 - fps, 'frames', {
        level: fps < 30 ? 'critical' : fps < 45 ? 'high' : 'medium',
      });
    }
  }

  // Track bundle size
  trackBundleSize(size: number): void {
    this.recordMetric('bundle_size', size, 'bytes');
  }

  // Track network performance
  trackNetworkPerformance(type: string, latency: number, bandwidth?: number): void {
    this.recordMetric('network_latency', latency, 'ms', { type });
    
    if (bandwidth) {
      this.recordMetric('network_bandwidth', bandwidth, 'mbps', { type });
    }
  }

  // Get performance summary
  getPerformanceSummary(): {
    totalMetrics: number;
    screenMetrics: number;
    apiMetrics: number;
    averageScreenLoadTime: number;
    averageAPIResponseTime: number;
    memoryUsage?: number;
  } {
    const avgScreenLoadTime = this.screenMetrics.length > 0
      ? this.screenMetrics.reduce((sum, metric) => sum + metric.loadTime, 0) / this.screenMetrics.length
      : 0;

    const avgAPIResponseTime = this.apiMetrics.length > 0
      ? this.apiMetrics.reduce((sum, metric) => sum + metric.duration, 0) / this.apiMetrics.length
      : 0;

    const memoryMetrics = this.metrics.filter(m => m.name === 'memory_used');
    const currentMemoryUsage = memoryMetrics.length > 0
      ? memoryMetrics[memoryMetrics.length - 1].value
      : undefined;

    return {
      totalMetrics: this.metrics.length,
      screenMetrics: this.screenMetrics.length,
      apiMetrics: this.apiMetrics.length,
      averageScreenLoadTime: Math.round(avgScreenLoadTime),
      averageAPIResponseTime: Math.round(avgAPIResponseTime),
      memoryUsage: currentMemoryUsage,
    };
  }

  // Get slow screens
  getSlowScreens(threshold: number = 2000): ScreenPerformance[] {
    return this.screenMetrics.filter(metric => metric.loadTime > threshold);
  }

  // Get slow APIs
  getSlowAPIs(threshold: number = 3000): APIPerformance[] {
    return this.apiMetrics.filter(metric => metric.duration > threshold);
  }

  // Get metrics by name
  getMetricsByName(name: string): PerformanceMetric[] {
    return this.metrics.filter(metric => metric.name === name);
  }

  // Export performance data
  exportPerformanceData(): {
    metrics: PerformanceMetric[];
    screenMetrics: ScreenPerformance[];
    apiMetrics: APIPerformance[];
    summary: any;
  } {
    return {
      metrics: [...this.metrics],
      screenMetrics: [...this.screenMetrics],
      apiMetrics: [...this.apiMetrics],
      summary: this.getPerformanceSummary(),
    };
  }

  // Load stored metrics
  private async loadStoredMetrics(): Promise<void> {
    try {
      const storedMetrics = await AsyncStorage.getItem('performance_metrics');
      if (storedMetrics) {
        const data = JSON.parse(storedMetrics);
        this.metrics = data.metrics || [];
        this.screenMetrics = data.screenMetrics || [];
        this.apiMetrics = data.apiMetrics || [];
      }
    } catch (error) {
      console.error('Failed to load performance metrics:', error);
    }
  }

  // Save metrics to storage
  async saveMetrics(): Promise<void> {
    try {
      const data = {
        metrics: this.metrics.slice(-500), // Keep last 500 metrics
        screenMetrics: this.screenMetrics.slice(-50), // Keep last 50 screen metrics
        apiMetrics: this.apiMetrics.slice(-100), // Keep last 100 API metrics
      };

      await AsyncStorage.setItem('performance_metrics', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save performance metrics:', error);
    }
  }

  // Clear all performance data
  async clearData(): Promise<void> {
    this.metrics = [];
    this.screenMetrics = [];
    this.apiMetrics = [];
    this.screenStartTimes.clear();
    this.apiStartTimes.clear();

    await AsyncStorage.removeItem('performance_metrics');
    console.log('Performance data cleared');
  }

  // Generate performance report
  generateReport(): string {
    const summary = this.getPerformanceSummary();
    const slowScreens = this.getSlowScreens();
    const slowAPIs = this.getSlowAPIs();

    let report = '# Performance Report\n\n';
    report += `## Summary\n`;
    report += `- Total Metrics: ${summary.totalMetrics}\n`;
    report += `- Screen Metrics: ${summary.screenMetrics}\n`;
    report += `- API Metrics: ${summary.apiMetrics}\n`;
    report += `- Average Screen Load Time: ${summary.averageScreenLoadTime}ms\n`;
    report += `- Average API Response Time: ${summary.averageAPIResponseTime}ms\n`;
    
    if (summary.memoryUsage) {
      report += `- Current Memory Usage: ${Math.round(summary.memoryUsage / 1024 / 1024)}MB\n`;
    }

    if (slowScreens.length > 0) {
      report += `\n## Slow Screens (>2s)\n`;
      slowScreens.forEach(screen => {
        report += `- ${screen.screenName}: ${screen.loadTime}ms\n`;
      });
    }

    if (slowAPIs.length > 0) {
      report += `\n## Slow APIs (>3s)\n`;
      slowAPIs.forEach(api => {
        report += `- ${api.method} ${api.endpoint}: ${api.duration}ms\n`;
      });
    }

    return report;
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();