import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

export const FamilyFortuneGameScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('arcade:familyFortune.screens.title', 'Family Fortune Game')}</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          {t('arcade:familyFortune.screens.subtitle', 'Test your family knowledge in this exciting game!')}
        </Text>
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.description, { color: colors.text }]}>
          {t('arcade:familyFortune.screens.comingSoon', 'Coming soon - Family Fortune game where families compete in fun trivia challenges.')}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  content: {
    padding: 20,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default FamilyFortuneGameScreen;