import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, PieChart } from 'react-native-chart-kit';
import { useI18n } from '@/i18n/hooks';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useAppSelector } from '@/store';
import { selectCurrentUser } from '@/features/auth/store/authSlice';
import {
  selectUserXPHistory,
  selectUserStreak,
  selectLeaderboard,
} from '@/features/gamification/store/gamificationSlice';
import { StreakWidget } from '@/components/profile/StreakWidget';

const { width } = Dimensions.get('window');

type TimeRange = 'week' | 'month' | 'year' | 'all';

interface XPHistoryEntry {
  date: string;
  xp: number;
  source: string;
}

const StatsScreen: React.FC = () => {
  const { t } = useI18n();
  const { displayMode, displayTheme, colors } = useTheme();
  const user = useAppSelector(selectCurrentUser);
  const xpHistory = useAppSelector(selectUserXPHistory(user?.id || ''));
  const userStreak = useAppSelector(selectUserStreak(user?.id || ''));
  const leaderboard = useAppSelector(selectLeaderboard);

  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRange>('week');

  // Filter XP history based on selected time range
  const filteredXPHistory = useMemo(() => {
    if (!xpHistory || xpHistory.length === 0) return [];

    const now = new Date();
    let startDate: Date;

    switch (selectedTimeRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      case 'all':
        return xpHistory;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    return xpHistory.filter((entry) => new Date(entry.date) >= startDate);
  }, [xpHistory, selectedTimeRange]);

  // Aggregate XP by day for chart
  const chartData = useMemo(() => {
    if (filteredXPHistory.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [0] }],
      };
    }

    // Group by date
    const dailyXP: { [date: string]: number } = {};
    filteredXPHistory.forEach((entry) => {
      const date = new Date(entry.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      dailyXP[date] = (dailyXP[date] || 0) + entry.xp;
    });

    const labels = Object.keys(dailyXP).slice(-7); // Show last 7 data points
    const data = labels.map((label) => dailyXP[label]);

    return {
      labels,
      datasets: [{ data: data.length > 0 ? data : [0] }],
    };
  }, [filteredXPHistory]);

  // Calculate category breakdown
  const categoryBreakdown = useMemo(() => {
    if (filteredXPHistory.length === 0) return [];

    const categories: { [source: string]: number } = {};
    filteredXPHistory.forEach((entry) => {
      categories[entry.source] = (categories[entry.source] || 0) + entry.xp;
    });

    const total = Object.values(categories).reduce((sum, val) => sum + val, 0);

    // Define colors for different sources
    const sourceColors: { [key: string]: string } = {
      missions: '#3B82F6',
      achievements: '#10B981',
      streak: '#EF4444',
      profile: '#8B5CF6',
      daily: '#F59E0B',
      bonus: '#EC4899',
    };

    return Object.entries(categories).map(([source, xp]) => ({
      name: source.charAt(0).toUpperCase() + source.slice(1),
      xp,
      percentage: ((xp / total) * 100).toFixed(1),
      color: sourceColors[source] || '#6B7280',
      legendFontColor: colors.text,
      legendFontSize: 12,
    }));
  }, [filteredXPHistory, colors.text]);

  // Find user's rank in leaderboard
  const userRank = useMemo(() => {
    if (!user) return null;
    const entry = leaderboard.find((e) => e.userId === user.id);
    return entry ? entry.rank : null;
  }, [leaderboard, user]);

  const renderTimeRangeTabs = () => {
    const ranges: TimeRange[] = ['week', 'month', 'year', 'all'];

    return (
      <View style={styles.tabsContainer}>
        {ranges.map((range) => (
          <TouchableOpacity
            key={range}
            style={[
              styles.tab,
              selectedTimeRange === range && [
                styles.tabActive,
                { backgroundColor: colors.primary },
              ],
            ]}
            onPress={() => setSelectedTimeRange(range)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabText,
                { color: colors.text },
                selectedTimeRange === range && styles.tabTextActive,
              ]}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderXPChart = () => {
    if (filteredXPHistory.length === 0) {
      return (
        <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
          <Ionicons name="bar-chart-outline" size={48} color={colors.textSecondary} />
          <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
            {t('profile:stats.noData', 'No XP data available for this time range')}
          </Text>
        </View>
      );
    }

    return (
      <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>
          {t('profile:stats.xpBreakdown', 'XP Breakdown')}
        </Text>
        <LineChart
          data={chartData}
          width={width - 48}
          height={220}
          chartConfig={{
            backgroundColor: colors.card,
            backgroundGradientFrom: colors.card,
            backgroundGradientTo: colors.card,
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
            labelColor: (opacity = 1) => colors.textSecondary,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: '4',
              strokeWidth: '2',
              stroke: colors.primary,
            },
          }}
          bezier
          style={styles.chart}
        />
      </View>
    );
  };

  const renderCategoryBreakdown = () => {
    if (categoryBreakdown.length === 0) {
      return null;
    }

    return (
      <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>
          {t('profile:stats.categoryBreakdown', 'XP by Source')}
        </Text>
        <PieChart
          data={categoryBreakdown}
          width={width - 48}
          height={220}
          chartConfig={{
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          }}
          accessor="xp"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
        />
        <View style={styles.legend}>
          {categoryBreakdown.map((item, index) => (
            <View key={index} style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: item.color }]} />
              <Text style={[styles.legendText, { color: colors.text }]}>
                {item.name}: {item.percentage}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderLeaderboard = () => {
    if (!userRank) return null;

    return (
      <View style={[styles.chartCard, { backgroundColor: colors.card }]}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>
          {t('profile:stats.familyLeaderboard', 'Family Leaderboard')}
        </Text>
        <View style={styles.rankContainer}>
          <View style={[styles.rankBadge, { backgroundColor: colors.primary }]}>
            <Ionicons name="trophy" size={32} color="#FFFFFF" />
            <Text style={styles.rankNumber}>#{userRank}</Text>
          </View>
          <Text style={[styles.rankText, { color: colors.text }]}>
            {t('profile:stats.yourRank', 'Your Rank')}
          </Text>
        </View>
      </View>
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Ionicons name="stats-chart-outline" size={64} color={colors.textSecondary} />
          <Text style={[styles.errorText, { color: colors.text }]}>
            {t('profile:errors.noUserData', 'No user data available')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Time Range Tabs */}
        {renderTimeRangeTabs()}

        {/* XP History Chart */}
        {renderXPChart()}

        {/* Category Breakdown */}
        {renderCategoryBreakdown()}

        {/* Streak Widget */}
        {userStreak && (
          <View style={styles.streakContainer}>
            <StreakWidget
              currentStreak={userStreak.currentStreak}
              longestStreak={userStreak.longestStreak}
              lastActivityDate={userStreak.lastActivityDate}
              mode={displayMode}
            />
          </View>
        )}

        {/* Family Leaderboard */}
        {renderLeaderboard()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#3B82F6',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  chartCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyState: {
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    marginTop: 12,
    textAlign: 'center',
  },
  legend: {
    marginTop: 16,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  legendText: {
    fontSize: 14,
  },
  streakContainer: {
    marginHorizontal: 16,
    marginVertical: 8,
  },
  rankContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  rankBadge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  rankNumber: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginTop: 4,
  },
  rankText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default StatsScreen;
