import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { MissionProgress } from '../../store/missionSlice';

interface ProgressTrackerProps {
  progress: MissionProgress;
  difficulty: 'easy' | 'medium' | 'hard';
}

export function ProgressTracker({ progress, difficulty }: ProgressTrackerProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return colors.primary;
    }
  };
  
  const progressPercentage = (progress.currentStep / progress.totalSteps) * 100;
  const difficultyColor = getDifficultyColor(difficulty);

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t('missions:components.progressTracker.progress')}
        </Text>
        <Text style={[styles.stepText, { color: colors.foreground }]}>
          {progress.currentStep} / {progress.totalSteps}
        </Text>
      </View>
      
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View 
            style={[
              styles.progressFill, 
              { 
                backgroundColor: difficultyColor,
                width: `${progressPercentage}%`
              }
            ]} 
          />
        </View>
        <Text style={[styles.percentageText, { color: colors.mutedForeground }]}>
          {Math.round(progressPercentage)}%
        </Text>
      </View>
      
      <View style={styles.stepsContainer}>
        {Array.from({ length: progress.totalSteps }, (_, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber <= progress.currentStep;
          const isCurrent = stepNumber === progress.currentStep + 1;
          
          return (
            <View key={stepNumber} style={styles.stepItem}>
              <View 
                style={[
                  styles.stepCircle,
                  {
                    backgroundColor: isCompleted ? difficultyColor : colors.border,
                    borderColor: isCurrent ? difficultyColor : colors.border,
                    borderWidth: isCurrent ? 2 : 1,
                  }
                ]}
              >
                <Text 
                  style={[
                    styles.stepNumber,
                    { color: isCompleted ? 'white' : colors.mutedForeground }
                  ]}
                >
                  {isCompleted ? '✓' : stepNumber}
                </Text>
              </View>
              <Text style={[styles.stepLabel, { color: colors.mutedForeground }]}>
                {t('missions:components.progressTracker.step', { number: stepNumber })}
              </Text>
            </View>
          );
        })}
      </View>
      
      <View style={styles.timelineContainer}>
        {progress.startedAt && (
          <View style={styles.timelineItem}>
            <Text style={[styles.timelineLabel, { color: colors.mutedForeground }]}>
              {t('missions:components.progressTracker.started')}
            </Text>
            <Text style={[styles.timelineValue, { color: colors.foreground }]}>
              {formatDate(progress.startedAt)}
            </Text>
          </View>
        )}

        {progress.completedAt && (
          <View style={styles.timelineItem}>
            <Text style={[styles.timelineLabel, { color: colors.mutedForeground }]}>
              {t('missions:components.progressTracker.completed')}
            </Text>
            <Text style={[styles.timelineValue, { color: colors.foreground }]}>
              {formatDate(progress.completedAt)}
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  stepText: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressBarContainer: {
    marginBottom: 20,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    textAlign: 'center',
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  stepItem: {
    alignItems: 'center',
    minWidth: 50,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepNumber: {
    fontSize: 12,
    fontWeight: '600',
  },
  stepLabel: {
    fontSize: 10,
    textAlign: 'center',
  },
  timelineContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  timelineItem: {
    alignItems: 'center',
  },
  timelineLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  timelineValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});