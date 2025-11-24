import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '@/store';
import { Recipe, PlannedMeal } from '../../types/meals';
import { addMealToPlan, fetchRecipes, fetchFavoriteRecipes } from '../../store/mealsSlice';
import { logger } from '@/utils/logger';
import Toast from 'react-native-toast-message';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface MealPickerModalProps {
  visible: boolean;
  onClose: () => void;
  mealPlanId: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  familyId: string;
}

const QUICK_ADD_MEALS = {
  breakfast: ['Cereal', 'Toast', 'Oatmeal', 'Yogurt', 'Smoothie', 'Eggs'],
  lunch: ['Sandwich', 'Salad', 'Soup', 'Leftovers', 'Wrap', 'Pizza'],
  dinner: ['Pasta', 'Chicken', 'Fish', 'Stir-fry', 'Tacos', 'Burger'],
  snack: ['Fruit', 'Nuts', 'Crackers', 'Veggies', 'Chips', 'Cookies'],
};

const MEAL_TYPE_CONFIG = {
  breakfast: { icon: '🌅', label: 'Breakfast', color: '#FFA726' },
  lunch: { icon: '🍽️', label: 'Lunch', color: '#66BB6A' },
  dinner: { icon: '🌙', label: 'Dinner', color: '#5C6BC0' },
  snack: { icon: '🍿', label: 'Snack', color: '#AB47BC' },
};

