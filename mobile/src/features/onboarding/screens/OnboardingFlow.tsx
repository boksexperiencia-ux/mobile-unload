import React, { useEffect, useState } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  useToast,
  Heading,
  Card,
  Modal,
  Alert,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useNavigation, router } from '@/utils/navigation';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  startOnboarding,
  nextStep,
  previousStep,
  completeStep,
  skipStep,
  completeOnboarding,
  showSkipDialog,
  selectOnboardingState,
  selectIsOnboardingComplete,
  selectCurrentStep,
} from '../store/onboardingSlice';
import { performMentalLoadAssessment } from '../../mentalLoad/store/mentalLoadSlice';

// Import components
import { OnboardingProgress, StepDotIndicator } from '../components/OnboardingProgress';
import MentalLoadQuiz from '../components/MentalLoadQuiz';
import PartnerInvitationScreen from '../components/PartnerInvitation';
import DelegationPreferencesScreen from '../components/DelegationPreferences';
import AutomationConfigurationScreen from '../components/AutomationConfiguration';

interface OnboardingFlowProps {
  startFromStep?: number;
  onComplete?: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  startFromStep = 0,
  onComplete,
}) => {
  const { t } = useTranslation('onboarding');
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const toast = useToast();

  const onboardingState = useAppSelector(selectOnboardingState);
  const isCompleted = useAppSelector(selectIsOnboardingComplete);
  const currentStepIndex = useAppSelector(selectCurrentStep);

  const [showSkipModal, setShowSkipModal] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Define onboarding steps
  const steps = [
    {
      id: 'welcome',
      title: t('steps.welcome'),
      icon: 'waving-hand' as keyof typeof MaterialIcons.glyphMap,
      component: 'welcome',
      canSkip: false,
    },
    {
      id: 'assessment',
      title: t('steps.assessment'),
      icon: 'psychology' as keyof typeof MaterialIcons.glyphMap,
      component: 'quiz',
      canSkip: true,
    },
    {
      id: 'partner',
      title: t('steps.partner'),
      icon: 'people' as keyof typeof MaterialIcons.glyphMap,
      component: 'partner',
      canSkip: true,
    },
    {
      id: 'delegation',
      title: t('steps.delegation'),
      icon: 'share' as keyof typeof MaterialIcons.glyphMap,
      component: 'delegation',
      canSkip: true,
    },
    {
      id: 'automation',
      title: t('steps.automation'),
      icon: 'settings-suggest' as keyof typeof MaterialIcons.glyphMap,
      component: 'automation',
      canSkip: true,
    },
  ];

  // Initialize onboarding on mount
  useEffect(() => {
    if (!onboardingState.startedAt) {
      dispatch(startOnboarding());
    }
    if (startFromStep > 0) {
      // Jump to specific step if requested
      for (let i = 0; i < startFromStep; i++) {
        dispatch(nextStep());
      }
    }
  }, []);

  // Handle onboarding completion
  useEffect(() => {
    if (isCompleted && onComplete) {
      onComplete();
    } else if (isCompleted) {
      // Default navigation after completion
      router.replace('/dashboard');
    }
  }, [isCompleted]);

  const handleStepComplete = () => {
    setIsTransitioning(true);
    const currentStep = steps[currentStepIndex];

    // Mark step as completed
    dispatch(completeStep(currentStep.id));

    // Move to next step or complete onboarding
    if (currentStepIndex < steps.length - 1) {
      dispatch(nextStep());
    } else {
      handleCompleteOnboarding();
    }

    setTimeout(() => setIsTransitioning(false), 300);
  };

  const handleSkipStep = () => {
    const currentStep = steps[currentStepIndex];

    if (currentStep.canSkip) {
      dispatch(skipStep(currentStep.id));

      if (currentStepIndex < steps.length - 1) {
        dispatch(nextStep());
      } else {
        handleCompleteOnboarding();
      }

      setShowSkipModal(false);

      toast.show({
        description: t('stepSkipped'),
      });
    }
  };

  const handleCompleteOnboarding = async () => {
    try {
      // Perform final mental load assessment if quiz was completed
      if (onboardingState.assessmentCompleted) {
        const user = { userId: 'current-user', familyId: 'family-id' }; // Get from auth state
        await dispatch(performMentalLoadAssessment(user));
      }

      // Complete onboarding
      dispatch(completeOnboarding());

      toast.show({
        description: t('completed'),
      });
    } catch (error) {
      toast.show({
        description: t('completionError'),
      });
    }
  };

  const handlePreviousStep = () => {
    if (currentStepIndex > 0) {
      setIsTransitioning(true);
      dispatch(previousStep());
      setTimeout(() => setIsTransitioning(false), 300);
    }
  };

  const renderStepContent = () => {
    const currentStep = steps[currentStepIndex];

    switch (currentStep.component) {
      case 'welcome':
        return <WelcomeScreen onContinue={handleStepComplete} />;
      case 'quiz':
        return (
          <MentalLoadQuiz
            onComplete={handleStepComplete}
            onSkip={() => setShowSkipModal(true)}
          />
        );
      case 'partner':
        return (
          <PartnerInvitationScreen
            onComplete={handleStepComplete}
            onSkip={() => setShowSkipModal(true)}
          />
        );
      case 'delegation':
        return (
          <DelegationPreferencesScreen
            onComplete={handleStepComplete}
            onSkip={() => setShowSkipModal(true)}
          />
        );
      case 'automation':
        return (
          <AutomationConfigurationScreen
            onComplete={handleStepComplete}
            onSkip={() => setShowSkipModal(true)}
          />
        );
      default:
        return null;
    }
  };

  const preparedSteps = steps.map((step, index) => ({
    ...step,
    isCompleted: onboardingState.completedSteps.includes(step.id),
    isSkipped: onboardingState.skippedSteps.includes(step.id),
    isCurrent: index === currentStepIndex,
  }));

  return (
    <Box flex={1} bg="gray.50" safeArea>
      <VStack flex={1}>
        {/* Header with Progress */}
        <Box bg="white" px={4} pt={4} pb={2} shadow={1}>
          <VStack space={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <Heading size="sm">{t('title')}</Heading>
              {steps[currentStepIndex].canSkip && (
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => setShowSkipModal(true)}
                >
                  {t('skip')}
                </Button>
              )}
            </HStack>
            <OnboardingProgress
              currentStep={currentStepIndex}
              totalSteps={steps.length}
              steps={preparedSteps}
              showLabels={false}
            />
          </VStack>
        </Box>

        {/* Content Area */}
        <Box flex={1} opacity={isTransitioning ? 0.5 : 1}>
          {renderStepContent()}
        </Box>

        {/* Navigation Footer */}
        {steps[currentStepIndex].component === 'welcome' && (
          <Box bg="white" px={4} py={3} shadow={-1}>
            <HStack justifyContent="space-between">
              <Button
                variant="outline"
                leftIcon={<MaterialIcons name="arrow-back" size={16} />}
                onPress={handlePreviousStep}
                isDisabled={currentStepIndex === 0}
              >
                {t('back')}
              </Button>
              <StepDotIndicator
                steps={steps.length}
                currentStep={currentStepIndex}
                completedSteps={onboardingState.completedSteps.map((id) =>
                  steps.findIndex((s) => s.id === id)
                )}
                skippedSteps={onboardingState.skippedSteps.map((id) =>
                  steps.findIndex((s) => s.id === id)
                )}
              />
              <Box width={20} />
            </HStack>
          </Box>
        )}
      </VStack>

      {/* Skip Confirmation Modal */}
      <Modal isOpen={showSkipModal} onClose={() => setShowSkipModal(false)} size="md">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>{t('skipModal.title')}</Modal.Header>
          <Modal.Body>
            <VStack space={3}>
              <Text>{t('skipModal.message')}</Text>
              <Alert status="info" colorScheme="info">
                <HStack space={2} alignItems="center">
                  <Alert.Icon />
                  <Text fontSize="sm">{t('skipModal.canSetupLater')}</Text>
                </HStack>
              </Alert>
            </VStack>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button variant="ghost" onPress={() => setShowSkipModal(false)}>
                {t('common:cancel')}
              </Button>
              <Button colorScheme="warning" onPress={handleSkipStep}>
                {t('skipModal.confirm')}
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </Box>
  );
};

