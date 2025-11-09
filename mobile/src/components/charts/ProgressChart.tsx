import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

const { width } = Dimensions.get('window');

interface ProgressChartProps {
  data?: Array<{ label: string; value: number; color?: string }>;
  title?: string;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({ 
  data = [
    { label: 'Completed', value: 75, color: '#10B981' },
    { label: 'In Progress', value: 15, color: '#F59E0B' },
    { label: 'Pending', value: 10, color: '#EF4444' },
  ],
  title = 'Progress Overview'
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();

  const renderProgressBar = (item: any, index: number) => {
    return (
      <View key={index} style={styles.progressItem}>
        <View style={styles.progressInfo}>
          <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
          <Text style={[styles.label, { color: colors.text }]}>{item.label}</Text>
          <Text style={[styles.value, { color: colors.text }]}>{item.value}%</Text>
        </View>
        <View style={styles.progressBarContainer}>
          <View 
            style={[
              styles.progressBar, 
              { 
                width: `${item.value}%`, 
                backgroundColor: item.color 
              }
            ]} 
          />
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      
      <View style={styles.chartContainer}>
        {data.map((item, index) => renderProgressBar(item, index))}
      </View>
      
      <View style={styles.summary}>
        <Text style={[styles.summaryText, { color: colors.text }]}>
          {t('common:progressChart.totalProgress', { total: data.reduce((sum, item) => sum + item.value, 0) })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    marginBottom: 16,
  },
  progressItem: {
    marginBottom: 12,
  },
  progressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  label: {
    flex: 1,
    fontSize: 14,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  summary: {
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  summaryText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProgressChart;