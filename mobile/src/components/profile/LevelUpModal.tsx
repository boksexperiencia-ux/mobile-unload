import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { useShouldAnimate } from '@/hooks/useReducedMotion';

const { width, height } = Dimensions.get('window');

interface LevelUpReward {
  type: 'tickets' | 'avatar' | 'feature' | 'badge' | 'accessory' | 'evolution';
  value: string | number;
  description: string;
  icon?: string;
}

interface AvatarAccessoryUnlock {
  id: string;
  name: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  thumbnailUrl?: string;
}

interface EvolutionStageUnlock {
  stageName: string;
  description: string;
  effects: string[];
}

interface LevelUpModalProps {
  isVisible: boolean;
  fromLevel: number;
  toLevel: number;
  rewards?: LevelUpReward[];
  avatarAccessories?: AvatarAccessoryUnlock[];
  evolutionStage?: EvolutionStageUnlock;
  onDismiss: () => void;
  onShare?: () => void;
  mode?: 'pro' | 'play';
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  isVisible,
  fromLevel,
  toLevel,
  rewards = [],
  avatarAccessories = [],
  evolutionStage,
  onDismiss,
  onShare,
  mode = 'play',
}) => {
  const { t } = useI18n();
  const shouldAnimate = useShouldAnimate();
  const scaleAnim = useRef(new Animated.Value(shouldAnimate ? 0 : 1)).current;
  const fadeAnim = useRef(new Animated.Value(shouldAnimate ? 0 : 1)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  // Colors based on mode
  const colors = {
    pro: {
      primary: '#3B82F6',
      background: '#FFFFFF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      accent: '#10B981',
    },
    play: {
      primary: '#8B5CF6',
      background: '#FFFFFF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      accent: '#EC4899',
    },
  };

  const theme = colors[mode];

  useEffect(() => {
    if (isVisible) {
      if (!shouldAnimate) {
        // Skip animations if reduce motion is enabled
        scaleAnim.setValue(1);
        fadeAnim.setValue(1);
        return;
      }

      // Animate entrance
      const animations = [
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ];

      // Add confetti animation for Play mode (only if animations enabled)
      if (mode === 'play' && shouldAnimate) {
        animations.push(
          Animated.loop(
            Animated.sequence([
              Animated.timing(confettiAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
              }),
              Animated.timing(confettiAnim, {
                toValue: 0,
                duration: 0,
                useNativeDriver: true,
              }),
            ])
          )
        );
      }

      Animated.parallel(animations).start();
    } else {
      // Reset animations
      scaleAnim.setValue(shouldAnimate ? 0 : 1);
      fadeAnim.setValue(shouldAnimate ? 0 : 1);
      confettiAnim.setValue(0);
    }
  }, [isVisible, mode, shouldAnimate, scaleAnim, fadeAnim, confettiAnim]);

  const getRewardIcon = (type: LevelUpReward['type']) => {
    switch (type) {
      case 'tickets':
        return 'ticket';
      case 'avatar':
        return 'person-circle';
      case 'feature':
        return 'sparkles';
      case 'badge':
        return 'medal';
      case 'accessory':
        return 'shirt';
      case 'evolution':
        return 'trending-up';
      default:
        return 'gift';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common':
        return '#9CA3AF';
      case 'rare':
        return '#3B82F6';
      case 'epic':
        return '#8B5CF6';
      case 'legendary':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={onDismiss}
      accessible={true}
      accessibilityViewIsModal={true}
      accessibilityLabel={t('profile:levelUp.modalLabel', 'Level up celebration')}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            {
              backgroundColor: theme.background,
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* Confetti (Play mode only, and only if animations enabled) */}
          {mode === 'play' && shouldAnimate && (
            <View style={styles.confettiContainer}>
              {[...Array(20)].map((_, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.confetti,
                    {
                      left: `${(i * 5) % 100}%`,
                      backgroundColor: ['#EC4899', '#8B5CF6', '#3B82F6', '#F59E0B', '#10B981'][i % 5],
                      transform: [
                        {
                          translateY: confettiAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [-50, height],
                          }),
                        },
                        {
                          rotate: confettiAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '720deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              ))}
            </View>
          )}

          {/* Main Content */}
          <View style={styles.content}>
            {/* Trophy Icon */}
            <View style={[styles.iconContainer, { backgroundColor: theme.primary + '20' }]}>
              <Ionicons name="trophy" size={64} color={theme.primary} />
            </View>

            {/* Title */}
            <Text style={[styles.title, { color: theme.text }]}>
              {t('profile:levelUp.title', 'LEVEL UP!')}
            </Text>

            {/* Level Badge */}
            <View style={[styles.levelBadge, { backgroundColor: theme.primary }]}>
              <Text style={styles.levelText}>{toLevel}</Text>
            </View>

            {/* Subtitle */}
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {t('profile:levelUp.reached', 'You reached Level {{level}}!', { level: toLevel })}
            </Text>

            {/* Evolution Stage Unlock */}
            {evolutionStage && (
              <View style={styles.evolutionSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t('profile:levelUp.evolutionUnlocked', 'EVOLUTION UNLOCKED!')}
                </Text>
                <View style={[styles.evolutionCard, { backgroundColor: theme.primary + '20' }]}>
                  <View style={[styles.evolutionBadge, { backgroundColor: theme.primary }]}>
                    <Ionicons name="trending-up" size={28} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.evolutionName, { color: theme.text }]}>
                    {evolutionStage.stageName}
                  </Text>
                  <Text style={[styles.evolutionDescription, { color: theme.textSecondary }]}>
                    {evolutionStage.description}
                  </Text>
                  {evolutionStage.effects.length > 0 && (
                    <View style={styles.effectsContainer}>
                      {evolutionStage.effects.map((effect, i) => (
                        <View key={i} style={[styles.effectBadge, { backgroundColor: theme.primary }]}>
                          <Text style={styles.effectText}>{effect}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Avatar Accessories */}
            {avatarAccessories.length > 0 && (
              <View style={styles.accessoriesSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t('profile:levelUp.accessoriesUnlocked', 'NEW ACCESSORIES!')}
                </Text>
                <View style={styles.accessoriesGrid}>
                  {avatarAccessories.map((accessory, index) => (
                    <View
                      key={index}
                      style={[
                        styles.accessoryCard,
                        { borderColor: getRarityColor(accessory.rarity) },
                      ]}
                    >
                      <View
                        style={[
                          styles.accessoryIconBg,
                          { backgroundColor: getRarityColor(accessory.rarity) + '20' },
                        ]}
                      >
                        <Ionicons name="shirt" size={24} color={getRarityColor(accessory.rarity)} />
                      </View>
                      <Text
                        style={[styles.accessoryName, { color: theme.text }]}
                        numberOfLines={1}
                      >
                        {accessory.name}
                      </Text>
                      <Text
                        style={[
                          styles.accessoryRarity,
                          { color: getRarityColor(accessory.rarity) },
                        ]}
                      >
                        {accessory.rarity.toUpperCase()}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Standard Rewards */}
            {rewards.length > 0 && (
              <View style={styles.rewardsSection}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t('profile:levelUp.rewards', 'REWARDS')}
                </Text>
                {rewards.map((reward, index) => (
                  <View key={index} style={[styles.rewardItem, { borderColor: theme.primary + '40' }]}>
                    <Ionicons
                      name={getRewardIcon(reward.type)}
                      size={24}
                      color={theme.primary}
                    />
                    <Text style={[styles.rewardText, { color: theme.text }]}>
                      {reward.description}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Actions */}
            <View style={styles.actions}>
              {onShare && (
                <TouchableOpacity
                  style={[styles.shareButton, { borderColor: theme.primary }]}
                  onPress={onShare}
                  activeOpacity={0.7}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={t('common:buttons.share', 'Share')}
                  accessibilityHint={t('profile:levelUp.shareHint', 'Double tap to share your level up achievement')}
                >
                  <Ionicons name="share-social" size={20} color={theme.primary} />
                  <Text style={[styles.shareButtonText, { color: theme.primary }]}>
                    {t('common:buttons.share', 'Share')}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.dismissButton, { backgroundColor: theme.primary }]}
                onPress={onDismiss}
                activeOpacity={0.7}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={t('profile:levelUp.awesome', 'Awesome!')}
                accessibilityHint={t('profile:levelUp.dismissHint', 'Double tap to close this celebration')}
              >
                <Text style={styles.dismissButtonText}>
                  {t('profile:levelUp.awesome', 'Awesome!')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: width - 64,
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  confettiContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    padding: 32,
    alignItems: 'center',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 2,
  },
  levelBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelText: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
  },
  evolutionSection: {
    width: '100%',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 1,
    textAlign: 'center',
  },
  evolutionCard: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  evolutionBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  evolutionName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  evolutionDescription: {
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
  },
  effectsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  effectBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  effectText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  accessoriesSection: {
    width: '100%',
    marginBottom: 20,
  },
  accessoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  accessoryCard: {
    width: 80,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 2,
    padding: 8,
    alignItems: 'center',
  },
  accessoryIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  accessoryName: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 3,
  },
  accessoryRarity: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  rewardsSection: {
    width: '100%',
    marginBottom: 24,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 12,
    flex: 1,
  },
  actions: {
    width: '100%',
    gap: 12,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dismissButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  dismissButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