// Welcome Screen Component
const WelcomeScreen: React.FC<{ onContinue: () => void }> = ({ onContinue }) => {
  const { t } = useTranslation();

  return (
    <Box flex={1} p={6}>
      <VStack flex={1} justifyContent="center" space={6}>
        <VStack alignItems="center" space={4}>
          <MaterialIcons name="waving-hand" size={64} color="#6366F1" />
          <VStack alignItems="center" space={2}>
            <Heading size="xl" textAlign="center">
              {t('welcome.title')}
            </Heading>
            <Text fontSize="md" textAlign="center" color="gray.600">
              {t('welcome.subtitle')}
            </Text>
          </VStack>
        </VStack>

        <Card bg="primary.50" p={4}>
          <VStack space={3}>
            <Text fontSize="md" fontWeight="medium" color="primary.700">
              {t('welcome.whatToExpect')}
            </Text>
            <VStack space={2}>
              {[
                'assessMentalLoad',
                'invitePartner',
                'setupDelegation',
                'configureAutomation',
              ].map((item) => (
                <HStack key={item} alignItems="center" space={2}>
                  <MaterialIcons name="check-circle" size={16} color="#6366F1" />
                  <Text flex={1} fontSize="sm" color="primary.700">
                    {t(`onboarding.welcome.expectations.${item}`)}
                  </Text>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Card>

        <VStack space={3}>
          <Text fontSize="sm" textAlign="center" color="gray.600">
            {t('welcome.timeEstimate')}
          </Text>
          <Button size="lg" onPress={onContinue}>
            {t('welcome.getStarted')}
          </Button>
        </VStack>
      </VStack>
    </Box>
  );
};

export default OnboardingFlow;