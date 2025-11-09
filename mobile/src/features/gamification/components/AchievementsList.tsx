import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Card, CardContent } from '../../../components/ui/Card';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { Achievement } from '../../missions/types';
import { useI18n } from '@/i18n/hooks';

interface AchievementsListProps {
  achievements: Achievement[];
  unlockedAchievements: string[];
}

export function AchievementsList({ achievements, unlockedAchievements }: AchievementsListProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'missions': return '#8B5CF6';
      case 'social': return '#3B82F6';
      case 'streak': return '#F59E0B';
      case 'special': return '#EF4444';
      default: return colors.primary;
    }
  };

  const renderAchievement = ({ item }: { item: Achievement }) => {
    const isUnlocked = unlockedAchievements.includes(item.id);
    const progressPercentage = (item.progress / item.maxProgress) * 100;
    const categoryColor = getCategoryColor(item.category);
    
    return (
      <Card style={[
        styles.achievementCard,
        isUnlocked && { borderColor: categoryColor, borderWidth: 2 }
      ] as any}>
        <CardContent style={styles.achievementContent}>
          <View style={styles.achievementHeader}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryText}>{item.category.toUpperCase()}</Text>
            </View>
            {isUnlocked && (
              <View style={styles.unlockedBadge}>
                <Text style={styles.unlockedText}>✓</Text>
              </View>
            )}
          </View>
          
          <View style={styles.achievementIcon}>
            <Text style={[
              styles.achievementEmoji,
              !isUnlocked && styles.lockedEmoji
            ]}>
              {isUnlocked ? item.icon : '🔒'}
            </Text>
          </View>
          
          <Text style={[
            styles.achievementTitle, 
            { 
              color: isUnlocked ? colors.foreground : colors.mutedForeground,
              opacity: isUnlocked ? 1 : 0.6
            }
          ]}>
            {item.title}
          </Text>
          
          <Text style={[
            styles.achievementDescription, 
            { 
              color: colors.mutedForeground,
              opacity: isUnlocked ? 1 : 0.6
            }
          ]}>
            {item.description}
          </Text>
          
          {!isUnlocked && (
            <View style={styles.progressSection}>
              <View style={styles.progressInfo}>
                <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                  {item.progress} / {item.maxProgress}
                </Text>
                <Text style={[styles.progressPercentage, { color: colors.mutedForeground }]}>
                  {Math.round(progressPercentage)}%
                </Text>
              </View>
              
              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      backgroundColor: categoryColor,
                      width: `${progressPercentage}%`
                    }
                  ]} 
                />
              </View>
            </View>
          )}
          
          <View style={styles.rewardContainer}>
            <View style={styles.rewardItem}>
              <Text style={styles.rewardIcon}>⚡</Text>
              <Text style={[styles.rewardValue, { color: colors.foreground }]}>
                {item.reward.xp}
              </Text>
            </View>
            <View style={styles.rewardItem}>
              <Text style={styles.rewardIcon}>🎫</Text>
              <Text style={[styles.rewardValue, { color: colors.foreground }]}>
                {item.reward.tickets}
              </Text>
            </View>
          </View>
          
          {isUnlocked && item.unlockedAt && (
            <Text style={[styles.unlockedDate, { color: colors.mutedForeground }]}>
              {t('achievements:achievementsList.unlocked', 'Unlocked {{date}}', { date: new Date(item.unlockedAt).toLocaleDateString() })}
            </Text>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <FlatList
      data={achievements}
      renderItem={renderAchievement}
      keyExtractor={(item) => item.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  row: {
    justifyContent: 'space-between',
  },
  achievementCard: {
    flex: 1,
    marginBottom: 16,
    marginHorizontal: 4,
    minHeight: 240,
  },
  achievementContent: {
    padding: 12,
    alignItems: 'center',
  },
  achievementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  categoryText: {
    color: 'white',
    fontSize: 8,
    fontWeight: '600',
  },
  unlockedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unlockedText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  achievementIcon: {
    marginBottom: 8,
  },
  achievementEmoji: {
    fontSize: 32,
  },
  lockedEmoji: {
    opacity: 0.3,
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 6,
  },
  achievementDescription: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 16,
  },
  progressSection: {
    width: '100%',
    marginBottom: 12,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressText: {
    fontSize: 10,
  },
  progressPercentage: {
    fontSize: 10,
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
  rewardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 8,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardIcon: {
    fontSize: 12,
  },
  rewardValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  unlockedDate: {
    fontSize: 10,
    textAlign: 'center',
  },
});