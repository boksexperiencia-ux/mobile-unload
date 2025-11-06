import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

export interface FormFieldProps {
  children: React.ReactNode;
  label?: string;
  error?: string;
  required?: boolean;
  style?: ViewStyle;
  labelStyle?: TextStyle;
  // i18n support
  labelKey?: string;
  errorKey?: string;
}

export function FormField({
  children,
  label,
  error,
  required = false,
  style,
  labelStyle,
  labelKey,
  errorKey,
}: FormFieldProps) {
  const { colors } = useTheme();
  const { t } = useI18n();

  // Use translation keys if provided, otherwise use the direct strings
  const displayLabel = labelKey && label ? t(labelKey, label) : label;
  const displayError = errorKey && error ? t(errorKey, error) : error;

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
      {displayLabel && (
        <Text style={[labelTextStyle, labelStyle]}>
          {displayLabel}
          {required && <Text style={{ color: colors.destructive }}> *</Text>}
        </Text>
      )}
      {children}
      {displayError && <Text style={errorTextStyle}>{displayError}</Text>}
    </View>
  );
}