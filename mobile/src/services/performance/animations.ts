import { Animated, Easing, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Animation configurations
export const AnimationConfig = {
  // Timing configurations
  timing: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  
  // Easing functions
  easing: {
    easeInOut: Easing.inOut(Easing.ease),
    easeOut: Easing.out(Easing.ease),
    easeIn: Easing.in(Easing.ease),
    bounce: Easing.bounce,
    elastic: Easing.elastic(1),
    spring: Easing.elastic(0.8),
  },
  
  // Common values
  values: {
    fadeIn: { from: 0, to: 1 },
    fadeOut: { from: 1, to: 0 },
    scaleUp: { from: 0.8, to: 1 },
    scaleDown: { from: 1, to: 0.8 },
    slideInLeft: { from: -screenWidth, to: 0 },
    slideInRight: { from: screenWidth, to: 0 },
    slideInUp: { from: screenHeight, to: 0 },
    slideInDown: { from: -screenHeight, to: 0 },
  },
};

// Animation factory functions
export const createAnimation = {
  // Fade animations
  fadeIn: (
    animatedValue: Animated.Value,
    duration: number = AnimationConfig.timing.normal,
    delay: number = 0
  ): Animated.CompositeAnimation => {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      delay,
      easing: AnimationConfig.easing.easeOut,
      useNativeDriver: true,
    });
  },

  fadeOut: (
    animatedValue: Animated.Value,
    duration: number = AnimationConfig.timing.normal,
    delay: number = 0
  ): Animated.CompositeAnimation => {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      delay,
      easing: AnimationConfig.easing.easeIn,
      useNativeDriver: true,
    });
  },

  // Scale animations
  scaleIn: (
    animatedValue: Animated.Value,
    duration: number = AnimationConfig.timing.normal,
    delay: number = 0
  ): Animated.CompositeAnimation => {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      delay,
      easing: AnimationConfig.easing.spring,
      useNativeDriver: true,
    });
  },

  scaleOut: (
    animatedValue: Animated.Value,
    duration: number = AnimationConfig.timing.normal,
    delay: number = 0
  ): Animated.CompositeAnimation => {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      delay,
      easing: AnimationConfig.easing.easeIn,
      useNativeDriver: true,
    });
  },

  // Slide animations
  slideIn: (
    animatedValue: Animated.Value,
    direction: 'left' | 'right' | 'up' | 'down',
    duration: number = AnimationConfig.timing.normal,
    delay: number = 0
  ): Animated.CompositeAnimation => {
    return Animated.timing(animatedValue, {
      toValue: 0,
      duration,
      delay,
      easing: AnimationConfig.easing.easeOut,
      useNativeDriver: true,
    });
  },

  slideOut: (
    animatedValue: Animated.Value,
    direction: 'left' | 'right' | 'up' | 'down',
    duration: number = AnimationConfig.timing.normal,
    delay: number = 0
  ): Animated.CompositeAnimation => {
    const toValue = direction === 'left' ? -screenWidth :
                   direction === 'right' ? screenWidth :
                   direction === 'up' ? -screenHeight :
                   screenHeight;

    return Animated.timing(animatedValue, {
      toValue,
      duration,
      delay,
      easing: AnimationConfig.easing.easeIn,
      useNativeDriver: true,
    });
  },

  // Spring animations
  spring: (
    animatedValue: Animated.Value,
    toValue: number,
    tension: number = 100,
    friction: number = 8
  ): Animated.CompositeAnimation => {
    return Animated.spring(animatedValue, {
      toValue,
      tension,
      friction,
      useNativeDriver: true,
    });
  },

  // Bounce animation
  bounce: (
    animatedValue: Animated.Value,
    duration: number = AnimationConfig.timing.normal
  ): Animated.CompositeAnimation => {
    return Animated.timing(animatedValue, {
      toValue: 1,
      duration,
      easing: AnimationConfig.easing.bounce,
      useNativeDriver: true,
    });
  },

  // Pulse animation
  pulse: (
    animatedValue: Animated.Value,
    minValue: number = 0.8,
    maxValue: number = 1.2,
    duration: number = 1000
  ): Animated.CompositeAnimation => {
    return Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: maxValue,
          duration: duration / 2,
          easing: AnimationConfig.easing.easeInOut,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: minValue,
          duration: duration / 2,
          easing: AnimationConfig.easing.easeInOut,
          useNativeDriver: true,
        }),
      ])
    );
  },

  // Shake animation
  shake: (
    animatedValue: Animated.Value,
    intensity: number = 10,
    duration: number = 500
  ): Animated.CompositeAnimation => {
    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: intensity,
        duration: duration / 8,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: -intensity,
        duration: duration / 4,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: intensity,
        duration: duration / 4,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: -intensity,
        duration: duration / 4,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: duration / 8,
        useNativeDriver: true,
      }),
    ]);
  },

  // Rotation animation
  rotate: (
    animatedValue: Animated.Value,
    duration: number = 1000,
    clockwise: boolean = true
  ): Animated.CompositeAnimation => {
    return Animated.loop(
      Animated.timing(animatedValue, {
        toValue: clockwise ? 1 : -1,
        duration,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
  },
};

// Complex animation sequences
export const createSequence = {
  // Entrance animation (fade + scale + slide)
  entrance: (
    fadeValue: Animated.Value,
    scaleValue: Animated.Value,
    slideValue: Animated.Value,
    direction: 'left' | 'right' | 'up' | 'down' = 'up'
  ): Animated.CompositeAnimation => {
    return Animated.parallel([
      createAnimation.fadeIn(fadeValue, AnimationConfig.timing.normal),
      createAnimation.scaleIn(scaleValue, AnimationConfig.timing.normal),
      createAnimation.slideIn(slideValue, direction, AnimationConfig.timing.normal),
    ]);
  },

  // Exit animation
  exit: (
    fadeValue: Animated.Value,
    scaleValue: Animated.Value,
    slideValue: Animated.Value,
    direction: 'left' | 'right' | 'up' | 'down' = 'down'
  ): Animated.CompositeAnimation => {
    return Animated.parallel([
      createAnimation.fadeOut(fadeValue, AnimationConfig.timing.fast),
      createAnimation.scaleOut(scaleValue, AnimationConfig.timing.fast),
      createAnimation.slideOut(slideValue, direction, AnimationConfig.timing.fast),
    ]);
  },

  // Staggered list animation
  staggeredList: (
    items: Animated.Value[],
    staggerDelay: number = 100
  ): Animated.CompositeAnimation => {
    return Animated.stagger(
      staggerDelay,
      items.map(item => createAnimation.fadeIn(item, AnimationConfig.timing.normal))
    );
  },

  // Loading animation
  loading: (
    animatedValues: Animated.Value[],
    duration: number = 800
  ): Animated.CompositeAnimation => {
    const animations = animatedValues.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: duration / 2,
            delay: index * (duration / animatedValues.length),
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0.3,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ])
      )
    );

    return Animated.parallel(animations);
  },
};

