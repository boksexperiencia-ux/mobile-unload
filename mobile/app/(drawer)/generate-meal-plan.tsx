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
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { Ionicons } from '@expo/vector-icons';
import { logger } from '@/utils/logger';
import { generateMealPlan } from '@/features/meals/store/mealsSlice';
import { DatePicker } from '@/components/ui/DatePicker';

export default function GenerateMealPlanRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const familyId = useAppSelector((state) => state.auth?.user?.familyId || 'family-001');

  const [title, setTitle] = useState('AI Generated Meal Plan');
  const [startDate, setStartDate] = useState(new Date());
  const [duration, setDuration] = useState('7'); // days
  const [generating, setGenerating] = useState(false);

  // Advanced Options State
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [budgetPerDay, setBudgetPerDay] = useState(20);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [maxPrepTime, setMaxPrepTime] = useState(45);
  const [leftoverPref, setLeftoverPref] = useState<'minimize' | 'balance' | 'maximize'>('balance');
  const [varietyLevel, setVarietyLevel] = useState(50); // 0-100 scale

  const handleCancel = () => {
    router.back();
  };

  const handleToggleCuisine = (cuisine: string) => {
    setSelectedCuisines(prev =>
      prev.includes(cuisine)
        ? prev.filter(c => c !== cuisine)
        : [...prev, cuisine]
    );
  };

  const handleResetAdvanced = () => {
    setBudgetPerDay(20);
    setSelectedCuisines([]);
    setSkillLevel('intermediate');
    setMaxPrepTime(45);
    setLeftoverPref('balance');
    setVarietyLevel(50);
  };

  const handleGenerate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title for your meal plan');
      return;
    }

    const durationNum = parseInt(duration, 10);
    if (isNaN(durationNum) || durationNum < 1 || durationNum > 30) {
      Alert.alert('Error', 'Duration must be between 1 and 30 days');
      return;
    }

    const start = startDate;
    const end = new Date(start);
    end.setDate(end.getDate() + durationNum);

    try {
      setGenerating(true);
      logger.info('Generating meal plan:', { title, startDate, duration, familyId });

      // Generate the meal plan using AI
      const result = await dispatch(generateMealPlan({
        familyId,
        startDate: start,
        endDate: end,
      })).unwrap();

      // Update the title if user customized it
      if (title !== 'AI Generated Meal Plan') {
        // The generated plan will have a default title, we could update it here if needed
        logger.info('Generated meal plan with custom title:', { title });
      }

      logger.info('Meal plan generated successfully:', { mealPlanId: result.id });

      Alert.alert(
        'Success!',
        `Your ${durationNum}-day meal plan has been generated with ${result.meals.length} meals! Includes breakfast, lunch, and dinner for each day.`,
        [
          {
            text: 'View Plan',
            onPress: () => {
              router.replace({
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
      logger.error('Error generating meal plan:', error);
      Alert.alert(
        'Error',
        'Failed to generate meal plan. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Generate Meal Plan',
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
              {/* Info Banner */}
              <View style={styles.infoBox}>
                <Ionicons name="sparkles" size={24} color="#FF9800" />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoTitle}>AI-Powered Meal Planning</Text>
                  <Text style={styles.infoText}>
                    Our AI will automatically create a complete meal plan with breakfast, lunch, and dinner for each day, plus a shopping list!
                  </Text>
                </View>
              </View>

              {/* Title Input */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Plan Title *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g., Weekly Meal Plan"
                  value={title}
                  onChangeText={setTitle}
                />
              </View>

              {/* Start Date */}
              <DatePicker
                label="Start Date *"
                value={startDate}
                onChange={setStartDate}
                minimumDate={new Date()}
                testID="generate-start-date-picker"
              />

              {/* Duration */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Duration (days) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="7"
                  value={duration}
                  onChangeText={setDuration}
                  keyboardType="number-pad"
                />
                <Text style={styles.helpText}>Choose between 1-30 days</Text>
              </View>

              {/* Quick Duration Presets */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Quick Select</Text>
                <View style={styles.presetButtons}>
                  {[
                    { days: 3, label: '3 Days' },
                    { days: 7, label: '1 Week' },
                    { days: 14, label: '2 Weeks' },
                    { days: 30, label: '1 Month' },
                  ].map((preset) => (
                    <TouchableOpacity
                      key={preset.days}
                      style={[
                        styles.presetButton,
                        duration === preset.days.toString() && styles.presetButtonActive,
                      ]}
                      onPress={() => setDuration(preset.days.toString())}
                    >
                      <Text
                        style={[
                          styles.presetButtonText,
                          duration === preset.days.toString() && styles.presetButtonTextActive,
                        ]}
                      >
                        {preset.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Advanced Options */}
              <View style={styles.advancedContainer}>
                <TouchableOpacity
                  style={styles.advancedHeader}
                  onPress={() => setShowAdvanced(!showAdvanced)}
                >
                  <View style={styles.advancedHeaderLeft}>
                    <Ionicons name="options" size={20} color="#2196F3" />
                    <Text style={styles.advancedTitle}>Advanced Options</Text>
                  </View>
                  <Ionicons
                    name={showAdvanced ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>

                {showAdvanced && (
                  <View style={styles.advancedContent}>
                    {/* Budget Constraint */}
                    <View style={styles.advancedOption}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Budget per Day</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Budget Constraint', 'Set your daily budget to get cost-effective meal suggestions.')}>
                          <Ionicons name="information-circle-outline" size={18} color="#999" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.budgetControl}>
                        <TouchableOpacity
                          style={styles.budgetButton}
                          onPress={() => setBudgetPerDay(Math.max(5, budgetPerDay - 5))}
                        >
                          <Ionicons name="remove" size={20} color="#666" />
                        </TouchableOpacity>
                        <Text style={styles.budgetValue}>${budgetPerDay}</Text>
                        <TouchableOpacity
                          style={styles.budgetButton}
                          onPress={() => setBudgetPerDay(Math.min(100, budgetPerDay + 5))}
                        >
                          <Ionicons name="add" size={20} color="#666" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Cuisine Preferences */}
                    <View style={styles.advancedOption}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Preferred Cuisines</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Cuisine Preferences', 'Select cuisines you enjoy. Leave empty for variety.')}>
                          <Ionicons name="information-circle-outline" size={18} color="#999" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.cuisineChips}>
                        {['Italian', 'Mexican', 'Asian', 'American', 'Mediterranean'].map((cuisine) => (
                          <TouchableOpacity
                            key={cuisine}
                            style={[
                              styles.cuisineChip,
                              selectedCuisines.includes(cuisine) && styles.cuisineChipSelected,
                            ]}
                            onPress={() => handleToggleCuisine(cuisine)}
                          >
                            <Text
                              style={[
                                styles.cuisineChipText,
                                selectedCuisines.includes(cuisine) && styles.cuisineChipTextSelected,
                              ]}
                            >
                              {cuisine}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>

                    {/* Cooking Skill Level */}
                    <View style={styles.advancedOption}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Cooking Skill Level</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Skill Level', 'Choose recipes that match your cooking experience.')}>
                          <Ionicons name="information-circle-outline" size={18} color="#999" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.skillButtons}>
                        {(['beginner', 'intermediate', 'advanced'] as const).map((level) => (
                          <TouchableOpacity
                            key={level}
                            style={[
                              styles.skillButton,
                              skillLevel === level && styles.skillButtonActive,
                            ]}
                            onPress={() => setSkillLevel(level)}
                          >
                            <Text
                              style={[
                                styles.skillButtonText,
                                skillLevel === level && styles.skillButtonTextActive,
                              ]}
                            >
                              {level.charAt(0).toUpperCase() + level.slice(1)}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>

                    {/* Max Prep Time */}
                    <View style={styles.advancedOption}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Max Prep Time ({maxPrepTime} min)</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Prep Time', 'Maximum cooking time per recipe.')}>
                          <Ionicons name="information-circle-outline" size={18} color="#999" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.timeButtons}>
                        {[15, 30, 45, 60, 90, 120].map((time) => (
                          <TouchableOpacity
                            key={time}
                            style={[
                              styles.timeButton,
                              maxPrepTime === time && styles.timeButtonActive,
                            ]}
                            onPress={() => setMaxPrepTime(time)}
                          >
                            <Text
                              style={[
                                styles.timeButtonText,
                                maxPrepTime === time && styles.timeButtonTextActive,
                              ]}
                            >
                              {time}m
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>

                    {/* Leftover Preference */}
                    <View style={styles.advancedOption}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Leftover Strategy</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Leftovers', 'Minimize: Single servings\nBalance: Some meal prep\nMaximize: Batch cooking')}>
                          <Ionicons name="information-circle-outline" size={18} color="#999" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.leftoverButtons}>
                        {(['minimize', 'balance', 'maximize'] as const).map((pref) => (
                          <TouchableOpacity
                            key={pref}
                            style={[
                              styles.leftoverButton,
                              leftoverPref === pref && styles.leftoverButtonActive,
                            ]}
                            onPress={() => setLeftoverPref(pref)}
                          >
                            <Text
                              style={[
                                styles.leftoverButtonText,
                                leftoverPref === pref && styles.leftoverButtonTextActive,
                              ]}
                            >
                              {pref.charAt(0).toUpperCase() + pref.slice(1)}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>

                    {/* Variety vs Favorites */}
                    <View style={styles.advancedOption}>
                      <View style={styles.optionHeader}>
                        <Text style={styles.optionLabel}>Recipe Variety</Text>
                        <TouchableOpacity onPress={() => Alert.alert('Variety', 'Left: Repeat favorites\nRight: Try new recipes')}>
                          <Ionicons name="information-circle-outline" size={18} color="#999" />
                        </TouchableOpacity>
                      </View>
                      <View style={styles.varietySlider}>
                        <Text style={styles.varietyLabel}>Favorites</Text>
                        <View style={styles.varietyButtons}>
                          {[0, 25, 50, 75, 100].map((value) => (
                            <TouchableOpacity
                              key={value}
                              style={[
                                styles.varietyButton,
                                varietyLevel === value && styles.varietyButtonActive,
                              ]}
                              onPress={() => setVarietyLevel(value)}
                            >
                              <View
                                style={[
                                  styles.varietyDot,
                                  varietyLevel === value && styles.varietyDotActive,
                                ]}
                              />
                            </TouchableOpacity>
                          ))}
                        </View>
                        <Text style={styles.varietyLabel}>Variety</Text>
                      </View>
                    </View>

                    {/* Reset Button */}
                    <TouchableOpacity style={styles.resetButton} onPress={handleResetAdvanced}>
                      <Ionicons name="refresh" size={16} color="#666" />
                      <Text style={styles.resetButtonText}>Reset to Defaults</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Features List */}
              <View style={styles.featuresBox}>
                <Text style={styles.featuresTitle}>What You'll Get:</Text>
                <View style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={styles.featureText}>Balanced breakfast, lunch & dinner for each day</Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={styles.featureText}>Variety of cuisines and cooking styles</Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={styles.featureText}>Automatic shopping list generation</Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                  <Text style={styles.featureText}>Nutritionally balanced meals</Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={generating}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.generateButton, generating && styles.generateButtonDisabled]}
              onPress={handleGenerate}
              disabled={generating}
            >
              {generating ? (
                <>
                  <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.generateButtonText}>Generating...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="sparkles" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.generateButtonText}>Generate Plan</Text>
                </>
              )}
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
    alignItems: 'flex-start',
    backgroundColor: '#fff3e0',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#ffe0b2',
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#e65100',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#f57c00',
    lineHeight: 20,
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
  helpText: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  presetButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  presetButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  presetButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  presetButtonTextActive: {
    color: '#fff',
  },
  featuresBox: {
    backgroundColor: '#e8f5e9',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#c8e6c9',
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2e7d32',
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#388e3c',
    marginLeft: 8,
    flex: 1,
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
  generateButton: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#FF9800',
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateButtonDisabled: {
    backgroundColor: '#FFB74D',
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  // Advanced Options Styles
  advancedContainer: {
    marginTop: 24,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  advancedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  advancedHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  advancedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  advancedContent: {
    padding: 16,
  },
  advancedOption: {
    marginBottom: 20,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  budgetControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 8,
  },
  budgetButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 6,
  },
  budgetValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginHorizontal: 24,
    minWidth: 60,
    textAlign: 'center',
  },
  cuisineChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cuisineChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  cuisineChipSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  cuisineChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  cuisineChipTextSelected: {
    color: '#fff',
  },
  skillButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  skillButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  skillButtonActive: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  skillButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  skillButtonTextActive: {
    color: '#fff',
  },
  timeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  timeButtonActive: {
    backgroundColor: '#FF9800',
    borderColor: '#FF9800',
  },
  timeButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  timeButtonTextActive: {
    color: '#fff',
  },
  leftoverButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  leftoverButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  leftoverButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  leftoverButtonText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  leftoverButtonTextActive: {
    color: '#fff',
  },
  varietySlider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  varietyLabel: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  varietyButtons: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  varietyButton: {
    padding: 4,
  },
  varietyButtonActive: {
    // Active state for variety button
  },
  varietyDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#e0e0e0',
    borderWidth: 2,
    borderColor: '#ccc',
  },
  varietyDotActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#fafafa',
    marginTop: 8,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginLeft: 6,
  },
});
