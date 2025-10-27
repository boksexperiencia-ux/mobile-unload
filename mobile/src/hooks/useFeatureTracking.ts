import { useCallback, useEffect, useRef } from 'react';
import { useAnalytics } from './useAnalytics';

interface UseFeatureTrackingOptions {
  featureId: string;
  featureName: string;
  category: string;
  autoStart?: boolean;
  trackScreenView?: boolean;
}

interface FeatureTrackingHook {
  sessionId: string | null;
  startTracking: (properties?: Record<string, any>) => Promise<string>;
  trackAction: (actionId: string, actionName: string, properties?: Record<string, any>) => Promise<void>;
  trackConversion: (eventName: string, properties?: Record<string, any>) => Promise<void>;
  endTracking: (completed?: boolean, exitPoint?: string, properties?: Record<string, any>) => Promise<void>;
}

export const useFeatureTracking = (options: UseFeatureTrackingOptions): FeatureTrackingHook => {
  const {
    startFeatureUsage,
    trackFeatureAction,
    trackFeatureConversion,
    endFeatureUsage,
    trackScreenView,
  } = useAnalytics();

  const sessionIdRef = useRef<string | null>(null);
  const isTrackingRef = useRef(false);

  const startTracking = useCallback(async (properties?: Record<string, any>): Promise<string> => {
    if (isTrackingRef.current) {
      return sessionIdRef.current || '';
    }

    try {
      const sessionId = await startFeatureUsage(
        options.featureId,
        options.featureName,
        options.category,
        properties
      );

      sessionIdRef.current = sessionId;
      isTrackingRef.current = true;

      // Track screen view if enabled
      if (options.trackScreenView) {
        await trackScreenView(options.featureName, {
          feature_id: options.featureId,
          category: options.category,
          session_id: sessionId,
          ...properties,
        });
      }

      return sessionId;
    } catch (error) {
      console.error('Failed to start feature tracking:', error);
      return '';
    }
  }, [options, startFeatureUsage, trackScreenView]);

  const trackAction = useCallback(async (
    actionId: string,
    actionName: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    if (!sessionIdRef.current || !isTrackingRef.current) {
      console.warn('Feature tracking not started. Call startTracking() first.');
      return;
    }

    try {
      await trackFeatureAction(sessionIdRef.current, actionId, actionName, properties);
    } catch (error) {
      console.error('Failed to track feature action:', error);
    }
  }, [trackFeatureAction]);

  const trackConversion = useCallback(async (
    eventName: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    try {
      await trackFeatureConversion(
        options.featureId,
        eventName,
        sessionIdRef.current || undefined,
        properties
      );
    } catch (error) {
      console.error('Failed to track feature conversion:', error);
    }
  }, [options.featureId, trackFeatureConversion]);

  const endTracking = useCallback(async (
    completed: boolean = false,
    exitPoint?: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    if (!sessionIdRef.current || !isTrackingRef.current) {
      return;
    }

    try {
      await endFeatureUsage(sessionIdRef.current, completed, exitPoint, properties);
      sessionIdRef.current = null;
      isTrackingRef.current = false;
    } catch (error) {
      console.error('Failed to end feature tracking:', error);
    }
  }, [endFeatureUsage]);

  // Auto-start tracking if enabled
  useEffect(() => {
    if (options.autoStart && !isTrackingRef.current) {
      startTracking();
    }

    // Cleanup on unmount
    return () => {
      if (isTrackingRef.current) {
        endTracking(false, 'component_unmount');
      }
    };
  }, [options.autoStart, startTracking, endTracking]);

  return {
    sessionId: sessionIdRef.current,
    startTracking,
    trackAction,
    trackConversion,
    endTracking,
  };
};

// Hook for tracking screen-specific features
export const useScreenFeatureTracking = (screenName: string, category: string = 'screen') => {
  return useFeatureTracking({
    featureId: `screen_${screenName.toLowerCase().replace(/\s+/g, '_')}`,
    featureName: screenName,
    category,
    autoStart: true,
    trackScreenView: true,
  });
};

// Hook for tracking specific user actions
export const useActionTracking = () => {
  const { trackUserAction } = useAnalytics();

  const trackAction = useCallback(async (
    action: string,
    target: string,
    properties?: Record<string, any>
  ) => {
    try {
      await trackUserAction(action, target, properties);
    } catch (error) {
      console.error('Failed to track user action:', error);
    }
  }, [trackUserAction]);

  // Common action trackers
  const trackButtonPress = useCallback((buttonName: string, properties?: Record<string, any>) => {
    trackAction('button_press', buttonName, properties);
  }, [trackAction]);

  const trackFormSubmit = useCallback((formName: string, properties?: Record<string, any>) => {
    trackAction('form_submit', formName, properties);
  }, [trackAction]);

  const trackNavigation = useCallback((from: string, to: string, properties?: Record<string, any>) => {
    trackAction('navigation', `${from}_to_${to}`, { from, to, ...properties });
  }, [trackAction]);

  const trackSearch = useCallback((query: string, results: number, properties?: Record<string, any>) => {
    trackAction('search', 'search_query', { query, results, ...properties });
  }, [trackAction]);

  const trackShare = useCallback((content: string, platform?: string, properties?: Record<string, any>) => {
    trackAction('share', content, { platform, ...properties });
  }, [trackAction]);

  return {
    trackAction,
    trackButtonPress,
    trackFormSubmit,
    trackNavigation,
    trackSearch,
    trackShare,
  };
};