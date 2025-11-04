import React from 'react';
import { View, ScrollView, ViewStyle, ScrollViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  scrollViewProps?: ScrollViewProps;
  safeArea?: boolean;
  padding?: number;
}

export function ScreenContainer({
  children,
  scrollable = false,
  style,
  contentContainerStyle,
  scrollViewProps,
  safeArea = true,
  padding = 16,
}: ScreenContainerProps) {
  const { colors } = useTheme();

  const containerStyle: ViewStyle = {
    flex: 1,
    backgroundColor: colors.background,
    padding,
  };

  const Container = safeArea ? SafeAreaView : View;

  if (scrollable) {
    return (
      <Container style={[containerStyle, style]}>
        <ScrollView
          contentContainerStyle={[{ flexGrow: 1 }, contentContainerStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          {...scrollViewProps}
        >
          {children}
        </ScrollView>
      </Container>
    );
  }

  return (
    <Container style={[containerStyle, style]}>
      {children}
    </Container>
  );
}