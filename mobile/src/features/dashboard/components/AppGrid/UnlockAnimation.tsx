/**
 * UnlockAnimation Component
 * Displays confetti particle effect when an app is unlocked
 */

import React, { useEffect, memo } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ConfettiParticle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
  icon: string;
  delay: number;
}

interface UnlockAnimationProps {
  visible: boolean;
  iconSize: number;
  onComplete?: () => void;
  testID?: string;
}

// Confetti colors matching NestQuest theme
const CONFETTI_COLORS = [
  '#FFD700', // Gold
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFD93D', // Yellow
  '#6BCF7F', // Green
  '#C7A0FF', // Purple
  '#FF9AA2', // Pink
  '#A8E6CF', // Mint
];

// Confetti icons
const CONFETTI_ICONS = [
  'star',
  'sparkles',
  'trophy',
  'crown',
  'star-four-points',
  'star-circle',
];

/**
 * Generate random confetti particles
 */
const generateConfetti = (count: number, iconSize: number): ConfettiParticle[] => {
  const particles: ConfettiParticle[] = [];

  for (let i = 0; i < count; i++) {
    // Random position in a circle around the icon
    const angle = (i / count) * 360 + Math.random() * (360 / count);
    const distance = iconSize * 0.3 + Math.random() * iconSize * 0.2;
    const x = Math.cos((angle * Math.PI) / 180) * distance;
    const y = Math.sin((angle * Math.PI) / 180) * distance;

    particles.push({
      id: i,
      x,
      y,
      rotation: Math.random() * 360,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      icon: CONFETTI_ICONS[Math.floor(Math.random() * CONFETTI_ICONS.length)],
      delay: i * 20, // Stagger the particles
    });
  }

  return particles;
};

/**
 * Individual confetti particle component
 */
const ConfettiParticle: React.FC<{
  particle: ConfettiParticle;
  iconSize: number;
  visible: boolean;
}> = memo(({ particle, iconSize, visible }) => {
  const scale = useSharedValue(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Start animation
      scale.value = withDelay(
        particle.delay,
        withSequence(
          withSpring(1, { damping: 8, stiffness: 100 }),
          withDelay(400, withTiming(0, { duration: 600 }))
        )
      );

      translateX.value = withDelay(
        particle.delay,
        withSpring(particle.x, { damping: 6, stiffness: 50 })
      );

      translateY.value = withDelay(
        particle.delay,
        withSequence(
          withSpring(particle.y, { damping: 6, stiffness: 50 }),
          withTiming(particle.y + 40, { duration: 600 }) // Fall down
        )
      );

      rotation.value = withDelay(
        particle.delay,
        withTiming(particle.rotation + 720, { duration: 1000 })
      );

      opacity.value = withDelay(
        particle.delay,
        withSequence(
          withTiming(1, { duration: 100 }),
          withDelay(400, withTiming(0, { duration: 600 }))
        )
      );
    } else {
      // Reset
      scale.value = 0;
      translateX.value = 0;
      translateY.value = 0;
      rotation.value = 0;
      opacity.value = 0;
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.particle,
        animatedStyle,
      ]}
    >
      <MaterialCommunityIcons
        name={particle.icon as any}
        size={iconSize * 0.15}
        color={particle.color}
      />
    </Animated.View>
  );
});

/**
 * Main unlock animation component
 */
export const UnlockAnimation: React.FC<UnlockAnimationProps> = memo(({
  visible,
  iconSize,
  onComplete,
  testID,
}) => {
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0);

  // Generate confetti particles
  const confetti = React.useMemo(
    () => generateConfetti(12, iconSize),
    [iconSize]
  );

  useEffect(() => {
    if (visible) {
      // Icon scale pulse
      scale.value = withSequence(
        withSpring(1.2, { damping: 6, stiffness: 120 }),
        withSpring(1, { damping: 10, stiffness: 200 })
      );

      // Glow effect
      glowOpacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(800, withTiming(0, { duration: 400 }))
      );

      // Trigger completion callback
      if (onComplete) {
        setTimeout(() => {
          runOnJS(onComplete)();
        }, 1200);
      }
    } else {
      scale.value = 1;
      glowOpacity.value = 0;
    }
  }, [visible, onComplete]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  if (!visible) {
    return null;
  }

  return (
    <View
      style={styles.container}
      testID={testID}
      pointerEvents="none"
    >
      {/* Glow effect */}
      <Animated.View
        style={[
          styles.glow,
          {
            width: iconSize * 1.5,
            height: iconSize * 1.5,
            borderRadius: iconSize * 0.75,
          },
          glowAnimatedStyle,
        ]}
      />

      {/* Unlock icon */}
      <Animated.View style={iconAnimatedStyle}>
        <MaterialCommunityIcons
          name="lock-open-variant"
          size={iconSize * 0.5}
          color="#FFD700"
          style={styles.unlockIcon}
        />
      </Animated.View>

      {/* Confetti particles */}
      {confetti.map((particle) => (
        <ConfettiParticle
          key={particle.id}
          particle={particle}
          iconSize={iconSize}
          visible={visible}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  glow: {
    position: 'absolute',
    backgroundColor: '#FFD700',
    opacity: 0,
  },
  unlockIcon: {
    textShadowColor: 'rgba(255, 215, 0, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  particle: {
    position: 'absolute',
  },
});

ConfettiParticle.displayName = 'ConfettiParticle';
UnlockAnimation.displayName = 'UnlockAnimation';

export default UnlockAnimation;