// Animation utilities
export const animationUtils = {
  // Create animated value with initial value
  createValue: (initialValue: number = 0): Animated.Value => {
    return new Animated.Value(initialValue);
  },

  // Create multiple animated values
  createValues: (count: number, initialValue: number = 0): Animated.Value[] => {
    return Array.from({ length: count }, () => new Animated.Value(initialValue));
  },

  // Reset animated value
  resetValue: (animatedValue: Animated.Value, value: number = 0): void => {
    animatedValue.setValue(value);
  },

  // Reset multiple animated values
  resetValues: (animatedValues: Animated.Value[], value: number = 0): void => {
    animatedValues.forEach(animValue => animValue.setValue(value));
  },

  // Get interpolated style for rotation
  getRotationStyle: (animatedValue: Animated.Value): object => ({
    transform: [{
      rotate: animatedValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
      }),
    }],
  }),

  // Get interpolated style for translation
  getTranslationStyle: (
    animatedValue: Animated.Value,
    direction: 'x' | 'y',
    inputRange: number[] = [0, 1],
    outputRange: number[] = [0, 100]
  ): object => ({
    transform: [{
      [`translate${direction.toUpperCase()}`]: animatedValue.interpolate({
        inputRange,
        outputRange,
      }),
    }],
  }),

  // Get interpolated style for scale
  getScaleStyle: (
    animatedValue: Animated.Value,
    inputRange: number[] = [0, 1],
    outputRange: number[] = [0.8, 1]
  ): object => ({
    transform: [{
      scale: animatedValue.interpolate({
        inputRange,
        outputRange,
      }),
    }],
  }),

  // Get interpolated style for opacity
  getOpacityStyle: (
    animatedValue: Animated.Value,
    inputRange: number[] = [0, 1],
    outputRange: number[] = [0, 1]
  ): object => ({
    opacity: animatedValue.interpolate({
      inputRange,
      outputRange,
    }),
  }),
};

import React from 'react';

// Performance optimized animation hooks
export const useOptimizedAnimation = () => {
  const animatedValues = React.useRef<Map<string, Animated.Value>>(new Map());
  const runningAnimations = React.useRef<Map<string, Animated.CompositeAnimation>>(new Map());

  // Get or create animated value
  const getAnimatedValue = React.useCallback((key: string, initialValue: number = 0): Animated.Value => {
    if (!animatedValues.current.has(key)) {
      animatedValues.current.set(key, new Animated.Value(initialValue));
    }
    return animatedValues.current.get(key)!;
  }, []);

  // Start animation
  const startAnimation = React.useCallback((
    key: string,
    animation: Animated.CompositeAnimation,
    callback?: () => void
  ): void => {
    // Stop existing animation
    if (runningAnimations.current.has(key)) {
      runningAnimations.current.get(key)!.stop();
    }

    // Start new animation
    runningAnimations.current.set(key, animation);
    animation.start((finished) => {
      if (finished) {
        runningAnimations.current.delete(key);
        callback?.();
      }
    });
  }, []);

  // Stop animation
  const stopAnimation = React.useCallback((key: string): void => {
    if (runningAnimations.current.has(key)) {
      runningAnimations.current.get(key)!.stop();
      runningAnimations.current.delete(key);
    }
  }, []);

  // Stop all animations
  const stopAllAnimations = React.useCallback((): void => {
    runningAnimations.current.forEach(animation => animation.stop());
    runningAnimations.current.clear();
  }, []);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      stopAllAnimations();
    };
  }, [stopAllAnimations]);

  return {
    getAnimatedValue,
    startAnimation,
    stopAnimation,
    stopAllAnimations,
  };
};