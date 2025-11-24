/**
 * LongPressMenu Component
 *
 * Provides long-press gesture detection with context menu
 * Includes haptic feedback and accessibility alternatives
 */

import React, { useState, useCallback, ReactNode } from 'react';
import { Pressable, StyleSheet, Platform } from 'react-native';
import {
  Menu,
  Icon,
  IconButton,
  Box,
  Actionsheet,
  useDisclose,
} from 'native-base';
import { Ionicons } from '@expo/vector-icons';
import { longPressHaptic } from '../../utils/haptics';
import { theme } from '@/config/theme';

export interface MenuAction {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  destructive?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}

interface LongPressMenuProps {
  children: ReactNode;
  actions: MenuAction[];
  onLongPress?: () => void;
  longPressDuration?: number;
  showMenuButton?: boolean;
  useActionSheet?: boolean; // Use ActionSheet on mobile for better UX
  accessibilityLabel?: string;
}

export const LongPressMenu: React.FC<LongPressMenuProps> = ({
  children,
  actions,
  onLongPress,
  longPressDuration = 500,
  showMenuButton = true,
  useActionSheet = Platform.OS === 'ios',
  accessibilityLabel,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclose();

  const handleLongPress = useCallback(() => {
    longPressHaptic();
    onLongPress?.();

    if (useActionSheet) {
      onOpen();
    } else {
      setIsMenuOpen(true);
    }
  }, [onLongPress, useActionSheet, onOpen]);

  const handleMenuItemPress = useCallback(
    (action: MenuAction) => {
      action.onPress();
      setIsMenuOpen(false);
      onClose();
    },
    [onClose]
  );

  const renderMenuItems = () =>
    actions.map((action, index) => (
      <Menu.Item
        key={index}
        onPress={() => handleMenuItemPress(action)}
        isDisabled={action.disabled}
        _text={{
          color: action.destructive ? theme.colors.error : theme.colors.text.primary,
        }}
        accessibilityLabel={action.accessibilityLabel || action.label}
      >
        {action.icon && (
          <Icon
            as={Ionicons}
            name={action.icon}
            size={5}
            mr={2}
            color={action.destructive ? theme.colors.error : theme.colors.text.secondary}
          />
        )}
        {action.label}
      </Menu.Item>
    ));

  const renderActionSheetItems = () =>
    actions.map((action, index) => (
      <Actionsheet.Item
        key={index}
        onPress={() => handleMenuItemPress(action)}
        isDisabled={action.disabled}
        _text={{
          color: action.destructive ? theme.colors.error : theme.colors.text.primary,
        }}
        startIcon={
          action.icon ? (
            <Icon
              as={Ionicons}
              name={action.icon}
              size={5}
              color={action.destructive ? theme.colors.error : theme.colors.text.secondary}
            />
          ) : undefined
        }
        accessibilityLabel={action.accessibilityLabel || action.label}
      >
        {action.label}
      </Actionsheet.Item>
    ));

  if (useActionSheet) {
    return (
      <Box style={styles.container}>
        <Pressable
          onLongPress={handleLongPress}
          delayLongPress={longPressDuration}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel || 'Long press for options'}
          accessibilityHint="Long press to show menu"
        >
          {children}
        </Pressable>

        {showMenuButton && (
          <IconButton
            icon={<Icon as={Ionicons} name="ellipsis-vertical" size={5} />}
            onPress={onOpen}
            style={styles.menuButton}
            accessible={true}
            accessibilityLabel="Show menu"
            accessibilityRole="button"
          />
        )}

        <Actionsheet isOpen={isOpen} onClose={onClose}>
          <Actionsheet.Content>
            {renderActionSheetItems()}
            <Actionsheet.Item onPress={onClose}>Cancel</Actionsheet.Item>
          </Actionsheet.Content>
        </Actionsheet>
      </Box>
    );
  }

  return (
    <Menu
      trigger={(triggerProps) => (
        <Box style={styles.container}>
          <Pressable
            {...triggerProps}
            onLongPress={handleLongPress}
            delayLongPress={longPressDuration}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={accessibilityLabel || 'Long press for options'}
            accessibilityHint="Long press to show menu"
          >
            {children}
          </Pressable>

          {showMenuButton && (
            <IconButton
              {...triggerProps}
              icon={<Icon as={Ionicons} name="ellipsis-vertical" size={5} />}
              style={styles.menuButton}
              accessible={true}
              accessibilityLabel="Show menu"
              accessibilityRole="button"
            />
          )}
        </Box>
      )}
      isOpen={isMenuOpen}
      onClose={() => setIsMenuOpen(false)}
    >
      {renderMenuItems()}
    </Menu>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  menuButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    zIndex: 10,
  },
});
