/**
 * useScreenLoadTime Hook
 * Measures and reports screen load times for performance monitoring
 */

import { useEffect, useRef, useState } from 'react';
import { InteractionManager } from 'react-native';
import { performanceMonitor } from '../utils/performance';

interface ScreenLoadMetrics {
  mountTime: number;
  interactionTime: number;
  totalLoadTime: number;
  isLoaded: boolean;
}

export const useScreenLoadTime = (screenName: string) => {
  const mountTimeRef = useRef<number>(performance.now());
  const [metrics, setMetrics] = useState<ScreenLoadMetrics>({
    mountTime: 0,
    interactionTime: 0,
    totalLoadTime: 0,
    isLoaded: false,
  });

  useEffect(() => {
    const startTime = mountTimeRef.current;

    // Measure time until interactions are possible
    InteractionManager.runAfterInteractions(() => {
      const interactionTime = performance.now() - startTime;

      const loadMetrics: ScreenLoadMetrics = {
        mountTime: startTime,
        interactionTime,
        totalLoadTime: interactionTime,
        isLoaded: true,
      };

      setMetrics(loadMetrics);

      // Log performance
      if (__DEV__) {
        console.log(
          `[Performance] ${screenName} loaded in ${interactionTime.toFixed(2)}ms`
        );

        // Warn if exceeds 2 second threshold
        if (interactionTime > 2000) {
          console.warn(
            `[Performance Warning] ${screenName} exceeded 2s load time: ${interactionTime.toFixed(
              2
            )}ms`
          );
        }
      }

      // Track in performance monitor
      performanceMonitor.startMeasure(`${screenName}_load`);
      performanceMonitor.endMeasure(`${screenName}_load`);
    });

    // Cleanup
    return () => {
      const totalTime = performance.now() - startTime;
      if (__DEV__) {
        console.log(
          `[Performance] ${screenName} unmounted after ${totalTime.toFixed(2)}ms`
        );
      }
    };
  }, [screenName]);

  return metrics;
};

/**
 * Hook to measure component render time
 */
export const useRenderTime = (componentName: string) => {
  const renderCountRef = useRef(0);
  const lastRenderTimeRef = useRef(performance.now());

  useEffect(() => {
    renderCountRef.current += 1;
    const currentTime = performance.now();
    const timeSinceLastRender = currentTime - lastRenderTimeRef.current;

    if (__DEV__ && renderCountRef.current > 1) {
      console.log(
        `[Render] ${componentName} render #${renderCountRef.current} (+${timeSinceLastRender.toFixed(
          2
        )}ms)`
      );

      // Warn if rendering too frequently
      if (timeSinceLastRender < 16 && renderCountRef.current > 5) {
        console.warn(
          `[Render Warning] ${componentName} rendering very frequently (${timeSinceLastRender.toFixed(
            2
          )}ms between renders)`
        );
      }
    }

    lastRenderTimeRef.current = currentTime;
  });

  return {
    renderCount: renderCountRef.current,
    lastRenderTime: lastRenderTimeRef.current,
  };
};

/**
 * Hook to track data fetching time
 */
export const useDataFetchTime = (
  dataFetchName: string,
  isLoading: boolean,
  hasData: boolean
) => {
  const fetchStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (isLoading && !fetchStartRef.current) {
      // Start tracking
      fetchStartRef.current = performance.now();
      performanceMonitor.startMeasure(`${dataFetchName}_fetch`);
    } else if (!isLoading && hasData && fetchStartRef.current) {
      // End tracking
      const fetchTime = performanceMonitor.endMeasure(`${dataFetchName}_fetch`);

      if (__DEV__ && fetchTime) {
        console.log(
          `[Data Fetch] ${dataFetchName} completed in ${fetchTime.toFixed(2)}ms`
        );

        // Warn if slow
        if (fetchTime > 3000) {
          console.warn(
            `[Data Fetch Warning] ${dataFetchName} took longer than 3s: ${fetchTime.toFixed(
              2
            )}ms`
          );
        }
      }

      fetchStartRef.current = null;
    }
  }, [isLoading, hasData, dataFetchName]);
};
