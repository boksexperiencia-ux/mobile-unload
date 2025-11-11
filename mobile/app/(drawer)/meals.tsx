import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n/hooks';
import { Ionicons } from '@expo/vector-icons';

export default function MealsScreen() {
  const { t } = useI18n();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.content}>
        <Ionicons name="restaurant" size={64} color="#FFDAC1" />
        <Text style={styles.title}>{t('dashboard:apps.mealPlanner', 'Meal Planner')}</Text>
        <Text style={styles.subtitle}>{t('common:comingSoon', 'Coming Soon')}</Text>
        <Text style={styles.description}>
          {t('dashboard:apps.mealPlannerDescription', 'Plan family meals')}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#6b7280',
    marginBottom: 16,
  },
  description: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
});
