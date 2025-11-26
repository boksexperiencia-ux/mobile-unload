import React from 'react';
import {
  Box,
  HStack,
  VStack,
  Text,
  Progress,
  IconButton,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface Step {
  id: string;
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  isCompleted: boolean;
  isSkipped: boolean;
  isCurrent: boolean;
}

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  steps: Step[];
  onStepPress?: (stepIndex: number) => void;
  showLabels?: boolean;
}

export const OnboardingProgress: React.FC<OnboardingProgressProps> = ({
  currentStep,
  totalSteps,
  steps,
  onStepPress,
  showLabels = true,
}) => {
  const { t } = useTranslation();
  const progressPercentage = ((currentStep + 1) / totalSteps) * 100;

  const getStepColor = (step: Step): string => {
    if (step.isCompleted) return '#10B981'; // green
    if (step.isSkipped) return '#F59E0B'; // orange
    if (step.isCurrent) return '#6366F1'; // primary
    return '#D1D5DB'; // gray
  };

  const getStepBgColor = (step: Step): string => {
    if (step.isCompleted) return 'success.500';
    if (step.isSkipped) return 'warning.500';
    if (step.isCurrent) return 'primary.500';
    return 'gray.300';
  };

  return (
    <VStack space={3}>
      {/* Progress Bar */}
      <Box>
        <HStack justifyContent="space-between" mb={2}>
          <Text fontSize="xs" color="gray.600">
            {t('onboarding.progress.step', {
              current: currentStep + 1,
              total: totalSteps,
            })}
          </Text>
          <Text fontSize="xs" color="gray.600">
            {Math.round(progressPercentage)}%
          </Text>
        </HStack>
        <Progress
          value={progressPercentage}
          colorScheme="primary"
          size="sm"
          bg="gray.200"
        />
      </Box>

      {/* Step Indicators */}
      <HStack justifyContent="space-between" alignItems="center" px={2}>
        {steps.map((step, index) => (
          <VStack key={step.id} alignItems="center" space={1} flex={1}>
            {/* Step Circle */}
            <Box position="relative">
              {/* Connection Line to Next Step */}
              {index < steps.length - 1 && (
                <Box
                  position="absolute"
                  top="50%"
                  left="100%"
                  width={`${100}%`}
                  height={0.5}
                  bg={
                    steps[index + 1].isCompleted || steps[index + 1].isSkipped || steps[index + 1].isCurrent
                      ? 'primary.300'
                      : 'gray.300'
                  }
                  zIndex={-1}
                />
              )}

              {/* Step Button */}
              <IconButton
                icon={
                  step.isCompleted ? (
                    <MaterialIcons name="check-circle" size={24} color={getStepColor(step)} />
                  ) : step.isSkipped ? (
                    <MaterialIcons name="skip-next" size={24} color={getStepColor(step)} />
                  ) : (
                    <Box
                      width={6}
                      height={6}
                      borderRadius="full"
                      bg={getStepBgColor(step)}
                      alignItems="center"
                      justifyContent="center"
                    >
                      <Text fontSize="xs" color="white" fontWeight="bold">
                        {index + 1}
                      </Text>
                    </Box>
                  )
                }
                onPress={() => onStepPress?.(index)}
                isDisabled={!onStepPress || (!step.isCompleted && !step.isCurrent)}
                variant="unstyled"
                size="sm"
              />
            </Box>

            {/* Step Label */}
            {showLabels && (
              <Text
                fontSize="xs"
                color={step.isCurrent ? 'primary.600' : 'gray.600'}
                fontWeight={step.isCurrent ? 'medium' : 'normal'}
                textAlign="center"
                numberOfLines={2}
              >
                {step.title}
              </Text>
            )}
          </VStack>
        ))}
      </HStack>
    </VStack>
  );
};

interface SimpleProgressBarProps {
  current: number;
  total: number;
  showPercentage?: boolean;
  height?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  colorScheme?: string;
}

export const SimpleProgressBar: React.FC<SimpleProgressBarProps> = ({
  current = 0,
  total = 1,
  showPercentage = true,
  height = 'sm',
  colorScheme = 'primary',
}) => {
  const safeTotal = total > 0 ? total : 1;
  const safeCurrent = current ?? 0;
  const percentage = (safeCurrent / safeTotal) * 100;

  return (
    <VStack space={1}>
      {showPercentage && (
        <HStack justifyContent="space-between">
          <Text fontSize="xs" color="gray.600">
            {safeCurrent} / {safeTotal}
          </Text>
          <Text fontSize="xs" color="gray.600">
            {Math.round(percentage)}%
          </Text>
        </HStack>
      )}
      <Progress value={percentage} size={height} colorScheme={colorScheme} />
    </VStack>
  );
};

interface StepDotIndicatorProps {
  steps: number;
  currentStep: number;
  completedSteps: number[];
  skippedSteps: number[];
  size?: 'sm' | 'md' | 'lg';
}

export const StepDotIndicator: React.FC<StepDotIndicatorProps> = ({
  steps,
  currentStep,
  completedSteps,
  skippedSteps,
  size = 'md',
}) => {
  const dotSize = {
    sm: 2,
    md: 3,
    lg: 4,
  }[size];

  return (
    <HStack space={2} alignItems="center" justifyContent="center">
      {Array.from({ length: steps }).map((_, index) => {
        const isCompleted = completedSteps.includes(index);
        const isSkipped = skippedSteps.includes(index);
        const isCurrent = index === currentStep;

        return (
          <Box
            key={index}
            width={dotSize}
            height={dotSize}
            borderRadius="full"
            bg={
              isCompleted
                ? 'success.500'
                : isSkipped
                ? 'warning.500'
                : isCurrent
                ? 'primary.500'
                : 'gray.300'
            }
            opacity={isCurrent ? 1 : isCompleted || isSkipped ? 0.8 : 0.5}
          />
        );
      })}
    </HStack>
  );
};

export default OnboardingProgress;