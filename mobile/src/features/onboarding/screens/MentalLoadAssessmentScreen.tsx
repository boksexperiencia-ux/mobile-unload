import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Alert,
  Dimensions,
} from 'react-native';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Progress,
  Radio,
  Slider,
  Badge,
  useTheme,
  Checkbox,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import { router } from '@/utils/navigation';
import {
  setCurrentAssessment,
  addTask,
  updateCategory,
  setLoadThreshold,
  calculateTotalLoad,
} from '@/features/mentalLoad/store/mentalLoadSlice';
import type {
  MentalLoadAssessment,
  InvisibleTask,
  MentalLoadCategory,
} from '@/features/mentalLoad/store/mentalLoadSlice';

const { width: screenWidth } = Dimensions.get('window');

interface Question {
  id: string;
  category: string;
  text: string;
  type: 'slider' | 'multiple-choice' | 'checklist';
  options?: { label: string; value: number; task?: Partial<InvisibleTask> }[];
  min?: number;
  max?: number;
  tasks?: Partial<InvisibleTask>[];
}

const assessmentQuestions: Question[] = [
  {
    id: 'household-load',
    category: 'household',
    text: 'How much mental energy do you spend on household management?',
    type: 'slider',
    min: 0,
    max: 10,
    tasks: [
      {
        title: 'Track household supplies',
        frequency: 'weekly',
        loadWeight: 3,
        isDelegatable: true,
      },
      {
        title: 'Plan and schedule cleaning',
        frequency: 'weekly',
        loadWeight: 4,
        isDelegatable: true,
      },
    ],
  },
  {
    id: 'childcare-responsibilities',
    category: 'childcare',
    text: 'Which childcare responsibilities do you handle?',
    type: 'checklist',
    options: [
      {
        label: 'School schedules and activities',
        value: 5,
        task: {
          title: 'Manage school schedules',
          frequency: 'daily',
          loadWeight: 5,
          isDelegatable: true,
        },
      },
      {
        label: 'Doctor appointments',
        value: 4,
        task: {
          title: 'Schedule and track medical appointments',
          frequency: 'monthly',
          loadWeight: 4,
          isDelegatable: true,
        },
      },
      {
        label: 'Homework help',
        value: 3,
        task: {
          title: 'Supervise homework',
          frequency: 'daily',
          loadWeight: 3,
          isDelegatable: true,
        },
      },
      {
        label: 'Extracurricular activities',
        value: 4,
        task: {
          title: 'Coordinate extracurricular activities',
          frequency: 'weekly',
          loadWeight: 4,
          isDelegatable: true,
        },
      },
      {
        label: 'Playdates and social events',
        value: 3,
        task: {
          title: 'Organize social activities',
          frequency: 'weekly',
          loadWeight: 3,
          isDelegatable: true,
        },
      },
    ],
  },
  {
    id: 'meal-planning',
    category: 'meals',
    text: 'How do you handle meal planning and preparation?',
    type: 'multiple-choice',
    options: [
      {
        label: 'I plan and cook everything',
        value: 8,
        task: {
          title: 'Plan weekly meals',
          frequency: 'weekly',
          loadWeight: 6,
          isDelegatable: true,
        },
      },
      {
        label: 'I share meal duties equally',
        value: 4,
        task: {
          title: 'Share meal planning',
          frequency: 'weekly',
          loadWeight: 3,
          isDelegatable: false,
        },
      },
      {
        label: 'I mostly order takeout or use meal kits',
        value: 2,
        task: {
          title: 'Order meals',
          frequency: 'weekly',
          loadWeight: 2,
          isAutomatable: true,
        },
      },
      {
        label: 'Someone else handles meals',
        value: 1,
      },
    ],
  },
  {
    id: 'financial-management',
    category: 'finances',
    text: 'What financial tasks do you manage?',
    type: 'checklist',
    options: [
      {
        label: 'Pay bills',
        value: 4,
        task: {
          title: 'Pay monthly bills',
          frequency: 'monthly',
          loadWeight: 4,
          isAutomatable: true,
        },
      },
      {
        label: 'Budget tracking',
        value: 5,
        task: {
          title: 'Track and manage budget',
          frequency: 'weekly',
          loadWeight: 5,
          isAutomatable: true,
        },
      },
      {
        label: 'Investment management',
        value: 3,
        task: {
          title: 'Monitor investments',
          frequency: 'monthly',
          loadWeight: 3,
          isDelegatable: true,
        },
      },
      {
        label: 'Tax preparation',
        value: 6,
        task: {
          title: 'Prepare tax documents',
          frequency: 'yearly',
          loadWeight: 6,
          isDelegatable: true,
        },
      },
    ],
  },
  {
    id: 'emotional-labor',
    category: 'emotional',
    text: 'How much emotional support do you provide to family members?',
    type: 'slider',
    min: 0,
    max: 10,
    tasks: [
      {
        title: 'Check in on family members\' wellbeing',
        frequency: 'daily',
        loadWeight: 5,
        isDelegatable: false,
      },
      {
        title: 'Mediate family conflicts',
        frequency: 'as-needed',
        loadWeight: 6,
        isDelegatable: false,
      },
    ],
  },
  {
    id: 'planning-coordination',
    category: 'planning',
    text: 'How much time do you spend coordinating family schedules?',
    type: 'slider',
    min: 0,
    max: 10,
    tasks: [
      {
        title: 'Coordinate family calendar',
        frequency: 'weekly',
        loadWeight: 5,
        isDelegatable: true,
        isAutomatable: true,
      },
      {
        title: 'Plan family activities',
        frequency: 'weekly',
        loadWeight: 4,
        isDelegatable: true,
      },
    ],
  },
];

