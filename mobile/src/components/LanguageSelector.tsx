import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useI18n } from '../i18n/hooks';
import { SupportedLanguage } from '../i18n/types';

interface LanguageSelectorProps {
  style?: any;
  showFlags?: boolean;
  showNativeNames?: boolean;
}

export function LanguageSelector({
  style,
  showFlags = true,
  showNativeNames = true,
}: LanguageSelectorProps) {
  const { currentLanguage, changeLanguage, supportedLanguages, t } = useI18n();

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>
        {t('common.labels.language', 'Language')}
      </Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={currentLanguage}
          onValueChange={(value: SupportedLanguage) => changeLanguage(value)}
          style={styles.picker}
        >
          {supportedLanguages.map(language => (
            <Picker.Item
              key={language.code}
              label={`${showFlags ? `${language.flag} ` : ''}${
                showNativeNames ? language.nativeName : language.name
              }`}
              value={language.code}
            />
          ))}
        </Picker>
      </View>
    </View>
  );
}

// Compact version for settings screens
export function CompactLanguageSelector({ style }: { style?: any }) {
  const { currentLanguage, changeLanguage, supportedLanguages } = useI18n();

  return (
    <View style={[styles.compactContainer, style]}>
      <Picker
        selectedValue={currentLanguage}
        onValueChange={(value: SupportedLanguage) => changeLanguage(value)}
        style={styles.compactPicker}
      >
        {supportedLanguages.map(language => (
          <Picker.Item
            key={language.code}
            label={`${language.flag} ${language.code.toUpperCase()}`}
            value={language.code}
          />
        ))}
      </Picker>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  picker: {
    height: 50,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactPicker: {
    flex: 1,
    height: 40,
  },
});
