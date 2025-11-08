import React, { useState, useEffect, useCallback } from 'react';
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
  Badge,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';
import {
  getParentalControls,
  applyAgeTemplate,
} from '../features/settings/services/parentalControlService';
import type { ParentalControls as ParentalControlsType } from '../types/settings';

const FAMILY_MEMBERS = [
  { id: 'member_2', name: 'Sofia', age: 8, icon: '👧' },
  { id: 'member_3', name: 'Lucas', age: 12, icon: '🧒' },
];

export default function ParentalControlsScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const { t } = useI18n();
  const [selectedMember, setSelectedMember] = useState(FAMILY_MEMBERS[0].id);
  const [controls, setControls] = useState<ParentalControlsType | null>(null);
  const [loading, setLoading] = useState(true);

  const AGE_TEMPLATES = [
    {
      id: 'toddler',
      name: t('chat:parentalControls.ageTemplates.toddler.name', 'Toddler'),
      desc: t('chat:parentalControls.ageTemplates.toddler.desc', '0-5 years'),
      icon: '👶',
      color: 'red',
    },
    {
      id: 'child',
      name: t('chat:parentalControls.ageTemplates.child.name', 'Child'),
      desc: t('chat:parentalControls.ageTemplates.child.desc', '6-10 years'),
      icon: '👧',
      color: 'orange',
    },
    {
      id: 'preteen',
      name: t('chat:parentalControls.ageTemplates.preteen.name', 'Preteen'),
      desc: t('chat:parentalControls.ageTemplates.preteen.desc', '11-13 years'),
      icon: '🧒',
      color: 'yellow',
    },
    {
      id: 'teen',
      name: t('chat:parentalControls.ageTemplates.teen.name', 'Teen'),
      desc: t('chat:parentalControls.ageTemplates.teen.desc', '14+ years'),
      icon: '👦',
      color: 'green'
    },
  ];

  const loadControls = useCallback(async () => {
    try {
      const result = await getParentalControls(selectedMember);
      if (result.success && result.data) {
        // Ensure we handle both single object and array responses
        const controlData = Array.isArray(result.data) ? result.data[0] : result.data;
        setControls(controlData || null);
      }
    } catch {
      toast.show({ description: t('chat:parentalControls.errors.loadFailed', 'Failed to load settings') });
    } finally {
      setLoading(false);
    }
  }, [selectedMember, toast, t]);

  useEffect(() => {
    loadControls();
  }, [loadControls]);

  const handleApplyTemplate = async (templateId: string) => {
    try {
      const result = await applyAgeTemplate(selectedMember, templateId as any);
      if (result.success && result.data) {
        setControls(result.data);
        toast.show({ description: t('chat:parentalControls.ageTemplates.applied', 'Template applied'), duration: 2000 });
      }
    } catch {
      toast.show({ description: t('chat:parentalControls.errors.applyTemplateFailed', 'Failed to apply template') });
    }
  };

  if (loading || !controls) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <VStack flex={1} alignItems="center" justifyContent="center">
          <Text color="gray.600">{t('chat:parentalControls.loading', 'Loading...')}</Text>
        </VStack>
      </SafeAreaView>
    );
  }

  const _currentMember = FAMILY_MEMBERS.find(m => m.id === selectedMember);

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
          <Heading size="lg">{t('chat:parentalControls.title', 'Parental Controls')}</Heading>
        </HStack>
      </VStack>

      <ScrollView flex={1} px={4} py={4} showsVerticalScrollIndicator={false}>
        <VStack space={4}>
          {/* Member Selection */}
          <Box>
            <Heading size="sm" mb={3} color="slate.900">
              {'👨‍👩‍👧‍👦'} {t('chat:parentalControls.selectChild', 'Select Child')}
            </Heading>
            <HStack space={2}>
              {FAMILY_MEMBERS.map(member => (
                <Pressable
                  key={member.id}
                  flex={1}
                  onPress={() => setSelectedMember(member.id)}
                >
                  {({ isPressed }) => (
                    <Box
                      p={3}
                      rounded="lg"
                      bg={
                        selectedMember === member.id ? 'purple.100' : 'gray.100'
                      }
                      borderWidth={selectedMember === member.id ? 2 : 0}
                      borderColor="purple.500"
                      alignItems="center"
                      opacity={isPressed ? 0.8 : 1}
                    >
                      <Text fontSize="2xl">{member.icon}</Text>
                      <Text fontWeight="bold" color="slate.900" fontSize="sm">
                        {member.name}
                      </Text>
                      <Text fontSize="xs" color="gray.600">
                        {t('chat:parentalControls.years', { age: member.age })}
                      </Text>
                    </Box>
                  )}
                </Pressable>
              ))}
            </HStack>
          </Box>

          {/* Age Templates */}
          <Box>
            <Heading size="sm" mb={3} color="slate.900">
              {'📋'} {t('chat:parentalControls.ageTemplates.title', 'Age Templates')}
            </Heading>
            <VStack space={2}>
              {AGE_TEMPLATES.map(template => (
                <Pressable
                  key={template.id}
                  onPress={() => handleApplyTemplate(template.id)}
                >
                  {({ isPressed }) => (
                    <Box
                      p={3}
                      rounded="lg"
                      bg="white"
                      shadow={1}
                      opacity={isPressed ? 0.8 : 1}
                      borderWidth={controls.ageTemplate === template.id ? 2 : 0}
                      borderColor="green.500"
                    >
                      <HStack space={3} alignItems="center">
                        <Text fontSize="2xl">{template.icon}</Text>
                        <VStack flex={1}>
                          <Text fontWeight="bold" color="slate.900">
                            {template.name}
                          </Text>
                          <Text fontSize="xs" color="gray.600">
                            {template.desc}
                          </Text>
                        </VStack>
                        {controls.ageTemplate === template.id && (
                          <Badge bg="green.500" rounded="full">
                            <Text color="white" fontSize="xs" fontWeight="bold">
                              {'✓'}
                            </Text>
                          </Badge>
                        )}
                      </HStack>
                    </Box>
                  )}
                </Pressable>
              ))}
            </VStack>
          </Box>

          {/* Permissions */}
          <Box>
            <Heading size="sm" mb={3} color="slate.900">
              {'🔐'} {t('chat:parentalControls.permissions.title', 'Permissions')}
            </Heading>
            <VStack space={2} bg="white" rounded="xl" p={3} shadow={1}>
              {[
                { key: 'canAccessChat', label: t('chat:parentalControls.permissions.chat', 'Chat'), icon: '💬' },
                { key: 'canAccessStore', label: t('chat:parentalControls.permissions.store', 'Store'), icon: '🛍️' },
                { key: 'canAccessAI', label: t('chat:parentalControls.permissions.ai', 'AI'), icon: '🤖' },
                {
                  key: 'canMakeInAppPurchases',
                  label: t('chat:parentalControls.permissions.inAppPurchases', 'In-app Purchases'),
                  icon: '💳',
                },
              ].map(perm => (
                <VStack key={perm.key} pb={2}>
                  <HStack justifyContent="space-between" alignItems="center">
                    <HStack space={2} alignItems="center" flex={1}>
                      <Text fontSize="lg">{perm.icon}</Text>
                      <Text fontWeight="600" color="slate.900">
                        {perm.label}
                      </Text>
                    </HStack>
                    <Switch
                      isChecked={(controls.permissions as any)[perm.key]}
                      onToggle={() => {}}
                      colorScheme="purple"
                    />
                  </HStack>
                  {perm.key !== 'canMakeInAppPurchases' && <Divider my={1} />}
                </VStack>
              ))}
            </VStack>
          </Box>

          {/* Screen Time */}
          <Box bg="white" rounded="xl" p={4} shadow={1}>
            <Heading size="sm" mb={3} color="slate.900">
              {'⏰'} {t('chat:parentalControls.screenTime.title', 'Screen Time')}
            </Heading>
            <VStack space={2}>
              <HStack justifyContent="space-between">
                <Text fontWeight="600" color="slate.900">
                  {t('chat:parentalControls.screenTime.dailyLimit', 'Daily Limit')}
                </Text>
                <Text fontWeight="bold" color="purple.500">
                  {t('chat:parentalControls.screenTime.minutes', { count: 120 })}
                </Text>
              </HStack>
              <Divider />
              <HStack justifyContent="space-between" alignItems="center">
                <Text fontWeight="600" color="slate.900">
                  {t('chat:parentalControls.screenTime.bedtime', 'Bedtime')}
                </Text>
                <Text fontWeight="bold" color="slate.900">
                  {'22:00 - 08:00'}
                </Text>
              </HStack>
            </VStack>
          </Box>

          <Box mb={4} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
