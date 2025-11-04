import React from 'react';
import { View, ActivityIndicator, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  text?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function LoadingSpinner({
  size = 'large',
  text,
  style,
  textStyle,
}: LoadingSpinnerProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  };

  const defaultTextStyle: TextStyle = {
    marginTop: 12,
    fontSize: 16,
    color: colors.mutedForeground,
    textAlign: 'center',
  };

  return (
    <View style={[containerStyle, style]}>
      <ActivityIndicator size={size} color={colors.primary} />
      {text && <Text style={[defaultTextStyle, textStyle]}>{text}</Text>}
    </View>
  );
}