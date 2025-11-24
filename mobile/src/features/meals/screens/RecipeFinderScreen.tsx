import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../../store';
import {
  fetchRecipes,
  searchRecipes,
  toggleRecipeFavorite,
  setSearchQuery,
  setRecipeFilters,
  clearRecipeFilters,
} from '../store/mealsSlice';
import { Recipe, RecipeFilters } from '../types/meals';
import { AddToMealPlanModal } from '../components/AddToMealPlanModal';
import * as Haptics from 'expo-haptics';

interface RecipeFinderScreenProps {
  onNavigate: (screen: string, params?: any) => void;
}

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  onToggleFavorite: () => void;
  onAddToMealPlan: () => void;
  onLongPress: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  onPress,
  onToggleFavorite,
  onAddToMealPlan,
  onLongPress,
}) => {
  const [showAdded, setShowAdded] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return '#4CAF50';
      case 'medium':
        return '#FF9800';
      case 'hard':
        return '#F44336';
      default:
        return '#666';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'breakfast':
        return 'sunny';
      case 'lunch':
        return 'restaurant';
      case 'dinner':
        return 'moon';
      case 'snack':
        return 'fast-food';
      case 'dessert':
        return 'ice-cream';
      default:
        return 'restaurant';
    }
  };

  const handleAddToMealPlan = () => {
    onAddToMealPlan();
    setShowAdded(true);
    setTimeout(() => setShowAdded(false), 2000);
  };

  const totalTime = recipe.prepTime + recipe.cookTime;

  return (
    <TouchableOpacity
      style={styles.recipeCard}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
    >
      {recipe.imageUrl ? (
        <Image source={{ uri: recipe.imageUrl }} style={styles.recipeImage} />
      ) : (
        <View style={styles.placeholderImage}>
          <Ionicons name="image" size={32} color="#ccc" />
        </View>
      )}
      
      <View style={styles.recipeContent}>
        <View style={styles.recipeHeader}>
          <Text style={styles.recipeTitle} numberOfLines={2}>
            {recipe.title}
          </Text>
          <TouchableOpacity
            style={styles.favoriteButton}
            onPress={onToggleFavorite}
          >
            <Ionicons
              name={recipe.isFavorite ? 'heart' : 'heart-outline'}
              size={20}
              color={recipe.isFavorite ? '#F44336' : '#666'}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.recipeDescription} numberOfLines={2}>
          {recipe.description}
        </Text>

        <View style={styles.recipeMetadata}>
          <View style={styles.metadataItem}>
            <Ionicons name="time" size={14} color="#666" />
            <Text style={styles.metadataText}>{totalTime} min</Text>
          </View>
          
          <View style={styles.metadataItem}>
            <Ionicons name="people" size={14} color="#666" />
            <Text style={styles.metadataText}>{recipe.servings} servings</Text>
          </View>
          
          <View style={styles.metadataItem}>
            <View
              style={[
                styles.difficultyDot,
                { backgroundColor: getDifficultyColor(recipe.difficulty) },
              ]}
            />
            <Text style={styles.metadataText}>
              {recipe.difficulty.charAt(0).toUpperCase() + recipe.difficulty.slice(1)}
            </Text>
          </View>
        </View>

        <View style={styles.recipeFooter}>
          <View style={styles.categoryContainer}>
            <Ionicons
              name={getCategoryIcon(recipe.category) as any}
              size={14}
              color="#666"
            />
            <Text style={styles.categoryText}>
              {recipe.category.charAt(0).toUpperCase() + recipe.category.slice(1)}
            </Text>
          </View>
          
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color="#FFD700" />
            <Text style={styles.ratingText}>
              {recipe.rating.toFixed(1)} ({recipe.reviewCount})
            </Text>
          </View>
        </View>

        {recipe.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {recipe.tags.slice(0, 3).map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {recipe.tags.length > 3 && (
              <Text style={styles.moreTagsText}>+{recipe.tags.length - 3}</Text>
            )}
          </View>
        )}
      </View>

      {/* Quick Add Button */}
      <TouchableOpacity
        style={styles.quickAddButton}
        onPress={handleAddToMealPlan}
      >
        <Ionicons name="add-circle" size={28} color="#4CAF50" />
      </TouchableOpacity>

      {/* Added Feedback */}
      {showAdded && (
        <View style={styles.addedOverlay}>
          <Ionicons name="checkmark-circle" size={32} color="#fff" />
          <Text style={styles.addedText}>Added!</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export const RecipeFinderScreen: React.FC<RecipeFinderScreenProps> = ({
  onNavigate,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [showMealPlanModal, setShowMealPlanModal] = useState(false);

  const {
    recipes,
    loading,
    searchQuery,
    recipeFilters,
  } = useSelector((state: RootState) => state.meals);

  useEffect(() => {
    if (searchQuery) {
      handleSearch();
    } else {
      loadRecipes();
    }
  }, [recipeFilters]);

  const loadRecipes = async () => {
    try {
      await dispatch(fetchRecipes(recipeFilters));
    } catch (error) {
      console.error('Error loading recipes:', error);
    }
  };

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      try {
        await dispatch(searchRecipes({ query: searchQuery, filters: recipeFilters }));
      } catch (error) {
        console.error('Error searching recipes:', error);
      }
    } else {
      loadRecipes();
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    if (searchQuery) {
      await handleSearch();
    } else {
      await loadRecipes();
    }
    setRefreshing(false);
  };

  const handleSearchChange = (text: string) => {
    dispatch(setSearchQuery(text));
  };

  const handleSearchSubmit = () => {
    handleSearch();
  };

  const handleToggleFavorite = async (recipe: Recipe) => {
    try {
      await dispatch(toggleRecipeFavorite(recipe.id));
    } catch (error) {
      console.error('Error toggling recipe favorite:', error);
    }
  };

  const handleRecipePress = (recipe: Recipe) => {
    onNavigate('RecipeDetail', { recipeId: recipe.id });
  };

  const handleFilterPress = () => {
    setShowFilters(!showFilters);
  };

  const handleClearFilters = () => {
    dispatch(clearRecipeFilters());
    dispatch(setSearchQuery(''));
  };

  const handleAddToMealPlan = (recipe: Recipe) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedRecipe(recipe);
    setShowMealPlanModal(true);
  };

  const handleLongPress = (recipe: Recipe) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setSelectedRecipe(recipe);
    setShowMealPlanModal(true);
  };

  const hasActiveFilters = Object.keys(recipeFilters).length > 0 || searchQuery.length > 0;

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchHeader}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search recipes..."
            value={searchQuery}
            onChangeText={handleSearchChange}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => dispatch(setSearchQuery(''))}
            >
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity
          style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
          onPress={handleFilterPress}
        >
          <Ionicons
            name="options"
            size={20}
            color={hasActiveFilters ? '#fff' : '#666'}
          />
        </TouchableOpacity>
      </View>

      {/* Active Filters */}
      {hasActiveFilters && (
        <View style={styles.activeFiltersContainer}>
          <Text style={styles.activeFiltersText}>Active filters:</Text>
          <TouchableOpacity
            style={styles.clearFiltersButton}
            onPress={handleClearFilters}
          >
            <Text style={styles.clearFiltersText}>Clear all</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Quick Filter Chips */}
      <View style={styles.quickFilters}>
        {['breakfast', 'lunch', 'dinner', 'easy', 'vegetarian'].map((filter) => (
          <TouchableOpacity
            key={filter}
            style={styles.quickFilterChip}
            onPress={() => {
              // Handle quick filter selection
              const newFilters = { ...recipeFilters };
              if (filter === 'easy') {
                newFilters.difficulty = ['easy'];
              } else if (['breakfast', 'lunch', 'dinner'].includes(filter)) {
                newFilters.category = [filter];
              } else {
                newFilters.tags = [filter];
              }
              dispatch(setRecipeFilters(newFilters));
            }}
          >
            <Text style={styles.quickFilterText}>
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recipes List */}
      <FlatList
        data={recipes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            onPress={() => handleRecipePress(item)}
            onToggleFavorite={() => handleToggleFavorite(item)}
            onAddToMealPlan={() => handleAddToMealPlan(item)}
            onLongPress={() => handleLongPress(item)}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#2196F3']}
            tintColor="#2196F3"
          />
        }
        contentContainerStyle={styles.listContainer}
        numColumns={2}
        columnWrapperStyle={recipes.length > 0 ? styles.row : undefined}
        key="recipe-grid"
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Ionicons name="restaurant" size={64} color="#E0E0E0" />
              <Text style={styles.emptyText}>
                {searchQuery ? 'No recipes found' : 'No recipes available'}
              </Text>
              <Text style={styles.emptySubtext}>
                {searchQuery
                  ? 'Try adjusting your search or filters'
                  : 'Add recipes to start building your collection'
                }
              </Text>
              {!searchQuery && (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => onNavigate('AddRecipe')}
                >
                  <Text style={styles.addButtonText}>Add Recipe</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => onNavigate('AddRecipe')}
      >
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Add to Meal Plan Modal */}
      {selectedRecipe && (
        <AddToMealPlanModal
          visible={showMealPlanModal}
          recipe={selectedRecipe}
          onClose={() => {
            setShowMealPlanModal(false);
            setSelectedRecipe(null);
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
    color: '#333',
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
  },
  activeFiltersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  activeFiltersText: {
    fontSize: 14,
    color: '#1976d2',
  },
  clearFiltersButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearFiltersText: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '500',
  },
  quickFilters: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickFilterChip: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  quickFilterText: {
    fontSize: 12,
    color: '#666',
  },
  listContainer: {
    padding: 8,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  recipeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: '48%',
  },
  recipeImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  placeholderImage: {
    width: '100%',
    height: 120,
    backgroundColor: '#f0f0f0',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeContent: {
    padding: 12,
  },
  recipeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 8,
  },
  favoriteButton: {
    padding: 2,
  },
  recipeDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  recipeMetadata: {
    marginBottom: 8,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metadataText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  recipeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
  },
  tag: {
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 10,
    color: '#1976d2',
  },
  moreTagsText: {
    fontSize: 10,
    color: '#999',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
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
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  quickAddButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    padding: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  addedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addedText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
});
export default RecipeFinderScreen;
