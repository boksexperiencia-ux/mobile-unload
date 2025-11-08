import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useI18n } from '@/i18n/hooks';

interface StatsCardProps {
  title: string;
  value: string;
  subtitle: string;
  color: string;
  // i18n support
  titleKey?: string;
  subtitleKey?: string;
}

export const StatsCard = React.memo(({ title, value, subtitle, color, titleKey, subtitleKey }: StatsCardProps) => {
  const { t } = useI18n();

  // Use translation keys if provided, otherwise use the direct strings
  const displayTitle = titleKey ? t(titleKey, title) : title;
  const displaySubtitle = subtitleKey ? t(subtitleKey, subtitle) : subtitle;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{displayTitle}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.subtitle}>{displaySubtitle}</Text>
    </View>
  );
});

StatsCard.displayName = 'StatsCard';

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
    textAlign: 'center',
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 10,
    color: '#9ca3af',
    textAlign: 'center',
  },
});
