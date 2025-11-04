import React, { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Modal,
  FlatList,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../../app/contexts/ThemeContext';

export interface SelectOption {
  label: string;
  value: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Select({
  options,
  value,
  onValueChange,
  placeholder = 'Select an option',
  disabled = false,
  style,
  textStyle,
}: SelectProps) {
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = options.find(option => option.value === value);

  const selectStyle: ViewStyle = {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    minHeight: 44,
    opacity: disabled ? 0.6 : 1,
  };

  const selectTextStyle: TextStyle = {
    fontSize: 16,
    color: selectedOption ? colors.foreground : colors.mutedForeground,
    flex: 1,
  };

  const modalStyle: ViewStyle = {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  };

  const optionsContainerStyle: ViewStyle = {
    backgroundColor: colors.background,
    borderRadius: 12,
    margin: 20,
    maxHeight: '70%',
    minWidth: '80%',
    borderWidth: 1,
    borderColor: colors.border,
  };

  const optionStyle: ViewStyle = {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  };

  const optionTextStyle: TextStyle = {
    fontSize: 16,
    color: colors.foreground,
  };

  const selectedOptionStyle: ViewStyle = {
    backgroundColor: colors.accent,
  };

  const handleSelect = (optionValue: string) => {
    onValueChange(optionValue);
    setIsOpen(false);
  };

  const renderOption = ({ item, index }: { item: SelectOption; index: number }) => (
    <TouchableOpacity
      style={[
        optionStyle,
        item.value === value && selectedOptionStyle,
        index === options.length - 1 && { borderBottomWidth: 0 },
      ]}
      onPress={() => handleSelect(item.value)}
    >
      <Text style={optionTextStyle}>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <TouchableOpacity
        style={[selectStyle, style]}
        onPress={() => !disabled && setIsOpen(true)}
        disabled={disabled}
      >
        <Text style={[selectTextStyle, textStyle]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <Ionicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.mutedForeground}
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={modalStyle}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={optionsContainerStyle}>
            <FlatList
              data={options}
              renderItem={renderOption}
              keyExtractor={(item) => item.value}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}