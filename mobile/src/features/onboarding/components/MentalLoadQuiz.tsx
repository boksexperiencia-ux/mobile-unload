import React, { useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Progress,
  Radio,
  Checkbox,
  Slider,
  IconButton,
  useToast,
  Heading,
  Badge,
  Card,
  Pressable,
  ScrollView,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectCurrentQuestion,
  selectQuizProgress,
  answerQuestion,
  calculateQuizResult,
  setCurrentQuestionIndex,
  QuizAnswer,
  QuizQuestion,
  QuizOption,
} from '../store/onboardingSlice';

interface MentalLoadQuizProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const MentalLoadQuiz: React.FC<MentalLoadQuizProps> = ({
  onComplete,
  onSkip,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const currentQuestion = useAppSelector(selectCurrentQuestion);
  const progress = useAppSelector(selectQuizProgress);

  const [selectedAnswer, setSelectedAnswer] = useState<string | string[] | number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAnswerSelect = (value: string | string[] | number) => {
    setSelectedAnswer(value);
  };

  const calculateLoadImpact = (question: QuizQuestion, answer: string | string[] | number): number => {
    if (question.type === 'scale') {
      // For scale questions, normalize the value
      const scale = question.scale!;
      const normalized = ((answer as number) - scale.min) / (scale.max - scale.min);
      return normalized * 10 * question.weight;
    }

    if (question.type === 'single' || question.type === 'multiple') {
      let totalImpact = 0;
      const answerArray = Array.isArray(answer) ? answer : [answer];

      answerArray.forEach((ans) => {
        const option = question.options?.find((opt) => opt.value === ans);
        if (option) {
          totalImpact += option.loadImpact;
        }
      });

      return totalImpact;
    }

    return 0;
  };

  const getAffectedCategories = (question: QuizQuestion, answer: string | string[] | number): string[] => {
    const categories: Set<string> = new Set([question.category]);

    if (question.type === 'single' || question.type === 'multiple') {
      const answerArray = Array.isArray(answer) ? answer : [answer];

      answerArray.forEach((ans) => {
        const option = question.options?.find((opt) => opt.value === ans);
        if (option?.categories) {
          option.categories.forEach((cat) => categories.add(cat));
        }
      });
    }

    return Array.from(categories);
  };

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || selectedAnswer === null) return;

    setIsSubmitting(true);

    try {
      const quizAnswer: QuizAnswer = {
        questionId: currentQuestion.id,
        answer: selectedAnswer,
        timestamp: new Date().toISOString(),
        loadContribution: calculateLoadImpact(currentQuestion, selectedAnswer),
        affectedCategories: getAffectedCategories(currentQuestion, selectedAnswer),
      };

      dispatch(answerQuestion(quizAnswer));
      setSelectedAnswer(null);

      // Check if this was the last question
      if (progress.current + 1 >= progress.total) {
        dispatch(calculateQuizResult());
        onComplete();
      }
    } catch (error) {
      toast.show({
        description: t('onboarding.quiz.error'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreviousQuestion = () => {
    if (progress.current > 0) {
      dispatch(setCurrentQuestionIndex(progress.current - 1));
      setSelectedAnswer(null);
    }
  };

  const renderQuestionContent = () => {
    if (!currentQuestion) {
      return (
        <Box alignItems="center" py={8}>
          <Text fontSize="lg">{t('onboarding.quiz.noMoreQuestions')}</Text>
          <Button mt={4} onPress={onComplete}>
            {t('onboarding.quiz.viewResults')}
          </Button>
        </Box>
      );
    }

    switch (currentQuestion.type) {
      case 'single':
        return (
          <Radio.Group
            name="singleAnswer"
            value={selectedAnswer as string}
            onChange={handleAnswerSelect}
          >
            <VStack space={3}>
              {currentQuestion.options?.map((option) => (
                <Pressable key={option.id} onPress={() => handleAnswerSelect(option.value)}>
                  <Card
                    bg={selectedAnswer === option.value ? 'primary.50' : 'white'}
                    borderColor={selectedAnswer === option.value ? 'primary.500' : 'gray.200'}
                    borderWidth={selectedAnswer === option.value ? 2 : 1}
                    p={4}
                  >
                    <HStack alignItems="center" space={3}>
                      <Radio value={String(option.value)} />
                      <Text flex={1} fontSize="md">
                        {option.text}
                      </Text>
                      {option.loadImpact > 7 && (
                        <Badge colorScheme="warning" variant="subtle">
                          {t('onboarding.quiz.highImpact')}
                        </Badge>
                      )}
                    </HStack>
                  </Card>
                </Pressable>
              ))}
            </VStack>
          </Radio.Group>
        );

      case 'multiple':
        return (
          <VStack space={3}>
            {currentQuestion.options?.map((option) => {
              const optionValue = String(option.value);
              const isSelected = Array.isArray(selectedAnswer)
                ? selectedAnswer.map(String).includes(optionValue)
                : false;

              return (
                <Pressable
                  key={option.id}
                  onPress={() => {
                    const currentSelection = Array.isArray(selectedAnswer)
                      ? selectedAnswer.map(String)
                      : [];
                    const newSelection = isSelected
                      ? currentSelection.filter((v) => v !== optionValue)
                      : [...currentSelection, optionValue];
                    handleAnswerSelect(newSelection);
                  }}
                >
                  <Card
                    bg={isSelected ? 'primary.50' : 'white'}
                    borderColor={isSelected ? 'primary.500' : 'gray.200'}
                    borderWidth={isSelected ? 2 : 1}
                    p={4}
                  >
                    <HStack alignItems="center" space={3}>
                      <Checkbox
                        value={optionValue}
                        isChecked={isSelected}
                        onChange={() => {}}
                      />
                      <Text flex={1} fontSize="md">
                        {option.text}
                      </Text>
                      {option.loadImpact > 7 && (
                        <Badge colorScheme="warning" variant="subtle">
                          {t('onboarding.quiz.highImpact')}
                        </Badge>
                      )}
                    </HStack>
                  </Card>
                </Pressable>
              );
            })}
          </VStack>
        );

      case 'scale':
        const scale = currentQuestion.scale!;
        const currentValue = (selectedAnswer as number) || scale.min;

        return (
          <VStack space={6}>
            <Box>
              <HStack justifyContent="space-between" mb={2}>
                <Text fontSize="sm" color="gray.600">
                  {scale.labels?.[scale.min] || scale.min}
                </Text>
                <Text fontSize="sm" color="gray.600">
                  {scale.labels?.[scale.max] || scale.max}
                </Text>
              </HStack>
              <Slider
                value={currentValue}
                minValue={scale.min}
                maxValue={scale.max}
                step={scale.step}
                onChangeEnd={handleAnswerSelect}
              >
                <Slider.Track>
                  <Slider.FilledTrack />
                </Slider.Track>
                <Slider.Thumb />
              </Slider>
              <Box alignItems="center" mt={2}>
                <Text fontSize="2xl" fontWeight="bold" color="primary.500">
                  {currentValue}
                </Text>
                {scale.labels?.[currentValue] && (
                  <Text fontSize="sm" color="gray.600">
                    {scale.labels[currentValue]}
                  </Text>
                )}
              </Box>
            </Box>
          </VStack>
        );

      default:
        return null;
    }
  };

  return (
    <Box flex={1} bg="gray.50">
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Progress */}
          <Box>
            <HStack justifyContent="space-between" mb={2}>
              <Text fontSize="sm" color="gray.600">
                {t('onboarding.quiz.question', {
                  current: progress.current + 1,
                  total: progress.total,
                })}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {Math.round(progress.percentage)}%
              </Text>
            </HStack>
            <Progress
              value={progress.percentage}
              colorScheme="primary"
              size="sm"
            />
          </Box>

          {/* Question */}
          {currentQuestion && (
            <Card bg="white" p={6}>
              <VStack space={4}>
                <HStack alignItems="center" space={2}>
                  <MaterialIcons
                    name={getCategoryIcon(currentQuestion.category)}
                    size={24}
                    color="#6366F1"
                  />
                  <Badge colorScheme="primary" variant="subtle">
                    {getCategoryLabel(currentQuestion.category)}
                  </Badge>
                </HStack>

                <Heading size="md">{currentQuestion.question}</Heading>

                {currentQuestion.description && (
                  <Text fontSize="sm" color="gray.600">
                    {currentQuestion.description}
                  </Text>
                )}
              </VStack>
            </Card>
          )}

          {/* Answer Options */}
          <Box>{renderQuestionContent()}</Box>

          {/* Actions */}
          <HStack justifyContent="space-between" pt={4}>
            <Button
              variant="outline"
              leftIcon={<MaterialIcons name="arrow-back" size={16} />}
              onPress={handlePreviousQuestion}
              isDisabled={progress.current === 0}
            >
              {t('onboarding.quiz.previous')}
            </Button>

            {onSkip && (
              <Button variant="ghost" onPress={onSkip}>
                {t('onboarding.quiz.skip')}
              </Button>
            )}

            <Button
              rightIcon={<MaterialIcons name="arrow-forward" size={16} />}
              onPress={handleSubmitAnswer}
              isDisabled={selectedAnswer === null}
              isLoading={isSubmitting}
            >
              {progress.current + 1 >= progress.total
                ? t('onboarding.quiz.finish')
                : t('onboarding.quiz.next')}
            </Button>
          </HStack>
        </VStack>
      </ScrollView>
    </Box>
  );
};

// Helper functions
const getCategoryIcon = (category: string): keyof typeof MaterialIcons.glyphMap => {
  const iconMap: Record<string, keyof typeof MaterialIcons.glyphMap> = {
    household: 'home',
    childcare: 'child-care',
    meals: 'restaurant',
    finances: 'attach-money',
    health: 'health-and-safety',
    social: 'people',
    planning: 'calendar-today',
    emotional: 'favorite',
    overall: 'dashboard',
  };
  return iconMap[category] || 'help-outline';
};

const getCategoryLabel = (category: string): string => {
  const labelMap: Record<string, string> = {
    household: 'Household',
    childcare: 'Childcare',
    meals: 'Meals',
    finances: 'Finances',
    health: 'Health',
    social: 'Social',
    planning: 'Planning',
    emotional: 'Emotional',
    overall: 'Overall',
  };
  return labelMap[category] || category;
};

export default MentalLoadQuiz;