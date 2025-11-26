import React, { useState, useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Alert,
  Platform,
} from 'react-native';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Switch,
  Badge,
  useTheme,
  Divider,
  Select,
  CheckIcon,
  FormControl,
  Slider,
  Radio,
} from 'native-base';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import { router } from '@/utils/navigation';
import {
  toggleAutomation,
  completeAutomationSetup,
  selectAutomationSuggestions,
  selectEstimatedTimeSaved,
  type AutomationSuggestion,
} from '@/features/onboarding/store/onboardingSlice';

interface AutomationCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  automations: AutomationConfig[];
}

interface AutomationConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  settings?: {
    frequency?: 'daily' | 'weekly' | 'monthly';
    time?: string;
    dayOfWeek?: string;
    dayOfMonth?: number;
    customOptions?: any;
  };
}

const automationCategories: AutomationCategory[] = [
  {
    id: 'meal_planning',
    title: 'Meal Planning',
    description: 'Automate meal planning and grocery lists',
    icon: 'restaurant',
    color: '#FF9800',
    automations: [
      {
        id: 'auto_meal_plan',
        name: 'Auto-generate weekly meal plans',
        description: 'Create meal plans based on family preferences and dietary restrictions',
        enabled: false,
        settings: {
          frequency: 'weekly',
          dayOfWeek: 'sunday',
        },
      },
      {
        id: 'auto_grocery_list',
        name: 'Auto-create grocery lists',
        description: 'Generate shopping lists from meal plans automatically',
        enabled: false,
        settings: {
          frequency: 'weekly',
        },
      },
      {
        id: 'recipe_suggestions',
        name: 'Smart recipe suggestions',
        description: 'Get AI-powered recipe recommendations based on preferences',
        enabled: false,
        settings: {
          frequency: 'daily',
        },
      },
    ],
  },
  {
    id: 'bill_management',
    title: 'Bill Management',
    description: 'Never miss a payment with automated reminders',
    icon: 'attach-money',
    color: '#9C27B0',
    automations: [
      {
        id: 'auto_pay_suggestions',
        name: 'Auto-pay setup suggestions',
        description: 'Get recommendations for bills to set up on autopay',
        enabled: false,
      },
      {
        id: 'bill_reminders',
        name: 'Bill payment reminders',
        description: 'Receive notifications before bills are due',
        enabled: false,
        settings: {
          frequency: 'monthly',
          time: '09:00',
        },
      },
      {
        id: 'expense_tracking',
        name: 'Automatic expense categorization',
        description: 'Auto-categorize transactions for budget tracking',
        enabled: false,
      },
    ],
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Smart calendar management',
    icon: 'event',
    color: '#00BCD4',
    automations: [
      {
        id: 'auto_accept_family',
        name: 'Auto-accept family events',
        description: 'Automatically accept calendar invitations from family members',
        enabled: false,
      },
      {
        id: 'birthday_reminders',
        name: 'Birthday & anniversary reminders',
        description: 'Never forget important dates with automatic reminders',
        enabled: false,
        settings: {
          time: '08:00',
        },
      },
      {
        id: 'schedule_conflicts',
        name: 'Conflict detection',
        description: 'Alert when scheduling conflicts arise',
        enabled: false,
      },
    ],
  },
  {
    id: 'delegation',
    title: 'Task Delegation',
    description: 'Smart task assignment and follow-up',
    icon: 'people',
    color: '#2196F3',
    automations: [
      {
        id: 'auto_suggest_delegation',
        name: 'Auto-suggest task delegation',
        description: 'Get AI suggestions for who should handle each task',
        enabled: false,
      },
      {
        id: 'follow_up_reminders',
        name: 'Follow-up reminders',
        description: 'Automatic reminders for delegated task follow-ups',
        enabled: false,
        settings: {
          frequency: 'daily',
          time: '18:00',
        },
      },
      {
        id: 'rotation_schedule',
        name: 'Task rotation scheduling',
        description: 'Automatically rotate recurring tasks among family members',
        enabled: false,
        settings: {
          frequency: 'weekly',
        },
      },
    ],
  },
  {
    id: 'daily_briefing',
    title: 'Daily Briefing',
    description: 'Personalized daily summaries',
    icon: 'today',
    color: '#4CAF50',
    automations: [
      {
        id: 'morning_briefing',
        name: 'Morning briefing delivery',
        description: "Start your day with today's priorities and schedule",
        enabled: false,
        settings: {
          time: '07:00',
        },
      },
      {
        id: 'evening_briefing',
        name: 'Evening briefing delivery',
        description: "Review today's accomplishments and tomorrow's tasks",
        enabled: false,
        settings: {
          time: '20:00',
        },
      },
      {
        id: 'briefing_content',
        name: 'Briefing content preferences',
        description: 'Customize what appears in your daily briefings',
        enabled: false,
        settings: {
          customOptions: {
            includeWeather: true,
            includeTasks: true,
            includeCalendar: true,
            includeMeals: true,
          },
        },
      },
    ],
  },
];

