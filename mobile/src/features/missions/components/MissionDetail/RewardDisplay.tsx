import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, CardContent } from '../../../../components/ui/Card';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface RewardDisplayProps {
  xp: number;
  tickets: number;
  isCompleted?: boolean;
}

export function RewardDisplay({ xp, tickets, isCompleted = false }: RewardDisplayProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <Card style={styles.container}>
      <CardContent style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.foreground }]}>
            {isCompleted
              ? t('missions:components.rewardDisplay.rewardsEarned')
              : t('missions:components.rewardDisplay.rewardsAvailable')}
          </Text>
          {isCompleted && (
            <View style={styles.completedBadge}>
              {/* eslint-disable-next-line i18next/no-literal-string */}
              <Text style={styles.completedText}>✓</Text>
            </View>
          )}
        </View>
        
        <View style={styles.rewardsContainer}>
          <View style={styles.rewardItem}>
            <View style={[styles.rewardIcon, { backgroundColor: '#FEF3C7' }]}>
              <Text style={styles.iconText}>⚡</Text>
            </View>
            <View style={styles.rewardInfo}>
              <Text style={[styles.rewardValue, { color: colors.foreground }]}>
                {xp}
              </Text>
              <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                {t('missions:components.rewardDisplay.experiencePoints')}
              </Text>
            </View>
          </View>

          <View style={styles.rewardItem}>
            <View style={[styles.rewardIcon, { backgroundColor: '#DBEAFE' }]}>
              <Text style={styles.iconText}>🎫</Text>
            </View>
            <View style={styles.rewardInfo}>
              <Text style={[styles.rewardValue, { color: colors.foreground }]}>
                {tickets}
              </Text>
              <Text style={[styles.rewardLabel, { color: colors.mutedForeground }]}>
                {t('missions:components.rewardDisplay.tickets')}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.totalContainer}>
          <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>
            {t('missions:components.rewardDisplay.totalValue')}
          </Text>
          <Text style={[styles.totalValue, { color: colors.foreground }]}>
            {t('missions:components.rewardDisplay.totalValueFormat', { xp, tickets })}
          </Text>
        </View>

        {!isCompleted && (
          <View style={styles.motivationContainer}>
            <Text style={[styles.motivationText, { color: colors.mutedForeground }]}>
              {t('missions:components.rewardDisplay.motivationMessage')}
            </Text>
          </View>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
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
    fontSize: 18,
    fontWeight: '600',
  },
  completedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  rewardsContainer: {
    gap: 16,
    marginBottom: 16,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rewardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  rewardLabel: {
    fontSize: 14,
  },
  totalContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  motivationContainer: {
    alignItems: 'center',
  },
  motivationText: {
    fontSize: 12,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});