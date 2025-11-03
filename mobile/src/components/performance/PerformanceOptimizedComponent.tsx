import React from 'react';
import { View, ViewStyle } from 'react-native';
import { usePerformanceMonitor, useComponentPerformance } from '../../hooks/usePerformanceMonitor';
import { useMemoryManager } from '../../services/performance/memoryManager';

interface PerformanceOptimizedComponentProps {
  children: React.ReactNode;
  componentName: string;
  style?: ViewStyle | ViewStyle[];
  enableMemoryCleanup?: boolean;
  enableRenderTracking?: boolean;
  enableLazyRendering?: boolean;
  renderThreshold?: number; // Only render when visible within this threshold
}

export const PerformanceOptimizedComponent: React.FC<PerformanceOptimizedComponentProps> = ({
  children,
  componentName,
  style,
  enableMemoryCleanup = true,
  enableRenderTracking = true,
  enableLazyRendering = false,
  renderThreshold = 100,
}) => {
  const { startRenderMeasurement, endRenderMeasurement } = usePerformanceMonitor();
  const componentPerformance = useComponentPerformance(componentName);
  const { registerCleanupTask } = useMemoryManager();

  const [isVisible, setIsVisible] = React.useState(!enableLazyRendering);
  const [hasRendered, setHasRendered] = React.useState(false);
  const viewRef = React.useRef<View>(null);
  const renderStartTime = React.useRef<number>(0);

  // Register memory cleanup task
  React.useEffect(() => {
    if (!enableMemoryCleanup) return;

    const unregister = registerCleanupTask(() => {
      // Component-specific cleanup logic
      console.log(`Cleaning up component: ${componentName}`);
    });

    return unregister;
  }, [componentName, enableMemoryCleanup, registerCleanupTask]);

  // Track render performance
  React.useEffect(() => {
    if (!enableRenderTracking) return;

    renderStartTime.current = performance.now();
    startRenderMeasurement();

    // Use setTimeout to measure after render completion
    setTimeout(() => {
      const renderTime = performance.now() - renderStartTime.current;
      endRenderMeasurement();

      if (renderTime > 50) {
        console.warn(`Slow render in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    }, 0);
  });

  // Lazy rendering based on visibility
  React.useEffect(() => {
    if (!enableLazyRendering || isVisible) return;

    const checkVisibility = () => {
      if (viewRef.current) {
        viewRef.current.measure((x, y, width, height, pageX, pageY) => {
          // Simple visibility check - can be enhanced with Intersection Observer equivalent
          const isInViewport = pageY < window.innerHeight + renderThreshold &&
            pageY + height > -renderThreshold;

          if (isInViewport && !isVisible) {
            setIsVisible(true);
            setHasRendered(true);
          }
        });
      }
    };

    // Check visibility on mount and scroll
    const timer = setTimeout(checkVisibility, 100);
    return () => clearTimeout(timer);
  }, [enableLazyRendering, isVisible, renderThreshold]);

  // Don't render if lazy rendering is enabled and component is not visible
  if (enableLazyRendering && !isVisible && !hasRendered) {
    return (
      <View
        ref={viewRef}
        style={[style, { minHeight: 50 }]} // Placeholder height
      />
    );
  }

  return (
    <View ref={viewRef} style={style}>
      {children}
    </View>
  );
};

// Higher-order component for performance optimization
export const withPerformanceOptimization = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: {
    componentName?: string;
    enableMemoryCleanup?: boolean;
    enableRenderTracking?: boolean;
    enableLazyRendering?: boolean;
  } = {}
) => {
  const {
    componentName = WrappedComponent.displayName || WrappedComponent.name || 'UnknownComponent',
    enableMemoryCleanup = true,
    enableRenderTracking = true,
    enableLazyRendering = false,
  } = options;

  const OptimizedComponent = React.forwardRef<unknown, P>((props, ref) => {
    const componentProps = ref ? { ...props, ref } : props;
    return (
      <PerformanceOptimizedComponent
        componentName={componentName}
        enableMemoryCleanup={enableMemoryCleanup}
        enableRenderTracking={enableRenderTracking}
        enableLazyRendering={enableLazyRendering}
      >
        <WrappedComponent {...componentProps as P} />
      </PerformanceOptimizedComponent>
    );
  });

  OptimizedComponent.displayName = `withPerformanceOptimization(${componentName})`;

  return OptimizedComponent;
};

// Memoized component wrapper with performance tracking
export const MemoizedPerformanceComponent = <P extends object>(
  Component: React.ComponentType<P>,
  areEqual?: (prevProps: P, nextProps: P) => boolean
) => {
  const MemoizedComponent = React.memo(Component, areEqual);

  return withPerformanceOptimization(MemoizedComponent, {
    componentName: Component.displayName || Component.name,
    enableRenderTracking: true,
  });
};

// Performance-optimized list item component
export const OptimizedListItem: React.FC<{
  children: React.ReactNode;
  itemId: string;
  style?: ViewStyle;
  onPress?: () => void;
}> = React.memo(({ children, itemId, style, onPress }) => {
  const handlePress = React.useCallback(() => {
    onPress?.();
  }, [onPress]);

  return (
    <PerformanceOptimizedComponent
      componentName={`ListItem-${itemId}`}
      style={style}
      enableLazyRendering={true}
      enableRenderTracking={true}
    >
      {onPress ? (
        <View onTouchEnd={handlePress}>
          {children}
        </View>
      ) : (
        children
      )}
    </PerformanceOptimizedComponent>
  );
});

OptimizedListItem.displayName = 'OptimizedListItem';

// Performance-optimized screen wrapper
export const OptimizedScreen: React.FC<{
  children: React.ReactNode;
  screenName: string;
  style?: ViewStyle;
  enablePreloading?: boolean;
}> = ({ children, screenName, style, enablePreloading = true }) => {
  const { startRenderMeasurement, endRenderMeasurement } = usePerformanceMonitor();

  React.useEffect(() => {
    startRenderMeasurement();

    // Preload related screens if enabled
    if (enablePreloading) {
      // Use setTimeout to avoid blocking the main thread
      setTimeout(() => {
        try {
          const { preloadRelatedScreens } = require('../../services/performance/lazyLoading');
          preloadRelatedScreens(screenName);
        } catch (error) {
          console.warn('Failed to preload related screens:', error);
        }
      }, 100);
    }

    return () => {
      endRenderMeasurement();
    };
  }, [screenName, enablePreloading, startRenderMeasurement, endRenderMeasurement]);

  const combinedStyle = style ? [{ flex: 1 }, style] : { flex: 1 };
  
  return (
    <PerformanceOptimizedComponent
      componentName={screenName}
      style={combinedStyle}
      enableMemoryCleanup={true}
      enableRenderTracking={true}
    >
      {children}
    </PerformanceOptimizedComponent>
  );
};

// Performance-optimized modal wrapper
export const OptimizedModal: React.FC<{
  children: React.ReactNode;
  visible: boolean;
  modalName: string;
  onClose?: () => void;
}> = ({ children, visible, modalName, onClose }) => {
  const [shouldRender, setShouldRender] = React.useState(visible);

  React.useEffect(() => {
    if (visible) {
      setShouldRender(true);
    } else {
      // Delay unmounting to allow exit animation
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!shouldRender) {
    return null;
  }

  return (
    <PerformanceOptimizedComponent
      componentName={`Modal-${modalName}`}
      enableMemoryCleanup={true}
      enableRenderTracking={true}
    >
      {children}
    </PerformanceOptimizedComponent>
  );
};

// Performance-optimized form wrapper
export const OptimizedForm: React.FC<{
  children: React.ReactNode;
  formName: string;
  style?: ViewStyle;
}> = ({ children, formName, style }) => {
  return (
    <PerformanceOptimizedComponent
      componentName={`Form-${formName}`}
      style={style}
      enableMemoryCleanup={true}
      enableRenderTracking={true}
    >
      {children}
    </PerformanceOptimizedComponent>
  );
};