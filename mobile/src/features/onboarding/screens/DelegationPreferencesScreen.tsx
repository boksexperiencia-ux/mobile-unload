import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import {
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Switch,
  Checkbox,
  Badge,
  useTheme,
  Divider,
  Select,
  CheckIcon,
  FormControl,
} from 'native-base';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '@/store';
import { router } from '@/utils/navigation';
import {
  updateDelegationPreferences,
  type DelegationPreferences,
} from '@/features/delegation/store/delegationSlice';

const taskCategories = [
  { id: 'household', name: 'Household', icon: 'home', color: '#4CAF50' },
  { id: 'childcare', name: 'Childcare', icon: 'child-care', color: '#2196F3' },
  { id: 'meals', name: 'Meals', icon: 'restaurant', color: '#FF9800' },
  { id: 'finance', name: 'Finance', icon: 'attach-money', color: '#9C27B0' },
  { id: 'health', name: 'Health', icon: 'health-and-safety', color: '#F44336' },
  { id: 'planning', name: 'Planning', icon: 'event', color: '#00BCD4' },
  { id: 'social', name: 'Social', icon: 'people', color: '#E91E63' },
  { id: 'outdoor', name: 'Outdoor', icon: 'nature', color: '#8BC34A' },
];

const availabilityOptions = [
  { label: 'Morning (6AM - 12PM)', value: 'morning', start: '06:00', end: '12:00' },
  { label: 'Afternoon (12PM - 6PM)', value: 'afternoon', start: '12:00', end: '18:00' },
  { label: 'Evening (6PM - 10PM)', value: 'evening', start: '18:00', end: '22:00' },
  { label: 'Flexible', value: 'flexible', start: '00:00', end: '23:59' },
];

