/**
 * Gamification Settings Route
 * Configure notifications, sounds, and gamification preferences
 */

import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Switch,
  Select,
  Button,
  ScrollView,
  Divider,
  Icon,
  useToast,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import sounds from '../../../src/utils/sounds';
import notifications from '../../../src/services/gamification/contextualNotifications';

export default function GamificationSettingsRoute() {
  const toast = useToast();
  const [soundSettings, setSoundSettings] = useState(sounds.getSettings());
  const [notificationSettings, setNotificationSettings] = useState<any>(null);

  // Load notification settings
  useEffect(() => {
    notifications.getSettings().then(setNotificationSettings);
  }, []);

  const handleSoundToggle = (enabled: boolean) => {
    sounds.setEnabled(enabled);
    setSoundSettings(sounds.getSettings());

    // Play test sound if enabling
    if (enabled) {
      sounds.playSuccess();
    }
  };

  const handleVolumeChange = (volume: string) => {
    const vol = parseFloat(volume);
    sounds.setVolume(vol);
    setSoundSettings(sounds.getSettings());
    sounds.playXP(30); // Test sound
  };

  const handleNotificationToggle = async (key: string, value: boolean) => {
    const updates = { [key]: value };
    await notifications.updateSettings(updates);
    const updated = await notifications.getSettings();
    setNotificationSettings(updated);

    toast.show({
      title: 'Settings Updated',
      status: 'success',
      duration: 2000,
    });
  };

  const handleMorningTimeChange = async (hour: string) => {
    const hourNum = parseInt(hour, 10);
    await notifications.updateSettings({
      morningTime: { hour: hourNum, minute: 0 },
    });
    const updated = await notifications.getSettings();
    setNotificationSettings(updated);

    toast.show({
      title: 'Morning Notification Time Updated',
      status: 'success',
      duration: 2000,
    });
  };

  if (!notificationSettings) {
    return (
      <Box flex={1} justifyContent="center" alignItems="center">
        <Text>Loading settings...</Text>
      </Box>
    );
  }

  return (
    <ScrollView flex={1} bg="background">
      <VStack space={4} px={4} py={4}>
        {/* Header */}
        <Box>
          <Text fontSize="2xl" fontWeight="bold" mb={1}>
            Gamification Settings
          </Text>
          <Text fontSize="sm" color="gray.600">
            Customize your meal planning experience
          </Text>
        </Box>

        <Divider />

        {/* Sound Effects Section */}
        <VStack space={3} bg="white" p={4} borderRadius="lg" shadow={1}>
          <HStack alignItems="center" space={2}>
            <Icon as={Ionicons} name="musical-notes" size="md" color="primary.500" />
            <Text fontSize="lg" fontWeight="bold">
              Sound Effects
            </Text>
          </HStack>

          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text fontWeight="medium">Enable Sounds</Text>
              <Text fontSize="xs" color="gray.600">
                Play celebration sounds for XP and achievements
              </Text>
            </VStack>
            <Switch
              isChecked={soundSettings.enabled}
              onToggle={handleSoundToggle}
              size="md"
            />
          </HStack>

          {soundSettings.enabled && (
            <VStack space={2}>
              <Text fontWeight="medium">Volume</Text>
              <Select
                selectedValue={String(soundSettings.volume)}
                onValueChange={handleVolumeChange}
                accessibilityLabel="Sound volume"
              >
                <Select.Item label="10%" value="0.1" />
                <Select.Item label="30%" value="0.3" />
                <Select.Item label="50%" value="0.5" />
                <Select.Item label="70%" value="0.7" />
                <Select.Item label="100%" value="1.0" />
              </Select>
            </VStack>
          )}
        </VStack>

        {/* Notifications Section */}
        <VStack space={3} bg="white" p={4} borderRadius="lg" shadow={1}>
          <HStack alignItems="center" space={2}>
            <Icon as={Ionicons} name="notifications" size="md" color="primary.500" />
            <Text fontSize="lg" fontWeight="bold">
              Notifications
            </Text>
          </HStack>

          <HStack justifyContent="space-between" alignItems="center">
            <VStack flex={1}>
              <Text fontWeight="medium">Enable Notifications</Text>
              <Text fontSize="xs" color="gray.600">
                Receive gamification updates
              </Text>
            </VStack>
            <Switch
              isChecked={notificationSettings.enabled}
              onToggle={(value) => handleNotificationToggle('enabled', value)}
              size="md"
            />
          </HStack>

          {notificationSettings.enabled && (
            <>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="medium">Streak Reminders</Text>
                  <Text fontSize="xs" color="gray.600">
                    Alert when streak is expiring
                  </Text>
                </VStack>
                <Switch
                  isChecked={notificationSettings.streakReminders}
                  onToggle={(value) => handleNotificationToggle('streakReminders', value)}
                  size="md"
                />
              </HStack>

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="medium">Achievement Alerts</Text>
                  <Text fontSize="xs" color="gray.600">
                    Notify when close to achievement
                  </Text>
                </VStack>
                <Switch
                  isChecked={notificationSettings.achievementAlerts}
                  onToggle={(value) => handleNotificationToggle('achievementAlerts', value)}
                  size="md"
                />
              </HStack>

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="medium">Competition Updates</Text>
                  <Text fontSize="xs" color="gray.600">
                    Updates on family competitions
                  </Text>
                </VStack>
                <Switch
                  isChecked={notificationSettings.competitionUpdates}
                  onToggle={(value) => handleNotificationToggle('competitionUpdates', value)}
                  size="md"
                />
              </HStack>

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="medium">Weekly Summaries</Text>
                  <Text fontSize="xs" color="gray.600">
                    Sunday evening progress report
                  </Text>
                </VStack>
                <Switch
                  isChecked={notificationSettings.weeklySummaries}
                  onToggle={(value) => handleNotificationToggle('weeklySummaries', value)}
                  size="md"
                />
              </HStack>

              <VStack space={2}>
                <Text fontWeight="medium">Morning Notification Time</Text>
                <Select
                  selectedValue={String(notificationSettings.morningTime.hour)}
                  onValueChange={handleMorningTimeChange}
                  accessibilityLabel="Morning notification time"
                >
                  <Select.Item label="6:00 AM" value="6" />
                  <Select.Item label="7:00 AM" value="7" />
                  <Select.Item label="8:00 AM" value="8" />
                  <Select.Item label="9:00 AM" value="9" />
                  <Select.Item label="10:00 AM" value="10" />
                </Select>
              </VStack>
            </>
          )}
        </VStack>

        {/* Test Section */}
        <VStack space={3} bg="white" p={4} borderRadius="lg" shadow={1}>
          <HStack alignItems="center" space={2}>
            <Icon as={Ionicons} name="flask" size="md" color="primary.500" />
            <Text fontSize="lg" fontWeight="bold">
              Test Gamification
            </Text>
          </HStack>

          <Button
            leftIcon={<Icon as={Ionicons} name="musical-note" />}
            onPress={() => sounds.playXP(50)}
            isDisabled={!soundSettings.enabled}
          >
            Test XP Sound
          </Button>

          <Button
            leftIcon={<Icon as={Ionicons} name="trophy" />}
            onPress={() => sounds.playAchievement()}
            isDisabled={!soundSettings.enabled}
            colorScheme="amber"
          >
            Test Achievement Sound
          </Button>

          <Button
            leftIcon={<Icon as={Ionicons} name="flame" />}
            onPress={() => sounds.playStreak(7)}
            isDisabled={!soundSettings.enabled}
            colorScheme="orange"
          >
            Test Streak Sound
          </Button>
        </VStack>
      </VStack>
    </ScrollView>
  );
}
