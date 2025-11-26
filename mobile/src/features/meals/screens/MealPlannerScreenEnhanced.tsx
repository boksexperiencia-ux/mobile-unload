/**
 * Enhanced Meal Planner Screen with Phase 3 UX Components
 *
 * Features:
 * - EnhancedMealCalendar with gradients and animations
 * - QuickAddFAB for rapid meal addition
 * - PullToRefresh with custom haptic feedback
 * - SwipeableRow for list items
 * - AnimatedEmptyState with Lottie animations
 * - Comprehensive haptic feedback
 * - Loading skeletons
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { RootState, AppDispatch } from '../../../store';
import {
  fetchMealPlans,
  setCurrentMealPlan,
  deleteMealPlan,
} from '../store/mealsSlice';
import { MealPlan } from '../types/meals';

// Phase 3 Components
import { EnhancedMealCalendar } from '../components/MealCalendar/EnhancedMealCalendar';
import { QuickAddFAB } from '../components/QuickAdd/QuickAddFAB';
import { PullToRefresh } from '../components/Gestures/PullToRefresh';
import { SwipeableRow } from '../components/Gestures/SwipeableRow';
import { AnimatedEmptyState } from '../components/AnimatedEmptyStates/AnimatedEmptyState';
import { MealPlanSkeleton } from '../components/MealsSkeleton';
import {
  lightHaptic,
  mediumHaptic,
  successHaptic,
  warningHaptic,
  errorHaptic,
} from '../utils/haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface MealPlannerScreenProps {
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface MealPlanCardProps {
  mealPlan: MealPlan;
  onPress: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
}

const MealPlanCard: React.FC<MealPlanCardProps> = ({
  mealPlan,
  onPress,
  onDelete,
  onEdit,
  onDuplicate,
}) => {
  const { t } = useTranslation();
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

    if (diffDays < 0) return t('meals.expired');
    if (diffDays === 0) return t('meals.endsToday');
    if (diffDays === 1) return t('meals.oneDayLeft');
    return t('meals.daysLeft', { count: diffDays });
  };

  const handleCardPress = () => {
    lightHaptic();
    onPress();
  };

  const handleDelete = () => {
    warningHaptic();
    Alert.alert(
      t('meals.deleteMealPlan'),
      t('meals.deleteMealPlanConfirm', { title: mealPlan.title }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            errorHaptic();
            onDelete();
          }
        },
      ]
    );
  };

  const handleEdit = () => {
    mediumHaptic();
    onEdit();
  };

  const handleDuplicate = () => {
    mediumHaptic();
    onDuplicate();
  };

  // Define swipe actions for the card
  const swipeActions = [
    {
      icon: 'copy-outline' as any,
      label: t('meals.duplicate'),
      color: '#ffffff',
      backgroundColor: '#9C27B0',
      onPress: handleDuplicate,
    },
    {
      icon: 'pencil' as any,
      label: t('common.edit'),
      color: '#ffffff',
      backgroundColor: '#2196F3',
      onPress: handleEdit,
    },
    {
      icon: 'trash-outline' as any,
      label: t('common.delete'),
      color: '#ffffff',
      backgroundColor: '#F44336',
      onPress: handleDelete,
      hapticType: 'warning' as const,
    },
  ];

  return (
    <SwipeableRow rightActions={swipeActions}>
      <TouchableOpacity style={styles.mealPlanCard} onPress={handleCardPress}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {mealPlan.title}
            </Text>
            {mealPlan.isActive && (
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>{t('meals.active')}</Text>
              </View>
            )}
          </View>
        </View>

        <Text style={styles.dateRange}>{formatDateRange()}</Text>
        <Text style={[
          styles.daysRemaining,
          getDaysRemaining().includes(t('meals.expired')) && styles.expiredText
        ]}>
          {getDaysRemaining()}
        </Text>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercentage}%` },
                progressPercentage === 100 && styles.progressFillComplete
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {t('meals.mealsCompleted', { completed: completedMeals, total: totalMeals })}
          </Text>
        </View>

        <View style={styles.mealTypesContainer}>
          {['breakfast', 'lunch', 'dinner', 'snack'].map((mealType) => {
            const count = mealPlan.meals.filter(meal => meal.mealType === mealType).length;
            if (count === 0) return null;

            return (
              <View key={mealType} style={styles.mealTypeChip}>
                <Text style={styles.mealTypeText}>
                  {t(`meals.${mealType}`)} ({count})
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.shoppingListContainer}>
          <Ionicons name="basket" size={14} color="#666" />
          <Text style={styles.shoppingListText}>
            {t('meals.shoppingListItems', { count: mealPlan.shoppingList.length })}
          </Text>
        </View>
      </TouchableOpacity>
    </SwipeableRow>
  );
};

export const MealPlannerScreenEnhanced: React.FC<MealPlannerScreenProps> = ({
  familyId,
  onNavigate,
}) => {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const [viewMode, setViewMode] = useState<'active' | 'all'>('active');
  const [showCalendar, setShowCalendar] = useState(false);

  const { mealPlans, loading, currentMealPlan } = useSelector((state: RootState) => state.meals);

  const filteredMealPlans = mealPlans.filter((plan: any) => {
    if (viewMode === 'active') {
      return plan.isActive;
    }
    return true;
  });

  // Mock data for quick add
  const recentMeals = currentMealPlan?.meals.slice(0, 5) || [];
  const favoriteMeals = mealPlans
    .flatMap(plan => plan.meals)
    .filter(meal => meal.isFavorite)
    .slice(0, 5);
  const mealTemplates: any[] = [
    { id: 'template-1', name: 'Healthy Week', description: 'A week of healthy meals', icon: 'leaf', mealTypes: ['breakfast', 'lunch', 'dinner'], recipes: [] },
    { id: 'template-2', name: 'Quick & Easy', description: 'Quick and easy meals', icon: 'clock', mealTypes: ['breakfast', 'lunch', 'dinner'], recipes: [] },
  ];
  const smartSuggestions: any[] = [
    { id: 'suggest-1', name: 'Based on your preferences', recipe: null, reason: 'Based on your preferences', confidence: 0.8 },
  ];

  useEffect(() => {
    loadMealPlans();
  }, [familyId]);

  const loadMealPlans = async () => {
    try {
      await dispatch(fetchMealPlans(familyId));
    } catch (error) {
      console.error('Error loading meal plans:', error);
      errorHaptic();
    }
  };

  const handleRefresh = useCallback(async () => {
    await loadMealPlans();
    successHaptic();
  }, [familyId]);

  const handleMealPlanPress = (mealPlan: MealPlan) => {
    dispatch(setCurrentMealPlan(mealPlan));
    onNavigate('MealPlanDetail', { mealPlanId: mealPlan.id });
  };

  const handleDeleteMealPlan = async (mealPlanId: string) => {
    try {
      await dispatch(deleteMealPlan(mealPlanId));
      successHaptic();
    } catch (error) {
      console.error('Error deleting meal plan:', error);
      errorHaptic();
      Alert.alert(t('common.error'), t('meals.failedToDeleteMealPlan'));
    }
  };

  const handleEditMealPlan = (mealPlan: MealPlan) => {
    dispatch(setCurrentMealPlan(mealPlan));
    onNavigate('EditMealPlan', { mealPlanId: mealPlan.id });
  };

  const handleDuplicateMealPlan = async (mealPlan: MealPlan) => {
    mediumHaptic();
    // TODO: Implement duplicate functionality
    Alert.alert(t('meals.duplicate'), t('meals.duplicateComingSoon'));
  };

  const handleCreateMealPlan = () => {
    mediumHaptic();
    onNavigate('CreateMealPlan');
  };

  const handleGenerateMealPlan = () => {
    mediumHaptic();
    onNavigate('GenerateMealPlan');
  };

  const handleQuickAdd = (meal: any) => {
    successHaptic();
    // TODO: Implement quick add
    console.log('Quick add meal:', meal);
  };

  const handleTemplateApply = (template: any) => {
    successHaptic();
    // TODO: Implement template application
    console.log('Apply template:', template);
  };

  const handleViewModeChange = (mode: 'active' | 'all') => {
    lightHaptic();
    setViewMode(mode);
  };

  const handleToggleCalendar = () => {
    mediumHaptic();
    setShowCalendar(!showCalendar);
  };

  // Show skeleton while loading
  if (loading.mealPlans && mealPlans.length === 0) {
    return <MealPlanSkeleton />;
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
              onPress={() => handleViewModeChange(mode)}
            >
              <Text
                style={[
                  styles.toggleButtonText,
                  viewMode === mode && styles.toggleButtonTextActive,
                ]}
              >
                {mode === 'active' ? t('meals.activePlans') : t('meals.allPlans')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={styles.calendarToggle}
          onPress={handleToggleCalendar}
        >
          <Ionicons
            name={showCalendar ? 'calendar' : 'calendar-outline'}
            size={24}
            color="#2196F3"
          />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={handleCreateMealPlan}
        >
          <Ionicons name="add-circle" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>{t('meals.createPlan')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={handleGenerateMealPlan}
        >
          <Ionicons name="sparkles" size={20} color="#FF9800" />
          <Text style={styles.quickActionText}>{t('meals.generatePlan')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => onNavigate('RecipeFinder')}
        >
          <Ionicons name="search" size={20} color="#4CAF50" />
          <Text style={styles.quickActionText}>{t('meals.findRecipes')}</Text>
        </TouchableOpacity>
      </View>

      {/* Enhanced Calendar (collapsible) */}
      {showCalendar && currentMealPlan && (
        <View style={styles.calendarContainer}>
          <EnhancedMealCalendar
            meals={currentMealPlan.meals}
            startDate={new Date(currentMealPlan.startDate)}
            endDate={new Date(currentMealPlan.endDate)}
            onMealPress={(meal) => {
              lightHaptic();
              console.log('Meal pressed:', meal);
            }}
            onDayPress={(date) => {
              lightHaptic();
              console.log('Day pressed:', date);
            }}
            onMealDelete={(mealId) => {
              warningHaptic();
              console.log('Delete meal:', mealId);
            }}
            onMealEdit={(meal) => {
              mediumHaptic();
              console.log('Edit meal:', meal);
            }}
            onMealDuplicate={(meal) => {
              mediumHaptic();
              console.log('Duplicate meal:', meal);
            }}
            initialViewMode="week"
            density="comfortable"
          />
        </View>
      )}

      {/* Meal Plans List with Pull to Refresh */}
      <PullToRefresh onRefresh={handleRefresh} title={t('meals.pullToRefresh')}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredMealPlans.length === 0 ? (
            <AnimatedEmptyState
              type={viewMode === 'active' ? 'noActivePlans' : 'noPlans'}
              title={
                viewMode === 'active'
                  ? t('meals.noActiveMealPlans')
                  : t('meals.noMealPlans')
              }
              description={t('meals.createFirstMealPlan')}
              actionLabel={t('meals.createMealPlan')}
              onAction={handleCreateMealPlan}
            />
          ) : (
            filteredMealPlans.map((mealPlan: any) => (
              <MealPlanCard
                key={mealPlan.id}
                mealPlan={mealPlan}
                onPress={() => handleMealPlanPress(mealPlan)}
                onDelete={() => handleDeleteMealPlan(mealPlan.id)}
                onEdit={() => handleEditMealPlan(mealPlan)}
                onDuplicate={() => handleDuplicateMealPlan(mealPlan)}
              />
            ))
          )}
        </ScrollView>
      </PullToRefresh>

      {/* Quick Add FAB */}
      <QuickAddFAB
        recentMeals={recentMeals}
        favoriteMeals={favoriteMeals}
        templates={mealTemplates}
        smartSuggestions={smartSuggestions}
        onMealSelect={handleQuickAdd}
        onTemplateSelect={handleTemplateApply}
        position="bottom-right"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    position: 'relative',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 4,
    flex: 1,
    marginRight: 12,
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
  calendarToggle: {
    padding: 8,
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
  calendarContainer: {
    backgroundColor: '#fff',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100, // Space for FAB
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
  expiredText: {
    color: '#F44336',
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
  progressFillComplete: {
    backgroundColor: '#8BC34A',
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
});

export default MealPlannerScreenEnhanced;