export default function DelegationPreferencesScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();

  const user = useAppSelector(state => state.auth.user);
  const familyMembers = useAppSelector(state => state.family.members);
  const currentPreferences = useAppSelector(state => state.delegation.preferences);

  const [preferences, setPreferences] = useState<DelegationPreferences>({
    ...currentPreferences,
    autoAccept: false,
    autoAcceptFrom: [],
    preferredCategories: [],
    maxTasksPerDay: 5,
    availableHours: {
      monday: { start: '09:00', end: '17:00' },
      tuesday: { start: '09:00', end: '17:00' },
      wednesday: { start: '09:00', end: '17:00' },
      thursday: { start: '09:00', end: '17:00' },
      friday: { start: '09:00', end: '17:00' },
      saturday: { start: '10:00', end: '14:00' },
      sunday: { start: '10:00', end: '14:00' },
    },
    notificationPreferences: {
      newTask: true,
      reminder: true,
      overdue: true,
      feedback: false,
    },
  });

  const [selectedAvailability, setSelectedAvailability] = useState<{ [key: string]: string }>({
    monday: 'morning',
    tuesday: 'morning',
    wednesday: 'morning',
    thursday: 'morning',
    friday: 'morning',
    saturday: 'flexible',
    sunday: 'flexible',
  });

  const handleCategoryToggle = (categoryId: string) => {
    const newCategories = preferences.preferredCategories.includes(categoryId)
      ? preferences.preferredCategories.filter(id => id !== categoryId)
      : [...preferences.preferredCategories, categoryId];

    setPreferences({
      ...preferences,
      preferredCategories: newCategories,
    });
  };

  const handleAutoAcceptToggle = (memberId: string) => {
    const newAutoAccept = preferences.autoAcceptFrom.includes(memberId)
      ? preferences.autoAcceptFrom.filter(id => id !== memberId)
      : [...preferences.autoAcceptFrom, memberId];

    setPreferences({
      ...preferences,
      autoAcceptFrom: newAutoAccept,
    });
  };

  const handleAvailabilityChange = (day: string, value: string) => {
    const option = availabilityOptions.find(opt => opt.value === value);
    if (option) {
      setSelectedAvailability({ ...selectedAvailability, [day]: value });
      setPreferences({
        ...preferences,
        availableHours: {
          ...preferences.availableHours,
          [day]: { start: option.start, end: option.end },
        },
      });
    }
  };

  const handleSavePreferences = async () => {
    try {
      await dispatch(updateDelegationPreferences(preferences)).unwrap();
      Alert.alert(
        t('onboarding.delegation.success'),
        t('onboarding.delegation.preferencesSaved')
      );
      router.push('/onboarding/automation-configuration');
    } catch (error) {
      Alert.alert(
        t('onboarding.delegation.error'),
        t('onboarding.delegation.saveFailed')
      );
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <VStack space={6} p={6}>
        {/* Header */}
        <VStack space={3} alignItems="center">
          <Box bg="purple.100" p={4} rounded="full">
            <MaterialCommunityIcons
              name="hand-heart"
              size={48}
              color={theme.colors.purple[600]}
            />
          </Box>
          <Text fontSize="2xl" fontWeight="bold" textAlign="center">
            {t('onboarding.delegation.title')}
          </Text>
          <Text fontSize="md" color="gray.600" textAlign="center">
            {t('onboarding.delegation.subtitle')}
          </Text>
        </VStack>

        {/* Auto-Accept Settings */}
        <VStack space={3}>
          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text fontSize="lg" fontWeight="bold">
                {t('onboarding.delegation.autoAccept')}
              </Text>
              <Text fontSize="sm" color="gray.600">
                {t('onboarding.delegation.autoAcceptDesc')}
              </Text>
            </VStack>
            <Switch
              isChecked={preferences.autoAccept}
              onToggle={value =>
                setPreferences({ ...preferences, autoAccept: value })
              }
            />
          </HStack>

          {preferences.autoAccept && familyMembers.length > 1 && (
            <Box bg="gray.50" p={3} rounded="lg">
              <Text fontSize="sm" fontWeight="medium" mb={2}>
                {t('onboarding.delegation.autoAcceptFrom')}
              </Text>
              <VStack space={2}>
                {familyMembers
                  .filter(member => member.id !== user?.id)
                  .map(member => (
                    <TouchableOpacity
                      key={member.id}
                      onPress={() => handleAutoAcceptToggle(member.id)}
                    >
                      <HStack space={3} alignItems="center">
                        <Checkbox
                          value={member.id}
                          isChecked={preferences.autoAcceptFrom.includes(member.id)}
                          onChange={() => {}}
                        />
                        <Text fontSize="sm">{member.name}</Text>
                      </HStack>
                    </TouchableOpacity>
                  ))}
              </VStack>
            </Box>
          )}
        </VStack>

        <Divider />

        {/* Preferred Task Categories */}
        <VStack space={3}>
          <Text fontSize="lg" fontWeight="bold">
            {t('onboarding.delegation.preferredCategories')}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t('onboarding.delegation.categoriesDesc')}
          </Text>

          <VStack space={2}>
            {taskCategories.map(category => (
              <TouchableOpacity
                key={category.id}
                onPress={() => handleCategoryToggle(category.id)}
              >
                <HStack
                  bg={
                    preferences.preferredCategories.includes(category.id)
                      ? 'primary.50'
                      : 'white'
                  }
                  p={3}
                  rounded="lg"
                  borderWidth={1}
                  borderColor={
                    preferences.preferredCategories.includes(category.id)
                      ? 'primary.500'
                      : 'gray.200'
                  }
                  space={3}
                  alignItems="center"
                >
                  <MaterialIcons
                    name={category.icon as any}
                    size={24}
                    color={category.color}
                  />
                  <Text flex={1} fontWeight="medium">
                    {category.name}
                  </Text>
                  {preferences.preferredCategories.includes(category.id) && (
                    <MaterialIcons
                      name="check-circle"
                      size={20}
                      color={theme.colors.primary[500]}
                    />
                  )}
                </HStack>
              </TouchableOpacity>
            ))}
          </VStack>
        </VStack>

        <Divider />

        {/* Daily Task Limit */}
        <VStack space={3}>
          <Text fontSize="lg" fontWeight="bold">
            {t('onboarding.delegation.dailyLimit')}
          </Text>
          <HStack space={4} alignItems="center">
            {[3, 5, 10, 15].map(limit => (
              <TouchableOpacity
                key={limit}
                onPress={() =>
                  setPreferences({ ...preferences, maxTasksPerDay: limit })
                }
              >
                <Box
                  bg={preferences.maxTasksPerDay === limit ? 'primary.500' : 'gray.100'}
                  px={4}
                  py={2}
                  rounded="lg"
                >
                  <Text
                    color={preferences.maxTasksPerDay === limit ? 'white' : 'gray.700'}
                    fontWeight="bold"
                  >
                    {limit}
                  </Text>
                </Box>
              </TouchableOpacity>
            ))}
          </HStack>
        </VStack>

        <Divider />

        {/* Availability Hours */}
        <VStack space={3}>
          <Text fontSize="lg" fontWeight="bold">
            {t('onboarding.delegation.availability')}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t('onboarding.delegation.availabilityDesc')}
          </Text>

          <VStack space={2}>
            {Object.keys(preferences.availableHours).map(day => (
              <HStack key={day} justifyContent="space-between" alignItems="center">
                <Text fontSize="sm" fontWeight="medium" flex={1}>
                  {t(`common.days.${day}`)}
                </Text>
                <Select
                  selectedValue={selectedAvailability[day]}
                  minWidth="150"
                  accessibilityLabel={`Choose ${day} availability`}
                  placeholder={t('common.select')}
                  _selectedItem={{
                    bg: 'primary.100',
                    endIcon: <CheckIcon size="5" />,
                  }}
                  onValueChange={value => handleAvailabilityChange(day, value)}
                >
                  {availabilityOptions.map(option => (
                    <Select.Item
                      key={option.value}
                      label={option.label}
                      value={option.value}
                    />
                  ))}
                </Select>
              </HStack>
            ))}
          </VStack>
        </VStack>

        <Divider />

        {/* Notification Preferences */}
        <VStack space={3}>
          <Text fontSize="lg" fontWeight="bold">
            {t('onboarding.delegation.notifications')}
          </Text>

          <VStack space={3}>
            {Object.entries(preferences.notificationPreferences).map(([key, value]) => (
              <HStack key={key} justifyContent="space-between" alignItems="center">
                <Text fontSize="sm">{t(`onboarding.delegation.notify.${key}`)}</Text>
                <Switch
                  size="sm"
                  isChecked={value}
                  onToggle={checked =>
                    setPreferences({
                      ...preferences,
                      notificationPreferences: {
                        ...preferences.notificationPreferences,
                        [key]: checked,
                      },
                    })
                  }
                />
              </HStack>
            ))}
          </VStack>
        </VStack>

        <Divider />

        {/* Navigation */}
        <VStack space={3}>
          <Button onPress={handleSavePreferences} size="lg">
            {t('common.continue')}
          </Button>
          <TouchableOpacity onPress={() => router.push('/onboarding/automation-configuration')}>
            <Text style={styles.skipText}>{t('onboarding.delegation.useDefaults')}</Text>
          </TouchableOpacity>
        </VStack>

        {/* Info Box */}
        <Box bg="blue.50" p={3} rounded="lg">
          <HStack space={2}>
            <MaterialIcons name="info" size={20} color={theme.colors.blue[700]} />
            <Text fontSize="xs" color="blue.700" flex={1}>
              {t('onboarding.delegation.infoText')}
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