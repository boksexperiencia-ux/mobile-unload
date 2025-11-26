/**
 * EnhancedMealCalendar Component
 *
 * Visual meal calendar with smooth transitions, color coding, and nutritional badges
 * Supports month/week/day views with animated transitions
 *
 * MEAL-013 Implementation
 */

import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Dimensions,
  TouchableOpacity,
  AccessibilityInfo,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Icon,
  Badge,
  Text,
  Pressable,
  ScrollView,
  Heading,
} from 'native-base';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
  Layout,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { PlannedMeal } from '../../types/meals';
import { theme } from '@/config/theme';
import { useMealGamification } from '../../hooks/useMealGamification';
import { SwipeableRow, SwipeAction } from '../Gestures';
import { lightHaptic, mediumHaptic, successHaptic, selectionHaptic } from '../../utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ViewMode = 'day' | 'week' | 'month';
type CalendarDensity = 'compact' | 'comfortable' | 'spacious';

interface EnhancedMealCalendarProps {
  meals: PlannedMeal[];
  startDate: Date;
  endDate: Date;
  onMealPress: (meal: PlannedMeal) => void;
  onDayPress: (date: Date) => void;
  onMealDelete?: (mealId: string) => void;
  onMealEdit?: (meal: PlannedMeal) => void;
  onMealDuplicate?: (meal: PlannedMeal) => void;
  onMealShare?: (meal: PlannedMeal) => void;
  initialViewMode?: ViewMode;
  density?: CalendarDensity;
}

const MEAL_TYPE_COLORS: Record<string, { primary: string; gradient: [string, string]; light: string }> = {
  breakfast: {
    primary: '#fbbf24', // Warm yellow
    gradient: ['#fde68a', '#fbbf24'],
    light: '#fef3c7',
  },
  lunch: {
    primary: '#fb923c', // Warm orange
    gradient: ['#fed7aa', '#fb923c'],
    light: '#ffedd5',
  },
  dinner: {
    primary: '#60a5fa', // Cool blue
    gradient: ['#bfdbfe', '#60a5fa'],
    light: '#dbeafe',
  },
  snack: {
    primary: '#34d399', // Fresh green
    gradient: ['#a7f3d0', '#34d399'],
    light: '#d1fae5',
  },
};

const MEAL_TYPE_ICONS = {
  breakfast: 'food-croissant',
  lunch: 'silverware-fork-knife',
  dinner: 'food-turkey',
  snack: 'food-apple',
};

const NUTRITIONAL_BADGES = {
  highProtein: { label: 'High Protein', icon: 'dumbbell', color: '#ef4444', threshold: 30 },
  lowCarb: { label: 'Low Carb', icon: 'leaf', color: '#10b981', threshold: 30 },
  balanced: { label: 'Balanced', icon: 'scale-balance', color: '#3b82f6', threshold: 0 },
  lowCal: { label: 'Low Cal', icon: 'fire', color: '#f59e0b', threshold: 400 },
};

