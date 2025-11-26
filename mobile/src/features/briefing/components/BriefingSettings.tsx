import React, { useState } from 'react';
import {
  VStack,
  HStack,
  Text,
  Switch,
  Select,
  Button,
  Heading,
  Box,
  Divider,
  ScrollView,
  Icon,
  CheckIcon,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectBriefingSettings,
  selectBriefingTemplates,
  updateSettings,
  updateSectionPreference,
  setBriefingLength,
  setDeliveryMethod,
  toggleBriefing,
  applyTemplate,
} from '@/features/briefing/store/dailyBriefingSlice';
import { BriefingSettings as BriefingSettingsType } from '../types';

export const BriefingSettings: React.FC = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectBriefingSettings);
  const templates = useAppSelector(selectBriefingTemplates);

  const [showMorningTimePicker, setShowMorningTimePicker] = useState(false);
  const [showEveningTimePicker, setShowEveningTimePicker] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');

  const handleTimeChange = (
    event: any,
    selectedTime: Date | undefined,
    isEvening: boolean
  ) => {
    if (Platform.OS === 'android') {
      isEvening ? setShowEveningTimePicker(false) : setShowMorningTimePicker(false);
    }

    if (selectedTime) {
      const timeString = selectedTime.toTimeString().split(' ')[0];
      dispatch(updateSettings({
        [isEvening ? 'eveningDeliveryTime' : 'deliveryTime']: timeString,
      }));
    }
  };

  const handleSectionToggle = (section: keyof BriefingSettingsType['includeSections']) => {
    dispatch(updateSectionPreference({
      section,
      enabled: !settings.includeSections[section],
    }));
  };

  const handleApplyTemplate = () => {
    if (selectedTemplate) {
      dispatch(applyTemplate(selectedTemplate));
      setSelectedTemplate('');
    }
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const sectionOptions = [
    { key: 'todaysTasks', icon: 'clipboard-check', label: t('briefing.sections.tasks') },
    { key: 'upcomingEvents', icon: 'calendar', label: t('briefing.sections.events') },
    { key: 'mentalLoadSummary', icon: 'head-sync', label: t('briefing.sections.mentalLoad') },
    { key: 'delegatedTasks', icon: 'account-switch', label: t('briefing.sections.delegations') },
    { key: 'mealPlan', icon: 'food', label: t('briefing.sections.meals') },
    { key: 'budgetUpdate', icon: 'cash', label: t('briefing.sections.budget') },
    { key: 'familyUpdates', icon: 'account-group', label: t('briefing.sections.family') },
    { key: 'healthReminders', icon: 'heart-pulse', label: t('briefing.sections.health') },
    { key: 'weatherInfo', icon: 'weather-partly-cloudy', label: t('briefing.sections.weather') },
  ];

  return (
    <ScrollView>
      <VStack space={4} p={4}>
        {/* Enable/Disable Briefings */}
        <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text fontSize="md" fontWeight="600">
                {t('briefing.settings.enable')}
              </Text>
              <Text fontSize="sm" color="muted.500">
                {t('briefing.settings.enableDescription')}
              </Text>
            </VStack>
            <Switch
              isChecked={settings.enabled}
              onToggle={() => dispatch(toggleBriefing(!settings.enabled))}
              colorScheme="primary"
            />
          </HStack>
        </Box>

        {settings.enabled && (
          <>
            {/* Briefing Variants */}
            <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
              <Heading size="sm" mb={3}>
                {t('briefing.settings.variants')}
              </Heading>

              {/* Morning Briefing */}
              <VStack space={3}>
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" flex={1}>
                    <Icon
                      as={MaterialCommunityIcons}
                      name="weather-sunny"
                      size={5}
                      color="warning.500"
                      mr={2}
                    />
                    <Text fontSize="md">
                      {t('briefing.settings.morningBriefing')}
                    </Text>
                  </HStack>
                  <Switch
                    isChecked={settings.enableMorningBriefing}
                    onToggle={() =>
                      dispatch(updateSettings({
                        enableMorningBriefing: !settings.enableMorningBriefing,
                      }))
                    }
                    colorScheme="warning"
                  />
                </HStack>

                {settings.enableMorningBriefing && (
                  <HStack alignItems="center" pl={7}>
                    <Text fontSize="sm" color="muted.500" flex={1}>
                      {t('briefing.settings.deliveryTime')}
                    </Text>
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={() => setShowMorningTimePicker(true)}
                      startIcon={
                        <Icon as={MaterialCommunityIcons} name="clock-outline" size={4} />
                      }
                    >
                      {formatTime(settings.deliveryTime)}
                    </Button>
                  </HStack>
                )}

                <Divider />

                {/* Evening Briefing */}
                <HStack justifyContent="space-between" alignItems="center">
                  <HStack alignItems="center" flex={1}>
                    <Icon
                      as={MaterialCommunityIcons}
                      name="weather-night"
                      size={5}
                      color="info.500"
                      mr={2}
                    />
                    <Text fontSize="md">
                      {t('briefing.settings.eveningBriefing')}
                    </Text>
                  </HStack>
                  <Switch
                    isChecked={settings.enableEveningBriefing}
                    onToggle={() =>
                      dispatch(updateSettings({
                        enableEveningBriefing: !settings.enableEveningBriefing,
                      }))
                    }
                    colorScheme="info"
                  />
                </HStack>

                {settings.enableEveningBriefing && (
                  <HStack alignItems="center" pl={7}>
                    <Text fontSize="sm" color="muted.500" flex={1}>
                      {t('briefing.settings.deliveryTime')}
                    </Text>
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={() => setShowEveningTimePicker(true)}
                      startIcon={
                        <Icon as={MaterialCommunityIcons} name="clock-outline" size={4} />
                      }
                    >
                      {formatTime(settings.eveningDeliveryTime || '20:00:00')}
                    </Button>
                  </HStack>
                )}
              </VStack>
            </Box>

            {/* Delivery Method */}
            <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
              <Heading size="sm" mb={3}>
                {t('briefing.settings.deliveryMethod')}
              </Heading>
              <Select
                selectedValue={settings.deliveryMethod}
                onValueChange={(value) =>
                  dispatch(setDeliveryMethod(value as BriefingSettingsType['deliveryMethod']))
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item label={t('briefing.settings.notification')} value="notification" />
                <Select.Item label={t('briefing.settings.email')} value="email" />
                <Select.Item label={t('briefing.settings.both')} value="both" />
              </Select>
            </Box>

            {/* Briefing Length */}
            <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
              <Heading size="sm" mb={3}>
                {t('briefing.settings.length')}
              </Heading>
              <Select
                selectedValue={settings.briefingLength}
                onValueChange={(value) =>
                  dispatch(setBriefingLength(value as BriefingSettingsType['briefingLength']))
                }
                _selectedItem={{
                  bg: 'primary.100',
                  endIcon: <CheckIcon size="5" />,
                }}
              >
                <Select.Item label={t('briefing.settings.short')} value="short" />
                <Select.Item label={t('briefing.settings.medium')} value="medium" />
                <Select.Item label={t('briefing.settings.detailed')} value="detailed" />
              </Select>
              <Text fontSize="xs" color="muted.500" mt={2}>
                {settings.briefingLength === 'short' && t('briefing.settings.shortDescription')}
                {settings.briefingLength === 'medium' && t('briefing.settings.mediumDescription')}
                {settings.briefingLength === 'detailed' && t('briefing.settings.detailedDescription')}
              </Text>
            </Box>

            {/* Content Sections */}
            <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
              <Heading size="sm" mb={3}>
                {t('briefing.settings.contentSections')}
              </Heading>
              <VStack space={3}>
                {sectionOptions.map((section) => (
                  <HStack
                    key={section.key}
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <HStack alignItems="center" flex={1}>
                      <Icon
                        as={MaterialCommunityIcons}
                        name={section.icon}
                        size={5}
                        color="muted.500"
                        mr={3}
                      />
                      <Text fontSize="sm">{section.label}</Text>
                    </HStack>
                    <Switch
                      size="sm"
                      isChecked={settings.includeSections[section.key as keyof BriefingSettingsType['includeSections']]}
                      onToggle={() =>
                        handleSectionToggle(section.key as keyof BriefingSettingsType['includeSections'])
                      }
                    />
                  </HStack>
                ))}
              </VStack>
            </Box>

            {/* Templates */}
            <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
              <Heading size="sm" mb={3}>
                {t('briefing.settings.templates')}
              </Heading>
              <VStack space={3}>
                <Select
                  selectedValue={selectedTemplate}
                  placeholder={t('briefing.settings.selectTemplate')}
                  onValueChange={setSelectedTemplate}
                  _selectedItem={{
                    bg: 'primary.100',
                    endIcon: <CheckIcon size="5" />,
                  }}
                >
                  {templates.map((template) => (
                    <Select.Item
                      key={template.id}
                      label={template.name}
                      value={template.id}
                    />
                  ))}
                </Select>
                {selectedTemplate && (
                  <>
                    <Text fontSize="xs" color="muted.500">
                      {templates.find((t) => t.id === selectedTemplate)?.description}
                    </Text>
                    <Button size="sm" onPress={handleApplyTemplate}>
                      {t('briefing.settings.applyTemplate')}
                    </Button>
                  </>
                )}
              </VStack>
            </Box>

            {/* Weekend Schedule */}
            <Box bg="white" p={4} rounded="lg" shadow={1} _dark={{ bg: 'gray.800' }}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontSize="md" fontWeight="600">
                    {t('briefing.settings.weekendSchedule')}
                  </Text>
                  <Text fontSize="sm" color="muted.500">
                    {t('briefing.settings.weekendDescription')}
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.weekendSchedule}
                  onToggle={() =>
                    dispatch(updateSettings({
                      weekendSchedule: !settings.weekendSchedule,
                    }))
                  }
                />
              </HStack>
            </Box>
          </>
        )}

        {/* Time Pickers */}
        {showMorningTimePicker && (
          <DateTimePicker
            value={(() => {
              const [hours, minutes] = settings.deliveryTime.split(':');
              const date = new Date();
              date.setHours(parseInt(hours), parseInt(minutes));
              return date;
            })()}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={(event, selectedTime) =>
              handleTimeChange(event, selectedTime, false)
            }
          />
        )}

        {showEveningTimePicker && (
          <DateTimePicker
            value={(() => {
              const [hours, minutes] = (settings.eveningDeliveryTime || '20:00:00').split(':');
              const date = new Date();
              date.setHours(parseInt(hours), parseInt(minutes));
              return date;
            })()}
            mode="time"
            is24Hour={true}
            display="default"
            onChange={(event, selectedTime) =>
              handleTimeChange(event, selectedTime, true)
            }
          />
        )}
      </VStack>
    </ScrollView>
  );
};

export default BriefingSettings;