export default function AutomationConfigurationScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const [automationSettings, setAutomationSettings] = useState<{
    [categoryId: string]: { [automationId: string]: AutomationConfig };
  }>(() => {
    const initial: any = {};
    automationCategories.forEach((category) => {
      initial[category.id] = {};
      category.automations.forEach((automation) => {
        initial[category.id][automation.id] = { ...automation };
      });
    });
    return initial;
  });

  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const toggleAutomationEnabled = (categoryId: string, automationId: string) => {
    setAutomationSettings((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        [automationId]: {
          ...prev[categoryId][automationId],
          enabled: !prev[categoryId][automationId].enabled,
        },
      },
    }));
  };

  const updateAutomationSetting = (
    categoryId: string,
    automationId: string,
    settingKey: string,
    value: any
  ) => {
    setAutomationSettings((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        [automationId]: {
          ...prev[categoryId][automationId],
          settings: {
            ...prev[categoryId][automationId].settings,
            [settingKey]: value,
          },
        },
      },
    }));
  };

  const getEnabledCount = () => {
    let count = 0;
    Object.values(automationSettings).forEach((category) => {
      Object.values(category).forEach((automation) => {
        if (automation.enabled) count++;
      });
    });
    return count;
  };

  const getEstimatedTimeSaved = () => {
    const enabledCount = getEnabledCount();
    // Rough estimate: each automation saves about 30 minutes per week
    return enabledCount * 30;
  };

  const formatTimeSaved = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} ${t('common.minutes')}`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    if (remainingMinutes === 0) {
      return `${hours} ${t('common.hours')}`;
    }
    return `${hours} ${t('common.hours')} ${remainingMinutes} ${t('common.minutes')}`;
  };

  const handleSaveAutomation = async () => {
    try {
      // Save automation preferences to Redux
      dispatch(completeAutomationSetup());

      const enabledCount = getEnabledCount();
      if (enabledCount > 0) {
        Alert.alert(
          t('onboarding.automation.success'),
          t('onboarding.automation.successMessage', { count: enabledCount }),
          [
            {
              text: t('common.continue'),
              onPress: () => router.push('/dashboard'),
            },
          ]
        );
      } else {
        router.push('/dashboard');
      }
    } catch (error) {
      Alert.alert(
        t('onboarding.automation.error'),
        t('onboarding.automation.saveFailed')
      );
    }
  };

  const handleSkip = () => {
    Alert.alert(
      t('onboarding.automation.skipTitle'),
      t('onboarding.automation.skipMessage'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('common.skip'),
          onPress: () => router.push('/dashboard'),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <VStack space={6} p={6}>
        {/* Header */}
        <VStack space={3} alignItems="center">
          <Box bg="indigo.100" p={4} rounded="full">
            <MaterialCommunityIcons
              name="robot"
              size={48}
              color={theme.colors.indigo[600]}
            />
          </Box>
          <Text fontSize="2xl" fontWeight="bold" textAlign="center">
            {t('onboarding.automation.title')}
          </Text>
          <Text fontSize="md" color="gray.600" textAlign="center">
            {t('onboarding.automation.subtitle')}
          </Text>
        </VStack>

        {/* Time Savings Summary */}
        {getEnabledCount() > 0 && (
          <Box bg="green.50" p={4} rounded="lg">
            <HStack alignItems="center" space={3}>
              <MaterialIcons
                name="schedule"
                size={24}
                color={theme.colors.green[600]}
              />
              <VStack flex={1}>
                <Text fontSize="sm" color="green.700">
                  {t('onboarding.automation.estimatedSavings')}
                </Text>
                <Text fontSize="lg" fontWeight="bold" color="green.800">
                  {formatTimeSaved(getEstimatedTimeSaved())} {t('common.perWeek')}
                </Text>
              </VStack>
            </HStack>
          </Box>
        )}

        {/* Automation Categories */}
        <VStack space={3}>
          {automationCategories.map((category) => {
            const isExpanded = expandedCategory === category.id;
            const enabledInCategory = Object.values(
              automationSettings[category.id]
            ).filter((a) => a.enabled).length;

            return (
              <Box key={category.id}>
                {/* Category Header */}
                <TouchableOpacity
                  onPress={() =>
                    setExpandedCategory(isExpanded ? null : category.id)
                  }
                >
                  <HStack
                    bg="white"
                    p={4}
                    rounded="lg"
                    borderWidth={1}
                    borderColor="gray.200"
                    alignItems="center"
                    space={3}
                  >
                    <Box
                      bg={`${category.color}20`}
                      p={2}
                      rounded="lg"
                    >
                      <MaterialIcons
                        name={category.icon as any}
                        size={24}
                        color={category.color}
                      />
                    </Box>
                    <VStack flex={1}>
                      <HStack alignItems="center" space={2}>
                        <Text fontSize="lg" fontWeight="bold">
                          {t(`onboarding.automation.categories.${category.id}.title`)}
                        </Text>
                        {enabledInCategory > 0 && (
                          <Badge colorScheme="green" variant="subtle">
                            {enabledInCategory}
                          </Badge>
                        )}
                      </HStack>
                      <Text fontSize="sm" color="gray.600">
                        {t(`onboarding.automation.categories.${category.id}.description`)}
                      </Text>
                    </VStack>
                    <MaterialIcons
                      name={isExpanded ? 'expand-less' : 'expand-more'}
                      size={24}
                      color={theme.colors.gray[600]}
                    />
                  </HStack>
                </TouchableOpacity>

                {/* Category Automations */}
                {isExpanded && (
                  <VStack space={3} mt={3} px={2}>
                    {category.automations.map((automation) => {
                      const settings = automationSettings[category.id][automation.id];

                      return (
                        <Box
                          key={automation.id}
                          bg={settings.enabled ? 'primary.50' : 'gray.50'}
                          p={4}
                          rounded="lg"
                          borderWidth={1}
                          borderColor={settings.enabled ? 'primary.300' : 'gray.200'}
                        >
                          <VStack space={3}>
                            {/* Automation Toggle */}
                            <HStack justifyContent="space-between" alignItems="flex-start">
                              <VStack flex={1} mr={3}>
                                <Text fontSize="md" fontWeight="medium">
                                  {t(`onboarding.automation.${automation.id}.name`)}
                                </Text>
                                <Text fontSize="sm" color="gray.600" mt={1}>
                                  {t(`onboarding.automation.${automation.id}.description`)}
                                </Text>
                              </VStack>
                              <Switch
                                isChecked={settings.enabled}
                                onToggle={() =>
                                  toggleAutomationEnabled(category.id, automation.id)
                                }
                                accessibilityLabel={`Toggle ${automation.name}`}
                              />
                            </HStack>

                            {/* Automation Settings */}
                            {settings.enabled && automation.settings && (
                              <VStack space={3} pl={2}>
                                <Divider />

                                {/* Frequency Setting */}
                                {automation.settings.frequency && (
                                  <FormControl>
                                    <FormControl.Label>
                                      {t('onboarding.automation.frequency')}
                                    </FormControl.Label>
                                    <Radio.Group
                                      name="frequency"
                                      value={settings.settings?.frequency}
                                      onChange={(value) =>
                                        updateAutomationSetting(
                                          category.id,
                                          automation.id,
                                          'frequency',
                                          value
                                        )
                                      }
                                    >
                                      <HStack space={3}>
                                        <Radio value="daily" size="sm">
                                          {t('common.daily')}
                                        </Radio>
                                        <Radio value="weekly" size="sm">
                                          {t('common.weekly')}
                                        </Radio>
                                        <Radio value="monthly" size="sm">
                                          {t('common.monthly')}
                                        </Radio>
                                      </HStack>
                                    </Radio.Group>
                                  </FormControl>
                                )}

                                {/* Time Setting */}
                                {automation.settings.time && (
                                  <FormControl>
                                    <FormControl.Label>
                                      {t('onboarding.automation.deliveryTime')}
                                    </FormControl.Label>
                                    <Select
                                      selectedValue={settings.settings?.time}
                                      minWidth="150"
                                      accessibilityLabel="Choose Time"
                                      placeholder={t('common.selectTime')}
                                      _selectedItem={{
                                        bg: 'primary.100',
                                        endIcon: <CheckIcon size="5" />,
                                      }}
                                      onValueChange={(value) =>
                                        updateAutomationSetting(
                                          category.id,
                                          automation.id,
                                          'time',
                                          value
                                        )
                                      }
                                    >
                                      <Select.Item label="6:00 AM" value="06:00" />
                                      <Select.Item label="7:00 AM" value="07:00" />
                                      <Select.Item label="8:00 AM" value="08:00" />
                                      <Select.Item label="9:00 AM" value="09:00" />
                                      <Select.Item label="12:00 PM" value="12:00" />
                                      <Select.Item label="6:00 PM" value="18:00" />
                                      <Select.Item label="8:00 PM" value="20:00" />
                                    </Select>
                                  </FormControl>
                                )}

                                {/* Day of Week Setting */}
                                {automation.settings.dayOfWeek && (
                                  <FormControl>
                                    <FormControl.Label>
                                      {t('onboarding.automation.dayOfWeek')}
                                    </FormControl.Label>
                                    <Select
                                      selectedValue={settings.settings?.dayOfWeek}
                                      minWidth="150"
                                      accessibilityLabel="Choose Day"
                                      placeholder={t('common.selectDay')}
                                      _selectedItem={{
                                        bg: 'primary.100',
                                        endIcon: <CheckIcon size="5" />,
                                      }}
                                      onValueChange={(value) =>
                                        updateAutomationSetting(
                                          category.id,
                                          automation.id,
                                          'dayOfWeek',
                                          value
                                        )
                                      }
                                    >
                                      <Select.Item label={t('common.days.sunday')} value="sunday" />
                                      <Select.Item label={t('common.days.monday')} value="monday" />
                                      <Select.Item label={t('common.days.tuesday')} value="tuesday" />
                                      <Select.Item label={t('common.days.wednesday')} value="wednesday" />
                                      <Select.Item label={t('common.days.thursday')} value="thursday" />
                                      <Select.Item label={t('common.days.friday')} value="friday" />
                                      <Select.Item label={t('common.days.saturday')} value="saturday" />
                                    </Select>
                                  </FormControl>
                                )}

                                {/* Custom Options for Briefing Content */}
                                {automation.id === 'briefing_content' && settings.settings?.customOptions && (
                                  <VStack space={2}>
                                    <Text fontSize="sm" fontWeight="medium">
                                      {t('onboarding.automation.contentPreferences')}
                                    </Text>
                                    {Object.keys(settings.settings.customOptions).map((option) => (
                                      <HStack key={option} alignItems="center" justifyContent="space-between">
                                        <Text fontSize="sm">
                                          {t(`onboarding.automation.briefingOptions.${option}`)}
                                        </Text>
                                        <Switch
                                          size="sm"
                                          isChecked={settings.settings?.customOptions?.[option]}
                                          onToggle={(value) => {
                                            const currentOptions = settings.settings?.customOptions || {};
                                            updateAutomationSetting(
                                              category.id,
                                              automation.id,
                                              'customOptions',
                                              { ...currentOptions, [option]: value }
                                            );
                                          }}
                                        />
                                      </HStack>
                                    ))}
                                  </VStack>
                                )}
                              </VStack>
                            )}
                          </VStack>
                        </Box>
                      );
                    })}
                  </VStack>
                )}
              </Box>
            );
          })}
        </VStack>

        <Divider />

        {/* Navigation */}
        <VStack space={3}>
          <Button onPress={handleSaveAutomation} size="lg">
            {getEnabledCount() > 0
              ? t('onboarding.automation.saveAndContinue')
              : t('common.continue')}
          </Button>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>{t('onboarding.automation.skip')}</Text>
          </TouchableOpacity>
        </VStack>

        {/* Info Box */}
        <Box bg="blue.50" p={3} rounded="lg">
          <HStack space={2}>
            <MaterialIcons name="info" size={20} color={theme.colors.blue[700]} />
            <Text fontSize="xs" color="blue.700" flex={1}>
              {t('onboarding.automation.infoText')}
            </Text>
          </HStack>
        </Box>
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
  },
});