import { useCallback, useEffect, useState } from 'react';
import { useAnalytics } from './useAnalytics';

interface UseABTestingOptions {
  testId: string;
  defaultConfig?: Record<string, any>;
  trackEvents?: boolean;
}

interface ABTestingHook {
  variant: string | null;
  config: Record<string, any>;
  isInTest: boolean;
  isControl: boolean;
  trackConversion: (eventName: string, properties?: Record<string, any>) => Promise<void>;
  trackEngagement: (eventName: string, value?: number, properties?: Record<string, any>) => Promise<void>;
}

export const useABTesting = (options: UseABTestingOptions): ABTestingHook => {
  const {
    getVariant,
    getVariantConfig,
    isInTest: checkIsInTest,
    isInControl: checkIsInControl,
    trackABTestConversion,
  } = useAnalytics();

  const [variant, setVariant] = useState<string | null>(null);
  const [config, setConfig] = useState<Record<string, any>>(options.defaultConfig || {});
  const [isInTest, setIsInTest] = useState(false);
  const [isControl, setIsControl] = useState(false);

  // Update test state
  useEffect(() => {
    const currentVariant = getVariant(options.testId);
    const currentConfig = getVariantConfig(options.testId);
    const inTest = checkIsInTest(options.testId);
    const inControl = checkIsInControl(options.testId);

    setVariant(currentVariant);
    setConfig(currentConfig || options.defaultConfig || {});
    setIsInTest(inTest);
    setIsControl(inControl);

    // Track test exposure if enabled
    if (options.trackEvents && inTest && currentVariant) {
      trackABTestConversion(options.testId, 'test_exposure', {
        variant: currentVariant,
        is_control: inControl,
      });
    }
  }, [options.testId, options.defaultConfig, options.trackEvents, getVariant, getVariantConfig, checkIsInTest, checkIsInControl, trackABTestConversion]);

  const trackConversion = useCallback(async (
    eventName: string,
    properties?: Record<string, any>
  ): Promise<void> => {
    if (!isInTest) return;

    try {
      await trackABTestConversion(options.testId, eventName, {
        variant,
        is_control: isControl,
        ...properties,
      });
    } catch (error) {
      console.error('Failed to track A/B test conversion:', error);
    }
  }, [options.testId, variant, isControl, isInTest, trackABTestConversion]);

  const trackEngagement = useCallback(async (
    eventName: string,
    value?: number,
    properties?: Record<string, any>
  ): Promise<void> => {
    if (!isInTest) return;

    try {
      await trackABTestConversion(options.testId, eventName, {
        variant,
        is_control: isControl,
        engagement_value: value,
        ...properties,
      });
    } catch (error) {
      console.error('Failed to track A/B test engagement:', error);
    }
  }, [options.testId, variant, isControl, isInTest, trackABTestConversion]);

  return {
    variant,
    config,
    isInTest,
    isControl,
    trackConversion,
    trackEngagement,
  };
};

// Hook for feature flag testing
export const useFeatureFlag = (flagName: string, defaultValue: boolean = false): boolean => {
  const { config, isInTest } = useABTesting({
    testId: `feature_flag_${flagName}`,
    defaultConfig: { enabled: defaultValue },
  });

  return isInTest ? config.enabled : defaultValue;
};

// Hook for UI variant testing
export const useUIVariant = <T>(
  testId: string,
  variants: Record<string, T>,
  defaultVariant: T
): T => {
  const { variant, isInTest } = useABTesting({
    testId,
    trackEvents: true,
  });

  if (isInTest && variant && variants[variant]) {
    return variants[variant];
  }

  return defaultVariant;
};

// Hook for configuration testing
export const useConfigTest = <T>(
  testId: string,
  configKey: string,
  defaultValue: T
): T => {
  const { config, isInTest } = useABTesting({
    testId,
    defaultConfig: { [configKey]: defaultValue },
  });

  return isInTest && config[configKey] !== undefined ? config[configKey] : defaultValue;
};

// Common A/B test hooks
export const useHomeDashboardTest = () => {
  return useUIVariant(
    'home_dashboard_layout',
    {
      control: 'grid',
      list_layout: 'list',
    },
    'grid'
  );
};

export const useOnboardingTest = () => {
  return useUIVariant(
    'onboarding_flow',
    {
      control: 'standard',
      guided_tour: 'guided_tour',
    },
    'standard'
  );
};

export const useButtonColorTest = () => {
  return useConfigTest('button_color_test', 'primaryColor', '#007AFF');
};

export const useAnimationSpeedTest = () => {
  return useConfigTest('animation_speed_test', 'duration', 300);
};