import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../../store';
import {
  fetchMealPlans,
  setCurrentMealPlan,
  deleteMealPlan,
} from '../store/mealsSlice';
import { MealPlan } from '../types/meals';
import { useI18n } from '@/i18n/hooks';

interface MealPlannerScreenProps {
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface MealPlanCardProps {
  mealPlan: MealPlan;
  onPress: () => void;
  onDelete: () => void;
  onEdit: () => void;
}

const MealPlanCard: React.FC<MealPlanCardProps> = ({
  mealPlan,
  onPress,
  onDelete,
  onEdit,
}) => {
  const { t } = useI18n();
  const completedMeals = mealPlan.meals.filter(meal => meal.isCompleted).length;
  const totalMeals = mealPlan.meals.length;
  const progressPercentage = totalMeals > 0 ? (completedMeals / totalMeals) * 100 : 0;

  const formatDateRange = () => {
    const start = new Date(mealPlan.startDate).toLocaleDateString();
    const end = new Date(mealPlan.endDate).toLocaleDateString();
    return `${start} - ${end}`;
  };

  const getDaysRemaining = () => {
    const today = new Date();
    const endDate = new Date(mealPlan.endDate);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return t('meals:plan.expired');
    if (diffDays === 0) return t('meals:plan.daysLeft_zero');
    if (diffDays === 1) return t('meals:plan.daysLeft_one');
    return t('meals:plan.daysLeft', { count: diffDays });
  };

  const handleDelete = () => {
    Alert.alert(
      t('meals:plan.delete'),
      t('meals:plan.confirmDelete', { planTitle: mealPlan.title }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('meals:plan.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.mealPlanCard} onPress={onPress}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {mealPlan.title}
          </Text>
          {mealPlan.isActive && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>{t('meals:plan.active')}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
            <Ionicons name="pencil" size={16} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.dateRange}>{formatDateRange()}</Text>
      <Text style={styles.daysRemaining}>{getDaysRemaining()}</Text>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${progressPercentage}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          {t('meals:plan.progress', { completed: completedMeals, total: totalMeals })}
        </Text>
      </View>

      <View style={styles.mealTypesContainer}>
        {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
          const count = mealPlan.meals.filter(meal => meal.mealType === mealType).length;
          if (count === 0) return null;
          
          return (
            <View key={mealType} style={styles.mealTypeChip}>
              <Text style={styles.mealTypeText}>
                {mealType.charAt(0).toUpperCase() + mealType.slice(1)} ({count})
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.shoppingListContainer}>
        <Ionicons name="basket" size={14} color="#666" />
        <Text style={styles.shoppingListText}>
          {t('meals:plan.shoppingListItems', { count: mealPlan.shoppingList.length })}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export const MealPlannerScreen: React.FC<MealPlannerScreenProps> = ({
  familyId,
  onNavigate,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useI18n();
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'active' | 'all'>('active');

  const { mealPlans, loading } = useSelector((state: RootState) => state.meals);

  const filteredMealPlans = mealPlans.filter((plan: any) => {
    if (viewMode === 'active') {
      return plan.isActive;
    }
    return true;
  });

  useEffect(() => {
    loadMealPlans();
  }, [familyId]);

  const loadMealPlans = async () => {
    try {
      await dispatch(fetchMealPlans(familyId));
    } catch (error) {
      console.error('Error loading meal plans:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMealPlans();
    setRefreshing(false);
  };

  const handleMealPlanPress = (mealPlan: MealPlan) => {
    dispatch(setCurrentMealPlan(mealPlan));
    onNavigate('MealPlanDetail', { mealPlanId: mealPlan.id });
  };

  const handleDeleteMealPlan = async (mealPlanId: string) => {
    try {
      await dispatch(deleteMealPlan(mealPlanId));
    } catch (error) {
      console.error('Error deleting meal plan:', error);
      Alert.alert(t('common:error'), t('meals:errors.deleteFailed'));
    }
  };

  const handleEditMealPlan = (mealPlan: MealPlan) => {
    dispatch(setCurrentMealPlan(mealPlan));
    onNavigate('EditMealPlan', { mealPlanId: mealPlan.id });
  };

  const handleCreateMealPlan = () => {
    onNavigate('CreateMealPlan');
  };

  const handleGenerateMealPlan = () => {
    onNavigate('GenerateMealPlan');
  };

  if (loading.mealPlans && mealPlans.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>{t('meals:planner.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with View Toggle */}
      <View style={styles.header}>
        <View style={styles.viewToggle}>
          {(['active', 'all'] as const).map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[
                styles.toggleButton,
                viewMode === mode && styles.toggleButtonActive,
              ]}
              onPress={() => setViewMode(mode)}
            >
              <Text
                style={[
                  styles.toggleButtonText,
                  viewMode === mode && styles.toggleButtonTextActive,
                ]}
              >
                {mode === 'active' ? t('meals:planner.activePlans') : t('meals:planner.allPlans')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={handleCreateMealPlan}
        >
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>{t('meals:planner.createPlan')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={handleGenerateMealPlan}
        >
          <Ionicons name="sparkles" size={20} color="#FF9800" />
          <Text style={styles.quickActionText}>{t('meals:planner.generatePlan')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => onNavigate('RecipeFinder')}
        >
          <Ionicons name="search" size={20} color="#4CAF50" />
          <Text style={styles.quickActionText}>{t('meals:planner.findRecipes')}</Text>
        </TouchableOpacity>
      </View>

      {/* Meal Plans List */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {filteredMealPlans.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>
              {viewMode === 'active' ? t('meals:planner.noActivePlans') : t('meals:planner.noPlans')}
            </Text>
            <Text style={styles.emptySubtext}>
              {t('meals:planner.emptyStateDescription')}
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateMealPlan}
            >
              <Text style={styles.createButtonText}>{t('meals:planner.createMealPlan')}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredMealPlans.map((mealPlan: any) => (
            <MealPlanCard
              key={mealPlan.id}
              mealPlan={mealPlan}
              onPress={() => handleMealPlanPress(mealPlan)}
              onDelete={() => handleDeleteMealPlan(mealPlan.id)}
              onEdit={() => handleEditMealPlan(mealPlan)}
            />
          ))
        )}
      </ScrollView>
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
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#2196F3',
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  toggleButtonTextActive: {
    color: '#fff',
  },
  quickActions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    marginLeft: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  mealPlanCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  dateRange: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  daysRemaining: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
    marginBottom: 12,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
  },
  mealTypesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 6,
  },
  mealTypeChip: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  mealTypeText: {
    fontSize: 12,
    color: '#1976d2',
  },
  shoppingListContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shoppingListText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  createButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
export default MealPlannerScreen;
