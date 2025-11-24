import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Animated,
  PanResponder,
  LayoutChangeEvent,
  Dimensions,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { router } from '@/utils/navigation';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface Meal {
  id: string;
  recipeName: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  prepTime: number;
  calories: number;
  cost: number;
  day: number;
  position: number; // Position within the day
}

interface DayMeals {
  day: number;
  dayName: string;
  meals: Meal[];
}

type RouteParams = {
  params: {
    mealPlanId: string;
    mealPlanData: DayMeals[];
  };
};

const MealPlanEditorScreen: React.FC = () => {
  const route = useRoute<RouteProp<RouteParams, 'params'>>();
  const { mealPlanId, mealPlanData } = route.params || {};

  // Mock data if not provided
  const defaultData: DayMeals[] = [
    {
      day: 1,
      dayName: 'Monday',
      meals: [
        {
          id: 'm1',
          recipeName: 'Overnight Oats',
          mealType: 'breakfast',
          prepTime: 5,
          calories: 320,
          cost: 3,
          day: 1,
          position: 0,
        },
        {
          id: 'm2',
          recipeName: 'Caesar Wrap',
          mealType: 'lunch',
          prepTime: 15,
          calories: 450,
          cost: 5,
          day: 1,
          position: 1,
        },
        {
          id: 'm3',
          recipeName: 'Grilled Salmon',
          mealType: 'dinner',
          prepTime: 30,
          calories: 520,
          cost: 12,
          day: 1,
          position: 2,
        },
      ],
    },
    {
      day: 2,
      dayName: 'Tuesday',
      meals: [
        {
          id: 'm4',
          recipeName: 'Smoothie Bowl',
          mealType: 'breakfast',
          prepTime: 10,
          calories: 350,
          cost: 4,
          day: 2,
          position: 0,
        },
        {
          id: 'm5',
          recipeName: 'Pasta Salad',
          mealType: 'lunch',
          prepTime: 20,
          calories: 420,
          cost: 6,
          day: 2,
          position: 1,
        },
      ],
    },
    {
      day: 3,
      dayName: 'Wednesday',
      meals: [
        {
          id: 'm6',
          recipeName: 'Avocado Toast',
          mealType: 'breakfast',
          prepTime: 10,
          calories: 280,
          cost: 4,
          day: 3,
          position: 0,
        },
      ],
    },
  ];

  const [days, setDays] = useState<DayMeals[]>(mealPlanData || defaultData);
  const [draggingMeal, setDraggingMeal] = useState<Meal | null>(null);
  const [mealLayouts, setMealLayouts] = useState<{[key: string]: { x: number; y: number; width: number; height: number }}>({});
  const [hasChanges, setHasChanges] = useState(false);

  const pan = useRef(new Animated.ValueXY()).current;
  const dragScale = useRef(new Animated.Value(1)).current;

  const createPanResponder = (meal: Meal) => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setDraggingMeal(meal);
        Animated.spring(dragScale, {
          toValue: 1.05,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        // Find the target position based on gesture
        const dropTarget = findDropTarget(gestureState.moveX, gestureState.moveY);

        if (dropTarget && draggingMeal) {
          handleMealDrop(draggingMeal, dropTarget);
        }

        // Reset animation
        Animated.parallel([
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }),
          Animated.spring(dragScale, {
            toValue: 1,
            useNativeDriver: false,
          }),
        ]).start();

        setDraggingMeal(null);
      },
    });
  };

  const findDropTarget = (x: number, y: number): { day: number; position: number } | null => {
    // Find which meal card the drop occurred on
    for (const [mealId, layout] of Object.entries(mealLayouts)) {
      if (
        x >= layout.x &&
        x <= layout.x + layout.width &&
        y >= layout.y &&
        y <= layout.y + layout.height
      ) {
        const meal = days
          .flatMap(d => d.meals)
          .find(m => m.id === mealId);

        if (meal) {
          return { day: meal.day, position: meal.position };
        }
      }
    }

    return null;
  };

  const handleMealDrop = (sourceMeal: Meal, target: { day: number; position: number }) => {
    // Don't do anything if dropping on itself
    if (sourceMeal.day === target.day && sourceMeal.position === target.position) {
      return;
    }

    const newDays = [...days];

    // Find source and target day
    const sourceDayIndex = newDays.findIndex(d => d.day === sourceMeal.day);
    const targetDayIndex = newDays.findIndex(d => d.day === target.day);

    if (sourceDayIndex === -1 || targetDayIndex === -1) return;

    // Remove meal from source
    const sourceMealIndex = newDays[sourceDayIndex].meals.findIndex(m => m.id === sourceMeal.id);
    if (sourceMealIndex === -1) return;

    const [movedMeal] = newDays[sourceDayIndex].meals.splice(sourceMealIndex, 1);

    // Update meal's day and position
    movedMeal.day = target.day;
    movedMeal.position = target.position;

    // Insert into target position
    newDays[targetDayIndex].meals.splice(target.position, 0, movedMeal);

    // Reorder positions for both days
    newDays[sourceDayIndex].meals.forEach((m, i) => {
      m.position = i;
    });
    newDays[targetDayIndex].meals.forEach((m, i) => {
      m.position = i;
    });

    setDays(newDays);
    setHasChanges(true);

    // Show feedback
    Alert.alert(
      'Meal Moved',
      `"${movedMeal.recipeName}" moved to ${newDays[targetDayIndex].dayName}`,
      [{ text: 'OK' }]
    );
  };

  const handleMealLayout = (mealId: string, event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setMealLayouts(prev => ({
      ...prev,
      [mealId]: { x, y, width, height },
    }));
  };

  const handleSaveChanges = () => {
    // TODO: Dispatch action to save meal plan changes
    console.log({
      message: 'Saving meal plan changes',
      data: { mealPlanId, days },
    });

    Alert.alert('Success', 'Meal plan updated successfully!', [
      { text: 'OK', onPress: () => router.back() },
    ]);
  };

  const handleDiscardChanges = () => {
    Alert.alert(
      'Discard Changes',
      'Are you sure you want to discard your changes?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  };

  const getMealTypeIcon = (mealType: string) => {
    switch (mealType) {
      case 'breakfast':
        return 'sunny';
      case 'lunch':
        return 'partly-sunny';
      case 'dinner':
        return 'moon';
      case 'snack':
        return 'cafe';
      default:
        return 'restaurant';
    }
  };

  const getMealTypeColor = (mealType: string) => {
    switch (mealType) {
      case 'breakfast':
        return '#FF9800';
      case 'lunch':
        return '#4CAF50';
      case 'dinner':
        return '#3F51B5';
      case 'snack':
        return '#9C27B0';
      default:
        return '#666';
    }
  };

  return (
    <View style={styles.container}>
      {/* Instructions Banner */}
      <View style={styles.instructionsBanner}>
        <Ionicons name="information-circle" size={20} color="#2196F3" />
        <Text style={styles.instructionsText}>
          Long press and drag meals to rearrange them
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        {days.map((dayData) => (
          <View key={dayData.day} style={styles.dayContainer}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayName}>{dayData.dayName}</Text>
              <Text style={styles.mealCount}>{dayData.meals.length} meals</Text>
            </View>

            <View style={styles.mealsContainer}>
              {dayData.meals.length === 0 ? (
                <View style={styles.emptyDay}>
                  <Ionicons name="add-circle-outline" size={32} color="#CCC" />
                  <Text style={styles.emptyDayText}>No meals planned</Text>
                  <TouchableOpacity
                    style={styles.addMealButton}
                    onPress={() => {
                      // TODO: Navigate to add meal screen
                      Alert.alert('Add Meal', 'Add meal feature coming soon!');
                    }}
                  >
                    <Text style={styles.addMealButtonText}>Add Meal</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                dayData.meals.map((meal, index) => {
                  const panResponder = createPanResponder(meal);
                  const isDragging = draggingMeal?.id === meal.id;

                  return (
                    <Animated.View
                      key={meal.id}
                      {...(panResponder.panHandlers as any)}
                      style={[
                        styles.mealCard,
                        isDragging && {
                          transform: [
                            { translateX: pan.x },
                            { translateY: pan.y },
                            { scale: dragScale },
                          ],
                          opacity: 0.8,
                          zIndex: 1000,
                          elevation: 10,
                        },
                      ]}
                      onLayout={(e) => handleMealLayout(meal.id, e)}
                    >
                      <View style={styles.mealCardContent}>
                        <View style={styles.dragHandle}>
                          <Ionicons name="reorder-three" size={24} color="#999" />
                        </View>

                        <View style={styles.mealInfo}>
                          <View style={styles.mealHeader}>
                            <View
                              style={[
                                styles.mealTypeIndicator,
                                { backgroundColor: getMealTypeColor(meal.mealType) },
                              ]}
                            >
                              <Ionicons
                                name={getMealTypeIcon(meal.mealType) as any}
                                size={16}
                                color="#FFF"
                              />
                            </View>
                            <Text style={styles.mealName}>{meal.recipeName}</Text>
                          </View>

                          <View style={styles.mealStats}>
                            <View style={styles.statItem}>
                              <Ionicons name="time" size={12} color="#666" />
                              <Text style={styles.statText}>{meal.prepTime} min</Text>
                            </View>
                            <View style={styles.statItem}>
                              <Ionicons name="flame" size={12} color="#666" />
                              <Text style={styles.statText}>{meal.calories} cal</Text>
                            </View>
                            <View style={styles.statItem}>
                              <Ionicons name="cash" size={12} color="#666" />
                              <Text style={styles.statText}>${meal.cost}</Text>
                            </View>
                          </View>
                        </View>

                        <TouchableOpacity
                          style={styles.mealActions}
                          onPress={() => {
                            Alert.alert(
                              meal.recipeName,
                              'Choose an action',
                              [
                                {
                                  text: 'View Recipe',
                                  onPress: () => Alert.alert('View Recipe', 'Recipe details coming soon!'),
                                },
                                {
                                  text: 'Swap Meal',
                                  onPress: () => router.push('/meal-swap'),
                                },
                                {
                                  text: 'Remove',
                                  style: 'destructive',
                                  onPress: () => {
                                    const newDays = [...days];
                                    const dayIndex = newDays.findIndex(d => d.day === meal.day);
                                    if (dayIndex !== -1) {
                                      newDays[dayIndex].meals = newDays[dayIndex].meals.filter(
                                        m => m.id !== meal.id
                                      );
                                      // Reorder positions
                                      newDays[dayIndex].meals.forEach((m, i) => {
                                        m.position = i;
                                      });
                                      setDays(newDays);
                                      setHasChanges(true);
                                    }
                                  },
                                },
                                { text: 'Cancel', style: 'cancel' },
                              ]
                            );
                          }}
                        >
                          <Ionicons name="ellipsis-vertical" size={20} color="#999" />
                        </TouchableOpacity>
                      </View>

                      {isDragging && (
                        <View style={styles.draggingOverlay}>
                          <Text style={styles.draggingText}>Drop to move</Text>
                        </View>
                      )}
                    </Animated.View>
                  );
                })
              )}
            </View>
          </View>
        ))}

        {/* Spacing for floating buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Buttons */}
      {hasChanges && (
        <View style={styles.floatingActions}>
          <TouchableOpacity
            style={styles.discardButton}
            onPress={handleDiscardChanges}
          >
            <Ionicons name="close-circle" size={20} color="#FFF" />
            <Text style={styles.discardButtonText}>Discard</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveChanges}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
            <Text style={styles.saveButtonText}>Save Changes</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  instructionsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E3F2FD',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#BBDEFB',
  },
  instructionsText: {
    fontSize: 13,
    color: '#1976D2',
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  dayContainer: {
    marginBottom: 16,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dayName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  mealCount: {
    fontSize: 12,
    color: '#999',
  },
  mealsContainer: {
    backgroundColor: '#FFF',
    paddingVertical: 8,
  },
  emptyDay: {
    padding: 32,
    alignItems: 'center',
  },
  emptyDayText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    marginBottom: 16,
  },
  addMealButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  addMealButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
  mealCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  mealCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  dragHandle: {
    marginRight: 8,
    padding: 4,
  },
  mealInfo: {
    flex: 1,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  mealTypeIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  mealStats: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  statText: {
    fontSize: 11,
    color: '#666',
  },
  mealActions: {
    padding: 8,
  },
  draggingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(33, 150, 243, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  draggingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2196F3',
  },
  floatingActions: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 8,
  },
  discardButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#F44336',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  discardButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default MealPlanEditorScreen;
