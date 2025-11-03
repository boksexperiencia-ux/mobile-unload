import React from 'react';
import { View, InteractionManager } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { navigationOptimization } from '../../services/performance/navigationOptimization';
import { performanceMonitoring } from '../../services/performance/performanceMonitoring';

interface NavigationOptimizerProps {
  children: React.ReactNode;
  screenName: string;
  preloadScreens?: string[];
  enablePreloading?: boolean;
  trackPerformance?: boolean;
}

export const NavigationOptimizer: React.FC<NavigationOptimizerProps> = ({
  children,
  screenName,
  preloadScreens = [],
  enablePreloading = true,
  trackPerformance = true,
}) => {
  const navigation = useNavigation();
  const mountTime = React.useRef(Date.now());
  const [isOptimized, setIsOptimized] = React.useState(false);

  // Track screen focus and performance
  useFocusEffect(
    React.useCallback(() => {
      const focusTime = Date.now();
      
      // Record navigation
      navigationOptimization.recordNavigation(screenName);
      
      if (trackPerformance) {
        const loadTime = focusTime - mountTime.current;
        navigationOptimization.recordScreenLoadTime(screenName, loadTime);
        performanceMonitoring.recordComponentPerformance(screenName, loadTime);
      }

      // Preload related screens after interactions complete
      if (enablePreloading && preloadScreens.length > 0) {
        InteractionManager.runAfterInteractions(() => {
          preloadScreens.forEach(screen => {
            // This would trigger actual screen preloading in a real implementation
            console.log(`Preloading screen: ${screen}`);
          });
        });
      }

      // Optimize navigation patterns
      InteractionManager.runAfterInteractions(() => {
        navigationOptimization.optimizeNavigation();
        setIsOptimized(true);
      });

      return () => {
        // Cleanup when screen loses focus
        setIsOptimized(false);
      };
    }, [screenName, preloadScreens, enablePreloading, trackPerformance])
  );

  return <View style={{ flex: 1 }}>{children}</View>;
};

// Screen performance wrapper
export const ScreenPerformanceWrapper: React.FC<{
  children: React.ReactNode;
  screenName: string;
  onSlowLoad?: (loadTime: number) => void;
  slowLoadThreshold?: number;
}> = ({ 
  children, 
  screenName, 
  onSlowLoad,
  slowLoadThreshold = 1000 
}) => {
  const mountTime = React.useRef(Date.now());
  const [isLoaded, setIsLoaded] = React.useState(false);

  React.useEffect(() => {
    const loadTime = Date.now() - mountTime.current;
    
    if (loadTime > slowLoadThreshold) {
      onSlowLoad?.(loadTime);
      console.warn(`Slow screen load: ${screenName} took ${loadTime}ms`);
    }

    setIsLoaded(true);
  }, [screenName, slowLoadThreshold, onSlowLoad]);

  return (
    <View style={{ flex: 1, opacity: isLoaded ? 1 : 0 }}>
      {children}
    </View>
  );
};

// Navigation performance monitor
export const NavigationPerformanceMonitor: React.FC<{
  onPerformanceIssue?: (issue: {
    type: 'slow_navigation' | 'memory_warning' | 'frame_drop';
    data: any;
  }) => void;
}> = ({ onPerformanceIssue }) => {
  React.useEffect(() => {
    // Monitor navigation performance
    const checkPerformance = () => {
      const stats = navigationOptimization.getNavigationStats();
      
      if (stats.averageLoadTime > 1000) {
        onPerformanceIssue?.({
          type: 'slow_navigation',
          data: { averageLoadTime: stats.averageLoadTime },
        });
      }
    };

    const interval = setInterval(checkPerformance, 10000);
    return () => clearInterval(interval);
  }, [onPerformanceIssue]);

  return null;
};

// Hook for navigation optimization
export const useNavigationOptimization = (screenName: string) => {
  const [stats, setStats] = React.useState(navigationOptimization.getNavigationStats());
  const [isCurrentScreen, setIsCurrentScreen] = React.useState(false);

  useFocusEffect(
    React.useCallback(() => {
      setIsCurrentScreen(true);
      navigationOptimization.recordNavigation(screenName);
      
      return () => {
        setIsCurrentScreen(false);
      };
    }, [screenName])
  );

  React.useEffect(() => {
    const interval = setInterval(() => {
      setStats(navigationOptimization.getNavigationStats());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const preloadScreen = React.useCallback((targetScreen: string) => {
    // This would trigger actual screen preloading
    console.log(`Preloading screen: ${targetScreen}`);
  }, []);

  const recordSlowLoad = React.useCallback((loadTime: number) => {
    navigationOptimization.recordScreenLoadTime(screenName, loadTime);
  }, [screenName]);

  return {
    stats,
    isCurrentScreen,
    preloadScreen,
    recordSlowLoad,
    slowScreens: navigationOptimization.getSlowScreens(),
    navigationPatterns: navigationOptimization.getNavigationPatterns(),
  };
};

// Screen transition optimizer
export const ScreenTransitionOptimizer: React.FC<{
  children: React.ReactNode;
  transitionType?: 'fade' | 'slide' | 'modal';
  duration?: number;
}> = ({ 
  children, 
  transitionType = 'fade',
  duration = 300 
}) => {
  const [isTransitioning, setIsTransitioning] = React.useState(true);
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Wait for interactions to complete before starting transition
    InteractionManager.runAfterInteractions(() => {
      const animation = Animated.timing(opacity, {
        toValue: 1,
        duration,
        useNativeDriver: true,
      });

      animation.start(() => {
        setIsTransitioning(false);
      });
    });
  }, [opacity, duration]);

  return (
    <Animated.View style={{ flex: 1, opacity }}>
      {children}
    </Animated.View>
  );
};

// Preload manager component
export const PreloadManager: React.FC<{
  screens: Array<{
    name: string;
    priority: 'low' | 'medium' | 'high';
    condition?: () => boolean;
  }>;
}> = ({ screens }) => {
  const [preloadedScreens, setPreloadedScreens] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    const preloadScreens = async () => {
      // Sort by priority
      const sortedScreens = screens.sort((a, b) => {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });

      for (const screen of sortedScreens) {
        // Check condition if provided
        if (screen.condition && !screen.condition()) {
          continue;
        }

        // Skip if already preloaded
        if (preloadedScreens.has(screen.name)) {
          continue;
        }

        // Wait for interactions to complete
        await new Promise(resolve => {
          InteractionManager.runAfterInteractions(() => {
            resolve(void 0);
          });
        });

        // Add delay based on priority
        const delay = screen.priority === 'high' ? 0 : 
                     screen.priority === 'medium' ? 500 : 1000;
        
        if (delay > 0) {
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        // Simulate screen preloading
        console.log(`Preloading screen: ${screen.name} (priority: ${screen.priority})`);
        
        setPreloadedScreens(prev => new Set([...prev, screen.name]));
      }
    };

    preloadScreens();
  }, [screens, preloadedScreens]);

  return null;
};

const { Animated } = require('react-native');