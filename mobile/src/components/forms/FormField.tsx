import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface FormFieldProps {
  children: React.ReactNode;
  label?: string;
  error?: string;
  required?: boolean;
  style?: ViewStyle;
  labelStyle?: TextStyle;
}

export function FormField({
  children,
  label,
  error,
  required = false,
  style,
  labelStyle,
}: FormFieldProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    marginBottom: 16,
  };

  const labelTextStyle: TextStyle = {
    fontSize: 14,
    fontWeight: '500',
    color: colors.foreground,
    marginBottom: 6,
  };

  const errorTextStyle: TextStyle = {
    fontSize: 12,
    color: colors.destructive,
    marginTop: 4,
  };

  return (
    <View style={[containerStyle, style]}>
      {label && (
        <Text style={[labelTextStyle, labelStyle]}>
          {label}
          {required && <Text style={{ color: colors.destructive }}> *</Text>}
        </Text>
      )}
      {children}
      {error && <Text style={errorTextStyle}>{error}</Text>}
    </View>
  );
}