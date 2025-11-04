import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { Button } from '../ui/Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  actionText?: string;
  onAction?: () => void;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  messageStyle?: TextStyle;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  actionText = 'Try again',
  onAction,
  style,
  titleStyle,
  messageStyle,
}: ErrorStateProps) {
  const { colors } = useTheme();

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

  const messageTextStyle: TextStyle = {
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  };

  return (
    <View style={[containerStyle, style]}>
      <Ionicons
        name="alert-circle-outline"
        size={64}
        color={colors.destructive}
      />
      <Text style={[titleTextStyle, titleStyle]}>{title}</Text>
      <Text style={[messageTextStyle, messageStyle]}>{message}</Text>
      {onAction && (
        <Button
          title={actionText}
          onPress={onAction}
          style={{ marginTop: 24 }}
        />
      )}
    </View>
  );
}