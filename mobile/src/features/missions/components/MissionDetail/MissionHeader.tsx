import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { Mission } from '../../store/missionSlice';

interface MissionHeaderProps {
  mission: Mission;
}

export function MissionHeader({ mission }: MissionHeaderProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return colors.primary;
    }
  };
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'available': return colors.mutedForeground;
      case 'expired': return '#6B7280';
      default: return colors.mutedForeground;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.badgeContainer}>
        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(mission.difficulty) }]}>
          <Text style={styles.badgeText}>{mission.difficulty.toUpperCase()}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(mission.status) }]}>
          <Text style={styles.badgeText}>{mission.status.replace('_', ' ').toUpperCase()}</Text>
        </View>
        {mission.isCollaborative && (
          <View style={[styles.collaborativeBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.badgeText}>
              👥 {t('missions:components.missionHeader.teamBadge')}
            </Text>
          </View>
        )}
      </View>
      
      <Text style={[styles.title, { color: colors.foreground }]}>
        {mission.title}
      </Text>
      
      <Text style={[styles.description, { color: colors.mutedForeground }]}>
        {mission.description}
      </Text>
      
      <View style={styles.metaContainer}>
        <View style={styles.metaItem}>
          <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
            {t('missions:components.missionHeader.category')}
          </Text>
          <Text style={[styles.metaValue, { color: colors.foreground }]}>{mission.category}</Text>
        </View>

        <View style={styles.metaItem}>
          <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
            {t('missions:components.missionHeader.created')}
          </Text>
          <Text style={[styles.metaValue, { color: colors.foreground }]}>
            {formatDate(mission.createdAt)}
          </Text>
        </View>

        {mission.dueDate && (
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>
              {t('missions:components.missionHeader.dueDate')}
            </Text>
            <Text style={[styles.metaValue, { color: colors.foreground }]}>
              {formatDate(mission.dueDate)}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  collaborativeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    lineHeight: 30,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  metaContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    minWidth: 100,
  },
  metaLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});