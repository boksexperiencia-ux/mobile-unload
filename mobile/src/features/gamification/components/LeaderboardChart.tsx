import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  avatar?: string;
  rank: number;
}

interface LeaderboardChartProps {
  data?: LeaderboardEntry[];
  title?: string;
}

export const LeaderboardChart: React.FC<LeaderboardChartProps> = ({
  data = [
    { id: '1', name: 'Alice Johnson', score: 2450, rank: 1 },
    { id: '2', name: 'Bob Smith', score: 2380, rank: 2 },
    { id: '3', name: 'Carol Davis', score: 2290, rank: 3 },
    { id: '4', name: 'David Wilson', score: 2150, rank: 4 },
    { id: '5', name: 'Emma Brown', score: 2050, rank: 5 },
  ],
  title
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  const displayTitle = title || t('arcade:leaderboard.familyLeaderboard');

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return '#FFD700'; // Gold
      case 2: return '#C0C0C0'; // Silver
      case 3: return '#CD7F32'; // Bronze
      default: return '#8B5CF6'; // Purple
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${rank}`;
    }
  };

  const maxScore = Math.max(...data.map(entry => entry.score));

  const renderLeaderboardEntry = (entry: LeaderboardEntry, index: number) => {
    const progressWidth = (entry.score / maxScore) * 100;
    
    return (
      <View key={entry.id} style={styles.entryContainer}>
        <View style={styles.entryHeader}>
          <View style={styles.rankContainer}>
            <Text style={[styles.rankText, { color: getRankColor(entry.rank) }]}>
              {getRankIcon(entry.rank)}
            </Text>
          </View>
          
          <View style={styles.playerInfo}>
            <Text style={[styles.playerName, { color: colors.text }]} numberOfLines={1}>
              {entry.name}
            </Text>
            <Text style={[styles.playerScore, { color: colors.text }]}>
              {entry.score.toLocaleString()} {t('arcade:leaderboard.points')}
            </Text>
          </View>
        </View>
        
        <View style={styles.progressContainer}>
          <View 
            style={[
              styles.progressBar, 
              { 
                width: `${progressWidth}%`,
                backgroundColor: getRankColor(entry.rank)
              }
            ]} 
          />
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>{displayTitle}</Text>
      
      <ScrollView style={styles.leaderboardContainer} showsVerticalScrollIndicator={false}>
        {data.map((entry, index) => renderLeaderboardEntry(entry, index))}
      </ScrollView>
      
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.text }]}>
          {t('arcade:leaderboard.climbMessage')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxHeight: 400,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  leaderboardContainer: {
    flex: 1,
  },
  entryContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    borderRadius: 8,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  playerInfo: {
    flex: 1,
    marginLeft: 12,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  playerScore: {
    fontSize: 14,
    opacity: 0.7,
  },
  progressContainer: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginTop: 8,
  },
  footerText: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
});

export default LeaderboardChart;