import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = 80;
const ITEM_SPACING = 12;

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  progress?: number;
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
}

interface AchievementCarouselProps {
  achievements: Achievement[];
  maxVisible?: number;
  onAchievementPress: (achievement: Achievement) => void;
  onViewAllPress: () => void;
  mode?: 'pro' | 'play';
}

export const AchievementCarousel: React.FC<AchievementCarouselProps> = React.memo(({
  achievements,
  maxVisible = 6,
  onAchievementPress,
  onViewAllPress,
  mode = 'play',
}) => {
  const { t } = useI18n();

  const unlockedAchievements = achievements.filter(a => a.unlockedAt);
  const displayedAchievements = unlockedAchievements.slice(0, maxVisible);
  const totalCount = achievements.length;
  const unlockedCount = unlockedAchievements.length;

  // Colors based on mode
  const colors = {
    pro: {
      background: '#FFFFFF',
      border: '#E5E7EB',
      text: '#1F2937',
      textSecondary: '#6B7280',
      lockedBg: '#F3F4F6',
      rarityCommon: '#9CA3AF',
      rarityRare: '#3B82F6',
      rarityEpic: '#8B5CF6',
      rarityLegendary: '#F59E0B',
    },
    play: {
      background: '#FFFFFF',
      border: '#C7D2FE',
      text: '#1F2937',
      textSecondary: '#6B7280',
      lockedBg: '#E0E7FF',
      rarityCommon: '#9CA3AF',
      rarityRare: '#3B82F6',
      rarityEpic: '#8B5CF6',
      rarityLegendary: '#F59E0B',
    },
  };

  const theme = colors[mode];

  const getRarityColor = useCallback((rarity?: string) => {
    switch (rarity) {
      case 'rare':
        return theme.rarityRare;
      case 'epic':
        return theme.rarityEpic;
      case 'legendary':
        return theme.rarityLegendary;
      default:
        return theme.rarityCommon;
    }
  }, [theme]);

  const renderAchievement = useCallback(({ item }: { item: Achievement }) => {
    const isUnlocked = !!item.unlockedAt;
    const rarityColor = getRarityColor(item.rarity);

    return (
      <TouchableOpacity
        style={[
          styles.achievementCard,
          {
            backgroundColor: isUnlocked ? theme.background : theme.lockedBg,
            borderColor: isUnlocked ? rarityColor : theme.border,
          },
        ]}
        onPress={() => onAchievementPress(item)}
        activeOpacity={0.7}
      >
        {/* Icon */}
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: isUnlocked ? rarityColor + '20' : theme.lockedBg,
            },
          ]}
        >
          {isUnlocked ? (
            <Text style={styles.iconEmoji}>{item.icon}</Text>
          ) : (
            <Ionicons name="lock-closed" size={24} color={theme.textSecondary} />
          )}
        </View>

        {/* Name */}
        <Text
          style={[
            styles.achievementName,
            {
              color: isUnlocked ? theme.text : theme.textSecondary,
            },
          ]}
          numberOfLines={2}
        >
          {isUnlocked ? item.name : '???'}
        </Text>

        {/* Rarity Badge (only for unlocked) */}
        {isUnlocked && item.rarity && (
          <View
            style={[
              styles.rarityBadge,
              {
                backgroundColor: rarityColor,
              },
            ]}
          >
            <Text style={styles.rarityText}>
              {item.rarity.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        {/* "New" badge for recent unlocks */}
        {isUnlocked && isRecentlyUnlocked(item.unlockedAt) && (
          <View style={styles.newBadge}>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }, [theme, onAchievementPress, getRarityColor]);

  const isRecentlyUnlocked = useCallback((unlockedAt?: string) => {
    if (!unlockedAt) return false;
    const unlockDate = new Date(unlockedAt);
    const now = new Date();
    const daysDiff = (now.getTime() - unlockDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff < 7; // New if unlocked within last 7 days
  }, []);

  if (displayedAchievements.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, borderColor: theme.border }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            {t('profile:sections.achievements', 'Achievements')}
          </Text>
          <Text style={[styles.count, { color: theme.textSecondary }]}>
            0 / {totalCount}
          </Text>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="trophy-outline" size={48} color={theme.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            {t('achievements:emptyState', 'No achievements yet. Complete missions to earn them!')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background, borderColor: theme.border }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t('profile:sections.achievements', 'Achievements')}
        </Text>
        <Text style={[styles.count, { color: theme.textSecondary }]}>
          {unlockedCount} / {totalCount}
        </Text>
      </View>

      {/* Carousel */}
      <FlatList
        data={displayedAchievements}
        renderItem={renderAchievement}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        snapToInterval={ITEM_WIDTH + ITEM_SPACING}
        decelerationRate="fast"
        getItemLayout={(data, index) => ({
          length: ITEM_WIDTH + ITEM_SPACING,
          offset: (ITEM_WIDTH + ITEM_SPACING) * index,
          index,
        })}
        windowSize={5}
        maxToRenderPerBatch={6}
        initialNumToRender={6}
        removeClippedSubviews={true}
      />

      {/* View All Button */}
      <TouchableOpacity
        style={styles.viewAllButton}
        onPress={onViewAllPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.viewAllText, { color: mode === 'play' ? theme.rarityEpic : theme.rarityRare }]}>
          {t('common:buttons.viewAll', 'View All')} ({totalCount})
        </Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={mode === 'play' ? theme.rarityEpic : theme.rarityRare}
        />
      </TouchableOpacity>
    </View>
  );
});

AchievementCarousel.displayName = 'AchievementCarousel';

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 8,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  count: {
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    paddingHorizontal: 16,
  },
  achievementCard: {
    width: ITEM_WIDTH,
    height: 100,
    borderRadius: 12,
    borderWidth: 2,
    padding: 8,
    marginRight: ITEM_SPACING,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconEmoji: {
    fontSize: 24,
  },
  achievementName: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  rarityBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rarityText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  newBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  newBadgeText: {
    fontSize: 8,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingHorizontal: 16,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    paddingHorizontal: 32,
  },
});
