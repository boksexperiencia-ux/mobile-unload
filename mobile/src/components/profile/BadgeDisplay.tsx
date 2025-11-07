/**
 * BadgeDisplay Component
 *
 * Grid display of earned badges with rarity indicators.
 * Supports filtering, sorting, and displays locked badges.
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Modal,
  ScrollView,
} from 'react-native';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../app/contexts/ThemeContext';

export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  category: string;
  unlockedAt?: string;
  displayOrder: number;
  progress?: number; // 0-100 for locked badges
}

export interface BadgeDisplayProps {
  badges: Badge[];
  layout?: 'grid' | 'list';
  showLocked?: boolean;
  filterByCategory?: string;
  filterByRarity?: BadgeRarity;
  onBadgePress?: (badge: Badge) => void;
}

export const BadgeDisplay: React.FC<BadgeDisplayProps> = ({
  badges,
  layout = 'grid',
  showLocked = true,
  filterByCategory,
  filterByRarity,
  onBadgePress,
}) => {
  const { t } = useI18n();
  const { displayMode, displayTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'rarity' | 'name'>('date');
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  const rarityColors: Record<BadgeRarity, string> = {
    common: displayTheme.colors.secondary,
    rare: '#3B82F6',
    epic: '#8B5CF6',
    legendary: '#F59E0B',
  };

  const rarityLabels: Record<BadgeRarity, string> = {
    common: t('profile:achievements.common', 'Common'),
    rare: t('profile:achievements.rare', 'Rare'),
    epic: t('profile:achievements.epic', 'Epic'),
    legendary: t('profile:achievements.legendary', 'Legendary'),
  };

  const filteredAndSortedBadges = useMemo(() => {
    let filtered = badges;

    // Filter by locked/unlocked
    if (!showLocked) {
      filtered = filtered.filter((b) => !!b.unlockedAt);
    }

    // Filter by category
    if (filterByCategory) {
      filtered = filtered.filter((b) => b.category === filterByCategory);
    }

    // Filter by rarity
    if (filterByRarity) {
      filtered = filtered.filter((b) => b.rarity === filterByRarity);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (b) =>
          b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          b.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        if (!a.unlockedAt) return 1;
        if (!b.unlockedAt) return -1;
        return new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime();
      }
      if (sortBy === 'rarity') {
        const rarityOrder = { legendary: 0, epic: 1, rare: 2, common: 3 };
        return rarityOrder[a.rarity] - rarityOrder[b.rarity];
      }
      return a.name.localeCompare(b.name);
    });

    return filtered;
  }, [badges, showLocked, filterByCategory, filterByRarity, searchQuery, sortBy]);

  const unlockedCount = badges.filter((b) => !!b.unlockedAt).length;
  const lockedCount = badges.length - unlockedCount;

  const handleBadgePress = (badge: Badge) => {
    setSelectedBadge(badge);
    onBadgePress?.(badge);
  };

  const renderBadgeItem = ({ item: badge }: { item: Badge }) => {
    const isLocked = !badge.unlockedAt;
    const borderColor = rarityColors[badge.rarity];

    return (
      <TouchableOpacity
        style={[
          styles.badgeCard,
          layout === 'grid' && styles.badgeCardGrid,
          { borderColor, borderWidth: isLocked ? 1 : 3 },
          displayMode === 'play' && styles.badgeCardPlay,
        ]}
        onPress={() => handleBadgePress(badge)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.badgeIconContainer,
            isLocked && styles.badgeIconLocked,
            { backgroundColor: displayTheme.colors.background },
          ]}
        >
          <Text style={[styles.badgeIcon, isLocked && styles.badgeIconTextLocked]}>
            {isLocked ? '🔒' : badge.icon}
          </Text>
        </View>

        {isLocked && badge.progress !== undefined && (
          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressBar,
                { backgroundColor: displayTheme.colors.border },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  { width: `${badge.progress}%`, backgroundColor: borderColor },
                ]}
              />
            </View>
          </View>
        )}

        <Text
          style={[
            styles.badgeName,
            { color: displayTheme.colors.textPrimary },
            isLocked && styles.badgeNameLocked,
          ]}
          numberOfLines={layout === 'grid' ? 2 : 1}
        >
          {badge.name}
        </Text>

        <Text
          style={[
            styles.badgeRarity,
            { color: borderColor },
          ]}
        >
          {rarityLabels[badge.rarity]}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with counts */}
      <View style={[styles.header, { backgroundColor: displayTheme.colors.surface }]}>
        <Text style={[styles.headerTitle, { color: displayTheme.colors.textPrimary }]}>
          {t('profile:achievements.title', 'My Badges')}
        </Text>
        <Text style={[styles.headerSubtitle, { color: displayTheme.colors.textSecondary }]}>
          {unlockedCount} {t('profile:achievements.collected', 'collected')} • {lockedCount}{' '}
          {t('profile:achievements.remaining', 'remaining')}
        </Text>
      </View>

      {/* Search and Filter */}
      <View style={[styles.controls, { backgroundColor: displayTheme.colors.surface }]}>
        <TextInput
          style={[
            styles.searchInput,
            {
              backgroundColor: displayTheme.colors.background,
              color: displayTheme.colors.textPrimary,
              borderColor: displayTheme.colors.border,
            },
          ]}
          placeholder={t('common:search', 'Search...')}
          placeholderTextColor={displayTheme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              {
                backgroundColor: displayTheme.colors.background,
                borderColor: displayTheme.colors.border,
              },
            ]}
            onPress={() => {
              const sortOptions: Array<'date' | 'rarity' | 'name'> = ['date', 'rarity', 'name'];
              const currentIndex = sortOptions.indexOf(sortBy);
              setSortBy(sortOptions[(currentIndex + 1) % sortOptions.length]);
            }}
          >
            <Text style={[styles.filterButtonText, { color: displayTheme.colors.textPrimary }]}>
              {t('profile:achievements.sortBy', 'Sort By')}: {sortBy}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Badge Grid */}
      <FlatList
        data={filteredAndSortedBadges}
        renderItem={renderBadgeItem}
        keyExtractor={(item) => item.id}
        numColumns={layout === 'grid' ? 3 : 1}
        key={layout} // Force re-render when layout changes
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: displayTheme.colors.textSecondary }]}>
              {t('profile:achievements.noBadges', 'No badges found')}
            </Text>
          </View>
        }
      />

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <Modal
          visible={!!selectedBadge}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedBadge(null)}
        >
          <View style={styles.modalOverlay}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: displayTheme.colors.surface },
              ]}
            >
              <View
                style={[
                  styles.modalIconContainer,
                  {
                    borderColor: rarityColors[selectedBadge.rarity],
                    backgroundColor: displayTheme.colors.background,
                  },
                ]}
              >
                <Text style={styles.modalIcon}>
                  {selectedBadge.unlockedAt ? selectedBadge.icon : '🔒'}
                </Text>
              </View>

              <Text style={[styles.modalTitle, { color: displayTheme.colors.textPrimary }]}>
                {selectedBadge.name}
              </Text>

              <Text
                style={[
                  styles.modalRarity,
                  { color: rarityColors[selectedBadge.rarity] },
                ]}
              >
                {rarityLabels[selectedBadge.rarity]}
              </Text>

              <Text style={[styles.modalDescription, { color: displayTheme.colors.textSecondary }]}>
                {selectedBadge.description}
              </Text>

              {selectedBadge.unlockedAt && (
                <Text style={[styles.modalDate, { color: displayTheme.colors.textSecondary }]}>
                  {t('profile:achievements.unlocked', 'Unlocked')}:{' '}
                  {new Date(selectedBadge.unlockedAt).toLocaleDateString()}
                </Text>
              )}

              {!selectedBadge.unlockedAt && selectedBadge.progress !== undefined && (
                <View style={styles.modalProgressContainer}>
                  <Text style={[styles.modalProgressText, { color: displayTheme.colors.textSecondary }]}>
                    {t('profile:achievements.progress', 'Progress')}: {selectedBadge.progress}%
                  </Text>
                  <View
                    style={[
                      styles.modalProgressBar,
                      { backgroundColor: displayTheme.colors.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.modalProgressFill,
                        {
                          width: `${selectedBadge.progress}%`,
                          backgroundColor: rarityColors[selectedBadge.rarity],
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.modalCloseButton,
                  { backgroundColor: displayTheme.colors.primary },
                ]}
                onPress={() => setSelectedBadge(null)}
              >
                <Text style={styles.modalCloseButtonText}>
                  {t('common:buttons.close', 'Close')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  controls: {
    padding: 16,
    gap: 12,
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  badgeCard: {
    margin: 4,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  badgeCardGrid: {
    flex: 1 / 3,
    aspectRatio: 0.8,
  },
  badgeCardPlay: {
    borderRadius: 16,
    padding: 16,
  },
  badgeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeIconLocked: {
    opacity: 0.5,
  },
  badgeIcon: {
    fontSize: 32,
  },
  badgeIconTextLocked: {
    opacity: 0.5,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  badgeName: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeNameLocked: {
    opacity: 0.6,
  },
  badgeRarity: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  modalIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIcon: {
    fontSize: 48,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalRarity: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  modalDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 16,
  },
  modalDate: {
    fontSize: 14,
    marginBottom: 16,
  },
  modalProgressContainer: {
    width: '100%',
    marginBottom: 16,
  },
  modalProgressText: {
    fontSize: 14,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalProgressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  modalProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  modalCloseButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginTop: 8,
  },
  modalCloseButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
