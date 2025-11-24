import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  FlatList,
  PanResponder,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import {
  fetchMealPlan,
  addMealToPlan,
  removeMealFromPlan,
  updateMealInPlan,
} from '../store/mealsSlice';
import { MealPlan, PlannedMeal, Recipe } from '../types/meals';
import { logger } from '@/utils/logger';
import { MealPickerModal } from '../components/MealPicker/MealPickerModal';

interface EditMealPlanScreenProps {
  mealPlanId: string;
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface MealSlot {
  date: string;
  dayName: string;
  dayNumber: number;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  meal?: PlannedMeal;
}

const { width: screenWidth } = Dimensions.get('window');
const MEAL_TYPES: Array<'breakfast' | 'lunch' | 'dinner' | 'snack'> = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
];

const MEAL_TYPE_CONFIG = {
  breakfast: { icon: '🌅', label: 'Breakfast', color: '#FFA726' },
  lunch: { icon: '🍽️', label: 'Lunch', color: '#66BB6A' },
  dinner: { icon: '🌙', label: 'Dinner', color: '#5C6BC0' },
  snack: { icon: '🍿', label: 'Snack', color: '#AB47BC' },
};

const MealCard: React.FC<{
  meal: PlannedMeal;
  onEdit: () => void;
  onDelete: () => void;
  onSwap: () => void;
}> = ({ meal, onEdit, onDelete, onSwap }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleMenuPress = () => {
    setMenuOpen(!menuOpen);
  };

  const handleDelete = () => {
    setMenuOpen(false);
    Alert.alert(
      'Remove Meal',
      `Remove "${meal.recipe?.title || meal.customMeal || 'this meal'}" from the plan?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  const handleEdit = () => {
    setMenuOpen(false);
    onEdit();
  };

  const handleSwap = () => {
    setMenuOpen(false);
    Alert.alert('Coming Soon', 'Meal swapping feature will be available soon! (MP-206)');
  };

  const recipe = meal.recipe;
  const title = recipe?.title || meal.customMeal || 'Unnamed Meal';
  const prepTime = recipe ? recipe.prepTime + recipe.cookTime : 0;
  const calories = recipe?.nutrition?.calories;

  return (
    <View style={styles.mealCard}>
      <View style={styles.mealCardContent}>
        <Text style={styles.mealTitle} numberOfLines={2}>
          {title}
        </Text>
        <View style={styles.mealInfo}>
          {prepTime > 0 && (
            <View style={styles.mealInfoItem}>
              <Ionicons name="time-outline" size={12} color="#666" />
              <Text style={styles.mealInfoText}>{prepTime} min</Text>
            </View>
          )}
          {calories && (
            <View style={styles.mealInfoItem}>
              <Ionicons name="flame-outline" size={12} color="#666" />
              <Text style={styles.mealInfoText}>{calories} cal</Text>
            </View>
          )}
          <View style={styles.mealInfoItem}>
            <Ionicons name="people-outline" size={12} color="#666" />
            <Text style={styles.mealInfoText}>{meal.servings}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity style={styles.mealCardMenu} onPress={handleMenuPress}>
        <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
      </TouchableOpacity>

      {menuOpen && (
        <View style={styles.menuDropdown}>
          <TouchableOpacity style={styles.menuItem} onPress={handleEdit}>
            <Ionicons name="pencil" size={16} color="#2196F3" />
            <Text style={styles.menuItemText}>Edit servings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handleSwap}>
            <Ionicons name="swap-horizontal" size={16} color="#4CAF50" />
            <Text style={styles.menuItemText}>Swap meal</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={16} color="#F44336" />
            <Text style={[styles.menuItemText, { color: '#F44336' }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const EmptyMealSlot: React.FC<{
  onAdd: () => void;
}> = ({ onAdd }) => {
  return (
    <TouchableOpacity style={styles.emptySlot} onPress={onAdd}>
      <Ionicons name="add-circle-outline" size={24} color="#2196F3" />
      <Text style={styles.addMealText}>Add Meal</Text>
    </TouchableOpacity>
  );
};

const DayColumn: React.FC<{
  date: string;
  dayName: string;
  dayNumber: number;
  meals: PlannedMeal[];
  isToday: boolean;
  onAddMeal: (mealType: string) => void;
  onEditMeal: (meal: PlannedMeal) => void;
  onDeleteMeal: (meal: PlannedMeal) => void;
  onSwapMeal: (meal: PlannedMeal) => void;
}> = ({ date, dayName, dayNumber, meals, isToday, onAddMeal, onEditMeal, onDeleteMeal, onSwapMeal }) => {
  const getMealForType = (type: string) => {
    return meals.find(m => m.mealType === type);
  };

  return (
    <View style={[styles.dayColumn, isToday && styles.todayColumn]}>
      <View style={styles.dayHeader}>
        <Text style={[styles.dayName, isToday && styles.todayText]}>{dayName}</Text>
        <Text style={[styles.dayNumber, isToday && styles.todayText]}>{dayNumber}</Text>
        {isToday && (
          <View style={styles.todayBadge}>
            <Text style={styles.todayBadgeText}>TODAY</Text>
          </View>
        )}
      </View>

      {MEAL_TYPES.map((mealType) => {
        const meal = getMealForType(mealType);
        const config = MEAL_TYPE_CONFIG[mealType];

        return (
          <View key={mealType} style={styles.mealSlot}>
            <View style={styles.mealTypeHeader}>
              <Text style={styles.mealTypeIcon}>{config.icon}</Text>
              <Text style={[styles.mealTypeLabel, { color: config.color }]}>
                {config.label}
              </Text>
            </View>
            {meal ? (
              <MealCard
                meal={meal}
                onEdit={() => onEditMeal(meal)}
                onDelete={() => onDeleteMeal(meal)}
                onSwap={() => onSwapMeal(meal)}
              />
            ) : (
              <EmptyMealSlot onAdd={() => onAddMeal(mealType)} />
            )}
          </View>
        );
      })}
    </View>
  );
};

export const EditMealPlanScreen: React.FC<EditMealPlanScreenProps> = ({
  mealPlanId,
  familyId,
  onNavigate,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentMealPlan, loading } = useSelector((state: RootState) => state.meals);
  const [refreshing, setRefreshing] = useState(false);
  const [currentWeekStart, setCurrentWeekStart] = useState(new Date());
  const swipeAnimation = useRef(new Animated.Value(0)).current;
  const [mealPickerVisible, setMealPickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');

  // Initialize current week to meal plan start date
  useEffect(() => {
    if (currentMealPlan?.startDate) {
      const startDate = new Date(currentMealPlan.startDate);
      const weekStart = getWeekStart(startDate);
      setCurrentWeekStart(weekStart);
    }
  }, [currentMealPlan?.startDate]);

  // Fetch meal plan data
  useEffect(() => {
    if (mealPlanId) {
      dispatch(fetchMealPlan(mealPlanId));
    }
  }, [mealPlanId, dispatch]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(fetchMealPlan(mealPlanId)).unwrap();
    } catch (error) {
      logger.error('Error refreshing meal plan:', error);
    }
    setRefreshing(false);
  }, [mealPlanId, dispatch]);

  const getWeekStart = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday start
    return new Date(d.setDate(diff));
  };

  const getWeekDays = (weekStart: Date): Date[] => {
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(weekStart.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const handlePreviousWeek = () => {
    Animated.sequence([
      Animated.timing(swipeAnimation, {
        toValue: screenWidth,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(swipeAnimation, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();

    const newWeekStart = new Date(currentWeekStart);
    newWeekStart.setDate(currentWeekStart.getDate() - 7);
    setCurrentWeekStart(newWeekStart);
  };

  const handleNextWeek = () => {
    Animated.sequence([
      Animated.timing(swipeAnimation, {
        toValue: -screenWidth,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(swipeAnimation, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();

    const newWeekStart = new Date(currentWeekStart);
    newWeekStart.setDate(currentWeekStart.getDate() + 7);
    setCurrentWeekStart(newWeekStart);
  };

  const handleToday = () => {
    const today = new Date();
    const weekStart = getWeekStart(today);
    setCurrentWeekStart(weekStart);
  };

  const handleAddMeal = (date: string, mealType: string) => {
    setSelectedDate(date);
    setSelectedMealType(mealType as 'breakfast' | 'lunch' | 'dinner' | 'snack');
    setMealPickerVisible(true);
  };

  const handleEditMeal = (meal: PlannedMeal) => {
    // Alert.prompt is iOS only, so we'll use a simple alert for now
    // MP-103 will implement a proper modal for this
    Alert.alert(
      'Edit Servings',
      `Current servings: ${meal.servings}\n\nFeature coming soon: Tap to edit servings in meal details modal (MP-103)`,
      [
        {
          text: 'Decrease (-1)',
          onPress: () => {
            const newServings = Math.max(1, meal.servings - 1);
            dispatch(updateMealInPlan({
              mealPlanId,
              mealId: meal.id,
              updates: { servings: newServings },
            }));
          },
        },
        {
          text: 'Increase (+1)',
          onPress: () => {
            const newServings = Math.min(20, meal.servings + 1);
            dispatch(updateMealInPlan({
              mealPlanId,
              mealId: meal.id,
              updates: { servings: newServings },
            }));
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleDeleteMeal = async (meal: PlannedMeal) => {
    try {
      await dispatch(removeMealFromPlan({
        mealPlanId,
        mealId: meal.id,
      })).unwrap();
    } catch (error) {
      logger.error('Error removing meal:', error);
      Alert.alert('Error', 'Failed to remove meal. Please try again.');
    }
  };

  const handleSwapMeal = (meal: PlannedMeal) => {
    // Placeholder for MP-206
    onNavigate('RecipeFinder', {
      swapMode: true,
      mealId: meal.id,
      mealPlanId,
    });
  };

  const handleGenerateShoppingList = () => {
    onNavigate('ShoppingList', { mealPlanId });
  };

  const formatWeekRange = (weekStart: Date) => {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const startMonth = weekStart.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = weekEnd.toLocaleDateString('en-US', { month: 'short' });
    const startDay = weekStart.getDate();
    const endDay = weekEnd.getDate();
    const year = weekStart.getFullYear();

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay}-${endDay}, ${year}`;
    } else {
      return `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`;
    }
  };

  if (loading.mealPlans && !currentMealPlan) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading meal plan...</Text>
      </View>
    );
  }

  if (!currentMealPlan) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={48} color="#F44336" />
        <Text style={styles.errorTitle}>Meal Plan Not Found</Text>
        <Text style={styles.errorText}>
          The meal plan you're looking for doesn't exist or couldn't be loaded.
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('MealPlanner')}>
          <Text style={styles.backButtonText}>Back to Meal Planner</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const weekDays = getWeekDays(currentWeekStart);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.planTitle}>{currentMealPlan.title}</Text>
        <Text style={styles.weekRange}>{formatWeekRange(currentWeekStart)}</Text>
      </View>

      {/* Week Navigation */}
      <View style={styles.weekNav}>
        <TouchableOpacity style={styles.weekNavButton} onPress={handlePreviousWeek}>
          <Ionicons name="chevron-back" size={24} color="#2196F3" />
          <Text style={styles.weekNavText}>Prev Week</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.todayButton} onPress={handleToday}>
          <Ionicons name="today" size={20} color="#666" />
          <Text style={styles.todayButtonText}>Today</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.weekNavButton} onPress={handleNextWeek}>
          <Text style={styles.weekNavText}>Next Week</Text>
          <Ionicons name="chevron-forward" size={24} color="#2196F3" />
        </TouchableOpacity>
      </View>

      {/* Calendar Grid */}
      <ScrollView
        style={styles.calendarContainer}
        horizontal
        showsHorizontalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <Animated.View
          style={[
            styles.weekGrid,
            {
              transform: [{ translateX: swipeAnimation }],
            },
          ]}
        >
          {weekDays.map((day) => {
            const dateString = day.toISOString().split('T')[0];
            const dayName = day.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
            const dayNumber = day.getDate();
            const isToday = day.getTime() === today.getTime();

            const dayMeals = currentMealPlan.meals.filter(
              (meal) => meal.date.split('T')[0] === dateString
            );

            return (
              <DayColumn
                key={dateString}
                date={dateString}
                dayName={dayName}
                dayNumber={dayNumber}
                meals={dayMeals}
                isToday={isToday}
                onAddMeal={(mealType) => handleAddMeal(dateString, mealType)}
                onEditMeal={handleEditMeal}
                onDeleteMeal={handleDeleteMeal}
                onSwapMeal={handleSwapMeal}
              />
            );
          })}
        </Animated.View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionButton} onPress={handleGenerateShoppingList}>
          <Ionicons name="cart" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Generate Shopping List</Text>
        </TouchableOpacity>
      </View>

      {/* Meal Picker Modal */}
      <MealPickerModal
        visible={mealPickerVisible}
        onClose={() => setMealPickerVisible(false)}
        mealPlanId={mealPlanId}
        date={selectedDate}
        mealType={selectedMealType}
        familyId={familyId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  backButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#2196F3',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  planTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
  },
  weekRange: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  weekNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  weekNavButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  weekNavText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
    marginHorizontal: 4,
  },
  todayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  todayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginLeft: 6,
  },
  calendarContainer: {
    flex: 1,
  },
  weekGrid: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  dayColumn: {
    width: screenWidth * 0.92,
    marginHorizontal: screenWidth * 0.04,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  todayColumn: {
    borderWidth: 2,
    borderColor: '#2196F3',
  },
  dayHeader: {
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 12,
  },
  dayName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    letterSpacing: 1,
  },
  dayNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginTop: 4,
  },
  todayText: {
    color: '#2196F3',
  },
  todayBadge: {
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: '#2196F3',
  },
  todayBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  mealSlot: {
    marginBottom: 16,
  },
  mealTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealTypeIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  mealTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptySlot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderWidth: 2,
    borderColor: '#e3f2fd',
    borderRadius: 8,
    borderStyle: 'dashed',
    backgroundColor: '#fafafa',
  },
  addMealText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
    marginLeft: 8,
  },
  mealCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
    position: 'relative',
  },
  mealCardContent: {
    flex: 1,
    paddingRight: 32,
  },
  mealTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  mealInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  mealInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mealInfoText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  mealCardMenu: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  menuDropdown: {
    position: 'absolute',
    top: 40,
    right: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1000,
    minWidth: 140,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuItemText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 12,
  },
  actionBar: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
});