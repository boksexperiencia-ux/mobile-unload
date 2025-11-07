import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { LinearGradient } from 'expo-linear-gradient';
import type { AvatarEvolution } from '@/types/avatar';

interface AvatarEvolutionTimelineProps {
  currentLevel: number;
  evolutionStages: AvatarEvolution[];
  onStagePress?: (stage: AvatarEvolution) => void;
  mode?: 'pro' | 'play';
}

/**
 * AvatarEvolutionTimeline Component
 *
 * Visual timeline showing avatar evolution stages and progress.
 * Features:
 * - Horizontal scrollable timeline
 * - Current, unlocked, and locked stages
 * - Visual indicators for progress
 * - Stage names and level requirements
 * - Unlocked accessories preview
 * - Pro/Play mode styling
 * - Full i18n support
 */
export const AvatarEvolutionTimeline: React.FC<AvatarEvolutionTimelineProps> = ({
  currentLevel,
  evolutionStages,
  onStagePress,
  mode = 'play',
}) => {
  const { t } = useI18n();

  const getStageStatus = (stage: AvatarEvolution): 'completed' | 'current' | 'locked' => {
    if (currentLevel >= stage.levelRequired) {
      // Check if it's the highest unlocked stage
      const nextStage = evolutionStages.find(
        (s) => s.levelRequired > stage.levelRequired && currentLevel >= s.levelRequired
      );
      return nextStage ? 'completed' : 'current';
    }
    return 'locked';
  };

  const getStageColors = (
    status: 'completed' | 'current' | 'locked'
  ): { primary: string; secondary: string; text: string } => {
    switch (status) {
      case 'completed':
        return {
          primary: '#10B981',
          secondary: '#D1FAE5',
          text: '#065F46',
        };
      case 'current':
        return {
          primary: mode === 'play' ? '#8B5CF6' : '#3B82F6',
          secondary: mode === 'play' ? '#EDE9FE' : '#DBEAFE',
          text: mode === 'play' ? '#5B21B6' : '#1E40AF',
        };
      case 'locked':
        return {
          primary: '#9CA3AF',
          secondary: '#F3F4F6',
          text: '#6B7280',
        };
    }
  };

  const getStageIcon = (status: 'completed' | 'current' | 'locked'): keyof typeof Ionicons.glyphMap => {
    switch (status) {
      case 'completed':
        return 'checkmark-circle';
      case 'current':
        return 'star';
      case 'locked':
        return 'lock-closed';
    }
  };

  const renderStage = (stage: AvatarEvolution, index: number) => {
    const status = getStageStatus(stage);
    const colors = getStageColors(status);
    const icon = getStageIcon(status);
    const isLast = index === evolutionStages.length - 1;

    return (
      <View key={stage.id} style={styles.stageContainer}>
        {/* Stage Card */}
        <TouchableOpacity
          onPress={() => status !== 'locked' && onStagePress?.(stage)}
          activeOpacity={status === 'locked' ? 1 : 0.7}
          style={[
            styles.stageCard,
            { opacity: status === 'locked' ? 0.6 : 1 },
          ]}
        >
          <LinearGradient
            colors={[colors.secondary, '#FFFFFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={[
              styles.stageGradient,
              mode === 'play' && styles.stageGradientPlay,
              status === 'current' && styles.stageGradientCurrent,
            ]}
          >
            {/* Status Badge */}
            <View
              style={[
                styles.stageBadge,
                { backgroundColor: colors.primary },
                status === 'current' && styles.stageBadgePulse,
              ]}
            >
              <Ionicons name={icon} size={24} color="#FFFFFF" />
            </View>

            {/* Stage Info */}
            <View style={styles.stageInfo}>
              <Text
                style={[
                  styles.stageName,
                  mode === 'play' && styles.stageNamePlay,
                  { color: colors.text },
                ]}
              >
                {stage.name}
              </Text>
              <Text style={[styles.stageLevel, { color: colors.text + 'CC' }]}>
                {status === 'locked'
                  ? t('profile:evolution.levelRequired', 'Level {{level}} required', {
                      level: stage.levelRequired,
                    })
                  : t('profile:evolution.levelUnlocked', 'Unlocked at {{level}}', {
                      level: stage.levelRequired,
                    })}
              </Text>
              <Text style={[styles.stageDescription, { color: colors.text + '99' }]}>
                {stage.description}
              </Text>
            </View>

            {/* Effects Preview */}
            {status !== 'locked' && stage.effects.length > 0 && (
              <View style={styles.effectsContainer}>
                {stage.effects.slice(0, 3).map((effect, i) => (
                  <View
                    key={i}
                    style={[styles.effectBadge, { backgroundColor: colors.secondary }]}
                  >
                    <Text style={[styles.effectText, { color: colors.text }]}>{effect}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Current Stage Indicator */}
            {status === 'current' && (
              <View style={[styles.currentIndicator, { backgroundColor: colors.primary }]}>
                <Text style={styles.currentText}>
                  {t('profile:evolution.currentStage', 'Current')}
                </Text>
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Connector Line */}
        {!isLast && (
          <View style={styles.connectorContainer}>
            <View
              style={[
                styles.connectorLine,
                {
                  backgroundColor:
                    status === 'completed' || status === 'current'
                      ? colors.primary
                      : '#E5E7EB',
                },
              ]}
            />
            <Ionicons
              name="arrow-forward"
              size={20}
              color={
                status === 'completed' || status === 'current' ? colors.primary : '#9CA3AF'
              }
            />
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.title}>{t('profile:evolution.title', 'Avatar Evolution')}</Text>
          <Text style={styles.subtitle}>
            {t('profile:evolution.subtitle', 'Unlock new styles as you level up')}
          </Text>
        </View>
        <View style={styles.levelBadge}>
          <Ionicons name="trending-up" size={16} color="#FFFFFF" />
          <Text style={styles.levelBadgeText}>
            {t('profile:evolution.level', 'Lvl {{level}}', { level: currentLevel })}
          </Text>
        </View>
      </View>

      {/* Timeline */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.timeline}
      >
        {evolutionStages.map((stage, index) => renderStage(stage, index))}
      </ScrollView>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
          <Text style={styles.legendText}>
            {t('profile:evolution.completed', 'Completed')}
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View
            style={[
              styles.legendDot,
              { backgroundColor: mode === 'play' ? '#8B5CF6' : '#3B82F6' },
            ]}
          />
          <Text style={styles.legendText}>{t('profile:evolution.current', 'Current')}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#9CA3AF' }]} />
          <Text style={styles.legendText}>{t('profile:evolution.locked', 'Locked')}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  levelBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  timeline: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  stageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stageCard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  stageGradient: {
    width: 200,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  stageGradientPlay: {
    borderRadius: 16,
    padding: 18,
  },
  stageGradientCurrent: {
    borderColor: '#8B5CF6',
    borderWidth: 3,
  },
  stageBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  stageBadgePulse: {
    // Add pulse animation in future
  },
  stageInfo: {
    marginBottom: 12,
  },
  stageName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  stageNamePlay: {
    fontSize: 18,
  },
  stageLevel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  stageDescription: {
    fontSize: 11,
    lineHeight: 16,
  },
  effectsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  effectBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  effectText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  currentIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  currentText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  connectorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  connectorLine: {
    width: 30,
    height: 3,
    marginRight: 4,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
});

export default AvatarEvolutionTimeline;
