import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, CardContent } from '../../../components/ui/Card';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface XPTrackerProps {
  currentXP: number;
  level: number;
  totalXP: number;
  showProgress?: boolean;
}

export function XPTracker({ currentXP, level, totalXP, showProgress = true }: XPTrackerProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  
  // Calculate XP needed for next level (100 XP per level)
  const xpForCurrentLevel = (level - 1) * 100;
  const xpForNextLevel = level * 100;
  const xpInCurrentLevel = totalXP - xpForCurrentLevel;
  const xpNeededForNext = xpForNextLevel - totalXP;
  const progressPercentage = (xpInCurrentLevel / 100) * 100;

  return (
    <Card style={styles.container}>
      <CardContent style={styles.content}>
        <View style={styles.header}>
          <View style={styles.levelContainer}>
            <Text style={[styles.levelLabel, { color: colors.mutedForeground }]}>{t('achievements:xpTracker.level', 'Level')}</Text>
            <Text style={[styles.levelValue, { color: colors.foreground }]}>{level}</Text>
          </View>
          
          <View style={styles.xpContainer}>
            <Text style={[styles.xpValue, { color: '#F59E0B' }]}>{currentXP}</Text>
            <Text style={[styles.xpLabel, { color: colors.mutedForeground }]}>{t('achievements:xpTracker.xp', 'XP')}</Text>
          </View>
        </View>
        
        {showProgress && (
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                {xpInCurrentLevel} / 100 {t('achievements:xpTracker.xp', 'XP')}
              </Text>
              <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
                {xpNeededForNext} {t('achievements:xpTracker.toNextLevel', 'to next level')}
              </Text>
            </View>
            
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    backgroundColor: '#F59E0B',
                    width: `${progressPercentage}%`
                  }
                ]} 
              />
            </View>
          </View>
        )}
        
        <View style={styles.totalContainer}>
          <Text style={[styles.totalLabel, { color: colors.mutedForeground }]}>
            {t('achievements:xpTracker.totalXpEarned', 'Total XP Earned')}
          </Text>
          <Text style={[styles.totalValue, { color: colors.foreground }]}>
            {totalXP.toLocaleString()}
          </Text>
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
  levelContainer: {
    alignItems: 'center',
  },
  levelLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  levelValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  xpContainer: {
    alignItems: 'center',
  },
  xpValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  xpLabel: {
    fontSize: 12,
  },
  progressSection: {
    marginBottom: 16,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  totalContainer: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '600',
  },
});