import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { memoryManager, useMemoryManager } from '../services/performance/memoryManager';
import { imageCacheManager } from '../services/performance/imageOptimization';

interface PerformanceMetrics {
  memoryUsage: {
    used: number;
    limit: number;
    percentage: number;
  };
  cacheSize: number;
  renderTime: number;
  navigationTime: number;
  appState: AppStateStatus;
  isLowMemory: boolean;
}

interface PerformanceAlert {
  type: 'memory' | 'performance' | 'cache';
  level: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: number;
  action?: () => void;
}

export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    memoryUsage: { used: 0, limit: 0, percentage: 0 },
    cacheSize: 0,
    renderTime: 0,
    navigationTime: 0,
    appState: AppState.currentState,
    isLowMemory: false,
  });

  const [alerts, setAlerts] = useState<PerformanceAlert[]>([]);
  const { memoryStatus, forceCleanup } = useMemoryManager();
  const renderStartTime = useRef<number>(0);
  const navigationStartTime = useRef<number>(0);

  // Update metrics periodically
  const updateMetrics = useCallback(async () => {
    try {
      const cacheSize = await imageCacheManager.getCacheSize();
      const memoryUsage = memoryStatus.usage;
      
      const newMetrics: PerformanceMetrics = {
        memoryUsage: {
          used: memoryUsage.usedJSHeapSize || 0,
          limit: memoryUsage.jsHeapSizeLimit || 0,
          percentage: memoryUsage.usedJSHeapSize && memoryUsage.jsHeapSizeLimit
            ? (memoryUsage.usedJSHeapSize / memoryUsage.jsHeapSizeLimit) * 100
            : 0,
        },
        cacheSize,
        renderTime: metrics.renderTime,
        navigationTime: metrics.navigationTime,
        appState: AppState.currentState,
        isLowMemory: memoryStatus.warnings.some(w => w.level === 'high' || w.level === 'critical'),
      };

      setMetrics(newMetrics);

      // Generate alerts based on metrics
      generateAlerts(newMetrics);
    } catch (error) {
      console.error('Error updating performance metrics:', error);
    }
  }, [memoryStatus, metrics.renderTime, metrics.navigationTime]);

  // Generate performance alerts
  const generateAlerts = useCallback((currentMetrics: PerformanceMetrics) => {
    const newAlerts: PerformanceAlert[] = [];

    // Memory alerts
    if (currentMetrics.memoryUsage.percentage > 90) {
      newAlerts.push({
        type: 'memory',
        level: 'critical',
        message: `Critical memory usage: ${currentMetrics.memoryUsage.percentage.toFixed(1)}%`,
        timestamp: Date.now(),
        action: forceCleanup,
      });
    } else if (currentMetrics.memoryUsage.percentage > 80) {
      newAlerts.push({
        type: 'memory',
        level: 'high',
        message: `High memory usage: ${currentMetrics.memoryUsage.percentage.toFixed(1)}%`,
        timestamp: Date.now(),
        action: forceCleanup,
      });
    }

    // Cache size alerts
    const cacheSizeMB = currentMetrics.cacheSize / (1024 * 1024);
    if (cacheSizeMB > 50) {
      newAlerts.push({
        type: 'cache',
        level: 'medium',
        message: `Large cache size: ${cacheSizeMB.toFixed(1)}MB`,
        timestamp: Date.now(),
        action: () => imageCacheManager.manageCacheSize(),
      });
    }

    // Performance alerts
    if (currentMetrics.renderTime > 100) {
      newAlerts.push({
        type: 'performance',
        level: 'medium',
        message: `Slow render time: ${currentMetrics.renderTime}ms`,
        timestamp: Date.now(),
      });
    }

    if (currentMetrics.navigationTime > 500) {
      newAlerts.push({
        type: 'performance',
        level: 'medium',
        message: `Slow navigation: ${currentMetrics.navigationTime}ms`,
        timestamp: Date.now(),
      });
    }

    setAlerts(prev => [...prev.slice(-4), ...newAlerts].slice(-10)); // Keep last 10 alerts
  }, [forceCleanup]);

  // Measure render time
  const startRenderMeasurement = useCallback(() => {
    renderStartTime.current = performance.now();
  }, []);

  const endRenderMeasurement = useCallback(() => {
    if (renderStartTime.current > 0) {
      const renderTime = performance.now() - renderStartTime.current;
      setMetrics(prev => ({ ...prev, renderTime }));
      renderStartTime.current = 0;
    }
  }, []);

  // Measure navigation time
  const startNavigationMeasurement = useCallback(() => {
    navigationStartTime.current = performance.now();
  }, []);

  const endNavigationMeasurement = useCallback(() => {
    if (navigationStartTime.current > 0) {
      const navigationTime = performance.now() - navigationStartTime.current;
      setMetrics(prev => ({ ...prev, navigationTime }));
      navigationStartTime.current = 0;
    }
  }, []);

  // Clear alerts
  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Dismiss specific alert
  const dismissAlert = useCallback((timestamp: number) => {
    setAlerts(prev => prev.filter(alert => alert.timestamp !== timestamp));
  }, []);

  // Force performance cleanup
  const performCleanup = useCallback(async () => {
    await forceCleanup();
    await imageCacheManager.manageCacheSize();
    updateMetrics();
  }, [forceCleanup, updateMetrics]);

  // App state listener
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      setMetrics(prev => ({ ...prev, appState: nextAppState }));
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, []);

  // Periodic metrics update
  useEffect(() => {
    const interval = setInterval(updateMetrics, 30000); // Update every 30 seconds
    updateMetrics(); // Initial update

    return () => clearInterval(interval);
  }, [updateMetrics]);

  return {
    metrics,
    alerts,
    startRenderMeasurement,
    endRenderMeasurement,
    startNavigationMeasurement,
    endNavigationMeasurement,
    clearAlerts,
    dismissAlert,
    performCleanup,
    isMonitoring: true,
  };
};

