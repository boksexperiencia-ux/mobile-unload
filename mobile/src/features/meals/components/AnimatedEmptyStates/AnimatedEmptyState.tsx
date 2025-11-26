/**
 * AnimatedEmptyState Component
 *
 * Empty state component with Lottie animations
 * Includes shimmer loading skeletons and success celebrations
 *
 * MEAL-015 Implementation
 */

import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Platform, AccessibilityInfo } from 'react-native';
import { Box, VStack, HStack, Text, Button, Icon } from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import LottieView from 'lottie-react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/config/theme';

export type EmptyStateType =
  | 'emptyCalendar'
  | 'noRecipes'
  | 'emptyShoppingList'
  | 'emptyPantry'
  | 'noSearchResults'
  | 'noFavorites'
  | 'noGroceries'
  | 'noActivePlans'
  | 'noPlans'
  | 'loading'
  | 'success';

interface AnimatedEmptyStateProps {
  type: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  searchQuery?: string;
  loop?: boolean;
  customAnimation?: any; // Custom Lottie JSON
}

// Placeholder Lottie JSON structures (in production, use actual .json files)
const LOTTIE_ANIMATIONS = {
  emptyCalendar: {
    // Animated calendar with sparkles
    description: 'Empty calendar animation with gentle floating effect',
    fallbackIcon: 'calendar-blank' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  noRecipes: {
    // Chef hat with question mark
    description: 'Chef hat with question mark, subtle bounce',
    fallbackIcon: 'chef-hat' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  emptyShoppingList: {
    // Shopping cart with tumbleweeds
    description: 'Empty shopping cart with wind animation',
    fallbackIcon: 'cart-outline' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  emptyPantry: {
    // Open cupboard with moths
    description: 'Open cupboard door with floating moths',
    fallbackIcon: 'food-off' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  noSearchResults: {
    // Magnifying glass with no results
    description: 'Magnifying glass with empty space',
    fallbackIcon: 'magnify' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  noFavorites: {
    // Empty heart with pulse
    description: 'Heart outline with gentle pulse',
    fallbackIcon: 'heart-outline' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  noGroceries: {
    // Empty grocery bag
    description: 'Empty grocery bag',
    fallbackIcon: 'basket-outline' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  noActivePlans: {
    // Empty meal plan
    description: 'No active meal plans',
    fallbackIcon: 'calendar-blank-outline' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  noPlans: {
    // No meal plans
    description: 'No meal plans yet',
    fallbackIcon: 'calendar-plus' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  loading: {
    // Cooking pot with steam
    description: 'Cooking pot with rising steam',
    fallbackIcon: 'loading' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
  success: {
    // Confetti and checkmark
    description: 'Confetti explosion with checkmark',
    fallbackIcon: 'check-circle' as keyof typeof MaterialCommunityIcons.glyphMap,
  },
};

export const AnimatedEmptyState: React.FC<AnimatedEmptyStateProps> = ({
  type,
  title,
  description,
  actionLabel,
  onAction,
  searchQuery,
  loop = true,
  customAnimation,
}) => {
  const { t } = useTranslation();
  const animationRef = useRef<LottieView>(null);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  // Check for reduced motion preference
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      setIsReducedMotion(enabled);
      if (enabled) {
        setUseFallback(true);
      }
    });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        setIsReducedMotion(enabled);
        setUseFallback(enabled);
      }
    );

    return () => subscription?.remove();
  }, []);

  // Auto-play animation
  useEffect(() => {
    if (!useFallback && animationRef.current) {
      animationRef.current.play();
    }
  }, [useFallback]);

  // Get default content based on type
  const getDefaultContent = () => {
    switch (type) {
      case 'emptyCalendar':
        return {
          title: t('meals.emptyStates.noMeals.title', 'No Meals Planned'),
          description: t(
            'meals.emptyStates.noMeals.description',
            'Start planning your family meals for a healthier, organized week.'
          ),
        };
      case 'noRecipes':
        return {
          title: t('meals.emptyStates.noRecipes.title', 'No Recipes Found'),
          description: t(
            'meals.emptyStates.noRecipes.description',
            'Discover delicious recipes or add your own family favorites.'
          ),
        };
      case 'emptyShoppingList':
        return {
          title: t('meals.emptyStates.noShoppingList.title', 'Shopping List Empty'),
          description: t(
            'meals.emptyStates.noShoppingList.description',
            'Generate a list from your meal plan or add items manually.'
          ),
        };
      case 'emptyPantry':
        return {
          title: t('meals.emptyStates.noPantry.title', 'Pantry Empty'),
          description: t(
            'meals.emptyStates.noPantry.description',
            'Track pantry items to get smart meal suggestions and reduce food waste.'
          ),
        };
      case 'noSearchResults':
        return {
          title: t('meals.emptyStates.noSearchResults.title', 'No Results Found'),
          description: searchQuery
            ? t(
                'meals.emptyStates.noSearchResults.descriptionWithQuery',
                'No recipes found for "{{query}}". Try different keywords or filters.',
                { query: searchQuery }
              )
            : t(
                'meals.emptyStates.noSearchResults.description',
                'Try adjusting your search terms or filters.'
              ),
        };
      case 'noFavorites':
        return {
          title: t('meals.emptyStates.noFavorites.title', 'No Favorites Yet'),
          description: t(
            'meals.emptyStates.noFavorites.description',
            'Mark recipes as favorites to quickly find them later.'
          ),
        };
      case 'loading':
        return {
          title: t('meals.loading', 'Loading...'),
          description: t('meals.loadingDescription', 'Preparing your meals'),
        };
      case 'success':
        return {
          title: t('meals.success', 'Success!'),
          description: t('meals.successDescription', 'Your changes have been saved'),
        };
      default:
        return {
          title: t('meals.empty', 'Nothing here'),
          description: '',
        };
    }
  };

  const content = {
    title: title || getDefaultContent().title,
    description: description || getDefaultContent().description,
  };

  const animationConfig = LOTTIE_ANIMATIONS[type];

  // Fallback animated icon if Lottie unavailable or reduced motion
  const FallbackAnimation = () => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.5);

    useEffect(() => {
      if (!isReducedMotion) {
        scale.value = withRepeat(
          withSequence(
            withTiming(1.1, { duration: 1000 }),
            withTiming(1, { duration: 1000 })
          ),
          -1,
          false
        );
        opacity.value = withRepeat(
          withSequence(
            withTiming(0.8, { duration: 1000 }),
            withTiming(0.5, { duration: 1000 })
          ),
          -1,
          false
        );
      }
    }, [isReducedMotion, scale, opacity]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    }));

    return (
      <Animated.View style={animatedStyle}>
        <Icon
          as={MaterialCommunityIcons}
          name={animationConfig.fallbackIcon}
          size={24}
          color={theme.colors.text.secondary}
        />
      </Animated.View>
    );
  };

  return (
    <Animated.View
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
      style={styles.container}
    >
      <VStack space={6} alignItems="center" maxW="md" px={6}>
        {/* Animation or Fallback Icon */}
        <Box style={styles.animationContainer}>
          {useFallback || !customAnimation ? (
            <FallbackAnimation />
          ) : (
            <LottieView
              ref={animationRef}
              source={customAnimation}
              autoPlay
              loop={loop && !isReducedMotion}
              style={styles.lottie}
              speed={isReducedMotion ? 0 : 1}
            />
          )}
        </Box>

        {/* Content */}
        <VStack space={3} alignItems="center">
          <Text style={styles.title} textAlign="center">
            {content.title}
          </Text>
          <Text style={styles.description} textAlign="center">
            {content.description}
          </Text>
        </VStack>

        {/* Action Button */}
        {actionLabel && onAction && (
          <Button
            size="lg"
            colorScheme="primary"
            onPress={onAction}
            borderRadius={theme.borderRadius.lg}
            _text={{
              fontWeight: theme.typography.weights.bold,
            }}
          >
            {actionLabel}
          </Button>
        )}
      </VStack>
    </Animated.View>
  );
};

