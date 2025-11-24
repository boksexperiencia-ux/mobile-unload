import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import {
  MentalLoadScore,
  MentalLoadEntry,
  CategoryBreakdown,
  DailyInsight,
  MentalLoadCategory,
} from '../types/mentalLoad';

const { width: screenWidth } = Dimensions.get('window');

interface Props {
  score: MentalLoadScore;
  todayEntries: MentalLoadEntry[];
  insights: DailyInsight[];
  onQuickCapture: (type: 'voice' | 'log' | 'counter') => void;
  onViewDetails: (category?: MentalLoadCategory) => void;
  onActionInsight: (insight: DailyInsight) => void;
}

const categoryColors: Record<MentalLoadCategory, string> = {
  remembering: '#7BA7BC',
  deciding: '#C4745C',
  planning: '#9B8FC4',
  monitoring: '#7AB8A0',
  preventing: '#D4B896',
  emotional: '#C4A4A7',
  administrative: '#8B9DC3',
  maintenance: '#86AB89',
};

const categoryIcons: Record<MentalLoadCategory, string> = {
  remembering: 'bookmark',
  deciding: 'git-branch',
  planning: 'calendar',
  monitoring: 'eye',
  preventing: 'shield-checkmark',
  emotional: 'heart',
  administrative: 'document-text',
  maintenance: 'build',
};

