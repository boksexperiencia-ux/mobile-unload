import React, { useState } from 'react';
import {
  ScrollView,
  VStack,
  HStack,
  Box,
  Text,
  Button,
  Heading,
  Badge,
  useToast,
} from 'native-base';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import { Modal, StyleSheet } from 'react-native';
import { useI18n } from '@/i18n/hooks';

interface Reward {
  id: string;
  name: string;
  description: string;
  cost: number;
  type: 'physical' | 'digital' | 'experience' | 'privilege';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  details: string[];
  redeemInstructions?: string;
}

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

export default function RewardDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const toast = useToast();
  const { t } = useI18n();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [userTickets] = useState(247);

  // Mock reward data - in real app would come from route params
  const mockReward: Reward = {
    id: (route.params as any)?.rewardId || 'reward1',
    name: 'Family Movie Night Pass',
    description: 'Choose any movie for the whole family to watch together!',
    cost: 50,
    type: 'experience',
    rarity: 'rare',
    icon: '🎬',
    details: [
      'Choose any movie from our streaming services',
      'Includes popcorn and snacks budget',
      'Pick the date and time',
      'Everyone participates!',
      'Valid for 30 days after redemption',
    ],
    redeemInstructions: 'After redemption, coordinate with your family to pick a date. The reward will appear in your redeemed items.',
  };

  const reward = mockReward;
  const canAfford = userTickets >= reward.cost;
  const colors = rarityColors[reward.rarity];

  const handleRedeem = () => {
    setShowConfirmModal(true);
  };

  const confirmRedeem = async () => {
    setIsRedeeming(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsRedeeming(false);
    setShowConfirmModal(false);

    toast.show({
      title: t('store:rewardDetail.redeemSuccess', 'Reward Redeemed! 🎉'),
      description: t('store:rewardDetail.redeemSuccessMessage', '{{name}} has been added to your inventory', { name: reward.name }),
      bg: 'success.500',
      placement: 'top',
    });

    // Navigate back after showing success
    setTimeout(() => {
      navigation.goBack();
    }, 1000);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      {/* Header */}
      <HStack
        px={4}
        py={4}
        alignItems="center"
        justifyContent="space-between"
        bg="white"
        shadow={2}
      >
        <Button
          variant="ghost"
          size="sm"
          onPress={() => navigation.goBack()}
          leftIcon={<Ionicons name="arrow-back" size={20} color="#8B5CF6" />}
          borderRadius="xl"
        >
          {t('store:rewardDetail.back', 'Back')}
        </Button>
        <Heading size="md" color="magical.orange">
          {t('store:rewardDetail.title', 'Reward Details')}
        </Heading>
        <HStack
          alignItems="center"
          space={2}
          bg="magical.yellow:alpha.20"
          px={3}
          py={2}
          borderRadius="xl"
        >
          <Ionicons name="star" size={16} color="#F59E0B" />
          <Text fontWeight="bold" color="magical.yellow">
            {userTickets}
          </Text>
        </HStack>
      </HStack>

      <ScrollView flex={1} px={4} py={6} showsVerticalScrollIndicator={false}>
        <VStack space={6}>
          {/* Reward Image/Icon */}
          <Box alignItems="center">
            <Box
              w={48}
              h={48}
              borderRadius="3xl"
              bg={{
                linearGradient: {
                  colors: colors,
                  start: [0, 0],
                  end: [1, 1],
                },
              }}
              alignItems="center"
              justifyContent="center"
              shadow={8}
              borderWidth={4}
              borderColor="white"
            >
              <Text fontSize="6xl">{reward.icon}</Text>
            </Box>
          </Box>

          {/* Reward Info Card */}
          <Box
            bg="white"
            borderRadius="3xl"
            shadow={8}
            p={6}
            borderWidth={2}
            borderColor={`${colors[0]}40`}
          >
            <VStack space={4}>
              {/* Title & Badges */}
              <VStack space={3}>
                <Heading size="xl" color="gray.800" textAlign="center">
                  {reward.name}
                </Heading>

                <HStack space={2} justifyContent="center" flexWrap="wrap">
                  <Badge
                    variant="outline"
                    borderColor={colors[0]}
                    borderWidth={2}
                    _text={{
                      color: colors[0],
                      fontWeight: 'bold',
                      fontSize: 'xs',
                    }}
                    borderRadius="xl"
                    px={3}
                    py={1}
                  >
                    {reward.rarity.toUpperCase()}
                  </Badge>
                  <Badge
                    variant="subtle"
                    colorScheme="gray"
                    borderRadius="xl"
                    px={3}
                    py={1}
                    _text={{ fontSize: 'xs', fontWeight: 'medium' }}
                  >
                    {typeEmojis[reward.type]} {reward.type.toUpperCase()}
                  </Badge>
                </HStack>
              </VStack>

              {/* Description */}
              <Text color="gray.600" fontSize="md" textAlign="center" lineHeight="md">
                {reward.description}
              </Text>

              {/* Cost */}
              <Box
                bg="magical.yellow:alpha.20"
                p={4}
                borderRadius="2xl"
                borderWidth={2}
                borderColor="magical.yellow:alpha.30"
                alignItems="center"
              >
                <Text fontSize="sm" color="gray.600" mb={2}>
                  {t('store:rewardDetail.cost', 'Cost')}
                </Text>
                <HStack alignItems="center" space={2}>
                  <Ionicons name="star" size={32} color="#F59E0B" />
                  <Text fontSize="3xl" fontWeight="bold" color="magical.yellow">
                    {reward.cost}
                  </Text>
                  <Text fontSize="lg" color="gray.600">
                    {t('store:rewardDetail.tickets', 'tickets')}
                  </Text>
                </HStack>
              </Box>
            </VStack>
          </Box>

          {/* Details */}
          <Box bg="white" borderRadius="3xl" shadow={4} p={6}>
            <VStack space={4}>
              <Heading size="md" color="gray.800">
                {t('store:rewardDetail.whatsIncluded', "What's Included")}
              </Heading>
              <VStack space={3}>
                {reward.details.map((detail, index) => (
                  <HStack key={index} space={3} alignItems="flex-start">
                    <Box
                      w={6}
                      h={6}
                      borderRadius="full"
                      bg={colors[0]}
                      alignItems="center"
                      justifyContent="center"
                      mt={0.5}
                    >
                      <Ionicons name="checkmark" size={14} color="white" />
                    </Box>
                    <Text flex={1} color="gray.700" fontSize="md">
                      {detail}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>
          </Box>

          {/* Redeem Instructions */}
          {reward.redeemInstructions && (
            <Box
              bg="blue.50"
              borderRadius="2xl"
              p={4}
              borderWidth={1}
              borderColor="blue.200"
            >
              <HStack space={3} alignItems="flex-start">
                <Ionicons name="information-circle" size={24} color="#3B82F6" />
                <VStack flex={1}>
                  <Text fontWeight="bold" color="blue.700" mb={1}>
                    {t('store:rewardDetail.howToRedeem', 'How to Redeem')}
                  </Text>
                  <Text color="blue.600" fontSize="sm">
                    {reward.redeemInstructions}
                  </Text>
                </VStack>
              </HStack>
            </Box>
          )}

          {/* Redeem Button */}
          <VStack space={3}>
            <Button
              variant="magical"
              size="lg"
              borderRadius="2xl"
              onPress={handleRedeem}
              isDisabled={!canAfford}
              leftIcon={<Ionicons name="gift" size={20} color="white" />}
              py={4}
              shadow={canAfford ? 8 : 0}
              _disabled={{
                bg: 'gray.300',
              }}
            >
              {canAfford 
                ? t('store:rewardDetail.redeemReward', 'Redeem Reward')
                : t('store:rewardDetail.needMoreTickets', 'Need {{amount}} More Tickets', { amount: reward.cost - userTickets })
              }
            </Button>

            {!canAfford && (
              <Text textAlign="center" color="gray.500" fontSize="sm">
                {t('store:rewardDetail.completeMoreQuests', 'Complete more quests to earn tickets!')}
              </Text>
            )}
          </VStack>

          {/* Bottom padding */}
          <Box h={6} />
        </VStack>
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}
      >
        <Box style={styles.modalOverlay}>
          <Box style={styles.modalContent}>
            <LinearGradient
              colors={colors as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.modalHeader}
            >
              <Text fontSize="4xl" mb={3}>
                {reward.icon}
              </Text>
              <Heading size="lg" color="white" textAlign="center">
                {t('store:rewardDetail.confirmRedemption', 'Confirm Redemption')}
              </Heading>
            </LinearGradient>

            <VStack space={4} p={6}>
              <Text textAlign="center" color="gray.700" fontSize="md">
                {t('store:rewardDetail.confirmMessage', 'Are you sure you want to redeem')}
              </Text>
              <Text textAlign="center" fontWeight="bold" color="gray.800" fontSize="lg">
                {reward.name}
              </Text>
              <Text textAlign="center" color="gray.600" fontSize="sm">
                {t('store:rewardDetail.forTickets', 'for')} <Text fontWeight="bold">{reward.cost} {t('store:rewardDetail.tickets', 'tickets')}</Text>?
              </Text>

              <Box
                bg="gray.100"
                p={3}
                borderRadius="xl"
                mt={2}
              >
                <HStack justifyContent="space-between">
                  <Text color="gray.600">{t('store:rewardDetail.yourBalance', 'Your Balance:')}</Text>
                  <Text fontWeight="bold" color="gray.800">
                    {userTickets} {t('store:rewardDetail.tickets', 'tickets')}
                  </Text>
                </HStack>
                <HStack justifyContent="space-between" mt={1}>
                  <Text color="gray.600">{t('store:rewardDetail.afterRedemption', 'After Redemption:')}</Text>
                  <Text fontWeight="bold" color={userTickets - reward.cost < 20 ? 'orange.600' : 'green.600'}>
                    {userTickets - reward.cost} {t('store:rewardDetail.tickets', 'tickets')}
                  </Text>
                </HStack>
              </Box>

              <HStack space={3} mt={2}>
                <Button
                  flex={1}
                  variant="outline"
                  borderRadius="xl"
                  onPress={() => setShowConfirmModal(false)}
                  isDisabled={isRedeeming}
                >
                  {t('store:rewardDetail.cancel', 'Cancel')}
                </Button>
                <Button
                  flex={1}
                  variant="magical"
                  borderRadius="xl"
                  onPress={confirmRedeem}
                  isLoading={isRedeeming}
                  isDisabled={isRedeeming}
                  leftIcon={!isRedeeming ? <Ionicons name="checkmark-circle" size={20} color="white" /> : undefined}
                  shadow={6}
                >
                  {isRedeeming ? t('store:rewardDetail.redeeming', 'Redeeming...') : t('store:rewardDetail.confirm', 'Confirm')}
                </Button>
              </HStack>
            </VStack>
          </Box>
        </Box>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 24,
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    padding: 24,
    alignItems: 'center',
  },
});
