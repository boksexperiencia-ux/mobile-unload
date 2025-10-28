import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
  Pressable,
  useToast,
  Switch,
  Divider,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import {
  getAccessibilitySettings,
  updateAccessibilitySettings,
} from '../features/settings/services/settingsService';
import type { AccessibilitySettings as AccessibilitySettingsType } from '../types/settings';

const FONT_SIZES = [
  { value: 'small', label: 'Small', size: 12 },
  { value: 'medium', label: 'Medium', size: 14 },
  { value: 'large', label: 'Large', size: 16 },
  { value: 'x-large', label: 'Extra Large', size: 18 },
];

const CONTRAST_LEVELS = [
  { value: 'normal', label: 'Normal', description: 'Default contrast' },
  { value: 'high', label: 'High', description: 'Increased contrast' },
  {
    value: 'max',
    label: 'Maximum',
    description: 'Maximum contrast (WCAG AAA)',
  },
];

export default function AccessibilitySettingsScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const [settings, setSettings] = useState<AccessibilitySettingsType | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const result = await getAccessibilitySettings();
      if (result.success && result.data) {
        setSettings(result.data);
      }
    } catch (error) {
      toast.show({ description: 'Failed to load settings' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    try {
      const result = await updateAccessibilitySettings(settings);
      if (result.success) {
        toast.show({ description: 'Settings saved', duration: 2000 });
      }
    } catch (error) {
      toast.show({ description: 'Failed to save settings' });
    }
  };

  if (loading || !settings) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <VStack flex={1} alignItems="center" justifyContent="center">
          <Text color="gray.600">Loading...</Text>
        </VStack>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: '#F8FAFC' }}
      edges={['bottom']}
    >
      <VStack bg="white" shadow={1} px={4} py={3}>
        <HStack alignItems="center" space={2}>
          <Button
            variant="ghost"
            size="sm"
            onPress={() => navigation.goBack()}
            leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          />
          <Heading size="lg">Accessibility</Heading>
        </HStack>
      </VStack>

      <ScrollView flex={1} px={4} py={4} showsVerticalScrollIndicator={false}>
        <VStack space={4}>
          {/* Font Size */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              📝 Text Size
            </Heading>
            <VStack space={3}>
              {FONT_SIZES.map(size => (
                <Pressable
                  key={size.value}
                  onPress={() =>
                    setSettings({ ...settings, fontSize: size.value as any })
                  }
                >
                  {({ isPressed }) => (
                    <Box
                      p={3}
                      rounded="lg"
                      bg={
                        settings.fontSize === size.value
                          ? 'purple.100'
                          : 'gray.100'
                      }
                      borderWidth={settings.fontSize === size.value ? 2 : 0}
                      borderColor="purple.500"
                      opacity={isPressed ? 0.8 : 1}
                    >
                      <HStack
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Text fontWeight="bold" color="slate.900">
                          {size.label}
                        </Text>
                        <Text
                          fontSize={`${size.size}px`}
                          fontWeight="bold"
                          color="slate.900"
                        >
                          Sample Text
                        </Text>
                      </HStack>
                    </Box>
                  )}
                </Pressable>
              ))}
            </VStack>
          </Box>

          {/* Color Contrast */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              🎨 Color Contrast
            </Heading>
            <VStack space={2}>
              {CONTRAST_LEVELS.map(level => (
                <Pressable
                  key={level.value}
                  onPress={() =>
                    setSettings({ ...settings, contrast: level.value as any })
                  }
                >
                  {({ isPressed }) => (
                    <Box
                      p={3}
                      rounded="lg"
                      bg={
                        settings.contrast === level.value
                          ? 'blue.100'
                          : 'gray.100'
                      }
                      borderWidth={settings.contrast === level.value ? 2 : 0}
                      borderColor="blue.500"
                      opacity={isPressed ? 0.8 : 1}
                    >
                      <Text fontWeight="bold" color="slate.900">
                        {level.label}
                      </Text>
                      <Text fontSize="sm" color="gray.600" mt={1}>
                        {level.description}
                      </Text>
                    </Box>
                  )}
                </Pressable>
              ))}
            </VStack>
          </Box>

          {/* Motion & Animation */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              ⚡ Motion & Animation
            </Heading>
            <HStack justifyContent="space-between" alignItems="center">
              <VStack flex={1}>
                <Text fontWeight="600" color="slate.900">
                  Reduce Motion
                </Text>
                <Text fontSize="sm" color="gray.600">
                  Minimize animations
                </Text>
              </VStack>
              <Switch
                isChecked={settings.reducedMotion}
                onToggle={checked =>
                  setSettings({ ...settings, reducedMotion: checked })
                }
                colorScheme="purple"
              />
            </HStack>
          </Box>

          {/* Visual Enhancements */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              👁️ Visual Enhancements
            </Heading>
            <VStack space={4}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    High Contrast Mode
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Enhanced separation
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.highContrast}
                  onToggle={checked =>
                    setSettings({ ...settings, highContrast: checked })
                  }
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Large Buttons
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Larger clickable targets
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.largeButtons}
                  onToggle={checked =>
                    setSettings({ ...settings, largeButtons: checked })
                  }
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Simplified Layout
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Less clutter
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.simplifiedLayout}
                  onToggle={checked =>
                    setSettings({ ...settings, simplifiedLayout: checked })
                  }
                  colorScheme="purple"
                />
              </HStack>
            </VStack>
          </Box>

          {/* Screen Reader */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="md" mb={4} color="slate.900">
              ⌨️ Screen Reader & Keyboard
            </Heading>
            <VStack space={4}>
              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Screen Reader
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Full ARIA support
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.screenReaderEnabled}
                  onToggle={checked =>
                    setSettings({ ...settings, screenReaderEnabled: checked })
                  }
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Keyboard Navigation
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Full keyboard support
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.keyboardNavigationEnabled}
                  onToggle={checked =>
                    setSettings({
                      ...settings,
                      keyboardNavigationEnabled: checked,
                    })
                  }
                  colorScheme="purple"
                />
              </HStack>

              <Divider />

              <HStack justifyContent="space-between" alignItems="center">
                <VStack flex={1}>
                  <Text fontWeight="600" color="slate.900">
                    Captions
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Show captions for media
                  </Text>
                </VStack>
                <Switch
                  isChecked={settings.captions}
                  onToggle={checked =>
                    setSettings({ ...settings, captions: checked })
                  }
                  colorScheme="purple"
                />
              </HStack>
            </VStack>
          </Box>

          {/* WCAG Info */}
          <Box
            bg="green.50"
            rounded="xl"
            p={4}
            borderLeftWidth={4}
            borderLeftColor="green.500"
          >
            <Heading size="sm" mb={2} color="green.700">
              ♿ WCAG 2.1 Compliance
            </Heading>
            <Text fontSize="sm" color="green.700">
              NestQuest meets AA standards and exceeds AAA in many areas
            </Text>
          </Box>

          <Button
            bg="purple.500"
            onPress={handleSave}
            _pressed={{ bg: 'purple.600' }}
            mb={4}
          >
            <Text color="white" fontWeight="bold">
              Save Accessibility Settings
            </Text>
          </Button>
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
