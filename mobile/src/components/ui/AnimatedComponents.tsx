import React from 'react';
import { Animated, View, ViewStyle, Pressable, PressableProps } from 'react-native';
import { 
  createAnimation, 
  createSequence, 
  animationUtils, 
  useOptimizedAnimation 
} from '../../services/performance/animations';

// Animated container with entrance animation
export const AnimatedContainer: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
  animationType?: 'fade' | 'scale' | 'slide' | 'entrance';
  direction?: 'left' | 'right' | 'up' | 'down';
  duration?: number;
  delay?: number;
}> = ({ 
  children, 
  style, 
  animationType = 'fade',
  direction = 'up',
  duration = 300,
  delay = 0 
}) => {
  const { getAnimatedValue, startAnimation } = useOptimizedAnimation();
  
  const fadeValue = getAnimatedValue('fade', 0);
  const scaleValue = getAnimatedValue('scale', 0.8);
  const slideValue = getAnimatedValue('slide', animationType === 'slide' ? 50 : 0);

  React.useEffect(() => {
    let animation: Animated.CompositeAnimation;

    switch (animationType) {
      case 'fade':
        animation = createAnimation.fadeIn(fadeValue, duration, delay);
        break;
      case 'scale':
        animation = createAnimation.scaleIn(scaleValue, duration, delay);
        break;
      case 'slide':
        animation = createAnimation.slideIn(slideValue, direction, duration, delay);
        break;
      case 'entrance':
        animation = createSequence.entrance(fadeValue, scaleValue, slideValue, direction);
        break;
      default:
        animation = createAnimation.fadeIn(fadeValue, duration, delay);
    }

    startAnimation('entrance', animation);
  }, [animationType, direction, duration, delay]);

  const animatedStyle = {
    opacity: fadeValue,
    transform: [
      { scale: animationType === 'scale' || animationType === 'entrance' ? scaleValue : 1 },
      { 
        translateY: animationType === 'slide' || animationType === 'entrance' 
          ? slideValue 
          : 0 
      },
    ],
  };

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

// Animated button with press feedback
export const AnimatedButton: React.FC<PressableProps & {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  scaleValue?: number;
  hapticFeedback?: boolean;
}> = ({ 
  children, 
  style, 
  scaleValue = 0.95,
  hapticFeedback = true,
  onPressIn,
  onPressOut,
  ...props 
}) => {
  const { getAnimatedValue, startAnimation } = useOptimizedAnimation();
  const scale = getAnimatedValue('buttonScale', 1);

  const handlePressIn = React.useCallback((event: any) => {
    startAnimation('pressIn', createAnimation.spring(scale, scaleValue));
    onPressIn?.(event);
  }, [scale, scaleValue, onPressIn, startAnimation]);

  const handlePressOut = React.useCallback((event: any) => {
    startAnimation('pressOut', createAnimation.spring(scale, 1));
    onPressOut?.(event);
  }, [scale, onPressOut, startAnimation]);

  const animatedStyle = {
    transform: [{ scale }],
  };

  return (
    <Pressable
      {...props}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View style={[style, animatedStyle]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

// Animated card with hover/press effects
export const AnimatedCard: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  elevation?: number;
  animateOnMount?: boolean;
}> = ({ 
  children, 
  style, 
  onPress, 
  elevation = 2,
  animateOnMount = true 
}) => {
  const { getAnimatedValue, startAnimation } = useOptimizedAnimation();
  
  const fadeValue = getAnimatedValue('cardFade', animateOnMount ? 0 : 1);
  const scaleValue = getAnimatedValue('cardScale', animateOnMount ? 0.9 : 1);
  const elevationValue = getAnimatedValue('cardElevation', elevation);

  React.useEffect(() => {
    if (animateOnMount) {
      const animation = Animated.parallel([
        createAnimation.fadeIn(fadeValue, 400),
        createAnimation.scaleIn(scaleValue, 400),
      ]);
      startAnimation('cardEntrance', animation);
    }
  }, [animateOnMount]);

  const handlePressIn = React.useCallback(() => {
    startAnimation('cardPressIn', Animated.parallel([
      createAnimation.spring(scaleValue, 0.98),
      Animated.timing(elevationValue, {
        toValue: elevation + 2,
        duration: 150,
        useNativeDriver: false,
      }),
    ]));
  }, [scaleValue, elevationValue, elevation, startAnimation]);

  const handlePressOut = React.useCallback(() => {
    startAnimation('cardPressOut', Animated.parallel([
      createAnimation.spring(scaleValue, 1),
      Animated.timing(elevationValue, {
        toValue: elevation,
        duration: 150,
        useNativeDriver: false,
      }),
    ]));
  }, [scaleValue, elevationValue, elevation, startAnimation]);

  const animatedStyle = {
    opacity: fadeValue,
    transform: [{ scale: scaleValue }],
    elevation: elevationValue,
    shadowOpacity: elevationValue.interpolate({
      inputRange: [0, 10],
      outputRange: [0, 0.3],
      extrapolate: 'clamp',
    }),
    shadowRadius: elevationValue.interpolate({
      inputRange: [0, 10],
      outputRange: [0, 10],
      extrapolate: 'clamp',
    }),
    shadowOffset: {
      width: 0,
      height: elevationValue.interpolate({
        inputRange: [0, 10],
        outputRange: [0, 5],
        extrapolate: 'clamp',
      }),
    },
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View style={[style, animatedStyle]}>
          {children}
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <Animated.View style={[style, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

// Staggered list animation
export const StaggeredList: React.FC<{
  children: React.ReactNode[];
  staggerDelay?: number;
  animationType?: 'fade' | 'slide';
  direction?: 'left' | 'right' | 'up' | 'down';
}> = ({ 
  children, 
  staggerDelay = 100,
  animationType = 'fade',
  direction = 'up' 
}) => {
  const { getAnimatedValue, startAnimation } = useOptimizedAnimation();
  
  const animatedValues = React.useMemo(() => 
    children.map((_, index) => getAnimatedValue(`stagger-${index}`, 0)),
    [children.length, getAnimatedValue]
  );

  React.useEffect(() => {
    const animations = animatedValues.map((value, index) => {
      const delay = index * staggerDelay;
      
      if (animationType === 'fade') {
        return createAnimation.fadeIn(value, 300, delay);
      } else {
        return createAnimation.slideIn(value, direction, 300, delay);
      }
    });

    startAnimation('staggered', Animated.parallel(animations));
  }, [animatedValues, staggerDelay, animationType, direction, startAnimation]);

  return (
    <View>
      {children.map((child, index) => {
        const animatedStyle = animationType === 'fade' 
          ? { opacity: animatedValues[index] }
          : {
              opacity: animatedValues[index],
              transform: [{
                translateY: animatedValues[index].interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              }],
            };

        return (
          <Animated.View key={index} style={animatedStyle}>
            {child}
          </Animated.View>
        );
      })}
    </View>
  );
};

// Loading spinner with pulse animation
export const AnimatedLoadingSpinner: React.FC<{
  size?: number;
  color?: string;
  style?: ViewStyle;
}> = ({ size = 40, color = '#8B5CF6', style }) => {
  const { getAnimatedValue, startAnimation } = useOptimizedAnimation();
  
  const rotateValue = getAnimatedValue('spinnerRotate', 0);
  const pulseValue = getAnimatedValue('spinnerPulse', 1);

  React.useEffect(() => {
    const rotateAnimation = createAnimation.rotate(rotateValue, 1000);
    const pulseAnimation = createAnimation.pulse(pulseValue, 0.8, 1.2, 1500);

    startAnimation('spinnerRotate', rotateAnimation);
    startAnimation('spinnerPulse', pulseAnimation);
  }, []);

  const rotationStyle = animationUtils.getRotationStyle(rotateValue);
  const animatedStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: 3,
    borderColor: color,
    borderTopColor: 'transparent',
    transform: [
      ...((rotationStyle as any).transform || []),
      { scale: pulseValue },
    ],
  };

  return <Animated.View style={[style, animatedStyle]} />;
};

// Progress bar with smooth animation
export const AnimatedProgressBar: React.FC<{
  progress: number; // 0 to 1
  height?: number;
  backgroundColor?: string;
  progressColor?: string;
  style?: ViewStyle;
  animated?: boolean;
}> = ({ 
  progress, 
  height = 8, 
  backgroundColor = '#e2e8f0',
  progressColor = '#8B5CF6',
  style,
  animated = true 
}) => {
  const { getAnimatedValue, startAnimation } = useOptimizedAnimation();
  
  const progressValue = getAnimatedValue('progress', 0);

  React.useEffect(() => {
    if (animated) {
      startAnimation('progress', Animated.timing(progressValue, {
        toValue: progress,
        duration: 500,
        useNativeDriver: false,
      }));
    } else {
      progressValue.setValue(progress);
    }
  }, [progress, animated]);

  const containerStyle = {
    height,
    backgroundColor,
    borderRadius: height / 2,
    overflow: 'hidden' as const,
  };

  const progressStyle: any = {
    height: '100%' as const,
    backgroundColor: progressColor,
    borderRadius: height / 2,
    width: animated
      ? progressValue.interpolate({
          inputRange: [0, 1],
          outputRange: ['0%', '100%'],
          extrapolate: 'clamp',
        })
      : `${progress * 100}%`,
  };

  return (
    <View style={[containerStyle, style]}>
      <Animated.View style={progressStyle} />
    </View>
  );
};