// Hook for component-level performance monitoring
export const useComponentPerformance = (componentName: string) => {
  const mountTime = useRef<number>(0);
  const renderCount = useRef<number>(0);
  const [performanceData, setPerformanceData] = useState({
    mountTime: 0,
    renderCount: 0,
    averageRenderTime: 0,
  });

  // Track mount time
  useEffect(() => {
    mountTime.current = performance.now();
    
    return () => {
      const unmountTime = performance.now();
      const totalMountTime = unmountTime - mountTime.current;
      
      console.log(`Component ${componentName} was mounted for ${totalMountTime.toFixed(2)}ms`);
    };
  }, [componentName]);

  // Track render count and time
  useEffect(() => {
    const renderStart = performance.now();
    renderCount.current += 1;

    // Use setTimeout to measure after render completion
    setTimeout(() => {
      const renderEnd = performance.now();
      const renderTime = renderEnd - renderStart;
      
      setPerformanceData(prev => ({
        mountTime: mountTime.current,
        renderCount: renderCount.current,
        averageRenderTime: (prev.averageRenderTime * (renderCount.current - 1) + renderTime) / renderCount.current,
      }));

      if (renderTime > 50) {
        console.warn(`Slow render in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    }, 0);
  });

  return performanceData;
};

// Hook for measuring async operations
export const useAsyncPerformance = () => {
  const [operations, setOperations] = useState<Map<string, number>>(new Map());

  const startOperation = useCallback((operationName: string) => {
    setOperations(prev => new Map(prev.set(operationName, performance.now())));
  }, []);

  const endOperation = useCallback((operationName: string) => {
    setOperations(prev => {
      const startTime = prev.get(operationName);
      if (startTime) {
        const duration = performance.now() - startTime;
        console.log(`Operation ${operationName} took ${duration.toFixed(2)}ms`);
        
        if (duration > 1000) {
          console.warn(`Slow operation ${operationName}: ${duration.toFixed(2)}ms`);
        }
        
        const newMap = new Map(prev);
        newMap.delete(operationName);
        return newMap;
      }
      return prev;
    });
  }, []);

  const measureAsync = useCallback(async <T>(
    operationName: string,
    asyncOperation: () => Promise<T>
  ): Promise<T> => {
    startOperation(operationName);
    try {
      const result = await asyncOperation();
      endOperation(operationName);
      return result;
    } catch (error) {
      endOperation(operationName);
      throw error;
    }
  }, [startOperation, endOperation]);

  return {
    startOperation,
    endOperation,
    measureAsync,
    activeOperations: Array.from(operations.keys()),
  };
};