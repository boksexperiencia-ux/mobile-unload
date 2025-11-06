import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Card, CardContent } from '../../../../components/ui/Card';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { Mission } from '../../store/missionSlice';

interface MissionCardProps {
  mission: Mission;
  onPress: () => void;
}

export function MissionCard({ mission, onPress }: MissionCardProps) {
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
  
  const progressPercentage = (mission.progress.currentStep / mission.progress.totalSteps) * 100;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.container}>
        <CardContent style={styles.content}>
          <View style={styles.header}>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(mission.difficulty) }]}>
              <Text style={styles.difficultyText}>{mission.difficulty.toUpperCase()}</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(mission.status) }]}>
              {/* eslint-disable-next-line i18next/no-literal-string */}
              <Text style={styles.statusText}>●</Text>
            </View>
          </View>
          
          <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={2}>
            {mission.title}
          </Text>
          
          <Text style={[styles.description, { color: colors.mutedForeground }]} numberOfLines={3}>
            {mission.description}
          </Text>
          
          <View style={styles.progressSection}>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    backgroundColor: getDifficultyColor(mission.difficulty),
                    width: `${progressPercentage}%`
                  }
                ]} 
              />
            </View>
            <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
              {mission.progress.currentStep}/{mission.progress.totalSteps}
            </Text>
          </View>
          
          <View style={styles.footer}>
            <View style={styles.reward}>
              <Text style={styles.rewardIcon}>⚡</Text>
              <Text style={[styles.rewardText, { color: colors.foreground }]}>
                {mission.reward.xp} XP
              </Text>
            </View>
            <View style={styles.reward}>
              <Text style={styles.rewardIcon}>🎫</Text>
              <Text style={[styles.rewardText, { color: colors.foreground }]}>
                {mission.reward.tickets}
              </Text>
            </View>
          </View>
          
          {mission.isCollaborative && (
            <View style={styles.collaborativeBadge}>
              <Text style={styles.collaborativeText}>
                👥 {t('missions:components.missionCard.team')}
              </Text>
            </View>
          )}
        </CardContent>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 180,
  },
  content: {
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  difficultyText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  statusBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    color: 'white',
    fontSize: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 18,
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
  },
  progressSection: {
    marginBottom: 12,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 10,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rewardIcon: {
    fontSize: 12,
  },
  rewardText: {
    fontSize: 12,
    fontWeight: '600',
  },
  collaborativeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  collaborativeText: {
    fontSize: 10,
    color: '#8B5CF6',
  },
});