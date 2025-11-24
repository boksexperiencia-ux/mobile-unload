import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Ionicons } from '@expo/vector-icons';
import { logger } from '@/utils/logger';
import { createMealPlan } from '@/features/meals/store/mealsSlice';
import { DatePicker } from '@/components/ui/DatePicker';

export default function CreateMealPlanRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams();
  const recipeId = params.recipeId as string | undefined;

  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  );
  const [dateError, setDateError] = useState('');

  const handleCancel = () => {
    router.back();
  };

  const handleStartDateChange = (date: Date) => {
    setStartDate(date);
    setDateError('');

    // Auto-adjust end date if it's before the new start date
    if (endDate <= date) {
      const newEndDate = new Date(date);
      newEndDate.setDate(newEndDate.getDate() + 7);
      setEndDate(newEndDate);
    }
  };

  const handleEndDateChange = (date: Date) => {
    if (date <= startDate) {
      setDateError('End date must be after start date');
    } else {
      setDateError('');
      setEndDate(date);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title for your meal plan');
      return;
    }

    if (endDate <= startDate) {
      setDateError('End date must be after start date');
      return;
    }

    try {
      logger.info('Creating meal plan:', { title, startDate, endDate, familyId, recipeId });

      // Create the meal plan
      const result = await dispatch(createMealPlan({
        familyId,
        title,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        meals: recipeId ? [{
          date: startDate.toISOString(),
          mealType: 'dinner',
          recipeId: recipeId,
          servings: 4,
          isCompleted: false,
        }] : [],
      })).unwrap();

      logger.info('Meal plan created successfully:', { mealPlanId: result.id });

      Alert.alert(
        'Success',
        `"${title}" has been created! You can now add meals to your plan.`,
        [
          {
            text: 'View Plan',
            onPress: () => {
              router.push({
                pathname: '/meal-plan-detail' as any,
                params: { mealPlanId: result.id },
              } as any);
            },
          },
          {
            text: 'Back to Planner',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      logger.error('Error creating meal plan:', error);
      Alert.alert(
        'Error',
        'Failed to create meal plan. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Create Meal Plan',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={handleCancel} style={{ marginLeft: 16 }}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          ),
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container}>
          <ScrollView style={styles.scrollView}>
            <View style={styles.form}>
              {recipeId && (
                <View style={styles.infoBox}>
                  <Ionicons name="information-circle" size={20} color="#2196F3" />
                  <Text style={styles.infoText}>
                    A recipe has been selected for this meal plan
                  </Text>
                </View>
              )}

              <View style={styles.formGroup}>
                <Text style={styles.label}>Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Weekly Meal Plan"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              <DatePicker
                label="Start Date *"
                value={startDate}
                onChange={handleStartDateChange}
                testID="start-date-picker"
              />

              <DatePicker
                label="End Date *"
                value={endDate}
                onChange={handleEndDateChange}
                minimumDate={startDate}
                error={dateError}
                testID="end-date-picker"
              />

              <View style={styles.placeholder}>
                <Ionicons name="construct" size={48} color="#ccc" />
                <Text style={styles.placeholderTitle}>Feature Under Development</Text>
                <Text style={styles.placeholderText}>
                  The full meal plan creation experience with calendar selection, meal scheduling,
                  and automatic grocery list generation is coming soon!
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
              <Text style={styles.createButtonText}>Create Plan</Text>
            </TouchableOpacity>
          </View>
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
  form: {
    padding: 20,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  infoText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: '#1976d2',
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingLeft: 12,
  },
  dateInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  helpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  placeholder: {
    alignItems: 'center',
    padding: 32,
    marginTop: 24,
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  placeholderText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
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
  createButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
