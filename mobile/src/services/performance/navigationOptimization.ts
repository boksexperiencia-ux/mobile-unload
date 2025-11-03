import React from 'react';
import { InteractionManager } from 'react-native';
import { memoryManager } from './memoryManager';

// Navigation performance optimization service
class NavigationOptimizationService {
  private screenLoadTimes = new Map<string, number>();
  private navigationHistory: Array<{ screen: string; timestamp: number }> = [];
  private preloadedScreens = new Set<string>();
  private isOptimizationEnabled = true;
  private currentScreen: string | null = null;

  // Record screen load time
  recordScreenLoadTime(screenName: string, loadTime: number): void {
    this.screenLoadTimes.set(screenName, loadTime);
    
    // Log slow screens
    if (loadTime > 1000) {
      console.warn(`Slow screen load: ${screenName} took ${loadTime}ms`);
    }
  }

  // Record navigation event
  recordNavigation(screenName: string): void {
    const timestamp = Date.now();
    
    this.navigationHistory.push({ screen: screenName, timestamp });
    this.currentScreen = screenName;
    
    // Keep only last 50 navigation events
    if (this.navigationHistory.length > 50) {
      this.navigationHistory = this.navigationHistory.slice(-50);
    }
  }

  // Get average load time for screen
  getAverageLoadTime(screenName: string): number {
    return this.screenLoadTimes.get(screenName) || 0;
  }

  // Get slow screens
  getSlowScreens(): Array<{ screen: string; loadTime: number }> {
    return Array.from(this.screenLoadTimes.entries())
      .filter(([_, loadTime]) => loadTime > 500)
      .map(([screen, loadTime]) => ({ screen, loadTime }))
      .sort((a, b) => b.loadTime - a.loadTime);
  }

  // Get navigation patterns
  getNavigationPatterns(): Array<{ from: string; to: string; count: number }> {
    const patterns = new Map<string, number>();
    
    for (let i = 1; i < this.navigationHistory.length; i++) {
      const from = this.navigationHistory[i - 1].screen;
      const to = this.navigationHistory[i].screen;
      const key = `${from}->${to}`;
      
      patterns.set(key, (patterns.get(key) || 0) + 1);
    }
    
    return Array.from(patterns.entries())
      .map(([pattern, count]) => {
        const [from, to] = pattern.split('->');
        return { from, to, count };
      })
      .sort((a, b) => b.count - a.count);
  }

  // Optimize navigation based on patterns
  optimizeNavigation(): void {
    if (!this.isOptimizationEnabled) return;

    const patterns = this.getNavigationPatterns();
    const topPatterns = patterns.slice(0, 5); // Top 5 most common patterns

    // Preload screens that are commonly navigated to
    topPatterns.forEach(({ to }) => {
      if (!this.preloadedScreens.has(to)) {
        this.preloadScreen(to);
      }
    });
  }

  // Preload screen
  private async preloadScreen(screenName: string): Promise<void> {
    try {
      // Use InteractionManager to ensure smooth animations
      await new Promise(resolve => {
        InteractionManager.runAfterInteractions(() => {
          resolve(void 0);
        });
      });

      // Simulate screen preloading (would be actual screen import in real implementation)
      console.log(`Preloading screen: ${screenName}`);
      this.preloadedScreens.add(screenName);
      
      // Register cleanup task
      memoryManager.registerCleanupTask(() => {
        this.preloadedScreens.delete(screenName);
      });

    } catch (error) {
      console.error(`Failed to preload screen ${screenName}:`, error);
    }
  }

  // Clear preloaded screens
  clearPreloadedScreens(): void {
    this.preloadedScreens.clear();
  }

  // Enable/disable optimization
  setOptimizationEnabled(enabled: boolean): void {
    this.isOptimizationEnabled = enabled;
    
    if (!enabled) {
      this.clearPreloadedScreens();
    }
  }

  // Get current screen
  getCurrentScreen(): string | null {
    return this.currentScreen;
  }

  // Get navigation statistics
  getNavigationStats(): {
    totalNavigations: number;
    averageLoadTime: number;
    slowScreens: number;
    preloadedScreens: number;
    topPatterns: Array<{ from: string; to: string; count: number }>;
  } {
    const loadTimes = Array.from(this.screenLoadTimes.values());
    const averageLoadTime = loadTimes.length > 0 
      ? loadTimes.reduce((sum, time) => sum + time, 0) / loadTimes.length 
      : 0;

    return {
      totalNavigations: this.navigationHistory.length,
      averageLoadTime,
      slowScreens: this.getSlowScreens().length,
      preloadedScreens: this.preloadedScreens.size,
      topPatterns: this.getNavigationPatterns().slice(0, 5),
    };
  }

  // Reset all data
  reset(): void {
    this.screenLoadTimes.clear();
    this.navigationHistory = [];
    this.preloadedScreens.clear();
    this.currentScreen = null;
  }
}

// Export singleton instance
export const navigationOptimization = new NavigationOptimizationService();

// React hook for navigation optimization
export const useNavigationOptimization = () => {
  const [stats, setStats] = React.useState(navigationOptimization.getNavigationStats());

  // Update stats periodically
  React.useEffect(() => {
    const interval = setInterval(() => {
      setStats(navigationOptimization.getNavigationStats());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const recordScreenLoad = React.useCallback((screenName: string, loadTime: number) => {
    navigationOptimization.recordScreenLoadTime(screenName, loadTime);
  }, []);

  const recordNavigation = React.useCallback((screenName: string) => {
    navigationOptimization.recordNavigation(screenName);
  }, []);

  const optimizeNavigation = React.useCallback(() => {
    navigationOptimization.optimizeNavigation();
  }, []);

  return {
    stats,
    recordScreenLoad,
    recordNavigation,
    optimizeNavigation,
    slowScreens: navigationOptimization.getSlowScreens(),
    navigationPatterns: navigationOptimization.getNavigationPatterns(),
  };
};

// Higher-order component for screen performance tracking
export const withNavigationOptimization = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  screenName: string
) => {
  return React.forwardRef<any, P>((props, ref) => {
    const mountTime = React.useRef(Date.now());
    const { recordScreenLoad, recordNavigation } = useNavigationOptimization();

    React.useEffect(() => {
      // Record navigation
      recordNavigation(screenName);

      // Record load time when component mounts
      const loadTime = Date.now() - mountTime.current;
      recordScreenLoad(screenName, loadTime);

      // Optimize navigation patterns
      setTimeout(() => {
        navigationOptimization.optimizeNavigation();
      }, 1000);
    }, []);

    // @ts-ignore - React.createElement overload compatibility
    return React.createElement(WrappedComponent, { ...props, ref });
  });
};

// Navigation performance monitor component
export const NavigationPerformanceMonitor: React.FC<{
  onSlowNavigation?: (screenName: string, loadTime: number) => void;
}> = ({ onSlowNavigation }) => {
  const { slowScreens } = useNavigationOptimization();

  React.useEffect(() => {
    slowScreens.forEach(({ screen, loadTime }) => {
      onSlowNavigation?.(screen, loadTime);
    });
  }, [slowScreens, onSlowNavigation]);

  return null;
};