/**
 * Briefing Settings Screen
 *
 * Configure daily briefing preferences, delivery times, and content sections
 */

import React, { useState } from 'react';
import { ScrollView as RNScrollView, Alert } from 'react-native';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  Switch,
  Select,
  Button,
  Divider,
  Icon,
  FormControl,
  useToast,
  Checkbox,
  ScrollView,
} from 'native-base';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { router } from '@/utils/navigation';

import { useAppDispatch, useAppSelector } from '@/store';
import {
  selectBriefingSettings,
  selectBriefingTemplates,
  toggleBriefing,
  setBriefingLength,
  setDeliveryMethod,
  updateSectionPreference,
  updateSettings,
  applyTemplate,
  scheduleDelivery,
} from '../store/dailyBriefingSlice';
import { BriefingSettings } from '../types';

export default function BriefingSettingsScreen() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const toast = useToast();

  const settings = useAppSelector(selectBriefingSettings);
  const templates = useAppSelector(selectBriefingTemplates);

  const [localSettings, setLocalSettings] = useState<BriefingSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await dispatch(updateSettings(localSettings)).unwrap();

      // Reschedule notifications if time changed
      if (localSettings.deliveryTime !== settings.deliveryTime) {
        await dispatch(scheduleDelivery({
          time: localSettings.deliveryTime,
          userId: 'current-user-id', // TODO: Get from auth
        })).unwrap();
      }

      toast.show({
        description: t('briefing:settings.saved'),
        duration: 2000,
      });

      router.back();
    } catch (error) {
      toast.show({
        description: t('briefing:errors.settingsFailed'),
        duration: 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyTemplate = async (templateId: string) => {
    Alert.alert(
      t('briefing:settings.applyTemplate'),
      t('briefing:templates.confirmApply'),
      [
        { text: t('common:cancel'), style: 'cancel' },
        {
          text: t('common:apply'),
          onPress: async () => {
            try {
              const newSettings = await dispatch(applyTemplate(templateId)).unwrap();
              setLocalSettings(newSettings);
              toast.show({
                description: t('briefing:templates.applied'),
                duration: 2000,
              });
            } catch (error) {
              toast.show({
                description: t('briefing:errors.templateFailed'),
                duration: 3000,
              });
            }
          },
        },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      t('briefing:settings.reset'),
      t('briefing:settings.confirmReset'),
      [
        { text: t('common:cancel'), style: 'cancel' },
        {
          text: t('common:reset'),
          style: 'destructive',
          onPress: () => setLocalSettings(settings),
        },
      ]
    );
  };

  const updateLocalSetting = <K extends keyof BriefingSettings>(
    key: K,
    value: BriefingSettings[K]
  ) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const updateSectionSetting = (
    section: keyof BriefingSettings['includeSections'],
    enabled: boolean
  ) => {
    setLocalSettings(prev => ({
      ...prev,
      includeSections: {
        ...prev.includeSections,
        [section]: enabled,
      },
    }));
  };

  return (
    <ScrollView bg="white">
      <VStack space={4} p={4} pb={8}>
        {/* Header */}
        <Box>
          <Heading size="lg">{t('briefing:settings.title')}</Heading>
          <Text color="gray.600" mt={1}>
            {t('briefing:settings.subtitle')}
          </Text>
        </Box>

        {/* Enable/Disable */}
        <Box bg="gray.50" p={4} borderRadius="md">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={3}>
              <Text fontWeight="600">{t('briefing:settings.enable')}</Text>
              <Text fontSize="xs" color="gray.600">
                {t('briefing:settings.enableDescription')}
              </Text>
            </VStack>
            <Switch
              isChecked={localSettings.enabled}
              onToggle={(value) => updateLocalSetting('enabled', value)}
              size="lg"
            />
          </HStack>
        </Box>

        <Divider />

        {/* Quick Templates */}
        <Box>
          <Text fontWeight="600" mb={2}>{t('briefing:settings.templates')}</Text>
          <VStack space={2}>
            {templates.map(template => (
              <Button
                key={template.id}
                variant="outline"
                justifyContent="space-between"
                onPress={() => handleApplyTemplate(template.id)}
                leftIcon={
                  <Icon
                    as={MaterialCommunityIcons}
                    name={template.id === 'minimal' ? 'clock-fast' : template.id === 'comprehensive' ? 'format-list-bulleted' : 'beach'}
                  />
                }
              >
                <VStack flex={1} alignItems="flex-start" ml={2}>
                  <Text fontWeight="500">{template.name}</Text>
                  <Text fontSize="xs" color="gray.600">{template.description}</Text>
                </VStack>
              </Button>
            ))}
          </VStack>
        </Box>

        <Divider />

        {/* Briefing Variants */}
        <Box>
          <Text fontWeight="600" mb={2}>{t('briefing:settings.variants')}</Text>

          <FormControl mb={3}>
            <HStack justifyContent="space-between" alignItems="center">
              <FormControl.Label mb={0} flex={1}>
                {t('briefing:settings.morningBriefing')}
              </FormControl.Label>
              <Switch
                isChecked={localSettings.enableMorningBriefing}
                onToggle={(value) => updateLocalSetting('enableMorningBriefing', value)}
              />
            </HStack>
          </FormControl>

          <FormControl>
            <HStack justifyContent="space-between" alignItems="center">
              <FormControl.Label mb={0} flex={1}>
                {t('briefing:settings.eveningBriefing')}
              </FormControl.Label>
              <Switch
                isChecked={localSettings.enableEveningBriefing}
                onToggle={(value) => updateLocalSetting('enableEveningBriefing', value)}
              />
            </HStack>
          </FormControl>
        </Box>

        <Divider />

        {/* Delivery Settings */}
        <Box>
          <Text fontWeight="600" mb={2}>{t('briefing:settings.deliveryTime')}</Text>

          {localSettings.enableMorningBriefing && (
            <FormControl mb={3}>
              <FormControl.Label>Morning Briefing Time</FormControl.Label>
              <Select
                selectedValue={localSettings.deliveryTime}
                onValueChange={(value) => updateLocalSetting('deliveryTime', value)}
              >
                {Array.from({ length: 24 }, (_, i) => i).map(hour => (
                  <Select.Item
                    key={hour}
                    label={`${hour.toString().padStart(2, '0')}:00`}
                    value={`${hour.toString().padStart(2, '0')}:00:00`}
                  />
                ))}
              </Select>
            </FormControl>
          )}

          {localSettings.enableEveningBriefing && (
            <FormControl mb={3}>
              <FormControl.Label>Evening Briefing Time</FormControl.Label>
              <Select
                selectedValue={localSettings.eveningDeliveryTime}
                onValueChange={(value) => updateLocalSetting('eveningDeliveryTime', value)}
              >
                {Array.from({ length: 24 }, (_, i) => i).map(hour => (
                  <Select.Item
                    key={hour}
                    label={`${hour.toString().padStart(2, '0')}:00`}
                    value={`${hour.toString().padStart(2, '0')}:00:00`}
                  />
                ))}
              </Select>
            </FormControl>
          )}

          <FormControl mb={3}>
            <FormControl.Label>{t('briefing:settings.deliveryMethod')}</FormControl.Label>
            <Select
              selectedValue={localSettings.deliveryMethod}
              onValueChange={(value) =>
                updateLocalSetting('deliveryMethod', value as BriefingSettings['deliveryMethod'])
              }
            >
              <Select.Item label={t('briefing:settings.notification')} value="notification" />
              <Select.Item label={t('briefing:settings.email')} value="email" />
              <Select.Item label={t('briefing:settings.both')} value="both" />
            </Select>
          </FormControl>

          <FormControl>
            <FormControl.Label>{t('briefing:settings.length')}</FormControl.Label>
            <Select
              selectedValue={localSettings.briefingLength}
              onValueChange={(value) =>
                updateLocalSetting('briefingLength', value as BriefingSettings['briefingLength'])
              }
            >
              <Select.Item
                label={t('briefing:settings.short')}
                value="short"
              />
              <Select.Item
                label={t('briefing:settings.medium')}
                value="medium"
              />
              <Select.Item
                label={t('briefing:settings.detailed')}
                value="detailed"
              />
            </Select>
            <FormControl.HelperText>
              {localSettings.briefingLength === 'short' && t('briefing:settings.shortDescription')}
              {localSettings.briefingLength === 'medium' && t('briefing:settings.mediumDescription')}
              {localSettings.briefingLength === 'detailed' && t('briefing:settings.detailedDescription')}
            </FormControl.HelperText>
          </FormControl>
        </Box>

        <Divider />

        {/* Content Sections */}
        <Box>
          <Text fontWeight="600" mb={2}>{t('briefing:settings.contentSections')}</Text>
          <VStack space={2}>
            {Object.entries(localSettings.includeSections).map(([key, value]) => (
              <HStack key={key} justifyContent="space-between" alignItems="center" py={1}>
                <Text flex={1}>
                  {t(`briefing:sections.${key as keyof typeof localSettings.includeSections}`)}
                </Text>
                <Switch
                  isChecked={value}
                  onToggle={(enabled) =>
                    updateSectionSetting(key as keyof BriefingSettings['includeSections'], enabled)
                  }
                  size="sm"
                />
              </HStack>
            ))}
          </VStack>
        </Box>

        <Divider />

        {/* Weekend Schedule */}
        <Box bg="gray.50" p={4} borderRadius="md">
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1} mr={3}>
              <Text fontWeight="600">{t('briefing:settings.weekendSchedule')}</Text>
              <Text fontSize="xs" color="gray.600">
                {t('briefing:settings.weekendDescription')}
              </Text>
            </VStack>
            <Switch
              isChecked={localSettings.weekendSchedule}
              onToggle={(value) => updateLocalSetting('weekendSchedule', value)}
              size="sm"
            />
          </HStack>
        </Box>

        {/* Action Buttons */}
        <VStack space={2} mt={4}>
          <Button
            onPress={handleSave}
            isLoading={isSaving}
            leftIcon={<Icon as={MaterialCommunityIcons} name="check" />}
          >
            {t('briefing:settings.save')}
          </Button>

          <Button
            variant="outline"
            onPress={handleReset}
          >
            {t('briefing:settings.reset')}
          </Button>

          <Button
            variant="ghost"
            onPress={() => router.back()}
          >
            {t('common:cancel')}
          </Button>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
