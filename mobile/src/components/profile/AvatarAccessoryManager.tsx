import React, { useState, useMemo } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  ScrollView,
  Pressable,
  Icon,
  Badge,
  Image,
  Select,
  CheckIcon,
  useToast,
  Button,
  Modal,
} from 'native-base';
import { MaterialIcons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';
import type { AvatarAccessory, UnlockCondition } from '@/types/avatar';

type AccessoryType = 'hat' | 'glasses' | 'background' | 'effect' | 'frame' | 'badge' | 'clothing' | 'pet';
type AccessoryRarity = 'common' | 'rare' | 'epic' | 'legendary';

interface AvatarAccessoryManagerProps {
  accessories: AvatarAccessory[];
  equippedAccessories: Record<string, string | null>;
  onEquip?: (accessory: AvatarAccessory) => void;
  onUnequip?: (accessoryType: string) => void;
  onUnlock?: (accessory: AvatarAccessory) => Promise<boolean>;
  mode?: 'pro' | 'play';
}

/**
 * AvatarAccessoryManager Component
 *
 * Comprehensive accessory management system for avatar customization.
 * Displays inventory, unlock conditions, and equipment interface.
 *
 * Features:
 * - Accessory inventory grid with thumbnails
 * - Filter by type (hat, glasses, etc.)
 * - Filter by rarity (common, rare, epic, legendary)
 * - Show locked/unlocked status
 * - Display unlock conditions
 * - Preview accessories
 * - Equip/unequip with visual feedback
 * - Progress indicators for unlock conditions
 * - Purchase interface for buyable items
 * - Pro/Play mode styling
 * - Full i18n support
 */
export function AvatarAccessoryManager({
  accessories,
  equippedAccessories,
  onEquip,
  onUnequip,
  onUnlock,
  mode = 'pro',
}: AvatarAccessoryManagerProps) {
  const { t } = useI18n();
  const toast = useToast();
  const user = useAppSelector(selectUser);

  const [selectedType, setSelectedType] = useState<AccessoryType | 'all'>('all');
  const [selectedRarity, setSelectedRarity] = useState<AccessoryRarity | 'all'>('all');
  const [selectedAccessory, setSelectedAccessory] = useState<AvatarAccessory | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  /**
   * Get rarity color
   */
  const getRarityColor = (rarity?: AccessoryRarity): string => {
    const colors: Record<AccessoryRarity, string> = {
      common: 'gray.500',
      rare: 'blue.500',
      epic: 'purple.500',
      legendary: 'amber.500',
    };
    return rarity ? colors[rarity] : 'gray.500';
  };

  /**
   * Filter accessories
   */
  const filteredAccessories = useMemo(() => {
    return accessories.filter((accessory) => {
      if (selectedType !== 'all' && accessory.type !== selectedType) {
        return false;
      }
      if (selectedRarity !== 'all' && accessory.rarity !== selectedRarity) {
        return false;
      }
      return true;
    });
  }, [accessories, selectedType, selectedRarity]);

  /**
   * Check if user meets unlock condition
   */
  const checkUnlockCondition = (condition: UnlockCondition): {
    met: boolean;
    progress?: number;
    label: string;
  } => {
    if (!user) return { met: false, label: '' };

    switch (condition.type) {
      case 'level':
        return {
          met: (user.level || 0) >= condition.value,
          progress: Math.min(100, ((user.level || 0) / condition.value) * 100),
          label: t('profile:accessories.unlockLevel', {
            level: condition.value,
          }),
        };

      case 'achievement':
        // TODO: Check actual achievement unlock status
        return {
          met: false,
          label: t('profile:accessories.unlockAchievement', {
            achievement: condition.value,
          }),
        };

      case 'streak':
        // TODO: Get actual streak from user data
        const streak = 0;
        return {
          met: streak >= condition.value,
          progress: Math.min(100, (streak / condition.value) * 100),
          label: t('profile:accessories.unlockStreak', {
            days: condition.value,
          }),
        };

      case 'purchase':
        return {
          met: false,
          label: t('profile:accessories.unlockPurchase', {
            cost: condition.value,
            currency: t(`common:currency.${condition.currency}`),
          }),
        };

      case 'xpTotal':
        return {
          met: (user.totalXP || 0) >= condition.value,
          progress: Math.min(100, ((user.totalXP || 0) / condition.value) * 100),
          label: t('profile:accessories.unlockXP', {
            xp: condition.value,
          }),
        };

      default:
        return {
          met: false,
          label: t('profile:accessories.unlockUnknown', 'Special requirement'),
        };
    }
  };

  /**
   * Handle equip accessory
   */
  const handleEquip = (accessory: AvatarAccessory) => {
    if (!accessory.isUnlocked) {
      toast.show({
        title: t('profile:accessories.locked', 'Accessory Locked'),
        description: t(
          'profile:accessories.lockedDescription',
          'Unlock this accessory first'
        ),
        status: 'warning',
      });
      return;
    }

    onEquip?.(accessory);
    toast.show({
      title: t('profile:accessories.equipped', 'Accessory Equipped'),
      description: t('profile:accessories.equippedDescription', {
        name: accessory.name,
      }),
      status: 'success',
    });
  };

  /**
   * Handle unequip accessory
   */
  const handleUnequip = (accessoryType: string) => {
    onUnequip?.(accessoryType);
    toast.show({
      title: t('profile:accessories.unequipped', 'Accessory Removed'),
      status: 'success',
    });
  };

  /**
   * Handle unlock accessory
   */
  const handleUnlock = async (accessory: AvatarAccessory) => {
    if (!onUnlock) return;

    setIsUnlocking(true);
    try {
      const success = await onUnlock(accessory);
      if (success) {
        toast.show({
          title: t('profile:accessories.unlocked', 'Accessory Unlocked!'),
          description: t('profile:accessories.unlockedDescription', {
            name: accessory.name,
          }),
          status: 'success',
        });
        setShowDetailModal(false);
      } else {
        toast.show({
          title: t('profile:accessories.unlockFailed', 'Unlock Failed'),
          description: t(
            'profile:accessories.unlockFailedDescription',
            'Requirements not met'
          ),
          status: 'error',
        });
      }
    } catch (error) {
      console.error('Failed to unlock accessory:', error);
      toast.show({
        title: t('common:errors.genericError', 'Something went wrong'),
        status: 'error',
      });
    } finally {
      setIsUnlocking(false);
    }
  };

  /**
   * Render accessory card
   */
  const renderAccessoryCard = (accessory: AvatarAccessory) => {
    const isEquipped = Object.values(equippedAccessories).includes(accessory.id);
    const unlockCheck = checkUnlockCondition(accessory.unlockCondition);

    return (
      <Pressable
        key={accessory.id}
        onPress={() => {
          setSelectedAccessory(accessory);
          setShowDetailModal(true);
        }}
        flex={1}
        minW="150px"
        maxW="180px"
        m={1}
      >
        <Box
          bg={accessory.isUnlocked ? 'white' : 'gray.100'}
          borderRadius={mode === 'play' ? 12 : 8}
          borderWidth={2}
          borderColor={
            isEquipped
              ? 'primary.500'
              : accessory.isUnlocked
              ? getRarityColor(accessory.rarity)
              : 'gray.300'
          }
          p={3}
          opacity={accessory.isUnlocked ? 1 : 0.6}
          shadow={isEquipped ? 3 : 1}
        >
          <VStack space={2} alignItems="center">
            {/* Image */}
            <Box position="relative">
              <Image
                source={{ uri: accessory.thumbnailUrl || accessory.assetUrl }}
                alt={accessory.name}
                size="lg"
                borderRadius={8}
              />
              {!accessory.isUnlocked && (
                <Box
                  position="absolute"
                  top={0}
                  left={0}
                  right={0}
                  bottom={0}
                  bg="rgba(0,0,0,0.5)"
                  borderRadius={8}
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon as={MaterialIcons} name="lock" size="xl" color="white" />
                </Box>
              )}
              {isEquipped && (
                <Box
                  position="absolute"
                  top={-2}
                  right={-2}
                  bg="primary.500"
                  borderRadius="full"
                  p={1}
                >
                  <Icon as={MaterialIcons} name="check" size="sm" color="white" />
                </Box>
              )}
            </Box>

            {/* Name */}
            <Text
              fontSize="sm"
              fontWeight="600"
              textAlign="center"
              numberOfLines={2}
              color={accessory.isUnlocked ? 'gray.800' : 'gray.600'}
            >
              {accessory.name}
            </Text>

            {/* Rarity badge */}
            {accessory.rarity && (
              <Badge
                colorScheme={getRarityColor(accessory.rarity).split('.')[0]}
                variant={accessory.isUnlocked ? 'solid' : 'subtle'}
                fontSize="xs"
              >
                {t(`profile:accessories.rarity.${accessory.rarity}`, accessory.rarity)}
              </Badge>
            )}

            {/* Unlock progress */}
            {!accessory.isUnlocked && unlockCheck.progress !== undefined && (
              <Box w="100%" bg="gray.200" h="4px" borderRadius="full">
                <Box
                  w={`${unlockCheck.progress}%`}
                  h="100%"
                  bg={getRarityColor(accessory.rarity)}
                  borderRadius="full"
                />
              </Box>
            )}
          </VStack>
        </Box>
      </Pressable>
    );
  };

  /**
   * Render detail modal
   */
  const renderDetailModal = () => {
    if (!selectedAccessory) return null;

    const isEquipped = Object.values(equippedAccessories).includes(selectedAccessory.id);
    const unlockCheck = checkUnlockCondition(selectedAccessory.unlockCondition);

    return (
      <Modal isOpen={showDetailModal} onClose={() => setShowDetailModal(false)} size="lg">
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>
            <HStack space={2} alignItems="center">
              <Text fontSize="lg" fontWeight="bold">
                {selectedAccessory.name}
              </Text>
              {selectedAccessory.rarity && (
                <Badge colorScheme={getRarityColor(selectedAccessory.rarity).split('.')[0]}>
                  {t(
                    `profile:accessories.rarity.${selectedAccessory.rarity}`,
                    selectedAccessory.rarity
                  )}
                </Badge>
              )}
            </HStack>
          </Modal.Header>

          <Modal.Body>
            <VStack space={4}>
              {/* Image */}
              <Box alignItems="center">
                <Image
                  source={{ uri: selectedAccessory.assetUrl }}
                  alt={selectedAccessory.name}
                  size="2xl"
                  borderRadius={12}
                />
              </Box>

              {/* Description */}
              {selectedAccessory.description && (
                <Text fontSize="sm" color="gray.600">
                  {selectedAccessory.description}
                </Text>
              )}

              {/* Status */}
              {!selectedAccessory.isUnlocked && (
                <Box bg="orange.50" p={3} borderRadius={8}>
                  <VStack space={2}>
                    <HStack space={2} alignItems="center">
                      <Icon as={MaterialIcons} name="lock" color="orange.600" />
                      <Text fontWeight="600" color="orange.800">
                        {t('profile:accessories.howToUnlock', 'How to Unlock')}
                      </Text>
                    </HStack>
                    <Text fontSize="sm" color="orange.700">
                      {unlockCheck.label}
                    </Text>
                    {unlockCheck.progress !== undefined && (
                      <Box>
                        <Box w="100%" bg="orange.200" h="6px" borderRadius="full" mb={1}>
                          <Box
                            w={`${unlockCheck.progress}%`}
                            h="100%"
                            bg="orange.500"
                            borderRadius="full"
                          />
                        </Box>
                        <Text fontSize="xs" color="orange.600">
                          {unlockCheck.progress.toFixed(0)}% {t('common:complete', 'complete')}
                        </Text>
                      </Box>
                    )}
                  </VStack>
                </Box>
              )}

              {/* Tags */}
              {selectedAccessory.tags && selectedAccessory.tags.length > 0 && (
                <HStack flexWrap="wrap" space={1}>
                  {selectedAccessory.tags.map((tag) => (
                    <Badge key={tag} variant="subtle" colorScheme="gray" fontSize="xs">
                      {tag}
                    </Badge>
                  ))}
                </HStack>
              )}
            </VStack>
          </Modal.Body>

          <Modal.Footer>
            <HStack space={2} w="100%">
              {selectedAccessory.isUnlocked ? (
                <>
                  {isEquipped ? (
                    <Button
                      flex={1}
                      variant="outline"
                      colorScheme="gray"
                      onPress={() => {
                        handleUnequip(selectedAccessory.type);
                        setShowDetailModal(false);
                      }}
                      leftIcon={<Icon as={MaterialIcons} name="remove-circle" />}
                    >
                      {t('profile:accessories.unequip', 'Remove')}
                    </Button>
                  ) : (
                    <Button
                      flex={1}
                      colorScheme="primary"
                      onPress={() => {
                        handleEquip(selectedAccessory);
                        setShowDetailModal(false);
                      }}
                      leftIcon={<Icon as={MaterialIcons} name="add-circle" />}
                    >
                      {t('profile:accessories.equip', 'Equip')}
                    </Button>
                  )}
                </>
              ) : (
                <Button
                  flex={1}
                  colorScheme={unlockCheck.met ? 'primary' : 'gray'}
                  isDisabled={!unlockCheck.met}
                  isLoading={isUnlocking}
                  onPress={() => handleUnlock(selectedAccessory)}
                  leftIcon={<Icon as={MaterialIcons} name="lock-open" />}
                >
                  {t('profile:accessories.unlock', 'Unlock')}
                </Button>
              )}
            </HStack>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    );
  };

  return (
    <Box
      bg="white"
      borderRadius={mode === 'play' ? 16 : 8}
      p={mode === 'play' ? 5 : 4}
      shadow={1}
    >
      <VStack space={4}>
        {/* Header */}
        <VStack space={1}>
          <Text
            fontSize={mode === 'play' ? 'xl' : 'lg'}
            fontWeight="bold"
            color="gray.800"
          >
            {t('profile:accessories.title', 'Avatar Accessories')}
          </Text>
          <Text fontSize="sm" color="gray.600">
            {t('profile:accessories.description', 'Customize your avatar')}
          </Text>
        </VStack>

        {/* Filters */}
        <HStack space={2}>
          <Select
            flex={1}
            selectedValue={selectedType}
            onValueChange={(value) => setSelectedType(value as any)}
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <CheckIcon size="5" />,
            }}
            placeholder={t('profile:accessories.allTypes', 'All Types')}
          >
            <Select.Item
              label={t('profile:accessories.allTypes', 'All Types')}
              value="all"
            />
            <Select.Item label={t('profile:accessories.type.hat', 'Hats')} value="hat" />
            <Select.Item
              label={t('profile:accessories.type.glasses', 'Glasses')}
              value="glasses"
            />
            <Select.Item
              label={t('profile:accessories.type.background', 'Backgrounds')}
              value="background"
            />
            <Select.Item
              label={t('profile:accessories.type.effect', 'Effects')}
              value="effect"
            />
            <Select.Item
              label={t('profile:accessories.type.clothing', 'Clothing')}
              value="clothing"
            />
            <Select.Item label={t('profile:accessories.type.pet', 'Pets')} value="pet" />
          </Select>

          <Select
            flex={1}
            selectedValue={selectedRarity}
            onValueChange={(value) => setSelectedRarity(value as any)}
            _selectedItem={{
              bg: 'primary.100',
              endIcon: <CheckIcon size="5" />,
            }}
            placeholder={t('profile:accessories.allRarities', 'All Rarities')}
          >
            <Select.Item
              label={t('profile:accessories.allRarities', 'All Rarities')}
              value="all"
            />
            <Select.Item
              label={t('profile:accessories.rarity.common', 'Common')}
              value="common"
            />
            <Select.Item
              label={t('profile:accessories.rarity.rare', 'Rare')}
              value="rare"
            />
            <Select.Item
              label={t('profile:accessories.rarity.epic', 'Epic')}
              value="epic"
            />
            <Select.Item
              label={t('profile:accessories.rarity.legendary', 'Legendary')}
              value="legendary"
            />
          </Select>
        </HStack>

        {/* Stats */}
        <HStack justifyContent="space-around" bg="gray.50" p={3} borderRadius={8}>
          <VStack alignItems="center">
            <Text fontSize="2xl" fontWeight="bold" color="primary.600">
              {accessories.filter((a) => a.isUnlocked).length}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('profile:accessories.unlocked', 'Unlocked')}
            </Text>
          </VStack>
          <VStack alignItems="center">
            <Text fontSize="2xl" fontWeight="bold" color="gray.600">
              {accessories.length}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('profile:accessories.total', 'Total')}
            </Text>
          </VStack>
          <VStack alignItems="center">
            <Text fontSize="2xl" fontWeight="bold" color="amber.600">
              {Object.values(equippedAccessories).filter((id) => id !== null).length}
            </Text>
            <Text fontSize="xs" color="gray.600">
              {t('profile:accessories.equipped', 'Equipped')}
            </Text>
          </VStack>
        </HStack>

        {/* Accessory Grid */}
        <ScrollView maxH="500px">
          <HStack flexWrap="wrap" justifyContent="flex-start">
            {filteredAccessories.length > 0 ? (
              filteredAccessories.map((accessory) => renderAccessoryCard(accessory))
            ) : (
              <Box w="100%" p={8} alignItems="center">
                <Icon as={MaterialIcons} name="shopping-bag" size="3xl" color="gray.400" mb={2} />
                <Text color="gray.600" textAlign="center">
                  {t('profile:accessories.noAccessories', 'No accessories found')}
                </Text>
              </Box>
            )}
          </HStack>
        </ScrollView>
      </VStack>

      {/* Detail Modal */}
      {renderDetailModal()}
    </Box>
  );
}

export default AvatarAccessoryManager;
