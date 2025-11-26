import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Button,
  Switch,
  Select,
  CheckIcon,
  useToast,
  Heading,
  Card,
  Badge,
  Progress,
  ScrollView,
  TextArea,
  Alert,
  Slider,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  setDelegationPreference,
  completeDelegationSetup,
  selectQuizResult,
  selectPartnerInvitations,
  DelegationPreference,
} from '../store/onboardingSlice';
import { selectCategories } from '../../mentalLoad/store/mentalLoadSlice';

interface DelegationPreferencesProps {
  onComplete: () => void;
  onSkip?: () => void;
}

export const DelegationPreferencesScreen: React.FC<DelegationPreferencesProps> = ({
  onComplete,
  onSkip,
}) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const quizResult = useAppSelector(selectQuizResult);
  const partnerInvitations = useAppSelector(selectPartnerInvitations);
  const mentalLoadCategories = useAppSelector(selectCategories);

  const [preferences, setPreferences] = useState<Map<string, DelegationPreference>>(new Map());
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize preferences based on quiz results
  useEffect(() => {
    if (quizResult?.categoryScores) {
      const initialPreferences = new Map<string, DelegationPreference>();

      mentalLoadCategories.forEach((category) => {
        const categoryScore = quizResult.categoryScores[category.id] || 0;
        const shouldDelegate = categoryScore > 60; // Suggest delegation for high-load categories

        initialPreferences.set(category.id, {
          categoryId: category.id,
          willingToDelegate: shouldDelegate,
          frequency: shouldDelegate ? 'sometimes' : 'rarely',
          preferredDelegatee: partnerInvitations[0]?.name || undefined,
          notes: '',
        });
      });

      setPreferences(initialPreferences);
    }
  }, [quizResult, mentalLoadCategories, partnerInvitations]);

  const handleToggleWillingness = (categoryId: string) => {
    const current = preferences.get(categoryId);
    if (current) {
      const updated = { ...current, willingToDelegate: !current.willingToDelegate };
      setPreferences(new Map(preferences).set(categoryId, updated));
    }
  };

  const handleFrequencyChange = (categoryId: string, frequency: DelegationPreference['frequency']) => {
    const current = preferences.get(categoryId);
    if (current) {
      const updated = { ...current, frequency };
      setPreferences(new Map(preferences).set(categoryId, updated));
    }
  };

  const handleNotesChange = (categoryId: string, notes: string) => {
    const current = preferences.get(categoryId);
    if (current) {
      const updated = { ...current, notes };
      setPreferences(new Map(preferences).set(categoryId, updated));
    }
  };

  const handleSavePreferences = async () => {
    setIsSubmitting(true);

    try {
      // Save all preferences to Redux store
      preferences.forEach((preference) => {
        dispatch(setDelegationPreference(preference));
      });

      dispatch(completeDelegationSetup());

      toast.show({
        description: t('onboarding.delegation.saved'),
      });

      onComplete();
    } catch (error) {
      toast.show({
        description: t('onboarding.delegation.saveError'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCategoryRecommendation = (categoryId: string): string | null => {
    if (!quizResult?.suggestedDelegations) return null;

    // Check if this category has specific delegation suggestions
    const categoryScore = quizResult.categoryScores[categoryId] || 0;
    if (categoryScore > 70) {
      return t('onboarding.delegation.highLoadRecommendation');
    } else if (categoryScore > 50) {
      return t('onboarding.delegation.moderateLoadRecommendation');
    }
    return null;
  };

  const getFrequencyColor = (frequency: DelegationPreference['frequency']): string => {
    const colors = {
      always: 'success',
      sometimes: 'info',
      rarely: 'warning',
      never: 'danger',
    };
    return colors[frequency] || 'gray';
  };

  const calculateDelegationScore = (): number => {
    let willingCount = 0;
    const totalCategories = preferences.size;

    preferences.forEach((pref) => {
      if (pref.willingToDelegate) {
        willingCount++;
      }
    });

    return totalCategories > 0 ? (willingCount / totalCategories) * 100 : 0;
  };

  return (
    <Box flex={1} bg="gray.50">
      <ScrollView>
        <VStack space={4} p={4}>
          {/* Header */}
          <Card bg="white" p={6}>
            <VStack space={4}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="share" size={32} color="#6366F1" />
                <VStack flex={1}>
                  <Heading size="md">{t('onboarding.delegation.title')}</Heading>
                  <Text fontSize="sm" color="gray.600">
                    {t('onboarding.delegation.subtitle')}
                  </Text>
                </VStack>
              </HStack>

              {/* Delegation Score */}
              <Box>
                <HStack justifyContent="space-between" mb={2}>
                  <Text fontSize="sm" fontWeight="medium">
                    {t('onboarding.delegation.willingnessScore')}
                  </Text>
                  <Text fontSize="sm" color="primary.600" fontWeight="bold">
                    {Math.round(calculateDelegationScore())}%
                  </Text>
                </HStack>
                <Progress
                  value={calculateDelegationScore()}
                  colorScheme="primary"
                  size="sm"
                />
                <Text fontSize="xs" color="gray.600" mt={1}>
                  {t('onboarding.delegation.scoreDescription')}
                </Text>
              </Box>

              {/* Suggested Delegations Alert */}
              {quizResult?.suggestedDelegations && quizResult.suggestedDelegations.length > 0 && (
                <Alert status="info" colorScheme="primary">
                  <HStack space={2} alignItems="flex-start">
                    <Alert.Icon mt={1} />
                    <VStack flex={1}>
                      <Text fontSize="sm" fontWeight="medium">
                        {t('onboarding.delegation.suggestionsTitle')}
                      </Text>
                      <VStack space={1} mt={1}>
                        {quizResult.suggestedDelegations.slice(0, 3).map((suggestion, index) => (
                          <HStack key={index} alignItems="center" space={1}>
                            <Text fontSize="xs">•</Text>
                            <Text fontSize="xs" color="gray.700">
                              {suggestion}
                            </Text>
                          </HStack>
                        ))}
                      </VStack>
                    </VStack>
                  </HStack>
                </Alert>
              )}
            </VStack>
          </Card>

          {/* Category Preferences */}
          <VStack space={3}>
            {mentalLoadCategories.map((category) => {
              const preference = preferences.get(category.id);
              const recommendation = getCategoryRecommendation(category.id);
              const isExpanded = expandedCategory === category.id;
              const categoryScore = quizResult?.categoryScores[category.id] || 0;

              return (
                <Card key={category.id} bg="white" p={4}>
                  <VStack space={3}>
                    {/* Category Header */}
                    <HStack justifyContent="space-between" alignItems="center">
                      <HStack flex={1} alignItems="center" space={2}>
                        <MaterialIcons
                          name={category.icon as keyof typeof MaterialIcons.glyphMap || 'folder'}
                          size={24}
                          color={category.color}
                        />
                        <VStack flex={1}>
                          <Text fontWeight="medium">{category.name}</Text>
                          <HStack alignItems="center" space={2}>
                            <Text fontSize="xs" color="gray.600">
                              {t('onboarding.delegation.currentLoad')}:
                            </Text>
                            <Badge
                              colorScheme={categoryScore > 70 ? 'danger' : categoryScore > 40 ? 'warning' : 'success'}
                              variant="subtle"
                            >
                              {Math.round(categoryScore)}%
                            </Badge>
                          </HStack>
                        </VStack>
                      </HStack>
                      <Switch
                        size="sm"
                        isChecked={preference?.willingToDelegate || false}
                        onToggle={() => handleToggleWillingness(category.id)}
                      />
                    </HStack>

                    {/* Recommendation */}
                    {recommendation && preference?.willingToDelegate && (
                      <Box bg="blue.50" p={2} borderRadius="md">
                        <HStack alignItems="center" space={1}>
                          <MaterialIcons name="lightbulb-outline" size={14} color="#3B82F6" />
                          <Text fontSize="xs" color="blue.700">
                            {recommendation}
                          </Text>
                        </HStack>
                      </Box>
                    )}

                    {/* Delegation Details (when willing to delegate) */}
                    {preference?.willingToDelegate && (
                      <VStack space={3}>
                        {/* Frequency Selection */}
                        <FormControl>
                          <FormControl.Label>
                            <Text fontSize="sm">{t('onboarding.delegation.frequencyLabel')}</Text>
                          </FormControl.Label>
                          <Select
                            selectedValue={preference.frequency}
                            onValueChange={(value) => handleFrequencyChange(category.id, value as DelegationPreference['frequency'])}
                            _selectedItem={{
                              bg: 'primary.100',
                              endIcon: <CheckIcon size={4} />,
                            }}
                            size="sm"
                          >
                            <Select.Item label={t('onboarding.delegation.frequency.always')} value="always" />
                            <Select.Item label={t('onboarding.delegation.frequency.sometimes')} value="sometimes" />
                            <Select.Item label={t('onboarding.delegation.frequency.rarely')} value="rarely" />
                            <Select.Item label={t('onboarding.delegation.frequency.never')} value="never" />
                          </Select>
                        </FormControl>

                        {/* Expand/Collapse for Notes */}
                        <Button
                          variant="ghost"
                          size="sm"
                          rightIcon={
                            <MaterialIcons
                              name={isExpanded ? 'expand-less' : 'expand-more'}
                              size={16}
                            />
                          }
                          onPress={() => setExpandedCategory(isExpanded ? null : category.id)}
                        >
                          {t('onboarding.delegation.addNotes')}
                        </Button>

                        {/* Notes (when expanded) */}
                        {isExpanded && (
                          // @ts-ignore - NativeBase TextArea typing issue
                          <TextArea
                            value={preference.notes || ''}
                            onChangeText={(text) => handleNotesChange(category.id, text)}
                            placeholder={t('onboarding.delegation.notesPlaceholder')}
                            h={20}
                            fontSize="sm"
                          />
                        )}
                      </VStack>
                    )}
                  </VStack>
                </Card>
              );
            })}
          </VStack>

          {/* Tips for Successful Delegation */}
          <Card bg="primary.50" p={4}>
            <VStack space={3}>
              <HStack alignItems="center" space={2}>
                <MaterialIcons name="tips-and-updates" size={20} color="#6366F1" />
                <Text fontSize="md" fontWeight="medium" color="primary.700">
                  {t('onboarding.delegation.tipsTitle')}
                </Text>
              </HStack>
              <VStack space={2} pl={7}>
                {[
                  'startSmall',
                  'clearInstructions',
                  'regularCheckIns',
                  'showAppreciation',
                ].map((tip) => (
                  <HStack key={tip} alignItems="flex-start" space={2}>
                    <MaterialIcons name="check-circle" size={14} color="#6366F1" />
                    <Text flex={1} fontSize="xs" color="primary.700">
                      {t(`onboarding.delegation.tips.${tip}`)}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          </Card>

          {/* Actions */}
          <VStack space={3}>
            <Button
              size="lg"
              onPress={handleSavePreferences}
              isLoading={isSubmitting}
              isDisabled={preferences.size === 0}
            >
              {t('onboarding.delegation.save')}
            </Button>

            {onSkip && (
              <Button variant="ghost" onPress={onSkip}>
                {t('onboarding.delegation.skipForNow')}
              </Button>
            )}
          </VStack>
        </VStack>
      </ScrollView>
    </Box>
  );
};

// Helper to import FormControl
const FormControl = ({
  children,
  ...props
}: {
  children: React.ReactNode;
}) => {
  return <VStack space={1} {...props}>{children}</VStack>;
};

FormControl.Label = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};

export default DelegationPreferencesScreen;