import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';
import { Button } from '../ui/Button';

export interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  descriptionStyle?: TextStyle;
  // i18n support
  titleKey?: string;
  descriptionKey?: string;
  actionTextKey?: string;
}

export function EmptyState({
  icon = 'folder-open-outline',
  title,
  description,
  actionText,
  onAction,
  style,
  titleStyle,
  descriptionStyle,
  titleKey,
  descriptionKey,
  actionTextKey,
}: EmptyStateProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  // Use translation keys if provided, otherwise use the direct strings
  const displayTitle = titleKey ? t(titleKey, title || '') : title;
  const displayDescription = descriptionKey && description ? t(descriptionKey, description) : description;
  const displayActionText = actionTextKey && actionText ? t(actionTextKey, actionText) : actionText;

  const containerStyle: ViewStyle = {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  };

  const titleTextStyle: TextStyle = {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
    textAlign: 'center',
    marginTop: 16,
  };

  const descriptionTextStyle: TextStyle = {
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  };

  return (
    <View style={[containerStyle, style]}>
      <Ionicons
        name={icon}
        size={64}
        color={colors.mutedForeground}
      />
      <Text style={[titleTextStyle, titleStyle]}>{displayTitle}</Text>
      {displayDescription && (
        <Text style={[descriptionTextStyle, descriptionStyle]}>
          {displayDescription}
        </Text>
      )}
      {displayActionText && onAction && (
        <Button
          title={displayActionText}
          onPress={onAction}
          style={{ marginTop: 24 }}
        />
      )}
    </View>
  );
}