import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { router } from '@/utils/navigation';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch } from '@/store';

const { width, height } = Dimensions.get('window');

interface OnboardingStep {
  id: number;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  content: JSX.Element;
}

const MealPlanOnboardingScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const [currentStep, setCurrentStep] = useState(0);

  // Preference state
  const [dietaryPrefs, setDietaryPrefs] = useState<string[]>([]);
  const [budget, setBudget] = useState(100);
  const [skillLevel, setSkillLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [householdSize, setHouseholdSize] = useState(4);

  const dietaryOptions = [
    'Omnivore',
    'Vegetarian',
    'Vegan',
    'Pescatarian',
    'Flexitarian',
    'Keto',
    'Paleo',
  ];

  const budgetRanges = [
    { value: 50, label: '$50/week' },
    { value: 75, label: '$75/week' },
    { value: 100, label: '$100/week' },
    { value: 150, label: '$150/week' },
    { value: 200, label: '$200/week' },
  ];

  const skillLevels: Array<{ value: 'beginner' | 'intermediate' | 'advanced'; label: string; description: string }> = [
    { value: 'beginner', label: 'Beginner', description: 'Simple recipes with few ingredients' },
    { value: 'intermediate', label: 'Intermediate', description: 'Moderate complexity, some techniques' },
    { value: 'advanced', label: 'Advanced', description: 'Complex recipes, advanced skills' },
  ];

  const householdSizes = [1, 2, 3, 4, 5, 6];

  const toggleDietaryPref = (pref: string) => {
    setDietaryPrefs(prev =>
      prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
    );
  };

  const handleComplete = () => {
    // TODO: Save preferences to Redux store
    const preferences = {
      dietaryPreferences: dietaryPrefs,
      budgetPerWeek: budget,
      cookingSkillLevel: skillLevel,
      householdSize: householdSize,
    };

    console.log({ message: 'Onboarding completed with preferences', data: preferences });

    // Navigate to meal planner or show sample plan
    router.push('/meal-planner');
  };

  const handleSkip = () => {
    console.log({ message: 'Onboarding skipped - using default settings' });
    router.push('/meal-planner');
  };

  const steps: OnboardingStep[] = [
    {
      id: 0,
      title: 'Welcome to Meal Planning!',
      description: 'Let us help you plan delicious, budget-friendly meals for your family.',
      icon: 'restaurant',
      content: (
        <View style={styles.welcomeContent}>
          <View style={styles.iconCircle}>
            <Ionicons name="restaurant" size={64} color="#2196F3" />
          </View>
          <Text style={styles.welcomeTitle}>Smart Meal Planning</Text>
          <Text style={styles.welcomeSubtitle}>
            Save time, money, and reduce food waste with intelligent meal planning
          </Text>

          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.benefitText}>AI-powered meal suggestions</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.benefitText}>Automatic grocery lists</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.benefitText}>Budget tracking & optimization</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.benefitText}>Nutritional insights</Text>
            </View>
            <View style={styles.benefitItem}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <Text style={styles.benefitText}>Recipe discovery & recommendations</Text>
            </View>
          </View>
        </View>
      ),
    },
    {
      id: 1,
      title: 'Dietary Preferences',
      description: 'Tell us about your dietary preferences and restrictions.',
      icon: 'leaf',
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.stepQuestion}>What best describes your diet?</Text>
          <Text style={styles.stepHint}>Select all that apply</Text>

          <View style={styles.optionsGrid}>
            {dietaryOptions.map((option) => (
              <TouchableOpacity
                key={option}
                style={[
                  styles.optionChip,
                  dietaryPrefs.includes(option) && styles.optionChipSelected,
                ]}
                onPress={() => toggleDietaryPref(option)}
              >
                <Text
                  style={[
                    styles.optionText,
                    dietaryPrefs.includes(option) && styles.optionTextSelected,
                  ]}
                >
                  {option}
                </Text>
                {dietaryPrefs.includes(option) && (
                  <Ionicons name="checkmark-circle" size={16} color="#FFF" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ),
    },
    {
      id: 2,
      title: 'Budget & Household',
      description: 'Help us plan meals that fit your budget and family size.',
      icon: 'cash',
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.stepQuestion}>What's your weekly meal budget?</Text>
          <View style={styles.budgetOptions}>
            {budgetRanges.map((range) => (
              <TouchableOpacity
                key={range.value}
                style={[
                  styles.budgetChip,
                  budget === range.value && styles.budgetChipSelected,
                ]}
                onPress={() => setBudget(range.value)}
              >
                <Text
                  style={[
                    styles.budgetText,
                    budget === range.value && styles.budgetTextSelected,
                  ]}
                >
                  {range.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.stepQuestion, { marginTop: 24 }]}>
            How many people in your household?
          </Text>
          <View style={styles.householdOptions}>
            {householdSizes.map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.householdChip,
                  householdSize === size && styles.householdChipSelected,
                ]}
                onPress={() => setHouseholdSize(size)}
              >
                <Text
                  style={[
                    styles.householdText,
                    householdSize === size && styles.householdTextSelected,
                  ]}
                >
                  {size}
                  {size === 6 && '+'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ),
    },
    {
      id: 3,
      title: 'Cooking Skill Level',
      description: "We'll match recipes to your comfort level in the kitchen.",
      icon: 'flame',
      content: (
        <View style={styles.stepContent}>
          <Text style={styles.stepQuestion}>What's your cooking experience?</Text>

          {skillLevels.map((level) => (
            <TouchableOpacity
              key={level.value}
              style={[
                styles.skillCard,
                skillLevel === level.value && styles.skillCardSelected,
              ]}
              onPress={() => setSkillLevel(level.value)}
            >
              <View style={styles.skillCardHeader}>
                <Text
                  style={[
                    styles.skillLabel,
                    skillLevel === level.value && styles.skillLabelSelected,
                  ]}
                >
                  {level.label}
                </Text>
                {skillLevel === level.value && (
                  <Ionicons name="checkmark-circle" size={24} color="#2196F3" />
                )}
              </View>
              <Text style={styles.skillDescription}>{level.description}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ),
    },
    {
      id: 4,
      title: "You're All Set!",
      description: 'Ready to start planning amazing meals for your family.',
      icon: 'checkmark-circle',
      content: (
        <View style={styles.welcomeContent}>
          <View style={styles.iconCircle}>
            <Ionicons name="checkmark-circle" size={64} color="#4CAF50" />
          </View>
          <Text style={styles.welcomeTitle}>You're Ready!</Text>
          <Text style={styles.welcomeSubtitle}>
            We've saved your preferences and we're ready to create your first meal plan.
          </Text>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Your Preferences</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Diet:</Text>
              <Text style={styles.summaryValue}>
                {dietaryPrefs.length > 0 ? dietaryPrefs.join(', ') : 'No restrictions'}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Budget:</Text>
              <Text style={styles.summaryValue}>${budget}/week</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Household:</Text>
              <Text style={styles.summaryValue}>{householdSize} people</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Skill Level:</Text>
              <Text style={styles.summaryValue}>
                {skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1)}
              </Text>
            </View>
          </View>

          <View style={styles.nextStepsCard}>
            <Text style={styles.nextStepsTitle}>What's Next?</Text>
            <View style={styles.nextStepItem}>
              <Ionicons name="sparkles" size={20} color="#2196F3" />
              <Text style={styles.nextStepText}>
                Generate your first AI-powered meal plan
              </Text>
            </View>
            <View style={styles.nextStepItem}>
              <Ionicons name="search" size={20} color="#2196F3" />
              <Text style={styles.nextStepText}>
                Explore thousands of recipes
              </Text>
            </View>
            <View style={styles.nextStepItem}>
              <Ionicons name="cart" size={20} color="#2196F3" />
              <Text style={styles.nextStepText}>
                Generate automatic grocery lists
              </Text>
            </View>
          </View>
        </View>
      ),
    },
  ];

  const currentStepData = steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  return (
    <View style={styles.container}>
      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        {steps.map((step, index) => (
          <View
            key={step.id}
            style={[
              styles.progressDot,
              index <= currentStep && styles.progressDotActive,
            ]}
          />
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.stepIconContainer}>
            <Ionicons
              name={currentStepData.icon}
              size={32}
              color="#2196F3"
            />
          </View>
          <Text style={styles.stepTitle}>{currentStepData.title}</Text>
          <Text style={styles.stepDescription}>{currentStepData.description}</Text>
        </View>

        {currentStepData.content}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigationContainer}>
        <View style={styles.buttonRow}>
          {!isFirstStep && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setCurrentStep(prev => prev - 1)}
            >
              <Ionicons name="arrow-back" size={20} color="#666" />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
          >
            <Text style={styles.skipButtonText}>Skip</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={() => {
              if (isLastStep) {
                handleComplete();
              } else {
                setCurrentStep(prev => prev + 1);
              }
            }}
          >
            <Text style={styles.nextButtonText}>
              {isLastStep ? 'Get Started' : 'Next'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
  },
  progressDotActive: {
    backgroundColor: '#2196F3',
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    backgroundColor: '#FFF',
    padding: 24,
    alignItems: 'center',
  },
  stepIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  welcomeContent: {
    padding: 24,
    alignItems: 'center',
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  benefitsList: {
    width: '100%',
    gap: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  benefitText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  stepContent: {
    padding: 24,
  },
  stepQuestion: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  stepHint: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  optionChipSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  optionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  optionTextSelected: {
    color: '#FFF',
  },
  budgetOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  budgetChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  budgetChipSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  budgetText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  budgetTextSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  householdOptions: {
    flexDirection: 'row',
    gap: 8,
  },
  householdChip: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  householdChipSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  householdText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  householdTextSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  skillCard: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
  },
  skillCardSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  skillCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  skillLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  skillLabelSelected: {
    color: '#2196F3',
  },
  skillDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  nextStepsCard: {
    width: '100%',
    backgroundColor: '#E3F2FD',
    padding: 20,
    borderRadius: 12,
  },
  nextStepsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 16,
  },
  nextStepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  nextStepText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  navigationContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    padding: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  skipButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipButtonText: {
    fontSize: 14,
    color: '#999',
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#2196F3',
  },
  nextButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default MealPlanOnboardingScreen;
