import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { router } from '@/utils/navigation';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Types for the preview data
interface MealPreview {
  day: number;
  dayName: string;
  meals: {
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    recipeName: string;
    prepTime: number;
    calories: number;
    cost: number;
    cuisine?: string;
  }[];
}

interface MealPlanPreviewData {
  id: string;
  name: string;
  duration: number;
  totalMeals: number;
  estimatedCost: number;
  avgPrepTime: number;
  nutrition: {
    totalCalories: number;
    avgCaloriesPerDay: number;
    proteinPercent: number;
    carbsPercent: number;
    fatPercent: number;
  };
  cuisineVariety: {
    name: string;
    count: number;
    percentage: number;
  }[];
  prepTimeDistribution: {
    quick: number; // < 30 min
    medium: number; // 30-60 min
    long: number; // > 60 min
  };
  meals: MealPreview[];
}

type RouteParams = {
  params: {
    previewData: MealPlanPreviewData;
  };
};

const MealPlanPreviewScreen: React.FC = () => {
  const route = useRoute<RouteProp<RouteParams, 'params'>>();
  const previewData = route.params?.previewData;

  const [selectedDay, setSelectedDay] = useState(1);

  if (!previewData) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={64} color="#FF6B6B" />
        <Text style={styles.errorText}>No preview data available</Text>
        <TouchableOpacity
          style={styles.errorButton}
          onPress={() => router.back()}
        >
          <Text style={styles.errorButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleAcceptPlan = () => {
    Alert.alert(
      'Create Meal Plan',
      'This will add the meal plan to your calendar. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: () => {
            // TODO: Dispatch action to create meal plan
            Alert.alert('Success', 'Meal plan created successfully!', [
              {
                text: 'OK',
                onPress: () => router.push('/meal-planner'),
              },
            ]);
          },
        },
      ]
    );
  };

  const handleRegenerate = () => {
    Alert.alert(
      'Regenerate Plan',
      'This will create a new meal plan with the same preferences. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Regenerate',
          onPress: () => {
            router.back();
            // TODO: Trigger regeneration in the generate screen
          },
        },
      ]
    );
  };

  const handleCustomize = () => {
    // TODO: Navigate to meal swap/customization screen
    Alert.alert('Customize', 'Customization feature coming soon!');
  };

  const selectedDayData = previewData.meals.find(m => m.day === selectedDay);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header Summary */}
        <View style={styles.header}>
          <Text style={styles.planName}>{previewData.name}</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Ionicons name="calendar" size={20} color="#2196F3" />
              <Text style={styles.summaryValue}>{previewData.duration} days</Text>
            </View>
            <View style={styles.summaryItem}>
              <Ionicons name="restaurant" size={20} color="#4CAF50" />
              <Text style={styles.summaryValue}>{previewData.totalMeals} meals</Text>
            </View>
            <View style={styles.summaryItem}>
              <Ionicons name="cash" size={20} color="#FF9800" />
              <Text style={styles.summaryValue}>${previewData.estimatedCost}</Text>
            </View>
          </View>
        </View>

        {/* Mini Calendar */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Weekly Overview</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.calendarScroll}
          >
            {previewData.meals.map((dayData) => (
              <TouchableOpacity
                key={dayData.day}
                style={[
                  styles.dayCard,
                  selectedDay === dayData.day && styles.dayCardSelected,
                ]}
                onPress={() => setSelectedDay(dayData.day)}
              >
                <Text
                  style={[
                    styles.dayName,
                    selectedDay === dayData.day && styles.dayNameSelected,
                  ]}
                >
                  {dayData.dayName}
                </Text>
                <Text
                  style={[
                    styles.mealCount,
                    selectedDay === dayData.day && styles.mealCountSelected,
                  ]}
                >
                  {dayData.meals.length} meals
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Selected Day Meals */}
        {selectedDayData && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {selectedDayData.dayName} Meals
            </Text>
            {selectedDayData.meals.map((meal, index) => (
              <View key={index} style={styles.mealCard}>
                <View style={styles.mealHeader}>
                  <View style={styles.mealTypeContainer}>
                    <Ionicons
                      name={
                        meal.mealType === 'breakfast'
                          ? 'sunny'
                          : meal.mealType === 'lunch'
                          ? 'partly-sunny'
                          : meal.mealType === 'dinner'
                          ? 'moon'
                          : 'cafe'
                      }
                      size={20}
                      color="#666"
                    />
                    <Text style={styles.mealType}>
                      {meal.mealType.charAt(0).toUpperCase() +
                        meal.mealType.slice(1)}
                    </Text>
                  </View>
                  {meal.cuisine && (
                    <Text style={styles.cuisineTag}>{meal.cuisine}</Text>
                  )}
                </View>
                <Text style={styles.recipeName}>{meal.recipeName}</Text>
                <View style={styles.mealDetails}>
                  <View style={styles.detailItem}>
                    <Ionicons name="time" size={14} color="#666" />
                    <Text style={styles.detailText}>{meal.prepTime} min</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Ionicons name="flame" size={14} color="#666" />
                    <Text style={styles.detailText}>{meal.calories} cal</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Ionicons name="cash-outline" size={14} color="#666" />
                    <Text style={styles.detailText}>${meal.cost.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Nutrition Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nutrition Summary</Text>
          <View style={styles.nutritionCard}>
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>Total Calories</Text>
              <Text style={styles.nutritionValue}>
                {previewData.nutrition.totalCalories.toLocaleString()}
              </Text>
            </View>
            <View style={styles.nutritionRow}>
              <Text style={styles.nutritionLabel}>Avg. Calories/Day</Text>
              <Text style={styles.nutritionValue}>
                {previewData.nutrition.avgCaloriesPerDay}
              </Text>
            </View>
            <View style={styles.macroContainer}>
              <View style={styles.macroItem}>
                <View
                  style={[styles.macroBar, { width: `${previewData.nutrition.proteinPercent}%`, backgroundColor: '#2196F3' }]}
                />
                <Text style={styles.macroLabel}>
                  Protein {previewData.nutrition.proteinPercent}%
                </Text>
              </View>
              <View style={styles.macroItem}>
                <View
                  style={[styles.macroBar, { width: `${previewData.nutrition.carbsPercent}%`, backgroundColor: '#4CAF50' }]}
                />
                <Text style={styles.macroLabel}>
                  Carbs {previewData.nutrition.carbsPercent}%
                </Text>
              </View>
              <View style={styles.macroItem}>
                <View
                  style={[styles.macroBar, { width: `${previewData.nutrition.fatPercent}%`, backgroundColor: '#FF9800' }]}
                />
                <Text style={styles.macroLabel}>
                  Fat {previewData.nutrition.fatPercent}%
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Cuisine Variety */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cuisine Variety</Text>
          <View style={styles.cuisineContainer}>
            {previewData.cuisineVariety.map((cuisine, index) => (
              <View key={index} style={styles.cuisineItem}>
                <View style={styles.cuisineInfo}>
                  <Text style={styles.cuisineName}>{cuisine.name}</Text>
                  <Text style={styles.cuisineCount}>{cuisine.count} meals</Text>
                </View>
                <View style={styles.cuisineBarContainer}>
                  <View
                    style={[
                      styles.cuisineBar,
                      { width: `${cuisine.percentage}%` },
                    ]}
                  />
                </View>
                <Text style={styles.cuisinePercentage}>
                  {cuisine.percentage}%
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Prep Time Distribution */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prep Time Distribution</Text>
          <View style={styles.prepTimeCard}>
            <View style={styles.prepTimeItem}>
              <View style={styles.prepTimeHeader}>
                <Ionicons name="flash" size={20} color="#4CAF50" />
                <Text style={styles.prepTimeLabel}>Quick (&lt; 30 min)</Text>
              </View>
              <Text style={styles.prepTimeValue}>
                {previewData.prepTimeDistribution.quick} meals
              </Text>
            </View>
            <View style={styles.prepTimeItem}>
              <View style={styles.prepTimeHeader}>
                <Ionicons name="time" size={20} color="#FF9800" />
                <Text style={styles.prepTimeLabel}>Medium (30-60 min)</Text>
              </View>
              <Text style={styles.prepTimeValue}>
                {previewData.prepTimeDistribution.medium} meals
              </Text>
            </View>
            <View style={styles.prepTimeItem}>
              <View style={styles.prepTimeHeader}>
                <Ionicons name="hourglass" size={20} color="#F44336" />
                <Text style={styles.prepTimeLabel}>Long (&gt; 60 min)</Text>
              </View>
              <Text style={styles.prepTimeValue}>
                {previewData.prepTimeDistribution.long} meals
              </Text>
            </View>
          </View>
        </View>

        {/* Spacing for action buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleRegenerate}
        >
          <Ionicons name="refresh" size={20} color="#2196F3" />
          <Text style={styles.secondaryButtonText}>Regenerate</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={handleCustomize}
        >
          <Ionicons name="create" size={20} color="#666" />
          <Text style={styles.secondaryButtonText}>Customize</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleAcceptPlan}
        >
          <Ionicons name="checkmark-circle" size={20} color="#FFF" />
          <Text style={styles.primaryButtonText}>Accept & Create</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollView: {
    flex: 1,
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
  header: {
    backgroundColor: '#FFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    gap: 4,
  },
  summaryValue: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#FFF',
    marginTop: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  calendarScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  dayCard: {
    width: 100,
    padding: 12,
    marginRight: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dayCardSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  dayName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  dayNameSelected: {
    color: '#2196F3',
  },
  mealCount: {
    fontSize: 12,
    color: '#999',
  },
  mealCountSelected: {
    color: '#1976D2',
  },
  mealCard: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mealType: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  cuisineTag: {
    fontSize: 11,
    color: '#2196F3',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  recipeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  mealDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
  },
  nutritionCard: {
    backgroundColor: '#F9F9F9',
    padding: 16,
    borderRadius: 8,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  nutritionLabel: {
    fontSize: 14,
    color: '#666',
  },
  nutritionValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  macroContainer: {
    marginTop: 8,
  },
  macroItem: {
    marginBottom: 12,
  },
  macroBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  macroLabel: {
    fontSize: 12,
    color: '#666',
  },
  cuisineContainer: {
    gap: 12,
  },
  cuisineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cuisineInfo: {
    width: 100,
  },
  cuisineName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  cuisineCount: {
    fontSize: 11,
    color: '#999',
  },
  cuisineBarContainer: {
    flex: 1,
    height: 20,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  cuisineBar: {
    height: '100%',
    backgroundColor: '#2196F3',
  },
  cuisinePercentage: {
    fontSize: 12,
    color: '#666',
    width: 40,
    textAlign: 'right',
  },
  prepTimeCard: {
    backgroundColor: '#F9F9F9',
    padding: 16,
    borderRadius: 8,
    gap: 16,
  },
  prepTimeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prepTimeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  prepTimeLabel: {
    fontSize: 14,
    color: '#666',
  },
  prepTimeValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    gap: 8,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#2196F3',
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default MealPlanPreviewScreen;
