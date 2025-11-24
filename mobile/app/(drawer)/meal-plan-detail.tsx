import React from 'react';
import { SafeAreaView, View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppSelector } from '@/store/hooks';
import { Ionicons } from '@expo/vector-icons';
import { logger } from '@/utils/logger';

export default function MealPlanDetailRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mealPlanId = params.mealPlanId as string;

  // Get the meal plan from Redux store
  const mealPlan = useAppSelector((state) =>
    state.meals.mealPlans.find((mp) => mp.id === mealPlanId)
  );

  const handleBack = () => {
    router.back();
  };

  const handleEditMealPlan = () => {
    router.push({
      pathname: '/edit-meal-plan',
      params: { mealPlanId },
    });
  };

  const handleViewGroceryList = () => {
    router.push({
      pathname: '/grocery-list',
      params: { mealPlanId },
    });
  };

  if (!mealPlan) {
    return (
      <>
        <Stack.Screen
          options={{
            title: 'Meal Plan Not Found',
            headerShown: true,
          }}
        />
        <SafeAreaView style={styles.container}>
          <View style={styles.notFoundContainer}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.notFoundText}>Meal plan not found</Text>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </>
    );
  }

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString();
  };

  const completedMeals = mealPlan.meals.filter(meal => meal.isCompleted).length;
  const totalMeals = mealPlan.meals.length;
  const progressPercentage = totalMeals > 0 ? (completedMeals / totalMeals) * 100 : 0;

  return (
    <>
      <Stack.Screen
        options={{
          title: mealPlan.title,
          headerShown: true,
          headerRight: () => (
            <TouchableOpacity onPress={handleEditMealPlan} style={{ marginRight: 16 }}>
              <Ionicons name="pencil" size={24} color="#2196F3" />
            </TouchableOpacity>
          ),
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container}>
          <ScrollView style={styles.scrollView}>
            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <Text style={styles.title}>{mealPlan.title}</Text>
                {mealPlan.isActive && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>Active</Text>
                  </View>
                )}
              </View>
              <Text style={styles.dateRange}>
                {formatDate(mealPlan.startDate)} - {formatDate(mealPlan.endDate)}
              </Text>
            </View>

            {/* Progress Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Progress</Text>
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${progressPercentage}%` }]} />
                </View>
                <Text style={styles.progressText}>
                  {completedMeals} of {totalMeals} meals completed ({Math.round(progressPercentage)}%)
                </Text>
              </View>
            </View>

            {/* Meals Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Planned Meals</Text>
              {mealPlan.meals.map((meal, index) => {
                const mealTitle = meal.recipe?.title || meal.customMeal || 'Untitled Meal';
                return (
                  <View key={index} style={styles.mealCard}>
                    <View style={styles.mealHeader}>
                      <View>
                        <Text style={styles.mealTitle}>{mealTitle}</Text>
                        <Text style={styles.mealMeta}>
                          {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)} • {formatDate(meal.date)}
                        </Text>
                      </View>
                      {meal.isCompleted && (
                        <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                      )}
                    </View>
                    {meal.notes && (
                      <Text style={styles.mealNotes}>{meal.notes}</Text>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Shopping List Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Shopping List</Text>
                <TouchableOpacity onPress={handleViewGroceryList}>
                  <Text style={styles.viewAllText}>View All →</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.shoppingListPreview}>
                <Ionicons name="basket" size={20} color="#666" />
                <Text style={styles.shoppingListText}>
                  {mealPlan.shoppingList.length} items
                </Text>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </ScreenErrorBoundary>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  notFoundText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
  },
  backButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 4,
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
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 12,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  mealCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  mealMeta: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  recipeInfo: {
    fontSize: 14,
    color: '#2196F3',
    marginTop: 4,
  },
  mealNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    fontStyle: 'italic',
  },
  shoppingListPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  shoppingListText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
});
