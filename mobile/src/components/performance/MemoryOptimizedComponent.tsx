import React from 'react';
import { View, ViewStyle } from 'react-native';
import { memoryManager } from '../../services/performance/memoryManager';
import { performanceMonitoring } from '../../services/performance/performanceMonitoring';

interface MemoryOptimizedComponentProps {
  children: React.ReactNode;
  componentName: string;
  style?: ViewStyle;
  cleanupOnUnmount?: boolean;
  trackPerformance?: boolean;
  memoryThreshold?: number; // MB
}

export const MemoryOptimizedComponent: React.FC<MemoryOptimizedComponentProps> = ({
  children,
  componentName,
  style,
  cleanupOnUnmount = true,
  trackPerformance = true,
  memoryThreshold = 50, // 50MB default threshold
}) => {
  const mountTime = React.useRef(Date.now());
  const cleanupTaskRef = React.useRef<(() => void) | null>(null);
  const [isMemoryOptimized, setIsMemoryOptimized] = React.useState(false);

  // Register cleanup task
  React.useEffect(() => {
    if (cleanupOnUnmount) {
      cleanupTaskRef.current = memoryManager.registerCleanupTask(() => {
        // Component-specific cleanup logic
        console.log(`Cleaning up component: ${componentName}`);
        setIsMemoryOptimized(true);
      });
    }

    return () => {
      if (cleanupTaskRef.current) {
        cleanupTaskRef.current();
      }
    };
  }, [componentName, cleanupOnUnmount]);

  // Track component performance
  React.useEffect(() => {
    if (trackPerformance) {
      const renderTime = Date.now() - mountTime.current;
      performanceMonitoring.recordComponentPerformance(componentName, renderTime);
    }
  }, [componentName, trackPerformance]);

  // Monitor memory usage
  React.useEffect(() => {
    const checkMemoryUsage = () => {
      const memoryStatus = memoryManager.getMemoryStatus();
      const memoryUsageMB = memoryStatus.usage.usedJSHeapSize 
        ? memoryStatus.usage.usedJSHeapSize / 1024 / 1024 
        : 0;

      if (memoryUsageMB > memoryThreshold) {
        console.warn(`Component ${componentName} exceeding memory threshold: ${memoryUsageMB.toFixed(1)}MB`);
        setIsMemoryOptimized(true);
      }
    };

    const interval = setInterval(checkMemoryUsage, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [componentName, memoryThreshold]);

  return (
    <View style={style}>
      {children}
    </View>
  );
};

// Higher-order component for memory optimization
export const withMemoryOptimization = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName: string,
  options: {
    cleanupOnUnmount?: boolean;
    trackPerformance?: boolean;
    memoryThreshold?: number;
  } = {}
) => {
  const OptimizedComponent = React.forwardRef<unknown, P>((props, ref) => {
    const componentProps = ref ? { ...props, ref } : props;
    return (
      <MemoryOptimizedComponent
        componentName={componentName}
        cleanupOnUnmount={options.cleanupOnUnmount}
        trackPerformance={options.trackPerformance}
        memoryThreshold={options.memoryThreshold}
      >
        <WrappedComponent {...componentProps as P} />
      </MemoryOptimizedComponent>
    );
  });

  OptimizedComponent.displayName = `withMemoryOptimization(${componentName})`;
  return OptimizedComponent;
};

// Memory-aware list component
export const MemoryOptimizedList: React.FC<{
  data: any[];
  renderItem: (item: any, index: number) => React.ReactNode;
  keyExtractor: (item: any, index: number) => string;
  maxVisibleItems?: number;
  style?: ViewStyle;
}> = ({ 
  data, 
  renderItem, 
  keyExtractor, 
  maxVisibleItems = 20,
  style 
}) => {
  const [visibleRange, setVisibleRange] = React.useState({ start: 0, end: maxVisibleItems });
  const [isMemoryConstrained, setIsMemoryConstrained] = React.useState(false);

  // Monitor memory and adjust visible items
  React.useEffect(() => {
    const unsubscribe = memoryManager.addMemoryWarningListener((warning) => {
      if (warning.level === 'high' || warning.level === 'critical') {
        setIsMemoryConstrained(true);
        // Reduce visible items when memory is constrained
        setVisibleRange(prev => ({
          start: prev.start,
          end: Math.min(prev.end, prev.start + Math.floor(maxVisibleItems / 2))
        }));
      } else {
        setIsMemoryConstrained(false);
        // Restore normal visible items
        setVisibleRange(prev => ({
          start: prev.start,
          end: Math.min(prev.start + maxVisibleItems, data.length)
        }));
      }
    });

    return unsubscribe;
  }, [maxVisibleItems, data.length]);

  const visibleData = React.useMemo(() => {
    return data.slice(visibleRange.start, visibleRange.end);
  }, [data, visibleRange]);

  return (
    <View style={style}>
      {visibleData.map((item, index) => (
        <View key={keyExtractor(item, visibleRange.start + index)}>
          {renderItem(item, visibleRange.start + index)}
        </View>
      ))}
    </View>
  );
};

// Memory usage hook
export const useMemoryUsage = (componentName: string) => {
  const [memoryUsage, setMemoryUsage] = React.useState({
    used: 0,
    percentage: 0,
    isHigh: false,
  });

  React.useEffect(() => {
    const updateMemoryUsage = () => {
      const memoryStatus = memoryManager.getMemoryStatus();
      const used = memoryStatus.usage.usedJSHeapSize || 0;
      const limit = memoryStatus.usage.jsHeapSizeLimit || 0;
      const percentage = limit > 0 ? (used / limit) * 100 : 0;

      setMemoryUsage({
        used,
        percentage,
        isHigh: percentage > 80,
      });
    };

    updateMemoryUsage();
    const interval = setInterval(updateMemoryUsage, 5000);

    return () => clearInterval(interval);
  }, []);

  const forceCleanup = React.useCallback(async () => {
    await memoryManager.forceCleanup();
  }, []);

  return {
    memoryUsage,
    forceCleanup,
  };
};

// Component performance tracker
export const useComponentPerformance = (componentName: string) => {
  const mountTime = React.useRef(Date.now());
  const renderCount = React.useRef(0);
  const [performanceData, setPerformanceData] = React.useState({
    renderTime: 0,
    renderCount: 0,
    averageRenderTime: 0,
  });

  React.useEffect(() => {
    renderCount.current++;
    const renderTime = Date.now() - mountTime.current;
    
    setPerformanceData(prev => ({
      renderTime,
      renderCount: renderCount.current,
      averageRenderTime: (prev.averageRenderTime * (renderCount.current - 1) + renderTime) / renderCount.current,
    }));

    // Record performance data
    performanceMonitoring.recordComponentPerformance(componentName, renderTime);
  });

  return performanceData;
};

// Cleanup effect hook
export const useCleanupEffect = (
  effect: () => (() => void) | void,
  deps: React.DependencyList,
  priority: 'low' | 'medium' | 'high' = 'medium'
) => {
  React.useEffect(() => {
    let cleanup: (() => void) | void;
    
    const runEffect = async () => {
      // Delay execution based on priority
      const delay = priority === 'high' ? 0 : priority === 'medium' ? 100 : 200;
      
      if (delay > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
      }
      
      cleanup = effect();
    };

    runEffect();

    return () => {
      if (typeof cleanup === 'function') {
        cleanup();
      }
    };
  }, deps);
};