// Shimmer Loading Skeleton Component
interface ShimmerSkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export const ShimmerSkeleton: React.FC<ShimmerSkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = theme.borderRadius.md,
  style,
}) => {
  const shimmerTranslate = useSharedValue(-1);

  useEffect(() => {
    shimmerTranslate.value = withRepeat(
      withTiming(1, { duration: 1500 }),
      -1,
      false
    );
  }, [shimmerTranslate]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerTranslate.value * 200 }],
  }));

  return (
    <View style={[styles.skeletonContainer, { width, height, borderRadius }, style]}>
      <Animated.View style={[styles.shimmer, shimmerStyle]}>
        <LinearGradient
          colors={['transparent', 'rgba(255, 255, 255, 0.3)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

// Recipe Card Skeleton
export const RecipeCardSkeleton: React.FC = () => {
  return (
    <Box style={styles.recipeCardSkeleton}>
      <ShimmerSkeleton height={150} style={{ marginBottom: theme.spacing.sm }} />
      <ShimmerSkeleton width="80%" height={18} style={{ marginBottom: theme.spacing.xs }} />
      <ShimmerSkeleton width="60%" height={14} style={{ marginBottom: theme.spacing.xs }} />
      <HStack space={2} mt={2}>
        <ShimmerSkeleton width={60} height={24} borderRadius={theme.borderRadius.lg} />
        <ShimmerSkeleton width={60} height={24} borderRadius={theme.borderRadius.lg} />
      </HStack>
    </Box>
  );
};

// Meal Calendar Skeleton
export const MealCalendarSkeleton: React.FC = () => {
  return (
    <VStack space={2}>
      {[1, 2, 3, 4].map((i) => (
        <Box key={i} style={styles.mealSlotSkeleton}>
          <HStack space={3} alignItems="center">
            <ShimmerSkeleton width={40} height={40} borderRadius={theme.borderRadius.md} />
            <VStack flex={1} space={1}>
              <ShimmerSkeleton width="70%" height={16} />
              <ShimmerSkeleton width="50%" height={12} />
            </VStack>
          </HStack>
        </Box>
      ))}
    </VStack>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.background,
  },
  animationContainer: {
    width: 200,
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottie: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  description: {
    fontSize: theme.typography.sizes.md,
    color: theme.colors.text.secondary,
    lineHeight: 22,
  },
  skeletonContainer: {
    backgroundColor: theme.colors.border,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
  },
  recipeCardSkeleton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  mealSlotSkeleton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
  },
});
