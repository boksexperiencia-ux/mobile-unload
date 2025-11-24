import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
} from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Icon,
  Badge,
  useToast,
  Pressable,
} from 'native-base';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import * as Haptics from 'expo-haptics';
import { PlannedMeal, Recipe } from '../../types/meals';
import { theme } from '@/config/theme';
import { useMealGamification } from '../../hooks/useMealGamification';

interface MealCalendarProps {
  meals: PlannedMeal[];
  startDate: Date;
  endDate: Date;
  onMealPress: (meal: PlannedMeal) => void;
  onDayPress: (date: Date) => void;
  onMealDrop?: (meal: PlannedMeal, newDate: Date, newMealType: string) => void;
  viewMode?: 'week' | 'month';
  onViewModeChange?: (mode: 'week' | 'month') => void;
}

const MEAL_TYPE_COLORS = {
  breakfast: '#f59e0b',
  lunch: '#3b82f6',
  dinner: '#8b5cf6',
  snack: '#10b981',
};

const MEAL_TYPE_ICONS = {
  breakfast: 'food-croissant',
  lunch: 'silverware-fork-knife',
  dinner: 'food-turkey',
  snack: 'food-apple',
};

export const MealCalendar: React.FC<MealCalendarProps> = ({
  meals,
  startDate,
  endDate,
  onMealPress,
  onDayPress,
  onMealDrop,
  viewMode = 'week',
  onViewModeChange,
}) => {
  const { t } = useTranslation();
  const toast = useToast();
  const { onMealCompleted } = useMealGamification();
  const [draggedMeal, setDraggedMeal] = useState<PlannedMeal | null>(null);
  const [dropTarget, setDropTarget] = useState<{ date: Date; mealType: string } | null>(null);

  // Calculate days to display
  const days = useMemo(() => {
    const daysArray: Date[] = [];
    const current = new Date(startDate);
    const end = new Date(endDate);

    while (current <= end) {
      daysArray.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return daysArray;
  }, [startDate, endDate]);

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

  // Calculate nutrition summary for a day
  const getDayNutrition = useCallback((date: Date) => {
    const dateKey = date.toDateString();
    const dayMeals = mealsByDate[dateKey];

    if (!dayMeals) {
      return { calories: 0, protein: 0, carbs: 0, fat: 0 };
    }

    return Object.values(dayMeals).reduce(
      (acc, meal) => {
        if (meal.recipe) {
          acc.calories += meal.recipe.nutrition.calories;
          acc.protein += meal.recipe.nutrition.protein;
          acc.carbs += meal.recipe.nutrition.carbs;
          acc.fat += meal.recipe.nutrition.fat;
        }
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [mealsByDate]);

  // Handle drag start
  const handleDragStart = useCallback((meal: PlannedMeal) => {
    if (Platform.OS === 'ios') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setDraggedMeal(meal);
  }, []);

  // Handle drag end
  const handleDragEnd = useCallback(() => {
    if (draggedMeal && dropTarget && onMealDrop) {
      onMealDrop(draggedMeal, dropTarget.date, dropTarget.mealType);

      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      toast.show({
        title: t('meals.mealMoved'),
        status: 'success',
        duration: 2000,
      });
    }

    setDraggedMeal(null);
    setDropTarget(null);
  }, [draggedMeal, dropTarget, onMealDrop, toast, t]);

  // Handle drop zone enter
  const handleDropZoneEnter = useCallback((date: Date, mealType: string) => {
    setDropTarget({ date, mealType });
  }, []);

  // Render meal card
  const renderMealCard = (meal: PlannedMeal, date: Date) => {
    const isDragging = draggedMeal?.id === meal.id;
    const isDropZone = dropTarget?.date.toDateString() === date.toDateString() &&
                       dropTarget?.mealType === meal.mealType;

    return (
      <Pressable
        key={meal.id}
        onPress={() => onMealPress(meal)}
        onLongPress={() => handleDragStart(meal)}
        style={[
          styles.mealCard,
          { borderLeftColor: MEAL_TYPE_COLORS[meal.mealType], borderLeftWidth: 4 },
          isDragging && styles.mealCardDragging,
          isDropZone && styles.mealCardDropZone,
        ]}
      >
        <HStack alignItems="center" space={2} flex={1}>
          <Icon
            as={MaterialCommunityIcons}
            name={MEAL_TYPE_ICONS[meal.mealType] as any}
            size={5}
            color={MEAL_TYPE_COLORS[meal.mealType]}
          />
          <VStack flex={1}>
            <Text style={styles.mealTitle} numberOfLines={1}>
              {meal.recipe?.title || meal.customMeal || t('meals.noMealPlanned')}
            </Text>
            {meal.recipe && (
              <Text style={styles.mealMeta}>
                {meal.recipe.nutrition.calories} cal • {meal.recipe.prepTime + meal.recipe.cookTime} min
              </Text>
            )}
          </VStack>
          {meal.isCompleted && (
            <Icon
              as={Ionicons}
              name="checkmark-circle"
              size={5}
              color={theme.colors.success}
            />
          )}
        </HStack>
      </Pressable>
    );
  };

  // Render day column
  const renderDay = (date: Date) => {
    const isToday = date.toDateString() === new Date().toDateString();
    const dateKey = date.toDateString();
    const dayMeals = mealsByDate[dateKey] || {};
    const nutrition = getDayNutrition(date);

    return (
      <Box key={dateKey} style={styles.dayColumn}>
        {/* Day Header */}
        <Pressable
          onPress={() => onDayPress(date)}
          style={[styles.dayHeader, isToday && styles.dayHeaderToday]}
        >
          <Text style={[styles.dayName, isToday && styles.dayNameToday]}>
            {date.toLocaleDateString('en-US', { weekday: 'short' })}
          </Text>
          <Text style={[styles.dayNumber, isToday && styles.dayNumberToday]}>
            {date.getDate()}
          </Text>
          {nutrition.calories > 0 && (
            <Badge
              colorScheme="primary"
              variant="subtle"
              style={styles.caloriesBadge}
              _text={{ fontSize: 10 }}
            >
              {nutrition.calories}
            </Badge>
          )}
        </Pressable>

        {/* Meal Slots */}
        <VStack space={2} flex={1}>
          {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
            const meal = dayMeals[mealType];
            const isDropZone = dropTarget?.date.toDateString() === dateKey &&
                               dropTarget?.mealType === mealType;

            return (
              <Pressable
                key={mealType}
                onPress={() => !meal && onDayPress(date)}
                style={[
                  styles.mealSlot,
                  isDropZone && styles.mealSlotDropZone,
                ]}
                onPressIn={() => draggedMeal && handleDropZoneEnter(date, mealType)}
              >
                {meal ? (
                  renderMealCard(meal, date)
                ) : (
                  <View style={styles.emptySlot}>
                    <Icon
                      as={MaterialCommunityIcons}
                      name={MEAL_TYPE_ICONS[mealType as keyof typeof MEAL_TYPE_ICONS] as any}
                      size={4}
                      color={theme.colors.secondary}
                      opacity={0.3}
                    />
                  </View>
                )}
              </Pressable>
            );
          })}
        </VStack>

        {/* Nutrition Summary */}
        {nutrition.calories > 0 && (
          <Box style={styles.nutritionSummary}>
            <HStack justifyContent="space-around" space={1}>
              <VStack alignItems="center" flex={1}>
                <Text style={styles.nutritionValue}>{Math.round(nutrition.protein)}g</Text>
                <Text style={styles.nutritionLabel}>P</Text>
              </VStack>
              <VStack alignItems="center" flex={1}>
                <Text style={styles.nutritionValue}>{Math.round(nutrition.carbs)}g</Text>
                <Text style={styles.nutritionLabel}>C</Text>
              </VStack>
              <VStack alignItems="center" flex={1}>
                <Text style={styles.nutritionValue}>{Math.round(nutrition.fat)}g</Text>
                <Text style={styles.nutritionLabel}>F</Text>
              </VStack>
            </HStack>
          </Box>
        )}
      </Box>
    );
  };

  return (
    <Box style={styles.container}>
      {/* View Mode Toggle */}
      {onViewModeChange && (
        <HStack style={styles.viewModeToggle} space={2}>
          <TouchableOpacity
            style={[
              styles.viewModeButton,
              viewMode === 'week' && styles.viewModeButtonActive,
            ]}
            onPress={() => onViewModeChange('week')}
          >
            <Text
              style={[
                styles.viewModeText,
                viewMode === 'week' && styles.viewModeTextActive,
              ]}
            >
              {t('meals.weekView')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.viewModeButton,
              viewMode === 'month' && styles.viewModeButtonActive,
            ]}
            onPress={() => onViewModeChange('month')}
          >
            <Text
              style={[
                styles.viewModeText,
                viewMode === 'month' && styles.viewModeTextActive,
              ]}
            >
              {t('meals.monthView')}
            </Text>
          </TouchableOpacity>
        </HStack>
      )}

      {/* Calendar Grid */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <HStack space={3} style={styles.calendarGrid}>
          {days.slice(0, viewMode === 'week' ? 7 : 30).map(renderDay)}
        </HStack>
      </ScrollView>

      {/* Drag Instructions */}
      {draggedMeal && (
        <Box style={styles.dragInstructions}>
          <Text style={styles.dragInstructionsText}>
            {t('meals.dragToMove')}
          </Text>
        </Box>
      )}
    </Box>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  viewModeToggle: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  viewModeText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text.secondary,
  },
  viewModeTextActive: {
    color: theme.colors.text.inverse,
  },
  calendarGrid: {
    padding: theme.spacing.md,
  },
  dayColumn: {
    width: 180,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  dayHeader: {
    alignItems: 'center',
    padding: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginBottom: theme.spacing.sm,
  },
  dayHeaderToday: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    borderBottomWidth: 0,
  },
  dayName: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
  },
  dayNameToday: {
    color: theme.colors.text.inverse,
  },
  dayNumber: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  dayNumberToday: {
    color: theme.colors.text.inverse,
  },
  caloriesBadge: {
    marginTop: 4,
  },
  mealSlot: {
    minHeight: 60,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  mealSlotDropZone: {
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: theme.colors.primary,
    borderStyle: 'dashed',
  },
  mealCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    ...theme.shadows.sm,
  },
  mealCardDragging: {
    opacity: 0.5,
    transform: [{ scale: 0.95 }],
  },
  mealCardDropZone: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  mealTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text.primary,
  },
  mealMeta: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  emptySlot: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  nutritionSummary: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  nutritionValue: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text.primary,
  },
  nutritionLabel: {
    fontSize: 10,
    color: theme.colors.text.secondary,
  },
  dragInstructions: {
    position: 'absolute',
    bottom: theme.spacing.lg,
    left: theme.spacing.lg,
    right: theme.spacing.lg,
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  dragInstructionsText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.semibold,
  },
});
