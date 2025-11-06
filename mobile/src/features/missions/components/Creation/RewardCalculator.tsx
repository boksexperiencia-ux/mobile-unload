import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, CardContent } from '../../../../components/ui/Card';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface RewardCalculatorProps {
  difficulty: 'easy' | 'medium' | 'hard';
  totalSteps: number;
  isCollaborative: boolean;
  onRewardCalculated: (reward: { xp: number; tickets: number }) => void;
}

export function RewardCalculator({
  difficulty,
  totalSteps,
  isCollaborative,
  onRewardCalculated,
}: RewardCalculatorProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const calculateRewards = () => {
    // Base rewards by difficulty
    const baseRewards = {
      easy: { xp: 25, tickets: 2 },
      medium: { xp: 50, tickets: 5 },
      hard: { xp: 100, tickets: 10 },
    };

    let { xp, tickets } = baseRewards[difficulty];

    // Multiply by steps (with diminishing returns)
    const stepMultiplier = Math.min(totalSteps, 5) + (Math.max(totalSteps - 5, 0) * 0.5);
    xp = Math.round(xp * stepMultiplier);
    tickets = Math.round(tickets * stepMultiplier);

    // Collaborative bonus
    if (isCollaborative) {
      xp = Math.round(xp * 1.2);
      tickets = Math.round(tickets * 1.2);
    }

    return { xp, tickets };
  };

  useEffect(() => {
    const rewards = calculateRewards();
    onRewardCalculated(rewards);
  }, [difficulty, totalSteps, isCollaborative]);

  const rewards = calculateRewards();
  
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return '#10B981';
      case 'medium': return '#F59E0B';
      case 'hard': return '#EF4444';
      default: return colors.primary;
    }
  };

  return (
    <Card style={styles.container}>
      <CardContent style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {t('missions:components.rewardCalculator.calculatedRewards')}
          </Text>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(difficulty) }]}>
            <Text style={styles.difficultyText}>{difficulty.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.rewardsContainer}>
          <View style={styles.rewardItem}>
            <View style={[styles.rewardIcon, { backgroundColor: '#FEF3C7' }]}>
              <Text style={styles.iconText}>⚡</Text>
            </View>
            <View style={styles.rewardInfo}>
              <Text style={[styles.rewardValue, { color: colors.foreground }]}>
                {rewards.xp}
              </Text>
              <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                {t('missions:xp')}
              </Text>
            </View>
          </View>

          <View style={styles.rewardItem}>
            <View style={[styles.rewardIcon, { backgroundColor: '#DBEAFE' }]}>
              <Text style={styles.iconText}>🎫</Text>
            </View>
            <View style={styles.rewardInfo}>
              <Text style={[styles.rewardValue, { color: colors.foreground }]}>
                {rewards.tickets}
              </Text>
              <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                {t('missions:components.rewardCalculator.tickets')}
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.calculationDetails}>
          <Text style={[styles.detailsTitle, { color: colors.foreground }]}>
            {t('missions:components.rewardCalculator.calculationDetails')}
          </Text>
          <Text style={[styles.detailsText, { color: colors.mutedForeground }]}>
            {t('missions:components.rewardCalculator.baseDifficulty', {
              difficulty,
              xp: Math.round(calculateRewards().xp / (totalSteps > 1 ? Math.min(totalSteps, 5) + (Math.max(totalSteps - 5, 0) * 0.5) : 1)),
              tickets: Math.round(calculateRewards().tickets / (totalSteps > 1 ? Math.min(totalSteps, 5) + (Math.max(totalSteps - 5, 0) * 0.5) : 1))
            })}
          </Text>
          {totalSteps > 1 && (
            <Text style={[styles.detailsText, { color: colors.mutedForeground }]}>
              {t('missions:components.rewardCalculator.stepsMultiplier', {
                multiplier: (Math.min(totalSteps, 5) + (Math.max(totalSteps - 5, 0) * 0.5)).toFixed(1)
              })}
            </Text>
          )}
          {isCollaborative && (
            <Text style={[styles.detailsText, { color: colors.mutedForeground }]}>
              {t('missions:components.rewardCalculator.collaborativeBonus')}
            </Text>
          )}
        </View>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  rewardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  rewardItem: {
    alignItems: 'center',
    gap: 8,
  },
  rewardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 16,
  },
  rewardInfo: {
    alignItems: 'center',
  },
  rewardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  rewardLabel: {
    fontSize: 12,
  },
  calculationDetails: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 4,
  },
});