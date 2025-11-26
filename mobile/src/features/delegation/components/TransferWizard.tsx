/**
 * Transfer Wizard Component
 *
 * Multi-step wizard for transferring mental load responsibilities to partners.
 * Guides users through task selection, partner assessment, instruction generation,
 * handoff checklist, and follow-up scheduling.
 */

import React, { useState, useCallback } from 'react';
import { Modal, StyleSheet, Alert } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Button,
  Icon,
  Progress,
  useToast,
  CloseIcon,
  IconButton,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import {
  TransferWizardState,
  WizardStep,
  WIZARD_STEPS,
  TaskTransferItem,
  PartnerProfile,
} from '../types/transfer';

// Step Components
import { TaskSelectionStep } from './TransferWizard/TaskSelectionStep';
import { PartnerAssessmentStep } from './TransferWizard/PartnerAssessmentStep';
import { InstructionGeneratorStep } from './TransferWizard/InstructionGeneratorStep';
import { HandoffChecklistStep } from './TransferWizard/HandoffChecklistStep';
import { FollowUpSchedulerStep } from './TransferWizard/FollowUpSchedulerStep';
import { ReviewConfirmStep } from './TransferWizard/ReviewConfirmStep';

interface TransferWizardProps {
  visible: boolean;
  onClose: () => void;
  initialTasks?: TaskTransferItem[];
  initialPartner?: PartnerProfile;
  onComplete?: (wizardState: TransferWizardState) => void;
}

