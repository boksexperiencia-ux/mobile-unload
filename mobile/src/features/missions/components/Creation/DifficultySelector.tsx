import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface DifficultySelectorProps {
  selectedDifficulty: 'easy' | 'medium' | 'hard';
  onDifficultySelect: (difficulty: 'easy' | 'medium' | 'hard') => void;
}

export function DifficultySelector({ selectedDifficulty, onDifficultySelect }: DifficultySelectorProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  const difficulties = useMemo(() => [
    {
      value: 'easy' as const,
      label: t('missions:components.difficultySelector.easy'),
      description: t('missions:components.difficultySelector.easyDescription'),
      color: '#10B981',
      icon: '🟢',
    },
    {
      value: 'medium' as const,
      label: t('missions:components.difficultySelector.medium'),
      description: t('missions:components.difficultySelector.mediumDescription'),
      color: '#F59E0B',
      icon: '🟡',
    },
    {
      value: 'hard' as const,
      label: t('missions:components.difficultySelector.hard'),
      description: t('missions:components.difficultySelector.hardDescription'),
      color: '#EF4444',
      icon: '🔴',
    },
  ], [t]);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.foreground }]}>
        {t('missions:components.difficultySelector.difficultyLevel')}
      </Text>
      
      <View style={styles.optionsContainer}>
        {difficulties.map((difficulty) => {
          const isSelected = selectedDifficulty === difficulty.value;
          
          return (
            <TouchableOpacity
              key={difficulty.value}
              style={[
                styles.option,
                {
                  backgroundColor: isSelected ? difficulty.color : colors.card,
                  borderColor: isSelected ? difficulty.color : colors.border,
                }
              ]}
              onPress={() => onDifficultySelect(difficulty.value)}
            >
              <View style={styles.optionHeader}>
                <Text style={styles.icon}>{difficulty.icon}</Text>
                <Text
                  style={[
                    styles.optionTitle,
                    { color: isSelected ? 'white' : colors.foreground }
                  ]}
                >
                  {difficulty.label}
                </Text>
              </View>
              
              <Text
                style={[
                  styles.optionDescription,
                  { color: isSelected ? 'rgba(255, 255, 255, 0.8)' : colors.mutedForeground }
                ]}
              >
                {difficulty.description}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  optionsContainer: {
    gap: 12,
  },
  option: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  icon: {
    fontSize: 16,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
});