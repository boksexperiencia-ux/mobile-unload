import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { router } from '@/utils/navigation';
import { Ionicons } from '@expo/vector-icons';

// Types
interface Meal {
  id: string;
  recipeName: string;
  recipeId?: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  prepTime: number;
  calories: number;
  cost: number;
  servings: number;
  cuisine?: string;
  tags?: string[];
  ingredients?: string[];
  dietaryInfo?: {
    vegetarian?: boolean;
    vegan?: boolean;
    glutenFree?: boolean;
    dairyFree?: boolean;
  };
}

interface MealAlternative extends Meal {
  matchScore: number; // 0-100, how well it matches the original
  reason: string; // Why this is suggested
}

type RouteParams = {
  params: {
    currentMeal: Meal;
    mealPlanId: string;
    date: string;
  };
};

const MealSwapScreen: React.FC = () => {
  const route = useRoute<RouteProp<RouteParams, 'params'>>();
  const { currentMeal, mealPlanId, date } = route.params || {};

  const [alternatives, setAlternatives] = useState<MealAlternative[]>([]);
  const [filteredAlternatives, setFilteredAlternatives] = useState<MealAlternative[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'match' | 'time' | 'cost' | 'calories'>('match');

  // Mock alternatives - in real app, this would come from API
  const mockAlternatives: MealAlternative[] = [
    {
      id: 'alt-1',
      recipeName: 'Quick Veggie Stir Fry',
      mealType: currentMeal?.mealType || 'dinner',
      prepTime: 25,
      calories: 420,
      cost: 12,
      servings: 4,
      cuisine: 'Asian',
      tags: ['quick', 'healthy', 'vegetarian'],
      matchScore: 95,
      reason: 'Similar prep time and healthy profile',
      dietaryInfo: { vegetarian: true },
    },
    {
      id: 'alt-2',
      recipeName: 'Grilled Chicken Caesar Salad',
      mealType: currentMeal?.mealType || 'dinner',
      prepTime: 20,
      calories: 380,
      cost: 15,
      servings: 4,
      cuisine: 'American',
      tags: ['quick', 'protein-rich'],
      matchScore: 88,
      reason: 'Lower prep time, similar cost',
    },
    {
      id: 'alt-3',
      recipeName: 'Pasta Primavera',
      mealType: currentMeal?.mealType || 'dinner',
      prepTime: 30,
      calories: 450,
      cost: 10,
      servings: 4,
      cuisine: 'Italian',
      tags: ['family-friendly', 'vegetarian'],
      matchScore: 82,
      reason: 'Budget-friendly option',
      dietaryInfo: { vegetarian: true },
    },
    {
      id: 'alt-4',
      recipeName: 'Teriyaki Salmon Bowl',
      mealType: currentMeal?.mealType || 'dinner',
      prepTime: 35,
      calories: 520,
      cost: 18,
      servings: 4,
      cuisine: 'Japanese',
      tags: ['healthy', 'omega-3'],
      matchScore: 78,
      reason: 'High nutritional value',
    },
    {
      id: 'alt-5',
      recipeName: 'Black Bean Tacos',
      mealType: currentMeal?.mealType || 'dinner',
      prepTime: 15,
      calories: 380,
      cost: 8,
      servings: 4,
      cuisine: 'Mexican',
      tags: ['quick', 'budget-friendly', 'vegetarian'],
      matchScore: 85,
      reason: 'Quick and budget-friendly',
      dietaryInfo: { vegetarian: true, glutenFree: true },
    },
  ];

  useEffect(() => {
    // Simulate API call
    const fetchAlternatives = async () => {
      setLoading(true);
      // In real app: await dispatch(fetchMealAlternatives(currentMeal))
      setTimeout(() => {
        setAlternatives(mockAlternatives);
        setFilteredAlternatives(mockAlternatives);
        setLoading(false);
      }, 1000);
    };

    if (currentMeal) {
      fetchAlternatives();
    }
  }, [currentMeal]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [searchQuery, selectedFilters, sortBy, alternatives]);

  const applyFiltersAndSort = () => {
    let filtered = [...alternatives];

    // Apply search
    if (searchQuery) {
      filtered = filtered.filter(alt =>
        alt.recipeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alt.cuisine?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alt.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply dietary filters
    if (selectedFilters.includes('vegetarian')) {
      filtered = filtered.filter(alt => alt.dietaryInfo?.vegetarian);
    }
    if (selectedFilters.includes('vegan')) {
      filtered = filtered.filter(alt => alt.dietaryInfo?.vegan);
    }
    if (selectedFilters.includes('glutenFree')) {
      filtered = filtered.filter(alt => alt.dietaryInfo?.glutenFree);
    }
    if (selectedFilters.includes('quick')) {
      filtered = filtered.filter(alt => alt.prepTime <= 30);
    }
    if (selectedFilters.includes('budget')) {
      filtered = filtered.filter(alt => alt.cost <= 12);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'match':
          return b.matchScore - a.matchScore;
        case 'time':
          return a.prepTime - b.prepTime;
        case 'cost':
          return a.cost - b.cost;
        case 'calories':
          return a.calories - b.calories;
        default:
          return 0;
      }
    });

    setFilteredAlternatives(filtered);
  };

  const toggleFilter = (filter: string) => {
    setSelectedFilters(prev =>
      prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
    );
  };

  const handleSwap = (alternative: MealAlternative) => {
    Alert.alert(
      'Confirm Swap',
      `Replace "${currentMeal.recipeName}" with "${alternative.recipeName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Swap',
          onPress: () => {
            // TODO: Dispatch action to update meal plan
            console.log({
              message: 'Meal swapped',
              data: {
                mealPlanId,
                date,
                oldMeal: currentMeal,
                newMeal: alternative,
              },
            });

            Alert.alert('Success', 'Meal swapped successfully!', [
              { text: 'OK', onPress: () => router.back() },
            ]);
          },
        },
      ]
    );
  };

  if (!currentMeal) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color="#FF6B6B" />
        <Text style={styles.errorText}>No meal data available</Text>
        <TouchableOpacity style={styles.errorButton} onPress={() => router.back()}>
          <Text style={styles.errorButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const filterOptions = [
    { id: 'vegetarian', label: 'Vegetarian', icon: 'leaf' },
    { id: 'vegan', label: 'Vegan', icon: 'leaf-outline' },
    { id: 'glutenFree', label: 'Gluten-Free', icon: 'nutrition' },
    { id: 'quick', label: 'Quick (<30 min)', icon: 'flash' },
    { id: 'budget', label: 'Budget (<$12)', icon: 'cash' },
  ];

  const sortOptions = [
    { id: 'match', label: 'Best Match' },
    { id: 'time', label: 'Prep Time' },
    { id: 'cost', label: 'Cost' },
    { id: 'calories', label: 'Calories' },
  ];

  return (
    <View style={styles.container}>
      {/* Current Meal Header */}
      <View style={styles.currentMealContainer}>
        <Text style={styles.sectionLabel}>Current Meal</Text>
        <View style={styles.currentMealCard}>
          <View style={styles.mealHeader}>
            <Text style={styles.mealName}>{currentMeal.recipeName}</Text>
            <View style={styles.mealTypeTag}>
              <Ionicons
                name={
                  currentMeal.mealType === 'breakfast'
                    ? 'sunny'
                    : currentMeal.mealType === 'lunch'
                    ? 'partly-sunny'
                    : currentMeal.mealType === 'dinner'
                    ? 'moon'
                    : 'cafe'
                }
                size={14}
                color="#666"
              />
              <Text style={styles.mealTypeText}>
                {currentMeal.mealType.charAt(0).toUpperCase() + currentMeal.mealType.slice(1)}
              </Text>
            </View>
          </View>
          <View style={styles.mealStats}>
            <View style={styles.statItem}>
              <Ionicons name="time" size={16} color="#666" />
              <Text style={styles.statText}>{currentMeal.prepTime} min</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="flame" size={16} color="#666" />
              <Text style={styles.statText}>{currentMeal.calories} cal</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="cash" size={16} color="#666" />
              <Text style={styles.statText}>${currentMeal.cost}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search alternatives..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
        >
          {filterOptions.map((filter) => (
            <TouchableOpacity
              key={filter.id}
              style={[
                styles.filterChip,
                selectedFilters.includes(filter.id) && styles.filterChipActive,
              ]}
              onPress={() => toggleFilter(filter.id)}
            >
              <Ionicons
                name={filter.icon as any}
                size={14}
                color={selectedFilters.includes(filter.id) ? '#FFF' : '#666'}
              />
              <Text
                style={[
                  styles.filterText,
                  selectedFilters.includes(filter.id) && styles.filterTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.sortScroll}
        >
          <Text style={styles.sortLabel}>Sort by:</Text>
          {sortOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.sortChip,
                sortBy === option.id && styles.sortChipActive,
              ]}
              onPress={() => setSortBy(option.id as any)}
            >
              <Text
                style={[
                  styles.sortText,
                  sortBy === option.id && styles.sortTextActive,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Alternatives List */}
      <ScrollView style={styles.alternativesList}>
        <Text style={styles.sectionLabel}>
          Suggested Alternatives ({filteredAlternatives.length})
        </Text>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2196F3" />
            <Text style={styles.loadingText}>Finding alternatives...</Text>
          </View>
        ) : filteredAlternatives.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={48} color="#CCC" />
            <Text style={styles.emptyText}>No alternatives found</Text>
            <Text style={styles.emptyHint}>Try adjusting your filters</Text>
          </View>
        ) : (
          filteredAlternatives.map((alt) => (
            <View key={alt.id} style={styles.alternativeCard}>
              <View style={styles.alternativeHeader}>
                <View style={styles.alternativeInfo}>
                  <Text style={styles.alternativeName}>{alt.recipeName}</Text>
                  {alt.cuisine && (
                    <Text style={styles.cuisineText}>{alt.cuisine}</Text>
                  )}
                </View>
                <View style={styles.matchBadge}>
                  <Text style={styles.matchText}>{alt.matchScore}%</Text>
                  <Text style={styles.matchLabel}>match</Text>
                </View>
              </View>

              <Text style={styles.reasonText}>{alt.reason}</Text>

              <View style={styles.alternativeStats}>
                <View style={styles.statItem}>
                  <Ionicons name="time" size={14} color="#666" />
                  <Text style={styles.statSmallText}>{alt.prepTime} min</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="flame" size={14} color="#666" />
                  <Text style={styles.statSmallText}>{alt.calories} cal</Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="cash" size={14} color="#666" />
                  <Text style={styles.statSmallText}>${alt.cost}</Text>
                </View>
              </View>

              {alt.tags && alt.tags.length > 0 && (
                <View style={styles.tagsContainer}>
                  {alt.tags.slice(0, 3).map((tag, index) => (
                    <Text key={index} style={styles.tag}>
                      {tag}
                    </Text>
                  ))}
                </View>
              )}

              <View style={styles.alternativeActions}>
                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => {
                    // TODO: Navigate to recipe detail
                    Alert.alert('View Details', 'Recipe details coming soon!');
                  }}
                >
                  <Ionicons name="eye" size={16} color="#2196F3" />
                  <Text style={styles.viewButtonText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.swapButton}
                  onPress={() => handleSwap(alt)}
                >
                  <Ionicons name="swap-horizontal" size={16} color="#FFF" />
                  <Text style={styles.swapButtonText}>Swap</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    marginBottom: 24,
  },
  errorButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  errorButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  currentMealContainer: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  currentMealCard: {
    backgroundColor: '#FFF5E6',
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FF9800',
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mealName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  mealTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  mealTypeText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  mealStats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    color: '#666',
  },
  statSmallText: {
    fontSize: 12,
    color: '#666',
  },
  searchContainer: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  filtersScroll: {
    marginBottom: 12,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterChipActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#FFF',
  },
  sortScroll: {
    flexDirection: 'row',
  },
  sortLabel: {
    fontSize: 12,
    color: '#999',
    marginRight: 8,
    paddingVertical: 6,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  sortChipActive: {
    backgroundColor: '#E3F2FD',
  },
  sortText: {
    fontSize: 12,
    color: '#666',
  },
  sortTextActive: {
    color: '#2196F3',
    fontWeight: '600',
  },
  alternativesList: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    padding: 48,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
  emptyContainer: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    marginBottom: 4,
  },
  emptyHint: {
    fontSize: 12,
    color: '#CCC',
  },
  alternativeCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  alternativeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  alternativeInfo: {
    flex: 1,
  },
  alternativeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  cuisineText: {
    fontSize: 12,
    color: '#2196F3',
  },
  matchBadge: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  matchText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2196F3',
  },
  matchLabel: {
    fontSize: 9,
    color: '#1976D2',
    textTransform: 'uppercase',
  },
  reasonText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 12,
  },
  alternativeStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tag: {
    fontSize: 10,
    color: '#666',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  alternativeActions: {
    flexDirection: 'row',
    gap: 8,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  swapButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#2196F3',
  },
  swapButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default MealSwapScreen;
