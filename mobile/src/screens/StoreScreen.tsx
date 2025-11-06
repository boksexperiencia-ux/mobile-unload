import React, { useState, useEffect, useCallback } from 'react';
import { Modal as RNModal, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Badge,
  Pressable,
  Heading,
  Center,
  useDisclose,
  useToast,
  Spinner,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import { useI18n } from '@/i18n/hooks';
import {
  getAvailableRewards,
  purchaseReward,
  type Reward,
} from '../services/gamificationApiService';

// Mock family and member IDs - in a real app, these would come from auth/context
const _MOCK_FAMILY_ID = 'family_1';
const MOCK_MEMBER_ID = 'member_1';
const MOCK_MEMBER_LEVEL = 12;

const rarityColors = {
  common: ['#10B981', '#3B82F6'],
  rare: ['#3B82F6', '#8B5CF6'],
  epic: ['#8B5CF6', '#EC4899'],
  legendary: ['#F97316', '#F59E0B'],
};

const typeEmojis = {
  physical: '🎁',
  digital: '💻',
  experience: '🎪',
  privilege: '👑',
};

export default function StoreScreen() {
  const { t } = useI18n();
  const [selectedType, setSelectedType] = useState<
    'all' | keyof typeof typeEmojis
  >('all');
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [userTickets, setUserTickets] = useState(247);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const { isOpen, onOpen, onClose } = useDisclose();
  const navigation = useNavigation();
  const toast = useToast();

  const loadRewards = useCallback(async () => {
    try {
      setLoading(true);
      const { rewards: fetchedRewards } = await getAvailableRewards(
        MOCK_MEMBER_ID,
        userTickets,
        MOCK_MEMBER_LEVEL,
        {
          sortBy: 'cost',
          sortOrder: 'asc',
        }
      );
      setRewards(fetchedRewards);
    } catch (error) {
      console.error('Error loading rewards:', error);
      toast.show({
        title: t('store:loading.error'),
        description: t('store:loading.errorMessage'),
      });
    } finally {
      setLoading(false);
    }
  }, [toast, userTickets, t]);

  useEffect(() => {
    loadRewards();
  }, [loadRewards]);

  const categories = [
    { key: 'all' as const, label: t('store:categories.allItems'), emoji: '🏪' },
    { key: 'physical' as const, label: t('store:categories.physical'), emoji: '🎁' },
    { key: 'digital' as const, label: t('store:categories.digital'), emoji: '💻' },
    { key: 'experience' as const, label: t('store:categories.experience'), emoji: '🎪' },
    { key: 'privilege' as const, label: t('store:categories.privilege'), emoji: '👑' },
  ];

  const filteredRewards =
    selectedType === 'all'
      ? rewards
      : rewards.filter(reward => reward.type === selectedType);

  const handlePurchase = (reward: Reward) => {
    setSelectedReward(reward);
    onOpen();
  };

  const confirmPurchase = async () => {
    if (!selectedReward) return;

    try {
      setPurchasing(selectedReward.id);

      const response = await purchaseReward(selectedReward.id, {
        memberId: MOCK_MEMBER_ID,
        memberTickets: userTickets,
        memberLevel: MOCK_MEMBER_LEVEL,
      });

      if (response.success && response.data) {
        // Update local state
        setUserTickets(response.data.member.remainingTickets);

        // Remove purchased reward from list or mark as purchased
        setRewards(prev => prev.filter(r => r.id !== selectedReward.id));

        toast.show({
          title: t('store:purchase.success'),
          description: t('store:purchase.successMessage', { name: selectedReward.name }),
        });
      } else {
        throw new Error(response.error || 'Failed to purchase reward');
      }
    } catch (error) {
      console.error('Error purchasing reward:', error);
      toast.show({
        title: t('store:purchase.failed'),
        description: t('store:purchase.failedMessage'),
      });
    } finally {
      setPurchasing(null);
      onClose();
      setSelectedReward(null);
    }
  };

  // Helper function to get emoji for reward
  const getEmojiForReward = (reward: Reward): string => {
    // Try to extract emoji from metadata or use type emoji
    if (reward.metadata?.emoji) {
      return reward.metadata.emoji;
    }
    return typeEmojis[reward.type] || '🎁';
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Magical Header */}
      <LinearGradient
        colors={['#F97316', '#F59E0B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 16, paddingVertical: 20 }}
      >
        <HStack alignItems="center" justifyContent="space-between">
          <VStack flex={1}>
            <Heading size="xl" color="white">
              {t('store:title')} 🏪
            </Heading>
            <Text color="white" opacity={0.9} fontSize="sm">
              {t('store:subtitle')}
            </Text>
          </VStack>

          <VStack alignItems="flex-end">
            <Box
              bg="rgba(255, 255, 255, 0.2)"
              px={4}
              py={3}
              borderRadius="2xl"
              borderWidth={2}
              borderColor="rgba(255, 255, 255, 0.3)"
            >
              <HStack alignItems="center" space={2}>
                <Ionicons name="star" size={24} color="white" />
                <Text fontSize="2xl" fontWeight="bold" color="white">
                  {userTickets}
                </Text>
              </HStack>
            </Box>
            <Text fontSize="xs" color="white" opacity={0.8} mt={1}>
              {t('store:header.yourTickets')}
            </Text>
          </VStack>
        </HStack>
      </LinearGradient>

      <ScrollView flex={1} px={4} showsVerticalScrollIndicator={false}>
        <VStack space={6} py={6}>
          {/* Category Filters */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space={3} px={1}>
              {categories.map(category => (
                <Button
                  key={category.key}
                  variant={
                    selectedType === category.key ? 'magical' : 'outline'
                  }
                  size="sm"
                  borderRadius="2xl"
                  onPress={() => setSelectedType(category.key)}
                  leftIcon={<Text fontSize="md">{category.emoji}</Text>}
                >
                  {category.label}
                </Button>
              ))}
            </HStack>
          </ScrollView>

          {/* Store Items Grid */}
          <VStack space={4}>
            {loading ? (
              <Center py={12}>
                <Spinner size="lg" color="magical.orange" />
                <Text mt={4} color="gray.600">
                  {t('store:loading.message')}
                </Text>
              </Center>
            ) : filteredRewards.length === 0 ? (
              <Box
                bg="white"
                borderRadius="3xl"
                shadow={4}
                p={8}
                alignItems="center"
              >
                <Text fontSize="4xl" mb={4}>
                  🏪
                </Text>
                <Heading size="md" color="gray.600" textAlign="center" mb={2}>
                  {t('store:empty.title')}
                </Heading>
                <Text color="gray.500" textAlign="center">
                  {t('store:empty.description')}
                </Text>
              </Box>
            ) : (
              filteredRewards.map(reward => {
                const canAfford = userTickets >= reward.cost;
                const isPurchasing = purchasing === reward.id;

                return (
                  <Pressable
                    key={reward.id}
                    onPress={() =>
                      (navigation as any).navigate('RewardDetail', { rewardId: reward.id })
                    }
                    _pressed={{ opacity: 0.8 }}
                  >
                    <Box
                      bg="white"
                      borderRadius="3xl"
                      shadow={8}
                      overflow="hidden"
                      borderWidth={2}
                      borderColor={`${rarityColors[reward.rarity][0]}20`}
                    >
                      {/* Rarity Gradient Background */}
                      <LinearGradient
                        colors={[rarityColors[reward.rarity][0], rarityColors[reward.rarity][1], 'transparent']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          opacity: 0.1,
                        }}
                      />

                      <VStack p={6} alignItems="center" space={4}>
                        {/* Reward Icon */}
                        <Box
                          w={20}
                          h={20}
                          borderRadius="3xl"
                          bg={{
                            linearGradient: {
                              colors: rarityColors[reward.rarity],
                              start: [0, 0],
                              end: [1, 1],
                            },
                          }}
                          alignItems="center"
                          justifyContent="center"
                          shadow={8}
                        >
                          <Text fontSize="3xl">
                            {getEmojiForReward(reward)}
                          </Text>
                        </Box>

                        {/* Reward Info */}
                        <VStack alignItems="center" space={2}>
                          <Text
                            fontWeight="bold"
                            fontSize="xl"
                            textAlign="center"
                            color="gray.800"
                          >
                            {reward.name}
                          </Text>
                          <Text
                            fontSize="sm"
                            color="gray.500"
                            textAlign="center"
                            lineHeight="md"
                            numberOfLines={3}
                          >
                            {reward.description}
                          </Text>
                        </VStack>

                        {/* Type and Rarity Badges */}
                        <HStack space={2}>
                          <Badge
                            variant="outline"
                            borderColor="gray.400"
                            _text={{
                              color: 'gray.600',
                              fontWeight: 'bold',
                              fontSize: 'xs',
                            }}
                            borderRadius="xl"
                            px={3}
                            py={1}
                          >
                            {t(`store:types.${reward.type}`)}
                          </Badge>
                          <Badge
                            variant="outline"
                            borderColor={rarityColors[reward.rarity][0]}
                            _text={{
                              color: rarityColors[reward.rarity][0],
                              fontWeight: 'bold',
                              fontSize: 'xs',
                            }}
                            borderRadius="xl"
                            px={3}
                            py={1}
                            borderWidth={2}
                          >
                            {t(`store:rarity.${reward.rarity}`)}
                          </Badge>
                        </HStack>

                        {/* Price and Purchase Button */}
                        <VStack alignItems="center" space={4} w="full">
                          <Box
                            bg="magical.yellow:alpha.20"
                            px={4}
                            py={3}
                            borderRadius="2xl"
                            borderWidth={1}
                            borderColor="magical.yellow:alpha.30"
                          >
                            <HStack alignItems="center" space={2}>
                              <Ionicons
                                name="star"
                                size={24}
                                color="#F59E0B"
                              />
                              <Text
                                fontSize="2xl"
                                fontWeight="bold"
                                color="magical.yellow"
                              >
                                {reward.cost}
                              </Text>
                            </HStack>
                          </Box>

                          <Button
                            variant={canAfford ? 'magical' : 'outline'}
                            isDisabled={!canAfford || isPurchasing}
                            onPress={() => handlePurchase(reward)}
                            leftIcon={
                              isPurchasing ? (
                                <Spinner
                                  size="sm"
                                  color={canAfford ? 'white' : '#8B5CF6'}
                                />
                              ) : (
                                <Ionicons
                                  name="cart"
                                  size={16}
                                  color={canAfford ? 'white' : '#8B5CF6'}
                                />
                              )
                            }
                            w="full"
                            borderRadius="2xl"
                            py={4}
                            shadow={canAfford ? 6 : 0}
                          >
                            {isPurchasing
                              ? t('store:rewards.purchasing')
                              : canAfford
                                ? t('store:rewards.purchaseNow')
                                : t('store:rewards.needMore', { amount: reward.cost - userTickets })}
                          </Button>
                        </VStack>
                      </VStack>
                    </Box>
                  </Pressable>
                );
              })
            )}
          </VStack>

          {/* Quick Ticket Earning CTA */}
          <Box
            bg="white"
            borderRadius="3xl"
            shadow={8}
            p={6}
            borderWidth={1}
            borderColor="magical.purple:alpha.10"
          >
            <VStack alignItems="center" space={4}>
              <Box
                w={16}
                h={16}
                borderRadius="2xl"
                bg={{
                  linearGradient: {
                    colors: ['#8B5CF6', '#EC4899'],
                    start: [0, 0],
                    end: [1, 1],
                  },
                }}
                alignItems="center"
                justifyContent="center"
                shadow={6}
              >
                <Ionicons name="flash" size={32} color="white" />
              </Box>

              <VStack alignItems="center" space={2}>
                <Heading size="lg" color="magical.purple" textAlign="center">
                  {t('store:cta.title')}
                </Heading>
                <Text textAlign="center" color="gray.600" fontSize="md">
                  {t('store:cta.description')}
                </Text>
              </VStack>

              <Button
                variant="magical"
                borderRadius="2xl"
                leftIcon={<Ionicons name="star" size={16} color="white" />}
                onPress={() => navigation.navigate('Tasks' as never)}
                w="full"
                py={4}
                shadow={6}
              >
                {t('store:cta.button')}
              </Button>
            </VStack>
          </Box>

          {/* Bottom padding for tab bar */}
          <Box h={6} />
        </VStack>
      </ScrollView>

      {/* Purchase Confirmation Modal */}
      <RNModal
        visible={isOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={onClose}
      >
        <RNView style={modalStyles.overlay}>
          <RNView style={modalStyles.modalContent}>
            <RNView style={modalStyles.header}>
              <Center>
                <Text fontSize="4xl" mb={3}>
                  {selectedReward ? getEmojiForReward(selectedReward) : '🎁'}
                </Text>
                <Heading size="lg" textAlign="center">
                  {t('store:purchase.confirmTitle')}
                </Heading>
              </Center>
              <TouchableOpacity onPress={onClose} style={modalStyles.closeButton}>
                <Text style={modalStyles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </RNView>

            <ScrollView style={modalStyles.body}>
              <VStack space={4} alignItems="center">
                <Text textAlign="center" color="gray.600" fontSize="md">
                  {t('store:purchase.confirmMessage')}{' '}
                  <Text fontWeight="bold">{selectedReward?.name}</Text>?
                </Text>

                <Box
                  bg="magical.yellow:alpha.20"
                  px={4}
                  py={3}
                  borderRadius="2xl"
                  borderWidth={1}
                  borderColor="magical.yellow:alpha.30"
                >
                  <HStack alignItems="center" space={2}>
                    <Ionicons name="star" size={28} color="#F59E0B" />
                    <Text fontSize="2xl" fontWeight="bold" color="magical.yellow">
                      {t('store:purchase.ticketsLabel', { amount: selectedReward?.cost })}
                    </Text>
                  </HStack>
                </Box>

                <Text fontSize="sm" color="gray.500" textAlign="center">
                  {t('store:purchase.remaining', { amount: userTickets - (selectedReward?.cost || 0) })}
                </Text>
              </VStack>
            </ScrollView>

            <RNView style={modalStyles.footer}>
              <HStack space={3} width="100%">
                <Button
                  variant="outline"
                  flex={1}
                  onPress={onClose}
                  borderRadius="2xl"
                  py={4}
                >
                  {t('store:purchase.cancel')}
                </Button>
                <Button
                  variant="magical"
                  flex={1}
                  onPress={confirmPurchase}
                  borderRadius="2xl"
                  py={4}
                  leftIcon={<Ionicons name="star" size={16} color="white" />}
                  shadow={6}
                >
                  {t('store:purchase.confirm')}
                </Button>
              </HStack>
            </RNView>
          </RNView>
        </RNView>
      </RNModal>
    </SafeAreaView>
  );
}

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    width: '90%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#6b7280',
    fontWeight: 'bold',
  },
  body: {
    padding: 16,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
});
