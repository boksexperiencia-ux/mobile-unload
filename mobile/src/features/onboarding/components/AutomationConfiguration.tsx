import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Checkbox,
  useToast,
  Heading,
  Card,
  Badge,
  ScrollView,
  Alert,
  Pressable,
  Modal,
  Divider,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  toggleAutomation,
  completeAutomationSetup,
  selectAutomationSuggestions,
  selectEstimatedTimeSaved,
  selectQuizResult,
  AutomationSuggestion,
} from '../store/onboardingSlice';

interface AutomationConfigurationProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const AutomationConfigurationScreen: React.FC<AutomationConfigurationProps> = ({
  onComplete,
  onSkip,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const automations = useAppSelector(selectAutomationSuggestions);
  const totalTimeSaved = useAppSelector(selectEstimatedTimeSaved);
  const quizResult = useAppSelector(selectQuizResult);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState<AutomationSuggestion | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Group automations by category
  const automationsByCategory = useMemo(() => {
    const grouped = automations.reduce((acc, automation) => {
      if (!acc[automation.category]) {
        acc[automation.category] = [];
      }
      acc[automation.category].push(automation);
      return acc;
    }, {} as Record<string, AutomationSuggestion[]>);

    return grouped;
  }, [automations]);

  // Get recommended automations based on quiz results
  const recommendedAutomations = useMemo(() => {
    if (!quizResult?.automationOpportunities) return [];

    return automations.filter((automation) =>
      quizResult.automationOpportunities.some((opportunity) =>
        automation.title.toLowerCase().includes(opportunity.toLowerCase()) ||
        automation.description.toLowerCase().includes(opportunity.toLowerCase())
      )
    );
  }, [automations, quizResult]);

  const handleToggleAutomation = (automationId: string) => {
    dispatch(toggleAutomation(automationId));
  };

  const handleSaveConfiguration = async () => {
    setIsSubmitting(true);

    try {
      dispatch(completeAutomationSetup());

      const selectedCount = automations.filter((a) => a.selected).length;

      if (selectedCount > 0) {
        toast.show({
          description: t('onboarding.automation.savedWithCount', {
            count: selectedCount,
            time: formatTimeSaved(totalTimeSaved),
          }),
        });
      } else {
        toast.show({
          description: t('onboarding.automation.savedNoSelection'),
        });
      }

      onComplete();
    } catch (error) {
      toast.show({
        description: t('onboarding.automation.saveError'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimeSaved = (minutes: number): string => {
    if (minutes < 60) {
      return t('onboarding.automation.minutesPerWeek', { minutes });
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return t('onboarding.automation.hoursPerWeek', { hours });
    }
    return t('onboarding.automation.hoursAndMinutesPerWeek', { hours, minutes: remainingMinutes });
  };

  const getDifficultyColor = (difficulty: AutomationSuggestion['difficulty']): string => {
    const colors = {
      easy: 'success',
      medium: 'warning',
      hard: 'danger',
    };
    return colors[difficulty] || 'gray';
  };

  const getCostColor = (cost: AutomationSuggestion['cost']): string => {
    const colors = {
      free: 'success',
      low: 'info',
      medium: 'warning',
      high: 'danger',
    };
    return colors[cost as keyof typeof colors] || 'gray';
  };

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
    };
    return iconMap[category] || 'settings';
  };

  return (
    <Box flex={1} bg="gray.50">
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <Card bg="white" p={6}>
            <VStack space={4}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="settings-suggest" size={32} color="#6366F1" />
                <VStack flex={1}>
                  <Heading size="md">{t('onboarding.automation.title')}</Heading>
                  <Text fontSize="sm" color="gray.600">
                    {t('onboarding.automation.subtitle')}
                  </Text>
                </VStack>
              </HStack>

              {/* Time Savings Summary */}
              {totalTimeSaved > 0 && (
                <Box bg="green.50" p={3} borderRadius="md">
                  <HStack alignItems="center" space={2}>
                    <MaterialIcons name="schedule" size={20} color="#10B981" />
                    <VStack flex={1}>
                      <Text fontSize="sm" fontWeight="medium" color="green.700">
                        {t('onboarding.automation.potentialSavings')}
                      </Text>
                      <Text fontSize="lg" fontWeight="bold" color="green.800">
                        {formatTimeSaved(totalTimeSaved)}
                      </Text>
                    </VStack>
                  </HStack>
                </Box>
              )}

              {/* Personalized Recommendations */}
              {recommendedAutomations.length > 0 && (
                <Alert status="info" colorScheme="primary">
                  <HStack space={2} alignItems="flex-start">
                    <Alert.Icon mt={1} />
                    <VStack flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        {t('onboarding.automation.recommendedTitle')}
                      </Text>
                      <Text fontSize="xs" color="gray.700" mt={1}>
                        {t('onboarding.automation.recommendedDescription')}
                      </Text>
                    </VStack>
                  </HStack>
                </Alert>
              )}
            </VStack>
          </Card>

          {/* Category Filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space={2}>
              <Button
                size="sm"
                variant={selectedCategory === null ? 'solid' : 'outline'}
                onPress={() => setSelectedCategory(null)}
              >
                {t('onboarding.automation.allCategories')}
              </Button>
              {Object.keys(automationsByCategory).map((category) => (
                <Button
                  key={category}
                  size="sm"
                  variant={selectedCategory === category ? 'solid' : 'outline'}
                  leftIcon={<MaterialIcons name={getCategoryIcon(category)} size={16} />}
                  onPress={() => setSelectedCategory(category)}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Button>
              ))}
            </HStack>
          </ScrollView>

          {/* Automation Options */}
          <VStack space={3}>
            {Object.entries(automationsByCategory)
              .filter(([category]) => !selectedCategory || category === selectedCategory)
              .map(([category, categoryAutomations]) => (
                <VStack key={category} space={3}>
                  {/* Category Header */}
                  <HStack alignItems="center" space={2} px={2}>
                    <MaterialIcons name={getCategoryIcon(category)} size={20} color="#6B7280" />
                    <Text fontSize="md" fontWeight="medium" color="gray.700">
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </Text>
                    <Badge colorScheme="gray" variant="subtle">
                      {categoryAutomations.filter((a) => a.selected).length}/{categoryAutomations.length}
                    </Badge>
                  </HStack>

                  {/* Automation Cards */}
                  {categoryAutomations.map((automation) => {
                    const isRecommended = recommendedAutomations.includes(automation);

                    return (
                      <Pressable
                        key={automation.id}
                        onPress={() => handleToggleAutomation(automation.id)}
                      >
                        <Card
                          bg={automation.selected ? 'primary.50' : 'white'}
                          borderColor={automation.selected ? 'primary.500' : 'gray.200'}
                          borderWidth={automation.selected ? 2 : 1}
                          p={4}
                        >
                          <VStack space={3}>
                            {/* Main Content */}
                            <HStack alignItems="flex-start" space={3}>
                              <Checkbox
                                value={automation.id}
                                isChecked={automation.selected}
                                onChange={() => {}}
                                mt={1}
                              />
                              <VStack flex={1} space={2}>
                                <HStack alignItems="center" space={2}>
                                  <Text fontWeight="medium" flex={1}>
                                    {automation.title}
                                  </Text>
                                  {isRecommended && (
                                    <Badge colorScheme="primary" variant="solid" size="sm">
                                      {t('onboarding.automation.recommended')}
                                    </Badge>
                                  )}
                                </HStack>

                                <Text fontSize="sm" color="gray.600">
                                  {automation.description}
                                </Text>

                                {/* Metadata */}
                                <HStack space={3} flexWrap="wrap">
                                  <HStack alignItems="center" space={1}>
                                    <MaterialIcons name="schedule" size={14} color="#6B7280" />
                                    <Text fontSize="xs" color="gray.600">
                                      {automation.estimatedTimeSaved} {t('onboarding.automation.minWeek')}
                                    </Text>
                                  </HStack>

                                  <Badge
                                    colorScheme={getDifficultyColor(automation.difficulty)}
                                    variant="subtle"
                                    size="sm"
                                  >
                                    {t(`onboarding.automation.difficulty.${automation.difficulty}`)}
                                  </Badge>

                                  {automation.cost && (
                                    <Badge
                                      colorScheme={getCostColor(automation.cost)}
                                      variant="subtle"
                                      size="sm"
                                    >
                                      {t(`onboarding.automation.cost.${automation.cost}`)}
                                    </Badge>
                                  )}
                                </HStack>

                                {/* Tools */}
                                {automation.tools && automation.tools.length > 0 && (
                                  <HStack alignItems="center" space={1}>
                                    <Text fontSize="xs" color="gray.500">
                                      {t('onboarding.automation.tools')}:
                                    </Text>
                                    <Text fontSize="xs" color="gray.700" numberOfLines={1}>
                                      {automation.tools.join(', ')}
                                    </Text>
                                  </HStack>
                                )}

                                {/* View Details Button */}
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onPress={(e) => {
                                    e.stopPropagation();
                                    setShowDetailsModal(automation);
                                  }}
                                >
                                  {t('onboarding.automation.viewDetails')}
                                </Button>
                              </VStack>
                            </HStack>
                          </VStack>
                        </Card>
                      </Pressable>
                    );
                  })}
                </VStack>
              ))}
          </VStack>

          {/* Benefits Summary */}
          <Card bg="blue.50" p={4}>
            <VStack space={3}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="auto-awesome" size={20} color="#3B82F6" />
                <Text fontSize="md" fontWeight="medium" color="blue.700">
                  {t('onboarding.automation.benefitsTitle')}
                </Text>
              </HStack>
              <VStack space={2} pl={7}>
                {['moreTime', 'reducedStress', 'consistency', 'efficiency'].map((benefit) => (
                  <HStack key={benefit} alignItems="center" space={2}>
                    <MaterialIcons name="check-circle" size={14} color="#3B82F6" />
                    <Text fontSize="xs" color="blue.700">
                      {t(`onboarding.automation.benefits.${benefit}`)}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          </Card>

          {/* Actions */}
          <VStack space={3}>
            <Button size="lg" onPress={handleSaveConfiguration} isLoading={isSubmitting}>
              {t('onboarding.automation.save')}
            </Button>

            {onSkip && (
              <Button variant="ghost" onPress={onSkip}>
                {t('onboarding.automation.skipForNow')}
              </Button>
            )}
          </VStack>
        </VStack>
      </ScrollView>

      {/* Details Modal */}
      <Modal
        isOpen={showDetailsModal !== null}
        onClose={() => setShowDetailsModal(null)}
        size="lg"
      >
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>{showDetailsModal?.title}</Modal.Header>
          <Modal.Body>
            <VStack space={3}>
              <Text fontSize="sm">{showDetailsModal?.description}</Text>

              <Divider />

              <VStack space={2}>
                <HStack justifyContent="space-between">
                  <Text fontSize="sm" fontWeight="medium">
                    {t('onboarding.automation.estimatedSavings')}:
                  </Text>
                  <Text fontSize="sm">
                    {showDetailsModal?.estimatedTimeSaved} {t('onboarding.automation.minWeek')}
                  </Text>
                </HStack>

                <HStack justifyContent="space-between">
                  <Text fontSize="sm" fontWeight="medium">
                    {t('onboarding.automation.difficultyLevel')}:
                  </Text>
                  <Badge
                    colorScheme={getDifficultyColor(showDetailsModal?.difficulty || 'easy')}
                    variant="subtle"
                  >
                    {t(`onboarding.automation.difficulty.${showDetailsModal?.difficulty}`)}
                  </Badge>
                </HStack>

                {showDetailsModal?.cost && (
                  <HStack justifyContent="space-between">
                    <Text fontSize="sm" fontWeight="medium">
                      {t('onboarding.automation.costLevel')}:
                    </Text>
                    <Badge
                      colorScheme={getCostColor(showDetailsModal.cost)}
                      variant="subtle"
                    >
                      {t(`onboarding.automation.cost.${showDetailsModal.cost}`)}
                    </Badge>
                  </HStack>
                )}
              </VStack>

              {showDetailsModal?.tools && showDetailsModal.tools.length > 0 && (
                <>
                  <Divider />
                  <VStack space={2}>
                    <Text fontSize="sm" fontWeight="medium">
                      {t('onboarding.automation.suggestedTools')}:
                    </Text>
                    <VStack space={1}>
                      {showDetailsModal.tools.map((tool, index) => (
                        <HStack key={index} alignItems="center" space={2}>
                          <MaterialIcons name="check" size={14} color="#10B981" />
                          <Text fontSize="sm">{tool}</Text>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>
                </>
              )}
            </VStack>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button variant="ghost" onPress={() => setShowDetailsModal(null)}>
                {t('common.close')}
              </Button>
              <Button
                onPress={() => {
                  if (showDetailsModal) {
                    handleToggleAutomation(showDetailsModal.id);
                    setShowDetailsModal(null);
                  }
                }}
              >
                {showDetailsModal?.selected
                  ? t('onboarding.automation.deselect')
                  : t('onboarding.automation.select')}
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </Box>
  );
};

export default AutomationConfigurationScreen;