import React, { useState, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { Recipe, MealPlan, PlannedMeal } from '../types/meals';
import { addMealToPlan } from '../store/mealsSlice';
import { DatePicker } from '@/components/ui/DatePicker';
import { logger } from '@/utils/logger';
import Toast from 'react-native-toast-message';

interface AddToMealPlanModalProps {
  visible: boolean;
  onClose: () => void;
  recipe: Recipe;
  onCreateNew?: () => void;
  onSuccess?: (mealPlanId: string) => void;
}

const MEAL_TYPE_OPTIONS = [
  { value: 'breakfast', label: 'Breakfast', icon: '🌅', color: '#FFA726' },
  { value: 'lunch', label: 'Lunch', icon: '🍽️', color: '#66BB6A' },
  { value: 'dinner', label: 'Dinner', icon: '🌙', color: '#5C6BC0' },
  { value: 'snack', label: 'Snack', icon: '🍿', color: '#AB47BC' },
] as const;

export const AddToMealPlanModal: React.FC<AddToMealPlanModalProps> = ({
  visible,
  onClose,
  recipe,
  onCreateNew,
  onSuccess,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { mealPlans } = useSelector((state: RootState) => state.meals);

  const [selectedPlanId, setSelectedPlanId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedMealType, setSelectedMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('dinner');
  const [servings, setServings] = useState(recipe.servings);
  const [isAdding, setIsAdding] = useState(false);

  // Get active meal plans (not expired)
  const activeMealPlans = useMemo(() => {
    const now = new Date();
    return mealPlans.filter(plan => new Date(plan.endDate) >= now);
  }, [mealPlans]);

  // Auto-select first plan if none selected
  React.useEffect(() => {
    if (visible && !selectedPlanId && activeMealPlans.length > 0) {
      setSelectedPlanId(activeMealPlans[0].id);
    }
  }, [visible, activeMealPlans, selectedPlanId]);

  const handleAdd = async () => {
    if (!selectedPlanId) {
      Alert.alert('Error', 'Please select a meal plan');
      return;
    }

    setIsAdding(true);
    try {
      const meal: PlannedMeal = {
        id: `meal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        date: selectedDate.toISOString(),
        mealType: selectedMealType,
        recipeId: recipe.id,
        recipe,
        servings,
        isCompleted: false,
      };

      // addMealToPlan is a synchronous action, not an async thunk
      dispatch(addMealToPlan({ mealPlanId: selectedPlanId, meal }));

      const selectedPlan = mealPlans.find(p => p.id === selectedPlanId);

      // Show success feedback
      try {
        Toast.show({
          type: 'success',
          text1: 'Added to Meal Plan',
          text2: `${recipe.title} added to ${selectedPlan?.title || 'meal plan'}`,
          position: 'bottom',
          visibilityTime: 3000,
        });
      } catch (toastError) {
        // Toast might not be configured, fallback to Alert
        Alert.alert(
          'Success',
          `${recipe.title} added to ${selectedPlan?.title || 'meal plan'}`
        );
      }

      onSuccess?.(selectedPlanId);
      onClose();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Error adding to meal plan:', { error, errorMessage, selectedPlanId, recipeId: recipe.id });
      Alert.alert('Error', `Failed to add to meal plan: ${errorMessage}`);
    } finally {
      setIsAdding(false);
    }
  };

  const handleCreateNewPlan = () => {
    onClose();
    onCreateNew?.();
  };

  const adjustServings = (delta: number) => {
    const newServings = Math.max(1, Math.min(20, servings + delta));
    setServings(newServings);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Add to Meal Plan</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {/* Recipe Info */}
            <View style={styles.recipeInfo}>
              <Text style={styles.recipeTitle}>{recipe.title}</Text>
              <View style={styles.recipeStats}>
                <View style={styles.recipeStat}>
                  <Ionicons name="time-outline" size={16} color="#666" />
                  <Text style={styles.recipeStatText}>
                    {recipe.prepTime + recipe.cookTime} min
                  </Text>
                </View>
                <View style={styles.recipeStat}>
                  <Ionicons name="flame-outline" size={16} color="#666" />
                  <Text style={styles.recipeStatText}>
                    {recipe.nutrition?.calories || 0} cal
                  </Text>
                </View>
              </View>
            </View>

            {/* Meal Plan Selector */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Select Meal Plan *</Text>
              {activeMealPlans.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="calendar-outline" size={32} color="#ccc" />
                  <Text style={styles.emptyStateText}>No active meal plans</Text>
                  <TouchableOpacity
                    style={styles.createButton}
                    onPress={handleCreateNewPlan}
                  >
                    <Ionicons name="add-circle-outline" size={20} color="#2196F3" />
                    <Text style={styles.createButtonText}>Create New Plan</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {activeMealPlans.map((plan) => (
                    <TouchableOpacity
                      key={plan.id}
                      style={[
                        styles.planOption,
                        selectedPlanId === plan.id && styles.planOptionSelected,
                      ]}
                      onPress={() => setSelectedPlanId(plan.id)}
                    >
                      <View style={styles.planOptionContent}>
                        <Text style={styles.planOptionTitle}>{plan.title}</Text>
                        <Text style={styles.planOptionSubtitle}>
                          {new Date(plan.startDate).toLocaleDateString()} -{' '}
                          {new Date(plan.endDate).toLocaleDateString()}
                        </Text>
                      </View>
                      {selectedPlanId === plan.id && (
                        <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
                      )}
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    style={styles.createNewOption}
                    onPress={handleCreateNewPlan}
                  >
                    <Ionicons name="add-circle-outline" size={20} color="#2196F3" />
                    <Text style={styles.createNewText}>Create New Plan</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            {activeMealPlans.length > 0 && (
              <>
                {/* Date Picker */}
                <View style={styles.section}>
                  <DatePicker
                    label="Date *"
                    value={selectedDate}
                    onChange={setSelectedDate}
                    testID="meal-date-picker"
                  />
                </View>

                {/* Meal Type Selector */}
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Meal Type *</Text>
                  <View style={styles.mealTypeGrid}>
                    {MEAL_TYPE_OPTIONS.map((option) => (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.mealTypeChip,
                          selectedMealType === option.value && styles.mealTypeChipSelected,
                          selectedMealType === option.value && {
                            backgroundColor: option.color,
                            borderColor: option.color,
                          },
                        ]}
                        onPress={() => setSelectedMealType(option.value)}
                      >
                        <Text style={styles.mealTypeIcon}>{option.icon}</Text>
                        <Text
                          style={[
                            styles.mealTypeLabel,
                            selectedMealType === option.value && styles.mealTypeLabelSelected,
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Servings Adjuster */}
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>Servings</Text>
                  <View style={styles.servingsContainer}>
                    <TouchableOpacity
                      style={styles.servingsButton}
                      onPress={() => adjustServings(-1)}
                      disabled={servings <= 1}
                    >
                      <Ionicons
                        name="remove-circle-outline"
                        size={32}
                        color={servings <= 1 ? '#ccc' : '#2196F3'}
                      />
                    </TouchableOpacity>
                    <View style={styles.servingsDisplay}>
                      <Text style={styles.servingsNumber}>{servings}</Text>
                      <Text style={styles.servingsLabel}>servings</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.servingsButton}
                      onPress={() => adjustServings(1)}
                      disabled={servings >= 20}
                    >
                      <Ionicons
                        name="add-circle-outline"
                        size={32}
                        color={servings >= 20 ? '#ccc' : '#2196F3'}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </>
            )}
          </ScrollView>

          {/* Footer */}
          {activeMealPlans.length > 0 && (
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                disabled={isAdding}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, isAdding && styles.addButtonDisabled]}
                onPress={handleAdd}
                disabled={isAdding || !selectedPlanId}
              >
                {isAdding ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="add" size={20} color="#fff" />
                    <Text style={styles.addButtonText}>Add to Plan</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    maxHeight: 500,
  },
  recipeInfo: {
    padding: 20,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  recipeStats: {
    flexDirection: 'row',
    gap: 16,
  },
  recipeStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recipeStatText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
    marginBottom: 16,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
    marginLeft: 8,
  },
  planOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planOptionSelected: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2196F3',
  },
  planOptionContent: {
    flex: 1,
  },
  planOptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  planOptionSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  createNewOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderWidth: 1,
    borderColor: '#2196F3',
    borderRadius: 8,
    borderStyle: 'dashed',
    marginTop: 4,
  },
  createNewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
    marginLeft: 8,
  },
  mealTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  mealTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: '47%',
  },
  mealTypeChipSelected: {
    borderColor: '#2196F3',
  },
  mealTypeIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  mealTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  mealTypeLabelSelected: {
    color: '#fff',
  },
  servingsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  servingsButton: {
    padding: 8,
  },
  servingsDisplay: {
    alignItems: 'center',
    marginHorizontal: 32,
    minWidth: 100,
  },
  servingsNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#333',
  },
  servingsLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  addButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    gap: 8,
  },
  addButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
