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
  Input,
  Badge,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import {
  getAllFeatureFlags,
  toggleFeatureFlag,
} from '../features/settings/services/settingsService';
import { useI18n } from '../i18n/hooks';

interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  category: string;
  enabled: boolean;
}

export default function FeatureFlagsScreen() {
  const navigation = useNavigation();
  const toast = useToast();
  const { t } = useI18n();
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFlags();
  }, []);

  const loadFlags = async () => {
    try {
      const result = await getAllFeatureFlags();
      if (result.success && result.data) {
        const flagsWithStatus: FeatureFlag[] = result.data.map(flag => ({
          ...flag,
          enabled: Math.random() > 0.3,
        }));
        setFlags(flagsWithStatus);
      }
    } catch (error) {
      toast.show({ description: t('navigation:featureFlags.toast.loadError', 'Failed to load feature flags') });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFlag = async (flagId: string) => {
    try {
      const flag = flags.find(f => f.id === flagId);
      if (!flag) return;

      const result = await toggleFeatureFlag(flagId, !flag.enabled);
      if (result.success) {
        setFlags(
          flags.map(f => (f.id === flagId ? { ...f, enabled: !f.enabled } : f))
        );
        const messageKey = !flag.enabled ? 'navigation:featureFlags.toast.enabled' : 'navigation:featureFlags.toast.disabled';
        const fallback = !flag.enabled ? '{{name}} enabled' : '{{name}} disabled';
        toast.show({
          description: t(messageKey, fallback, { name: flag.name }),
          duration: 2000,
        });
      }
    } catch (error) {
      toast.show({ description: t('navigation:featureFlags.toast.updateError', 'Failed to update feature flag') });
    }
  };

  const categories = [...new Set(flags.map(f => f.category))];
  const filteredFlags = flags.filter(
    flag =>
      (selectedCategory === null || flag.category === selectedCategory) &&
      (flag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flag.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const categoryStats: Record<string, { enabled: number; total: number }> = {};
  flags.forEach(flag => {
    if (!categoryStats[flag.category]) {
      categoryStats[flag.category] = { enabled: 0, total: 0 };
    }
    categoryStats[flag.category].total++;
    if (flag.enabled) categoryStats[flag.category].enabled++;
  });

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
        <VStack flex={1} alignItems="center" justifyContent="center">
          <Text color="gray.600">{t('navigation:featureFlags.loading', 'Loading...')}</Text>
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
          <Heading size="lg">{t('navigation:featureFlags.title', 'Feature Flags')}</Heading>
        </HStack>
      </VStack>

      <ScrollView flex={1} px={4} py={4} showsVerticalScrollIndicator={false}>
        <VStack space={4}>
          {/* Stats */}
          <HStack space={2}>
            <Box
              flex={1}
              bg="purple.100"
              rounded="lg"
              p={3}
              alignItems="center"
            >
              <Text fontSize="2xl" fontWeight="bold" color="purple.700">
                {flags.filter(f => f.enabled).length}
              </Text>
              <Text fontSize="xs" color="purple.600" fontWeight="bold">
                {t('navigation:featureFlags.stats.enabled', 'Enabled')}
              </Text>
            </Box>
            <Box flex={1} bg="red.100" rounded="lg" p={3} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="red.700">
                {flags.filter(f => !f.enabled).length}
              </Text>
              <Text fontSize="xs" color="red.600" fontWeight="bold">
                {t('navigation:featureFlags.stats.disabled', 'Disabled')}
              </Text>
            </Box>
            <Box flex={1} bg="blue.100" rounded="lg" p={3} alignItems="center">
              <Text fontSize="2xl" fontWeight="bold" color="blue.700">
                {Math.round(
                  (flags.filter(f => f.enabled).length / flags.length) * 100
                )}
                %
              </Text>
              <Text fontSize="xs" color="blue.600" fontWeight="bold">
                {t('navigation:featureFlags.stats.active', 'Active')}
              </Text>
            </Box>
          </HStack>

          {/* Search */}
          <HStack
            bg="white"
            borderColor="gray.300"
            borderWidth={1}
            rounded="lg"
            alignItems="center"
            px={3}
          >
            <Ionicons
              name="search"
              size={16}
              color="#9CA3AF"
            />
            <Input
              placeholder={t('navigation:featureFlags.search.placeholder', 'Search features...')}
              value={searchTerm}
              onChangeText={setSearchTerm}
              fontSize="sm"
              bg="white"
              borderWidth={0}
              flex={1}
              _focus={{ borderWidth: 0 }}
            />
          </HStack>

          {/* Categories */}
          <VStack space={2}>
            <Heading size="sm" color="slate.900">
              {t('navigation:featureFlags.categories.title', '📂 Categories')}
            </Heading>
            <HStack space={2} flexWrap="wrap">
              <Pressable
                px={3}
                py={2}
                rounded="full"
                bg={selectedCategory === null ? 'purple.500' : 'gray.100'}
                onPress={() => setSelectedCategory(null)}
              >
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  color={selectedCategory === null ? 'white' : 'slate.900'}
                >
                  {t('navigation:featureFlags.categories.all', 'All ({{count}})', { count: flags.length })}
                </Text>
              </Pressable>
              {categories.map(cat => (
                <Pressable
                  key={cat}
                  px={3}
                  py={2}
                  rounded="full"
                  bg={selectedCategory === cat ? 'purple.500' : 'gray.100'}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    color={selectedCategory === cat ? 'white' : 'slate.900'}
                  >
                    {cat} ({categoryStats[cat]?.enabled}/
                    {categoryStats[cat]?.total})
                  </Text>
                </Pressable>
              ))}
            </HStack>
          </VStack>

          {/* Features */}
          {filteredFlags.length > 0 ? (
            <VStack space={2}>
              {filteredFlags.map(flag => (
                <Box key={flag.id} bg="white" rounded="lg" p={3} shadow={1}>
                  <HStack
                    justifyContent="space-between"
                    alignItems="flex-start"
                  >
                    <VStack flex={1}>
                      <HStack alignItems="center" space={2} mb={1}>
                        <Text fontWeight="bold" color="slate.900" fontSize="sm">
                          {flag.name}
                        </Text>
                        <Badge
                          bg={flag.enabled ? 'green.500' : 'gray.500'}
                          rounded="full"
                        >
                          <Text color="white" fontSize="xs" fontWeight="bold">
                            {flag.enabled ? t('navigation:featureFlags.status.on', 'On') : t('navigation:featureFlags.status.off', 'Off')}
                          </Text>
                        </Badge>
                      </HStack>
                      <Text fontSize="xs" color="gray.600" mb={1}>
                        {flag.description}
                      </Text>
                      <Box
                        bg="gray.100"
                        rounded="full"
                        px={2}
                        py={1}
                        alignSelf="flex-start"
                      >
                        <Text fontSize="xs" color="gray.700" fontWeight="bold">
                          {flag.category}
                        </Text>
                      </Box>
                    </VStack>
                    <Switch
                      ml={3}
                      isChecked={flag.enabled}
                      onToggle={() => handleToggleFlag(flag.id)}
                      colorScheme="purple"
                    />
                  </HStack>
                </Box>
              ))}
            </VStack>
          ) : (
            <Box bg="gray.100" rounded="lg" p={6} alignItems="center">
              <Text color="gray.600" textAlign="center">
                {t('navigation:featureFlags.noResults', 'No features match your search')}
              </Text>
            </Box>
          )}

          {/* Warning */}
          <Box
            bg="yellow.50"
            rounded="lg"
            p={3}
            borderLeftWidth={4}
            borderLeftColor="yellow.500"
          >
            <HStack space={2}>
              <Ionicons name="alert-circle" size={16} color="#F59E0B" />
              <VStack flex={1}>
                <Text fontWeight="bold" color="yellow.700" fontSize="sm">
                  {t('navigation:featureFlags.warning.title', 'Changes Take Effect Immediately')}
                </Text>
                <Text fontSize="xs" color="yellow.600">
                  {t('navigation:featureFlags.warning.description', "Disabled features won't appear in navigation")}
                </Text>
              </VStack>
            </HStack>
          </Box>

          <Box mb={4} />
        </VStack>
      </ScrollView>
    </SafeAreaView>
  );
}
