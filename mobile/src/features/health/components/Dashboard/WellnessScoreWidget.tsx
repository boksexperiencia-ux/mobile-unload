import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface WellnessScoreWidgetProps {
  score: number;
  activitiesCount: number;
  onViewActivities: () => void;
  onAddActivity: () => void;
}

export const WellnessScoreWidget: React.FC<WellnessScoreWidgetProps> = ({
  score,
  activitiesCount,
  onViewActivities,
  onAddActivity,
}) => {
  const { t } = useI18n();

  const getScoreColor = (scoreValue: number) => {
    if (scoreValue >= 80) return '#4CAF50';
    if (scoreValue >= 60) return '#FF9800';
    if (scoreValue >= 40) return '#FFC107';
    return '#F44336';
  };

  const getScoreLabel = (scoreValue: number) => {
    if (scoreValue >= 80) return t('health:widgets.wellnessScore.excellent', 'Excellent');
    if (scoreValue >= 60) return t('health:widgets.wellnessScore.good', 'Good');
    if (scoreValue >= 40) return t('health:widgets.wellnessScore.fair', 'Fair');
    return t('health:widgets.wellnessScore.needsAttention', 'Needs Attention');
  };

  const getScoreIcon = (scoreValue: number) => {
    if (scoreValue >= 80) return 'happy';
    if (scoreValue >= 60) return 'happy-outline';
    if (scoreValue >= 40) return 'sad-outline';
    return 'sad';
  };

  const scoreColor = getScoreColor(score);
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('health:widgets.wellnessScore.title', 'Wellness Score')}</Text>
        <TouchableOpacity onPress={onViewActivities}>
          <Text style={styles.viewAllText}>{t('health:widgets.wellnessScore.viewActivities', 'View Activities')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.scoreContainer}>
          {/* Circular Progress */}
          <View style={styles.circularProgress}>
            <svg width="100" height="100" style={styles.svg}>
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="#f0f0f0"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke={scoreColor}
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <View style={styles.scoreContent}>
              <Ionicons
                name={getScoreIcon(score) as any}
                size={24}
                color={scoreColor}
              />
              <Text style={[styles.scoreValue, { color: scoreColor }]}>
                {score}
              </Text>
              <Text style={styles.scoreLabel}>
                {getScoreLabel(score)}
              </Text>
            </View>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{activitiesCount}</Text>
              <Text style={styles.statLabel}>{t('health:widgets.wellnessScore.activities', 'Activities')}</Text>
              <Text style={styles.statPeriod}>{t('health:widgets.wellnessScore.thisWeek', 'This Week')}</Text>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.addButton}
              onPress={onAddActivity}
            >
              <Ionicons name="add-circle" size={24} color="#2196F3" />
              <Text style={styles.addButtonText}>{t('health:widgets.wellnessScore.addActivity', 'Add Activity')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>{t('health:widgets.wellnessScore.wellnessTips', 'Wellness Tips')}</Text>
          <View style={styles.tipsList}>
            {score < 60 && (
              <View style={styles.tipItem}>
                <Ionicons name="bulb" size={16} color="#FF9800" />
                <Text style={styles.tipText}>
                  {t('health:widgets.wellnessScore.tipExercise', 'Try adding 30 minutes of exercise daily')}
                </Text>
              </View>
            )}
            {score < 80 && (
              <View style={styles.tipItem}>
                <Ionicons name="water" size={16} color="#2196F3" />
                <Text style={styles.tipText}>
                  {t('health:widgets.wellnessScore.tipHydration', 'Stay hydrated - aim for 8 glasses of water')}
                </Text>
              </View>
            )}
            <View style={styles.tipItem}>
              <Ionicons name="moon" size={16} color="#9C27B0" />
              <Text style={styles.tipText}>
                {t('health:widgets.wellnessScore.tipSleep', 'Get 7-9 hours of quality sleep')}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAllText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
  },
  content: {
    alignItems: 'center',
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  circularProgress: {
    position: 'relative',
    marginRight: 24,
  },
  svg: {
    transform: [{ rotate: '-90deg' }] as any,
  },
  scoreContent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  scoreLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statsContainer: {
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    marginBottom: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statPeriod: {
    fontSize: 12,
    color: '#999',
    marginTop: 1,
  },
  divider: {
    width: 40,
    height: 1,
    backgroundColor: '#e0e0e0',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#f0f8ff',
  },
  addButtonText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  tipsContainer: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
});