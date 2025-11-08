import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { LinearGradient } from 'expo-linear-gradient';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  xpReward: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  progress?: number; // 0-100 for locked achievements
  unlockCriteria?: string;
}

interface AchievementDetailModalProps {
  isVisible: boolean;
  achievement: Achievement | null;
  onClose: () => void;
  mode?: 'pro' | 'play';
}

export const AchievementDetailModal: React.FC<AchievementDetailModalProps> = ({
  isVisible,
  achievement,
  onClose,
  mode = 'play',
}) => {
  const { t } = useI18n();

  if (!achievement) return null;

  // Rarity colors
  const rarityColors = {
    common: ['#9CA3AF', '#6B7280'],
    rare: ['#3B82F6', '#2563EB'],
    epic: ['#8B5CF6', '#7C3AED'],
    legendary: ['#F59E0B', '#D97706'],
  };

  const rarityGradient = rarityColors[achievement.rarity] as [string, string];

  // Mode-specific colors
  const colors = {
    pro: {
      background: '#FFFFFF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      border: '#E5E7EB',
      progressBg: '#F3F4F6',
      progressFill: '#3B82F6',
    },
    play: {
      background: '#FFFFFF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      border: '#E5E7EB',
      progressBg: '#F3F4F6',
      progressFill: '#8B5CF6',
    },
  };

  const theme = colors[mode];

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          style={styles.modalContainer}
        >
          <View style={[styles.modal, { backgroundColor: theme.background }]}>
            {/* Header with gradient */}
            <LinearGradient
              colors={rarityGradient}
              style={styles.header}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* Close button */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={onClose}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>

              {/* Icon */}
              <View style={styles.iconContainer}>
                <Ionicons
                  name={achievement.icon}
                  size={64}
                  color="#FFFFFF"
                  style={!achievement.isUnlocked && styles.lockedIcon}
                />
              </View>

              {/* Rarity badge */}
              <View style={styles.rarityBadge}>
                <Text style={styles.rarityText}>
                  {achievement.rarity.toUpperCase()}
                </Text>
              </View>
            </LinearGradient>

            {/* Content */}
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {/* Name */}
              <Text style={[styles.name, { color: theme.text }]}>
                {achievement.name}
              </Text>

              {/* Category */}
              <View style={[styles.categoryBadge, { backgroundColor: theme.progressBg }]}>
                <Text style={[styles.categoryText, { color: theme.textSecondary }]}>
                  {achievement.category}
                </Text>
              </View>

              {/* Description */}
              <Text style={[styles.description, { color: theme.textSecondary }]}>
                {achievement.description}
              </Text>

              {/* XP Reward */}
              <View style={styles.rewardSection}>
                <View style={styles.rewardRow}>
                  <Ionicons name="flash" size={20} color="#F59E0B" />
                  <Text style={[styles.rewardLabel, { color: theme.textSecondary }]}>
                    {t('profile:achievements.xpReward', 'XP Reward')}
                  </Text>
                  <Text style={[styles.rewardValue, { color: theme.text }]}>
                    +{achievement.xpReward} XP
                  </Text>
                </View>
              </View>

              {/* Unlock criteria for locked achievements */}
              {!achievement.isUnlocked && achievement.unlockCriteria && (
                <View style={styles.criteriaSection}>
                  <Text style={[styles.criteriaTitle, { color: theme.text }]}>
                    {t('profile:achievements.unlockCriteria', 'How to Unlock')}
                  </Text>
                  <Text style={[styles.criteriaText, { color: theme.textSecondary }]}>
                    {achievement.unlockCriteria}
                  </Text>
                </View>
              )}

              {/* Progress bar for locked achievements */}
              {!achievement.isUnlocked && achievement.progress !== undefined && (
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={[styles.progressLabel, { color: theme.textSecondary }]}>
                      {t('profile:achievements.progress', 'Progress')}
                    </Text>
                    <Text style={[styles.progressPercentage, { color: theme.text }]}>
                      {achievement.progress}%
                    </Text>
                  </View>
                  <View style={[styles.progressBar, { backgroundColor: theme.progressBg }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: theme.progressFill,
                          width: `${achievement.progress}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              {/* Unlocked date */}
              {achievement.isUnlocked && achievement.unlockedAt && (
                <View style={styles.unlockedSection}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                  <Text style={[styles.unlockedText, { color: theme.textSecondary }]}>
                    {t('profile:achievements.unlockedOn', 'Unlocked on')}{' '}
                    {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: SCREEN_WIDTH - 48,
    maxHeight: '80%',
  },
  modal: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    paddingTop: 48,
    paddingBottom: 24,
    alignItems: 'center',
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconContainer: {
    marginBottom: 16,
  },
  lockedIcon: {
    opacity: 0.5,
  },
  rarityBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  rarityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  content: {
    padding: 24,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  categoryBadge: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 16,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
    textAlign: 'center',
  },
  rewardSection: {
    marginBottom: 24,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  rewardLabel: {
    fontSize: 14,
  },
  rewardValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  criteriaSection: {
    marginBottom: 24,
  },
  criteriaTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  criteriaText: {
    fontSize: 14,
    lineHeight: 20,
  },
  progressSection: {
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  unlockedSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  unlockedText: {
    fontSize: 14,
  },
});