export const EnhancedMealCalendar: React.FC<EnhancedMealCalendarProps> = ({
  meals,
  startDate,
  endDate,
  onMealPress,
  onDayPress,
  onMealDelete,
  onMealEdit,
  onMealDuplicate,
  onMealShare,
  initialViewMode = 'week',
  density = 'comfortable',
}) => {
  const { t } = useTranslation();
  const { onMealCompleted } = useMealGamification();
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Check for reduced motion preference
  React.useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setIsReducedMotion);
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setIsReducedMotion
    );
    return () => subscription?.remove();
  }, []);

  // Calculate days to display based on view mode
  const days = useMemo(() => {
    const daysArray: Date[] = [];
    const current = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();

    let daysToShow: number;
    switch (viewMode) {
      case 'day':
        daysToShow = 1;
        break;
      case 'week':
        daysToShow = 7;
        break;
      case 'month':
        daysToShow = 30;
        break;
      default:
        daysToShow = 7;
    }

    for (let i = 0; i < daysToShow && current <= end; i++) {
      daysArray.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return daysArray;
  }, [startDate, endDate, viewMode]);

  // Group meals by date
  const mealsByDate = useMemo(() => {
    const grouped: { [key: string]: { [mealType: string]: PlannedMeal } } = {};

    meals.forEach((meal) => {
      const dateKey = new Date(meal.date).toDateString();
      if (!grouped[dateKey]) {
        grouped[dateKey] = {};
      }
      grouped[dateKey][meal.mealType] = meal;
    });

    return grouped;
  }, [meals]);

  // Get nutritional badge for recipe
  const getNutritionalBadge = useCallback((meal: PlannedMeal) => {
    if (!meal.recipe) return null;

    const { nutrition } = meal.recipe;

    if (nutrition.protein >= NUTRITIONAL_BADGES.highProtein.threshold) {
      return NUTRITIONAL_BADGES.highProtein;
    }
    if (nutrition.carbs <= NUTRITIONAL_BADGES.lowCarb.threshold) {
      return NUTRITIONAL_BADGES.lowCarb;
    }
    if (nutrition.calories <= NUTRITIONAL_BADGES.lowCal.threshold) {
      return NUTRITIONAL_BADGES.lowCal;
    }

    // Check if balanced (protein, carbs, fat ratios)
    const totalMacros = nutrition.protein + nutrition.carbs + nutrition.fat;
    const proteinRatio = (nutrition.protein / totalMacros) * 100;
    const carbsRatio = (nutrition.carbs / totalMacros) * 100;
    const fatRatio = (nutrition.fat / totalMacros) * 100;

    if (
      proteinRatio >= 25 &&
      proteinRatio <= 35 &&
      carbsRatio >= 40 &&
      carbsRatio <= 50 &&
      fatRatio >= 20 &&
      fatRatio <= 30
    ) {
      return NUTRITIONAL_BADGES.balanced;
    }

    return null;
  }, []);

  const handleViewModeChange = useCallback(
    (mode: ViewMode) => {
      selectionHaptic();
      setViewMode(mode);
    },
    []
  );

  const handleMealPress = useCallback(
    (meal: PlannedMeal) => {
      lightHaptic();
      onMealPress(meal);
    },
    [onMealPress]
  );

  const handleDayPress = useCallback(
    (date: Date) => {
      lightHaptic();
      setSelectedDate(date);
      onDayPress(date);
    },
    [onDayPress]
  );

  // Render meal card with gradient and badges
  const renderMealCard = useCallback(
    (meal: PlannedMeal, date: Date) => {
      const colorScheme = MEAL_TYPE_COLORS[meal.mealType];
      const nutritionalBadge = getNutritionalBadge(meal);

      const swipeActions: SwipeAction[] = [];

      // Right swipe actions
      if (onMealEdit) {
        swipeActions.push({
          icon: 'pencil',
          label: t('meals.edit'),
          color: theme.colors.text.inverse,
          backgroundColor: theme.colors.primary,
          onPress: () => onMealEdit(meal),
          hapticType: 'none',
        });
      }

      if (onMealDuplicate) {
        swipeActions.push({
          icon: 'copy',
          label: t('meals.duplicate', 'Duplicate'),
          color: theme.colors.text.inverse,
          backgroundColor: theme.colors.warning,
          onPress: () => onMealDuplicate(meal),
          hapticType: 'success',
        });
      }

      if (onMealDelete) {
        swipeActions.push({
          icon: 'trash',
          label: t('meals.delete'),
          color: theme.colors.text.inverse,
          backgroundColor: theme.colors.error,
          onPress: () => onMealDelete(meal.id),
          hapticType: 'warning',
        });
      }

      const cardContent = (
        <Animated.View
          entering={!isReducedMotion ? FadeIn.duration(200) : undefined}
          layout={!isReducedMotion ? Layout.springify() : undefined}
        >
          <LinearGradient
            colors={colorScheme.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.mealCardGradient}
          >
            <Pressable onPress={() => handleMealPress(meal)} style={styles.mealCardContent}>
              <HStack alignItems="center" space={2} flex={1}>
                <Icon
                  as={MaterialCommunityIcons}
                  name={MEAL_TYPE_ICONS[meal.mealType] as any}
                  size={6}
                  color="white"
                />
                <VStack flex={1}>
                  <Text style={styles.mealTitle} numberOfLines={1}>
                    {meal.recipe?.title || meal.customMeal || t('meals.noMealPlanned')}
                  </Text>
                  {meal.recipe && (
                    <HStack space={2} alignItems="center">
                      <Text style={styles.mealMeta}>
                        {meal.recipe.nutrition.calories} cal
                      </Text>
                      <Text style={styles.mealMeta}>•</Text>
                      <Text style={styles.mealMeta}>
                        {meal.recipe.prepTime + meal.recipe.cookTime} min
                      </Text>
                    </HStack>
                  )}
                </VStack>

                {/* Nutritional Badge */}
                {nutritionalBadge && (
                  <Badge
                    colorScheme="dark"
                    variant="solid"
                    style={[styles.nutritionalBadge, { backgroundColor: nutritionalBadge.color }]}
                    leftIcon={
                      <Icon
                        as={MaterialCommunityIcons}
                        name={nutritionalBadge.icon as any}
                        size={3}
                        color="white"
                      />
                    }
                  >
                    {nutritionalBadge.label}
                  </Badge>
                )}

                {/* Completion Check */}
                {meal.isCompleted && (
                  <Box style={styles.completionBadge}>
                    <Icon as={Ionicons} name="checkmark-circle" size={7} color={theme.colors.success} />
                  </Box>
                )}
              </HStack>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      );

      if (swipeActions.length > 0) {
        return (
          <SwipeableRow key={meal.id} rightActions={swipeActions}>
            {cardContent}
          </SwipeableRow>
        );
      }

      return <View key={meal.id}>{cardContent}</View>;
    },
    [
      getNutritionalBadge,
      handleMealPress,
      isReducedMotion,
      onMealDelete,
      onMealDuplicate,
      onMealEdit,
      t,
    ]
  );

  // Render day column
  const renderDay = useCallback(
    (date: Date, index: number) => {
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = date.toDateString() === selectedDate.toDateString();
      const dateKey = date.toDateString();
      const dayMeals = mealsByDate[dateKey] || {};

      const totalCalories = Object.values(dayMeals).reduce(
        (sum, meal) => sum + (meal.recipe?.nutrition.calories || 0),
        0
      );

      const completedCount = Object.values(dayMeals).filter((m) => m.isCompleted).length;
      const totalCount = Object.values(dayMeals).length;

      return (
        <Animated.View
          key={dateKey}
          entering={!isReducedMotion ? SlideInRight.delay(index * 50) : undefined}
          style={[
            styles.dayColumn,
            viewMode === 'day' && styles.dayColumnExpanded,
            density === 'compact' && styles.dayColumnCompact,
            density === 'spacious' && styles.dayColumnSpacious,
          ]}
        >
          {/* Day Header */}
          <Pressable
            onPress={() => handleDayPress(date)}
            style={[
              styles.dayHeader,
              isToday && styles.dayHeaderToday,
              isSelected && styles.dayHeaderSelected,
            ]}
          >
            <Text
              style={[
                styles.dayName,
                (isToday || isSelected) && styles.dayNameActive,
              ]}
            >
              {date.toLocaleDateString('en-US', { weekday: 'short' })}
            </Text>
            <Text
              style={[
                styles.dayNumber,
                (isToday || isSelected) && styles.dayNumberActive,
              ]}
            >
              {date.getDate()}
            </Text>

            {totalCalories > 0 && (
              <Badge
                colorScheme="primary"
                variant="subtle"
                style={styles.caloriesBadge}
                _text={{ fontSize: 10, fontWeight: 'bold' }}
              >
                {totalCalories}
              </Badge>
            )}

            {totalCount > 0 && (
              <Text style={styles.completionText}>
                {completedCount}/{totalCount}
              </Text>
            )}
          </Pressable>

          {/* Meal Slots */}
          <ScrollView style={styles.mealSlotsScroll} showsVerticalScrollIndicator={false}>
            <VStack space={density === 'compact' ? 1 : 2}>
              {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
                const meal = dayMeals[mealType];

                return (
                  <Box key={mealType} style={styles.mealSlot}>
                    {meal ? (
                      renderMealCard(meal, date)
                    ) : (
                      <Pressable
                        onPress={() => handleDayPress(date)}
                        style={[
                          styles.emptySlot,
                          { backgroundColor: MEAL_TYPE_COLORS[mealType].light },
                        ]}
                      >
                        <Icon
                          as={MaterialCommunityIcons}
                          name={MEAL_TYPE_ICONS[mealType as keyof typeof MEAL_TYPE_ICONS] as any}
                          size={4}
                          color={MEAL_TYPE_COLORS[mealType].primary}
                          opacity={0.4}
                        />
                      </Pressable>
                    )}
                  </Box>
                );
              })}
            </VStack>
          </ScrollView>
        </Animated.View>
      );
    },
    [
      density,
      handleDayPress,
      isReducedMotion,
      mealsByDate,
      renderMealCard,
      selectedDate,
      viewMode,
    ]
  );

  return (
    <Box style={styles.container}>
      {/* View Mode Selector */}
      <HStack style={styles.viewModeContainer} space={2} justifyContent="center">
        {(['day', 'week', 'month'] as ViewMode[]).map((mode) => (
          <TouchableOpacity
            key={mode}
            style={[
              styles.viewModeButton,
              viewMode === mode && styles.viewModeButtonActive,
            ]}
            onPress={() => handleViewModeChange(mode)}
            accessibilityRole="button"
            accessibilityState={{ selected: viewMode === mode }}
          >
            <Text
              style={[
                styles.viewModeText,
                viewMode === mode && styles.viewModeTextActive,
              ]}
            >
              {t(`meals.${mode}View`, mode.charAt(0).toUpperCase() + mode.slice(1))}
            </Text>
          </TouchableOpacity>
        ))}
      </HStack>

      {/* Calendar Grid */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.calendarScroll}>
        <HStack space={3} style={styles.calendarGrid}>
          {days.map((day, index) => renderDay(day, index))}
        </HStack>
      </ScrollView>
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  viewModeContainer: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  viewModeButton: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.background,
    minWidth: 80,
    alignItems: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  viewModeText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.secondary,
  },
  viewModeTextActive: {
    color: theme.colors.text.inverse,
  },
  calendarScroll: {
    flex: 1,
  },
  calendarGrid: {
    padding: theme.spacing.md,
  },
  dayColumn: {
    width: 200,
    maxHeight: 600,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    ...theme.shadows.md,
  },
  dayColumnExpanded: {
    width: SCREEN_WIDTH - theme.spacing.md * 2,
  },
  dayColumnCompact: {
    width: 160,
    padding: theme.spacing.xs,
  },
  dayColumnSpacious: {
    width: 240,
    padding: theme.spacing.md,
  },
  dayHeader: {
    alignItems: 'center',
    padding: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  dayHeaderToday: {
    backgroundColor: theme.colors.primary,
    borderBottomWidth: 0,
  },
  dayHeaderSelected: {
    backgroundColor: theme.colors.secondary,
    borderBottomWidth: 0,
  },
  dayName: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dayNameActive: {
    color: theme.colors.text.inverse,
  },
  dayNumber: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  dayNumberActive: {
    color: theme.colors.text.inverse,
  },
  caloriesBadge: {
    marginTop: 4,
  },
  completionText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  mealSlotsScroll: {
    flex: 1,
  },
  mealSlot: {
    minHeight: 70,
  },
  mealCardGradient: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  mealCardContent: {
    padding: theme.spacing.sm,
  },
  mealTitle: {
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.bold,
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  mealMeta: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: theme.typography.weights.semibold,
  },
  nutritionalBadge: {
    alignSelf: 'flex-start',
  },
  completionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: 'white',
    borderRadius: 20,
    ...theme.shadows.md,
  },
  emptySlot: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'transparent',
  },
});
