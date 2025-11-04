import React from 'react';
import {
  Modal as RNModal,
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  ModalProps as RNModalProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface ModalProps extends Omit<RNModalProps, 'children'> {
  children: React.ReactNode;
  title?: string;
  onClose?: () => void;
  showCloseButton?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'full';
  style?: ViewStyle;
}

export function Modal({
  children,
  title,
  onClose,
  showCloseButton = true,
  size = 'md',
  style,
  ...modalProps
}: ModalProps) {
  const { colors } = useTheme();

  const getModalStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 20,
      margin: 20,
      maxHeight: '90%' as any,
    };

    const sizeStyles: Record<string, ViewStyle> = {
      sm: { width: '80%' as any },
      md: { width: '90%' as any },
      lg: { width: '95%' as any },
      full: { width: '100%' as any, height: '100%' as any, margin: 0, borderRadius: 0 },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
    };
  };

  const overlayStyle: ViewStyle = {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  };

  const headerStyle: ViewStyle = {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: title ? 16 : 0,
  };

  const titleStyle = {
    fontSize: 18,
    fontWeight: '600' as const,
    color: colors.foreground,
    flex: 1,
  };

  return (
    <RNModal
      transparent
      animationType="fade"
      {...modalProps}
    >
      <View style={overlayStyle}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          activeOpacity={1}
        />
        <View style={[getModalStyle(), style]}>
          {(title || showCloseButton) && (
            <View style={headerStyle}>
              {title && <Text style={titleStyle}>{title}</Text>}
              {showCloseButton && onClose && (
                <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                  <Ionicons
                    name="close"
                    size={24}
                    color={colors.foreground}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
          {children}
        </View>
      </View>
    </RNModal>
  );
}