export const MealPickerModal: React.FC<MealPickerModalProps> = ({
  visible,
  onClose,
  mealPlanId,
  date,
  mealType,
  familyId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const { recipes, favoriteRecipes, loading, currentMealPlan } = useSelector(
    (state: RootState) => state.meals
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'quick' | 'recent' | 'favorites' | 'all'>('quick');

  useEffect(() => {
    if (visible && recipes.length === 0) {
      dispatch(fetchRecipes());
      dispatch(fetchFavoriteRecipes());
    }
  }, [visible, dispatch, recipes.length]);

  // Get recent recipes from current meal plan
  const recentRecipes = useMemo(() => {
    if (!currentMealPlan) return [];

    const seenIds = new Set<string>();
    const recent: Recipe[] = [];

    // Get unique recipes from the current meal plan
    for (const meal of currentMealPlan.meals) {
      if (meal.recipe && !seenIds.has(meal.recipe.id)) {
        seenIds.add(meal.recipe.id);
        recent.push(meal.recipe);
        if (recent.length >= 10) break;
      }
    }

    return recent;
  }, [currentMealPlan]);

  // Filter recipes based on search
  const filteredRecipes = useMemo(() => {
    if (!searchQuery) return recipes;

    const query = searchQuery.toLowerCase();
    return recipes.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(query) ||
        recipe.description?.toLowerCase().includes(query) ||
        recipe.tags?.some((tag) => tag.toLowerCase().includes(query))
    );
  }, [recipes, searchQuery]);

  const generateMealId = () => {
    return `meal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleSelectRecipe = async (recipe: Recipe) => {
    setIsLoading(true);
    try {
      const meal: PlannedMeal = {
        id: generateMealId(),
        date,
        mealType,
        recipeId: recipe.id,
        recipe,
        servings: recipe.servings,
        isCompleted: false,
      };

      await dispatch(addMealToPlan({ mealPlanId, meal }));

      Toast.show({
        type: 'success',
        text1: 'Meal Added',
        text2: `${recipe.title} added to ${MEAL_TYPE_CONFIG[mealType].label}`,
        position: 'bottom',
      });

      onClose();
    } catch (error) {
      logger.error('Error adding meal to plan:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to add meal. Please try again.',
        position: 'bottom',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAdd = async (mealName: string) => {
    setIsLoading(true);
    try {
      const meal: PlannedMeal = {
        id: generateMealId(),
        date,
        mealType,
        customMeal: mealName,
        servings: 4, // Default servings
        isCompleted: false,
      };

      await dispatch(addMealToPlan({ mealPlanId, meal }));

      Toast.show({
        type: 'success',
        text1: 'Quick Meal Added',
        text2: `${mealName} added to ${MEAL_TYPE_CONFIG[mealType].label}`,
        position: 'bottom',
      });

      onClose();
    } catch (error) {
      logger.error('Error adding quick meal:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to add meal. Please try again.',
        position: 'bottom',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const renderQuickAddSection = () => {
    const meals = QUICK_ADD_MEALS[mealType];

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Quick Add</Text>
        <View style={styles.quickAddGrid}>
          {meals.map((meal) => (
            <TouchableOpacity
              key={meal}
              style={styles.quickAddButton}
              onPress={() => handleQuickAdd(meal)}
              disabled={isLoading}
            >
              <Text style={styles.quickAddText}>{meal}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderRecipeCard = (recipe: Recipe) => {
    const totalTime = recipe.prepTime + recipe.cookTime;

    return (
      <TouchableOpacity
        style={styles.recipeCard}
        onPress={() => handleSelectRecipe(recipe)}
        disabled={isLoading}
      >
        {recipe.imageUrl ? (
          <Image source={{ uri: recipe.imageUrl }} style={styles.recipeImage} />
        ) : (
          <View style={[styles.recipeImage, styles.placeholderImage]}>
            <Ionicons name="restaurant" size={24} color="#999" />
          </View>
        )}
        <View style={styles.recipeContent}>
          <Text style={styles.recipeTitle} numberOfLines={2}>
            {recipe.title}
          </Text>
          <View style={styles.recipeInfo}>
            <View style={styles.recipeInfoItem}>
              <Ionicons name="time-outline" size={14} color="#666" />
              <Text style={styles.recipeInfoText}>{totalTime} min</Text>
            </View>
            <View style={styles.recipeInfoItem}>
              <Ionicons name="people-outline" size={14} color="#666" />
              <Text style={styles.recipeInfoText}>{recipe.servings}</Text>
            </View>
            {recipe.nutrition?.calories && (
              <View style={styles.recipeInfoItem}>
                <Ionicons name="flame-outline" size={14} color="#666" />
                <Text style={styles.recipeInfoText}>{recipe.nutrition.calories} cal</Text>
              </View>
            )}
          </View>
        </View>
        {recipe.isFavorite && (
          <Ionicons name="star" size={16} color="#FFC107" style={styles.favoriteIcon} />
        )}
      </TouchableOpacity>
    );
  };

  const renderRecentSection = () => {
    if (recentRecipes.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={48} color="#ccc" />
          <Text style={styles.emptyStateText}>No recent recipes</Text>
          <Text style={styles.emptyStateSubtext}>
            Recipes you've used will appear here
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={recentRecipes}
        renderItem={({ item }) => renderRecipeCard(item)}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.recipeList}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  const renderFavoritesSection = () => {
    if (favoriteRecipes.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="star-outline" size={48} color="#ccc" />
          <Text style={styles.emptyStateText}>No favorite recipes</Text>
          <Text style={styles.emptyStateSubtext}>
            Star your favorite recipes to see them here
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={favoriteRecipes}
        renderItem={({ item }) => renderRecipeCard(item)}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.recipeList}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  const renderAllRecipesSection = () => {
    const displayRecipes = searchQuery ? filteredRecipes : recipes;

    if (loading.recipes) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Loading recipes...</Text>
        </View>
      );
    }

    if (displayRecipes.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={48} color="#ccc" />
          <Text style={styles.emptyStateText}>No recipes found</Text>
          <Text style={styles.emptyStateSubtext}>
            {searchQuery ? 'Try a different search term' : 'Add recipes to get started'}
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={displayRecipes}
        renderItem={({ item }) => renderRecipeCard(item)}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.recipeList}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  const renderTabButton = (
    tab: 'quick' | 'recent' | 'favorites' | 'all',
    label: string,
    icon: string
  ) => (
    <TouchableOpacity
      style={[styles.tabButton, selectedTab === tab && styles.activeTabButton]}
      onPress={() => setSelectedTab(tab)}
    >
      <Ionicons
        name={icon as any}
        size={20}
        color={selectedTab === tab ? '#2196F3' : '#666'}
      />
      <Text style={[styles.tabButtonText, selectedTab === tab && styles.activeTabButtonText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const config = MEAL_TYPE_CONFIG[mealType];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

        <View style={styles.bottomSheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text style={styles.headerIcon}>{config.icon}</Text>
              <View>
                <Text style={styles.headerTitle}>Add {config.label}</Text>
                <Text style={styles.headerSubtitle}>{formatDate(date)}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          {(selectedTab === 'all' || selectedTab === 'favorites') && (
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search recipes..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#999"
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Tabs */}
          <View style={styles.tabs}>
            {renderTabButton('quick', 'Quick', 'flash-outline')}
            {renderTabButton('recent', 'Recent', 'time-outline')}
            {renderTabButton('favorites', 'Favorites', 'star-outline')}
            {renderTabButton('all', 'All', 'grid-outline')}
          </View>

          {/* Content */}
          <View style={styles.content}>
            {selectedTab === 'quick' && renderQuickAddSection()}
            {selectedTab === 'recent' && renderRecentSection()}
            {selectedTab === 'favorites' && renderFavoritesSection()}
            {selectedTab === 'all' && renderAllRecipesSection()}
          </View>

          {/* Loading Overlay */}
          {isLoading && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#2196F3" />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.85,
    paddingBottom: Platform.OS === 'ios' ? 34 : 0,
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
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#2196F3',
  },
  tabButtonText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    fontWeight: '600',
  },
  activeTabButtonText: {
    color: '#2196F3',
  },
  content: {
    flex: 1,
    minHeight: 300,
  },
  sectionContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  quickAddGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  quickAddButton: {
    width: (screenWidth - 52) / 3,
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    margin: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  quickAddText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  recipeList: {
    padding: 20,
  },
  recipeCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  recipeImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  placeholderImage: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeContent: {
    flex: 1,
  },
  recipeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  recipeInfo: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  recipeInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recipeInfoText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  favoriteIcon: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});