export const MentalLoadDashboard: React.FC<Props> = ({
  score,
  todayEntries,
  insights,
  onQuickCapture,
  onViewDetails,
  onActionInsight,
}) => {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<MentalLoadCategory | null>(null);

  const getScoreColor = useCallback((value: number) => {
    if (value <= 30) return '#7AB8A0'; // Low - Green
    if (value <= 60) return '#D4B896'; // Medium - Yellow
    return '#C4745C'; // High - Red
  }, []);

  const getScoreLabel = useCallback((value: number) => {
    if (value <= 30) return t('mentalLoad.score.low');
    if (value <= 60) return t('mentalLoad.score.medium');
    return t('mentalLoad.score.high');
  }, [t]);

  const invisibleWorkStats = useMemo(() => {
    const decisions = todayEntries.filter(e => e.category === 'deciding').length;
    const prevented = todayEntries.filter(e => e.category === 'preventing').length;
    const remembered = todayEntries.filter(e => e.category === 'remembering').length;
    const planned = todayEntries.filter(e => e.category === 'planning').length;

    return { decisions, prevented, remembered, planned };
  }, [todayEntries]);

  const topCategories = useMemo(() => {
    return score.breakdown
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 4);
  }, [score.breakdown]);

  const priorityInsight = useMemo(() => {
    return insights.find(i => i.priority === 'high') || insights[0];
  }, [insights]);

  const handleCategoryPress = (category: MentalLoadCategory) => {
    setSelectedCategory(category);
    onViewDetails(category);
  };

  const renderMentalLoadMeter = () => (
    <View style={styles.meterContainer}>
      <LinearGradient
        colors={['#8B7AB8', '#A89CC8']}
        style={styles.meterGradient}
      >
        <Text style={styles.meterTitle}>Today's Mental Load</Text>
        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreNumber, { color: getScoreColor(score.score) }]}>
            {score.score}
          </Text>
          <Text style={styles.scoreLabel}>{getScoreLabel(score.score)}</Text>
        </View>
        <View style={styles.meterBar}>
          <View
            style={[
              styles.meterFill,
              {
                width: `${score.score}%`,
                backgroundColor: getScoreColor(score.score)
              }
            ]}
          />
        </View>
        {score.comparison && (
          <View style={styles.comparisonRow}>
            <Text style={styles.comparisonText}>
              {score.comparison.yesterday > 0 ? '▲' : '▼'}
              {Math.abs(score.comparison.yesterday)}% vs yesterday
            </Text>
          </View>
        )}
      </LinearGradient>
    </View>
  );

  const renderQuickCapture = () => (
    <View style={styles.quickCaptureContainer}>
      <Text style={styles.sectionTitle}>Quick Capture</Text>
      <View style={styles.captureButtons}>
        <TouchableOpacity
          style={styles.captureButton}
          onPress={() => onQuickCapture('voice')}
        >
          <Ionicons name="mic" size={24} color="#8B7AB8" />
          <Text style={styles.captureButtonText}>Voice</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.captureButton}
          onPress={() => onQuickCapture('log')}
        >
          <Ionicons name="create" size={24} color="#8B7AB8" />
          <Text style={styles.captureButtonText}>Log</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.captureButton}
          onPress={() => onQuickCapture('counter')}
        >
          <Ionicons name="add-circle" size={24} color="#8B7AB8" />
          <Text style={styles.captureButtonText}>Counter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderInvisibleWork = () => (
    <View style={styles.invisibleWorkContainer}>
      <Text style={styles.sectionTitle}>Invisible Work Today</Text>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{invisibleWorkStats.decisions}</Text>
          <Text style={styles.statLabel}>Decisions</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{invisibleWorkStats.prevented}</Text>
          <Text style={styles.statLabel}>Prevented</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{invisibleWorkStats.remembered}</Text>
          <Text style={styles.statLabel}>Remembered</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{invisibleWorkStats.planned}</Text>
          <Text style={styles.statLabel}>Planned</Text>
        </View>
      </View>
    </View>
  );

  const renderTopCategories = () => (
    <View style={styles.categoriesContainer}>
      <Text style={styles.sectionTitle}>Top Categories Today</Text>
      {topCategories.map((category) => (
        <TouchableOpacity
          key={category.category}
          style={styles.categoryRow}
          onPress={() => handleCategoryPress(category.category)}
        >
          <View style={styles.categoryLeft}>
            <View
              style={[
                styles.categoryIcon,
                { backgroundColor: categoryColors[category.category] + '20' }
              ]}
            >
              <Ionicons
                name={categoryIcons[category.category] as any}
                size={20}
                color={categoryColors[category.category]}
              />
            </View>
            <Text style={styles.categoryName}>
              {t(`mentalLoad.categories.${category.category}`)}
            </Text>
          </View>
          <View style={styles.categoryRight}>
            <Text style={styles.categoryPercentage}>{category.percentage}%</Text>
            <View style={styles.categoryBar}>
              <View
                style={[
                  styles.categoryBarFill,
                  {
                    width: `${category.percentage}%`,
                    backgroundColor: categoryColors[category.category],
                  },
                ]}
              />
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderInsight = () => {
    if (!priorityInsight) return null;

    return (
      <View style={styles.insightContainer}>
        <Text style={styles.sectionTitle}>This Week's Insight</Text>
        <TouchableOpacity
          style={styles.insightCard}
          onPress={() => priorityInsight.actionable && onActionInsight(priorityInsight)}
        >
          <View style={styles.insightHeader}>
            <Ionicons
              name="bulb"
              size={20}
              color="#D4B896"
            />
            <Text style={styles.insightTitle}>{priorityInsight.title}</Text>
          </View>
          <Text style={styles.insightDescription}>{priorityInsight.description}</Text>
          {priorityInsight.actionable && (
            <View style={styles.insightAction}>
              <Text style={styles.insightActionText}>View Details</Text>
              <Ionicons name="chevron-forward" size={16} color="#8B7AB8" />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderTimeDistribution = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const maxIntensity = Math.max(...hours.map(h => {
      const entriesInHour = todayEntries.filter(e => {
        const hour = new Date(e.timestamp).getHours();
        return hour === h;
      }).length;
      return entriesInHour;
    }));

    return (
      <View style={styles.timeDistContainer}>
        <Text style={styles.sectionTitle}>Mental Load Timeline</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.timeline}>
            {hours.map(hour => {
              const entriesInHour = todayEntries.filter(e => {
                const entryHour = new Date(e.timestamp).getHours();
                return entryHour === hour;
              }).length;
              const intensity = maxIntensity > 0 ? (entriesInHour / maxIntensity) * 100 : 0;

              return (
                <View key={hour} style={styles.timeSlot}>
                  <View
                    style={[
                      styles.timeBar,
                      {
                        height: `${Math.max(intensity, 5)}%`,
                        backgroundColor: intensity > 60 ? '#C4745C' :
                                       intensity > 30 ? '#D4B896' : '#7AB8A0',
                      },
                    ]}
                  />
                  <Text style={styles.timeLabel}>
                    {hour === 0 ? '12a' : hour < 12 ? `${hour}a` :
                     hour === 12 ? '12p' : `${hour - 12}p`}
                  </Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderValidation = () => (
    <View style={styles.validationContainer}>
      <LinearGradient
        colors={['#C4A4A7', '#D4B4B7']}
        style={styles.validationGradient}
      >
        <Ionicons name="heart" size={24} color="white" />
        <Text style={styles.validationText}>
          You managed {todayEntries.length} invisible tasks today.
          Your mental work matters and is seen.
        </Text>
      </LinearGradient>
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderMentalLoadMeter()}
      {renderQuickCapture()}
      {renderInvisibleWork()}
      {renderTopCategories()}
      {renderTimeDistribution()}
      {renderInsight()}
      {renderValidation()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  meterContainer: {
    margin: 16,
  },
  meterGradient: {
    borderRadius: 16,
    padding: 20,
  },
  meterTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginBottom: 12,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 14,
    color: 'white',
    marginTop: 4,
  },
  meterBar: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 4,
  },
  comparisonRow: {
    marginTop: 12,
    alignItems: 'center',
  },
  comparisonText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  quickCaptureContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  captureButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  captureButton: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  captureButtonText: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  invisibleWorkContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8B7AB8',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  categoriesContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  categoryRight: {
    alignItems: 'flex-end',
  },
  categoryPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  categoryBar: {
    width: 80,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  timeDistContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  timeline: {
    flexDirection: 'row',
    height: 100,
    alignItems: 'flex-end',
    paddingHorizontal: 8,
  },
  timeSlot: {
    width: 30,
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  timeBar: {
    width: 20,
    borderRadius: 4,
    marginBottom: 4,
  },
  timeLabel: {
    fontSize: 10,
    color: '#6B7280',
  },
  insightContainer: {
    marginHorizontal: 16,
    marginBottom: 20,
  },
  insightCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
  },
  insightDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  insightAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  insightActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8B7AB8',
    marginRight: 4,
  },
  validationContainer: {
    marginHorizontal: 16,
    marginBottom: 32,
  },
  validationGradient: {
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  validationText: {
    flex: 1,
    fontSize: 14,
    color: 'white',
    marginLeft: 12,
    lineHeight: 20,
  },
});