import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Card, CardContent } from '../../../components/ui/Card';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { LeaderboardEntry } from '../store/gamificationSlice';
import { useI18n } from '@/i18n/hooks';

interface LeaderboardListProps {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  onUserPress?: (userId: string) => void;
  showWeekly?: boolean;
}

export function LeaderboardList({
  entries,
  currentUserId,
  onUserPress,
  showWeekly = false
}: LeaderboardListProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return '#FFD700';
      case 2: return '#C0C0C0';
      case 3: return '#CD7F32';
      default: return colors.mutedForeground;
    }
  };

  const renderLeaderboardEntry = ({ item }: { item: LeaderboardEntry }) => {
    const isCurrentUser = item.userId === currentUserId;
    const xpToShow = showWeekly ? item.weeklyXP : item.totalXP;
    
    return (
      <TouchableOpacity
        onPress={() => onUserPress?.(item.userId)}
        disabled={!onUserPress}
        activeOpacity={0.7}
      >
        <Card style={[
          styles.entryContainer,
          isCurrentUser && { borderColor: colors.primary, borderWidth: 2 }
        ] as any}>
          <CardContent style={styles.entryContent}>
            <View style={styles.rankContainer}>
              <Text style={[styles.rankText, { color: getRankColor(item.rank) }]}>
                {getRankIcon(item.rank)}
              </Text>
            </View>
            
            <View style={styles.avatarContainer}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                <Text style={styles.avatarText}>
                  {item.userName.charAt(0).toUpperCase()}
                </Text>
              </View>
            </View>
            
            <View style={styles.userInfo}>
              <Text style={[
                styles.userName,
                {
                  color: colors.foreground,
                  fontWeight: isCurrentUser ? 'bold' : '600'
                }
              ]}>
                {item.userName}
                {isCurrentUser && ` ${t('arcade:leaderboard.you')}`}
              </Text>
              <Text style={[styles.userLevel, { color: colors.mutedForeground }]}>
                {t('arcade:leaderboard.level', { level: item.level })}
              </Text>
            </View>
            
            <View style={styles.statsContainer}>
              <Text style={[styles.xpValue, { color: '#F59E0B' }]}>
                {xpToShow.toLocaleString()}
              </Text>
              <Text style={[styles.xpLabel, { color: colors.mutedForeground }]}>
                {showWeekly ? t('arcade:leaderboard.weeklyXP') : t('arcade:leaderboard.totalXP')}
              </Text>
            </View>
          </CardContent>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={entries}
      renderItem={renderLeaderboardEntry}
      keyExtractor={(item) => item.userId}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.container}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  entryContainer: {
    marginBottom: 12,
  },
  entryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  avatarContainer: {
    marginHorizontal: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    marginBottom: 2,
  },
  userLevel: {
    fontSize: 12,
  },
  statsContainer: {
    alignItems: 'flex-end',
  },
  xpValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  xpLabel: {
    fontSize: 10,
  },
});