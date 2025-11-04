import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface ContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  margin?: number;
  backgroundColor?: string;
}

export function Container({
  children,
  style,
  padding = 0,
  margin = 0,
  backgroundColor,
}: ContainerProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    padding,
    margin,
    backgroundColor: backgroundColor || colors.background,
  };

  return <View style={[containerStyle, style]}>{children}</View>;
}