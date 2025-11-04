import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@/utils/navigation';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  showBackButton?: boolean;
  rightComponent?: React.ReactNode;
  onBackPress?: () => void;
  style?: ViewStyle;
  titleStyle?: TextStyle;
}

export function Header({
  title,
  subtitle,
  showBackButton = false,
  rightComponent,
  onBackPress,
  style,
  titleStyle,
}: HeaderProps) {
  const navigation = useNavigation();
  const { colors } = useTheme();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const headerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    minHeight: 56,
  };

  const leftSectionStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  };

  const titleContainerStyle: ViewStyle = {
    flex: 1,
    marginLeft: showBackButton ? 12 : 0,
  };

  const titleTextStyle: TextStyle = {
    fontSize: 18,
    fontWeight: '600',
    color: colors.foreground,
  };

  const subtitleTextStyle: TextStyle = {
    fontSize: 14,
    color: colors.mutedForeground,
    marginTop: 2,
  };

  return (
    <View style={[headerStyle, style]}>
      <View style={leftSectionStyle}>
        {showBackButton && (
          <TouchableOpacity onPress={handleBackPress} style={{ padding: 4 }}>
            <Ionicons
              name="arrow-back"
              size={24}
              color={colors.foreground}
            />
          </TouchableOpacity>
        )}
        <View style={titleContainerStyle}>
          <Text style={[titleTextStyle, titleStyle]}>{title}</Text>
          {subtitle && <Text style={subtitleTextStyle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent && (
        <View style={{ marginLeft: 12 }}>
          {rightComponent}
        </View>
      )}
    </View>
  );
}