export default function MentalLoadAssessmentScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: string]: any }>({});
  const [generatedTasks, setGeneratedTasks] = useState<Partial<InvisibleTask>[]>([]);
  const [personalThreshold, setPersonalThreshold] = useState(70);

  const user = useAppSelector(state => state.auth.user);
  const categories = useAppSelector(state => state.mentalLoad.categories);

  const currentQuestion = assessmentQuestions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / assessmentQuestions.length) * 100;

  const handleAnswer = (value: any) => {
    setAnswers({ ...answers, [currentQuestion.id]: value });

    // Generate tasks based on answer
    const tasks: Partial<InvisibleTask>[] = [];

    if (currentQuestion.type === 'slider' && currentQuestion.tasks) {
      // Add tasks proportionally based on slider value
      const intensity = value / 10;
      currentQuestion.tasks.forEach(task => {
        tasks.push({
          ...task,
          categoryId: currentQuestion.category,
          loadWeight: Math.round((task.loadWeight || 5) * intensity),
        });
      });
    } else if (currentQuestion.type === 'multiple-choice') {
      const selected = currentQuestion.options?.find(opt => opt.value === value);
      if (selected?.task) {
        tasks.push({
          ...selected.task,
          categoryId: currentQuestion.category,
        });
      }
    } else if (currentQuestion.type === 'checklist') {
      value.forEach((optionLabel: string) => {
        const option = currentQuestion.options?.find(opt => opt.label === optionLabel);
        if (option?.task) {
          tasks.push({
            ...option.task,
            categoryId: currentQuestion.category,
          });
        }
      });
    }

    setGeneratedTasks([...generatedTasks, ...tasks]);
  };

  const handleNext = () => {
    if (currentQuestionIndex < assessmentQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      completeAssessment();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const completeAssessment = async () => {
    if (!user) return;

    // Calculate total load from answers
    let totalLoad = 0;
    const categoryLoads: { [key: string]: number } = {};

    Object.entries(answers).forEach(([questionId, answer]) => {
      const question = assessmentQuestions.find(q => q.id === questionId);
      if (!question) return;

      let questionLoad = 0;

      if (question.type === 'slider') {
        questionLoad = answer * 10; // Convert 0-10 to 0-100
      } else if (question.type === 'multiple-choice') {
        questionLoad = answer * 10;
      } else if (question.type === 'checklist' && Array.isArray(answer)) {
        answer.forEach((optionLabel: string) => {
          const option = question.options?.find(opt => opt.label === optionLabel);
          if (option) {
            questionLoad += option.value * 10;
          }
        });
      }

      categoryLoads[question.category] = (categoryLoads[question.category] || 0) + questionLoad;
      totalLoad += questionLoad;
    });

    // Average the total load
    totalLoad = Math.min(100, totalLoad / assessmentQuestions.length);

    // Create assessment
    const assessment: MentalLoadAssessment = {
      id: `assessment-${Date.now()}`,
      userId: user.id,
      familyId: user.familyId,
      totalLoad,
      categories: categories.map(cat => ({
        ...cat,
        currentLoad: Math.min(100, categoryLoads[cat.id] || 0),
      })),
      assessmentDate: new Date().toISOString(),
      recommendations: generateRecommendations(totalLoad, categoryLoads),
    };

    // Save assessment and tasks
    dispatch(setCurrentAssessment(assessment));
    dispatch(setLoadThreshold(personalThreshold));

    // Add generated tasks
    for (const taskData of generatedTasks) {
      await dispatch(addTask({
        ...taskData,
        id: `task-${Date.now()}-${Math.random()}`,
        title: taskData.title || 'Unnamed task',
        categoryId: taskData.categoryId || 'other',
        frequency: taskData.frequency || 'as-needed',
        loadWeight: taskData.loadWeight || 5,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as InvisibleTask));
    }

    // Update categories with new loads
    for (const [categoryId, load] of Object.entries(categoryLoads)) {
      const category = categories.find(cat => cat.id === categoryId);
      if (category) {
        dispatch(updateCategory({
          ...category,
          currentLoad: Math.min(100, load),
        }));
      }
    }

    dispatch(calculateTotalLoad());

    // Navigate to next onboarding step
    router.push('/onboarding/partner-invitation');
  };

  const generateRecommendations = (totalLoad: number, categoryLoads: { [key: string]: number }) => {
    const recommendations: string[] = [];

    if (totalLoad > 70) {
      recommendations.push('Consider delegating tasks to reduce your mental load');
      recommendations.push('Look for opportunities to automate recurring tasks');
    }

    Object.entries(categoryLoads).forEach(([category, load]) => {
      if (load > 70) {
        recommendations.push(`Focus on reducing load in ${category} category`);
      }
    });

    if (recommendations.length === 0) {
      recommendations.push('Your mental load is well-balanced. Keep monitoring for changes.');
    }

    return recommendations;
  };

  const renderQuestion = () => {
    switch (currentQuestion.type) {
      case 'slider':
        return (
          <VStack space={4}>
            <Slider
              defaultValue={answers[currentQuestion.id] || 5}
              minValue={currentQuestion.min || 0}
              maxValue={currentQuestion.max || 10}
              step={1}
              onChangeEnd={handleAnswer}
              colorScheme="primary"
            >
              <Slider.Track>
                <Slider.FilledTrack />
              </Slider.Track>
              <Slider.Thumb />
            </Slider>
            <HStack justifyContent="space-between">
              <Text fontSize="sm" color="gray.500">
                {t('onboarding.assessment.none')}
              </Text>
              <Text fontSize="lg" fontWeight="bold">
                {answers[currentQuestion.id] || 5}
              </Text>
              <Text fontSize="sm" color="gray.500">
                {t('onboarding.assessment.maximum')}
              </Text>
            </HStack>
          </VStack>
        );

      case 'multiple-choice':
        return (
          <Radio.Group
            name="answer"
            value={answers[currentQuestion.id]}
            onChange={handleAnswer}
          >
            <VStack space={3}>
              {currentQuestion.options?.map(option => (
                <TouchableOpacity
                  key={option.label}
                  onPress={() => handleAnswer(option.value)}
                >
                  <HStack
                    bg={answers[currentQuestion.id] === option.value ? 'primary.50' : 'white'}
                    p={4}
                    rounded="lg"
                    borderWidth={1}
                    borderColor={
                      answers[currentQuestion.id] === option.value
                        ? 'primary.500'
                        : 'gray.200'
                    }
                    space={3}
                    alignItems="center"
                  >
                    <Radio value={String(option.value)} />
                    <Text flex={1}>{option.label}</Text>
                  </HStack>
                </TouchableOpacity>
              ))}
            </VStack>
          </Radio.Group>
        );

      case 'checklist':
        const selected = answers[currentQuestion.id] || [];
        return (
          <VStack space={3}>
            {currentQuestion.options?.map(option => (
              <TouchableOpacity
                key={option.label}
                onPress={() => {
                  const newSelected = selected.includes(option.label)
                    ? selected.filter((item: string) => item !== option.label)
                    : [...selected, option.label];
                  handleAnswer(newSelected);
                }}
              >
                <HStack
                  bg={selected.includes(option.label) ? 'primary.50' : 'white'}
                  p={4}
                  rounded="lg"
                  borderWidth={1}
                  borderColor={
                    selected.includes(option.label) ? 'primary.500' : 'gray.200'
                  }
                  space={3}
                  alignItems="center"
                >
                  <Checkbox
                    value={option.label}
                    isChecked={selected.includes(option.label)}
                    onChange={() => {}}
                  />
                  <Text flex={1}>{option.label}</Text>
                  <Badge size="sm" variant="subtle">
                    +{option.value}
                  </Badge>
                </HStack>
              </TouchableOpacity>
            ))}
          </VStack>
        );

      default:
        return null;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <VStack space={6} p={6}>
        {/* Progress */}
        <Box>
          <HStack justifyContent="space-between" mb={2}>
            <Text fontSize="sm" color="gray.500">
              {t('onboarding.assessment.question', {
                current: currentQuestionIndex + 1,
                total: assessmentQuestions.length,
              })}
            </Text>
            <Text fontSize="sm" fontWeight="bold" color="primary.600">
              {Math.round(progress)}%
            </Text>
          </HStack>
          <Progress value={progress} colorScheme="primary" />
        </Box>

        {/* Question */}
        <VStack space={4}>
          <Box bg="primary.50" p={3} rounded="lg">
            <HStack space={2} alignItems="center">
              <MaterialIcons name="psychology" size={24} color={theme.colors.primary[600]} />
              <Badge variant="subtle" colorScheme="primary">
                {t(`mentalLoad.categories.${currentQuestion.category}`)}
              </Badge>
            </HStack>
          </Box>

          <Text fontSize="xl" fontWeight="bold">
            {currentQuestion.text}
          </Text>

          {renderQuestion()}
        </VStack>

        {/* Threshold Setting (on last question) */}
        {currentQuestionIndex === assessmentQuestions.length - 1 && (
          <VStack space={3} mt={4}>
            <Text fontSize="lg" fontWeight="bold">
              {t('onboarding.assessment.setThreshold')}
            </Text>
            <Text fontSize="sm" color="gray.600">
              {t('onboarding.assessment.thresholdDescription')}
            </Text>
            <VStack space={2}>
              <Slider
                value={personalThreshold}
                minValue={50}
                maxValue={90}
                step={5}
                onChangeEnd={setPersonalThreshold}
                colorScheme="orange"
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
              <HStack justifyContent="center">
                <Text fontSize="lg" fontWeight="bold" color="orange.600">
                  {personalThreshold}%
                </Text>
              </HStack>
            </VStack>
          </VStack>
        )}

        {/* Navigation */}
        <HStack justifyContent="space-between" mt={6}>
          <Button
            variant="outline"
            onPress={handlePrevious}
            isDisabled={currentQuestionIndex === 0}
            leftIcon={<MaterialIcons name="chevron-left" size={20} />}
          >
            {t('common.previous')}
          </Button>

          <Button
            onPress={handleNext}
            rightIcon={
              currentQuestionIndex === assessmentQuestions.length - 1
                ? <MaterialIcons name="check" size={20} />
                : <MaterialIcons name="chevron-right" size={20} />
            }
          >
            {currentQuestionIndex === assessmentQuestions.length - 1
              ? t('onboarding.assessment.complete')
              : t('common.next')}
          </Button>
        </HStack>

        {/* Skip Option */}
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              t('onboarding.assessment.skipTitle'),
              t('onboarding.assessment.skipMessage'),
              [
                { text: t('common.cancel'), style: 'cancel' },
                {
                  text: t('common.skip'),
                  onPress: () => router.push('/onboarding/partner-invitation'),
                },
              ]
            );
          }}
        >
          <Text style={styles.skipText}>{t('onboarding.assessment.skipForNow')}</Text>
        </TouchableOpacity>
      </VStack>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  skipText: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 14,
    textDecorationLine: 'underline',
    marginTop: 8,
  },
});