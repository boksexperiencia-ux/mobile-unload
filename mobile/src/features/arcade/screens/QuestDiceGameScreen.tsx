import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

export const QuestDiceGameScreen: React.FC = () => {
  const { colors } = useTheme();
  const { t } = useI18n();

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('arcade:questDice.screens.title', 'Quest Dice Game')}</Text>
        <Text style={[styles.subtitle, { color: colors.text }]}>
          {t('arcade:questDice.screens.subtitle', 'Roll the dice and embark on family adventures!')}
        </Text>
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.description, { color: colors.text }]}>
          {t('arcade:questDice.screens.comingSoon', 'Coming soon - Quest Dice game where dice rolls determine your family\'s adventure path.')}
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

export default QuestDiceGameScreen;