export const TransferWizard: React.FC<TransferWizardProps> = ({
  visible,
  onClose,
  initialTasks = [],
  initialPartner = null,
  onComplete,
}) => {
  const { t } = useTranslation();
  const toast = useToast();

  // Wizard state
  const [wizardState, setWizardState] = useState<TransferWizardState>({
    currentStep: 0,
    totalSteps: WIZARD_STEPS.length,
    selectedTasks: initialTasks,
    selectedPartner: initialPartner,
    instructions: [],
    checklist: [],
    followUps: [],
    templates: [],
    estimatedMentalLoadReduction: 0,
    estimatedTimeReclaimed: 0,
    transferProgress: {
      startedAt: new Date().toISOString(),
      lastUpdatedAt: new Date().toISOString(),
      completedSteps: [],
      blockers: [],
      notes: [],
    },
  });

  const currentStepConfig = WIZARD_STEPS[wizardState.currentStep];

  // Update wizard state
  const updateWizardState = useCallback((updates: Partial<TransferWizardState>) => {
    setWizardState(prev => ({
      ...prev,
      ...updates,
      transferProgress: {
        ...prev.transferProgress,
        lastUpdatedAt: new Date().toISOString(),
      },
    }));
  }, []);

  // Validate current step
  const validateStep = useCallback((): boolean => {
    const { validation } = currentStepConfig;

    // Check required fields
    for (const field of validation.required) {
      const value = wizardState[field as keyof TransferWizardState];
      if (!value || (Array.isArray(value) && value.length === 0)) {
        toast.show({
          description: validation.errorMessage || `${field} is required`,
          duration: 3000,
        });
        return false;
      }
    }

    // Check minimum selections
    if (validation.minSelections) {
      const selectedCount = wizardState.selectedTasks.filter(t => t.selected).length;
      if (selectedCount < validation.minSelections) {
        toast.show({
          description: validation.errorMessage || `Please select at least ${validation.minSelections} items`,
          duration: 3000,
        });
        return false;
      }
    }

    // Custom validation
    if (validation.customValidation && !validation.customValidation(wizardState)) {
      toast.show({
        description: validation.errorMessage || 'Validation failed',
        duration: 3000,
      });
      return false;
    }

    return true;
  }, [wizardState, currentStepConfig, toast]);

  // Navigate to next step
  const handleNext = useCallback(() => {
    if (!validateStep()) {
      return;
    }

    const nextStep = wizardState.currentStep + 1;

    if (nextStep < WIZARD_STEPS.length) {
      // Mark current step as completed
      const completedSteps = [...wizardState.transferProgress.completedSteps, wizardState.currentStep];

      updateWizardState({
        currentStep: nextStep,
        transferProgress: {
          ...wizardState.transferProgress,
          completedSteps,
        },
      });
    } else {
      // Wizard complete
      handleComplete();
    }
  }, [wizardState, validateStep, updateWizardState]);

  // Navigate to previous step
  const handleBack = useCallback(() => {
    if (wizardState.currentStep > 0) {
      updateWizardState({
        currentStep: wizardState.currentStep - 1,
      });
    }
  }, [wizardState.currentStep, updateWizardState]);

  // Skip current step (if skippable)
  const handleSkip = useCallback(() => {
    if (!currentStepConfig.skippable) {
      return;
    }

    const nextStep = wizardState.currentStep + 1;
    updateWizardState({ currentStep: nextStep });
  }, [wizardState.currentStep, currentStepConfig.skippable, updateWizardState]);

  // Complete wizard
  const handleComplete = useCallback(() => {
    // Calculate final metrics
    const totalMentalLoad = wizardState.selectedTasks
      .filter(t => t.selected)
      .reduce((sum, t) => sum + t.mentalLoadScore, 0);

    const totalTime = wizardState.selectedTasks
      .filter(t => t.selected)
      .reduce((sum, t) => sum + t.estimatedTime, 0);

    const finalState: TransferWizardState = {
      ...wizardState,
      estimatedMentalLoadReduction: totalMentalLoad,
      estimatedTimeReclaimed: totalTime,
      transferProgress: {
        ...wizardState.transferProgress,
        completedSteps: WIZARD_STEPS.map((_, i) => i),
        estimatedCompletion: new Date(
          Date.now() + 7 * 24 * 60 * 60 * 1000
        ).toISOString(), // 7 days from now
      },
    };

    // Call completion callback
    if (onComplete) {
      onComplete(finalState);
    }

    toast.show({
      description: `${t('delegation:transfer.completed')}: ${t('delegation:transfer.completedDescription', {
        tasks: wizardState.selectedTasks.filter(t => t.selected).length,
        partner: wizardState.selectedPartner?.name,
      })}`,
      duration: 4000,
    });

    onClose();
  }, [wizardState, onComplete, onClose, toast, t]);

  // Handle close with confirmation
  const handleCloseWithConfirmation = useCallback(() => {
    if (wizardState.currentStep > 0) {
      Alert.alert(
        t('common:confirmExit'),
        t('delegation:transfer.exitConfirmation'),
        [
          { text: t('common:cancel'), style: 'cancel' },
          {
            text: t('common:exit'),
            style: 'destructive',
            onPress: onClose,
          },
        ]
      );
    } else {
      onClose();
    }
  }, [wizardState.currentStep, onClose, t]);

  // Render step content
  const renderStepContent = () => {
    switch (currentStepConfig.component) {
      case 'TaskSelection':
        return (
          <TaskSelectionStep
            wizardState={wizardState}
            onUpdate={updateWizardState}
          />
        );

      case 'PartnerAssessment':
        return (
          <PartnerAssessmentStep
            wizardState={wizardState}
            onUpdate={updateWizardState}
          />
        );

      case 'InstructionGenerator':
        return (
          <InstructionGeneratorStep
            wizardState={wizardState}
            onUpdate={updateWizardState}
          />
        );

      case 'HandoffChecklist':
        return (
          <HandoffChecklistStep
            wizardState={wizardState}
            onUpdate={updateWizardState}
          />
        );

      case 'FollowUpScheduler':
        return (
          <FollowUpSchedulerStep
            wizardState={wizardState}
            onUpdate={updateWizardState}
          />
        );

      case 'ReviewConfirm':
        return (
          <ReviewConfirmStep
            wizardState={wizardState}
            onUpdate={updateWizardState}
          />
        );

      default:
        return <Text>Unknown step</Text>;
    }
  };

  const progressPercent = ((wizardState.currentStep) / WIZARD_STEPS.length) * 100;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleCloseWithConfirmation}
    >
      <Box flex={1} bg="white" safeArea>
        {/* Header */}
        <HStack
          px={4}
          py={3}
          alignItems="center"
          justifyContent="space-between"
          borderBottomWidth={1}
          borderBottomColor="gray.200"
        >
          <VStack flex={1}>
            <Heading size="md">{t('delegation:transfer.title')}</Heading>
            <Text fontSize="xs" color="gray.600">
              {t('delegation:transfer.step')} {wizardState.currentStep + 1} {t('common:of')} {WIZARD_STEPS.length}
            </Text>
          </VStack>
          <IconButton
            icon={<CloseIcon />}
            onPress={handleCloseWithConfirmation}
            variant="ghost"
          />
        </HStack>

        {/* Progress Bar */}
        <Box px={4} pt={3}>
          <Progress value={progressPercent} colorScheme="primary" />
          <HStack justifyContent="space-between" mt={1}>
            {WIZARD_STEPS.map((step, index) => (
              <Box
                key={step.id}
                w={`${100 / WIZARD_STEPS.length}%`}
                alignItems="center"
              >
                <Icon
                  as={MaterialCommunityIcons}
                  name={
                    wizardState.transferProgress.completedSteps.includes(index)
                      ? 'check-circle'
                      : index === wizardState.currentStep
                      ? 'circle-outline'
                      : 'circle-outline'
                  }
                  size="xs"
                  color={
                    wizardState.transferProgress.completedSteps.includes(index)
                      ? 'success.500'
                      : index === wizardState.currentStep
                      ? 'primary.500'
                      : 'gray.300'
                  }
                />
              </Box>
            ))}
          </HStack>
        </Box>

        {/* Step Header */}
        <Box px={4} pt={4} pb={2}>
          <Heading size="sm" mb={1}>
            {currentStepConfig.title}
          </Heading>
          <Text fontSize="sm" color="gray.600">
            {currentStepConfig.description}
          </Text>
          {currentStepConfig.helpText && (
            <HStack
              mt={2}
              p={2}
              bg="info.50"
              borderRadius="md"
              alignItems="flex-start"
            >
              <Icon
                as={MaterialCommunityIcons}
                name="information-outline"
                size="sm"
                color="info.600"
                mr={2}
              />
              <Text fontSize="xs" color="info.700" flex={1}>
                {currentStepConfig.helpText}
              </Text>
            </HStack>
          )}
        </Box>

        {/* Step Content */}
        <Box flex={1} px={4}>
          {renderStepContent()}
        </Box>

        {/* Footer */}
        <HStack
          p={4}
          space={2}
          borderTopWidth={1}
          borderTopColor="gray.200"
          bg="white"
        >
          {/* Back Button */}
          <Button
            flex={1}
            variant="outline"
            onPress={handleBack}
            isDisabled={wizardState.currentStep === 0}
            leftIcon={<Icon as={MaterialCommunityIcons} name="chevron-left" />}
          >
            {t('common:back')}
          </Button>

          {/* Skip Button (if applicable) */}
          {currentStepConfig.skippable && (
            <Button flex={1} variant="ghost" onPress={handleSkip}>
              {t('common:skip')}
            </Button>
          )}

          {/* Next/Complete Button */}
          <Button
            flex={1}
            onPress={handleNext}
            rightIcon={
              <Icon
                as={MaterialCommunityIcons}
                name={
                  wizardState.currentStep === WIZARD_STEPS.length - 1
                    ? 'check'
                    : 'chevron-right'
                }
              />
            }
          >
            {wizardState.currentStep === WIZARD_STEPS.length - 1
              ? t('delegation:transfer.complete')
              : t('common:next')}
          </Button>
        </HStack>
      </Box>
    </Modal>
  );
};

const styles = StyleSheet.create({
  // Add any additional styles here
});
