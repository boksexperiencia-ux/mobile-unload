import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Alert } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface DateTimePickerProps {
  value?: Date;
  onChange?: (date: Date) => void;
  mode?: 'date' | 'time' | 'datetime';
  placeholder?: string;
  disabled?: boolean;
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
  mode = 'datetime',
  placeholder,
  disabled = false
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [selectedDate, setSelectedDate] = useState(value || new Date());
  const [modalVisible, setModalVisible] = useState(false);
  
  const defaultPlaceholder = t('common:pickers.dateTime.placeholder', 'Select date and time');

  const formatDate = (date: Date) => {
    switch (mode) {
      case 'date':
        return date.toLocaleDateString();
      case 'time':
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      case 'datetime':
        return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      default:
        return date.toLocaleString();
    }
  };

  const handleDateSelect = (newDate: Date) => {
    setSelectedDate(newDate);
    onChange?.(newDate);
    setModalVisible(false);
  };

  const openPicker = () => {
    if (disabled) return;
    
    // In a real implementation, this would open a native date/time picker
    Alert.alert(
      'Date/Time Picker',
      'Native date/time picker integration coming soon. This would integrate with @react-native-community/datetimepicker',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Set Now', 
          onPress: () => handleDateSelect(new Date()) 
        }
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {t('common:pickers.dateTime.title', 'Date Time Picker')}
      </Text>
      
      <TouchableOpacity
        style={[
          styles.picker,
          { 
            backgroundColor: colors.background,
            borderColor: colors.border,
            opacity: disabled ? 0.6 : 1
          }
        ]}
        onPress={openPicker}
        disabled={disabled}
      >
        <View style={styles.pickerContent}>
          <Text style={[styles.pickerIcon, { color: colors.text }]}>
            {mode === 'time' ? '🕐' : '📅'}
          </Text>
          <Text style={[styles.pickerText, { color: colors.text }]}>
            {value ? formatDate(selectedDate) : (placeholder || defaultPlaceholder)}
          </Text>
        </View>
        <Text style={[styles.pickerArrow, { color: colors.text }]}>▼</Text>
      </TouchableOpacity>

      <View style={styles.modeSelector}>
        <Text style={[styles.modeLabel, { color: colors.text }]}>
          {t('common:pickers.dateTime.mode', 'Mode:')}
        </Text>
        {['date', 'time', 'datetime'].map((modeOption) => (
          <TouchableOpacity
            key={modeOption}
            style={[
              styles.modeButton,
              {
                backgroundColor: mode === modeOption ? '#8B5CF6' : colors.background,
                borderColor: colors.border
              }
            ]}
            onPress={() => {
              // In a real implementation, this would change the picker mode
              Alert.alert('Mode Change', `Switched to ${modeOption} mode`);
            }}
          >
            <Text style={[
              styles.modeButtonText,
              { color: mode === modeOption ? 'white' : colors.text }
            ]}>
              {modeOption}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.info}>
        <Text style={[styles.infoText, { color: colors.text }]}>
          {t('common:pickers.dateTime.selected', 'Selected: {{date}}', { date: formatDate(selectedDate) })}
        </Text>
        <Text style={[styles.infoSubtext, { color: colors.text }]}>
          {t('common:pickers.dateTime.integrationReady', 'Ready for @react-native-community/datetimepicker integration')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pickerIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  pickerText: {
    fontSize: 16,
    flex: 1,
  },
  pickerArrow: {
    fontSize: 12,
    opacity: 0.6,
  },
  modeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modeLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginRight: 8,
  },
  modeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 8,
  },
  modeButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  info: {
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  infoSubtext: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
});

export default DateTimePicker;