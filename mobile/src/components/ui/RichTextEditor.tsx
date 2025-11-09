import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface RichTextEditorProps {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  editable?: boolean;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value = '',
  onChangeText,
  placeholder,
  editable = true
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [text, setText] = useState(value);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  
  const defaultPlaceholder = placeholder || 'Start typing...';

  const handleTextChange = (newText: string) => {
    setText(newText);
    onChangeText?.(newText);
  };

  const insertText = (insertValue: string) => {
    const newText = text + insertValue;
    handleTextChange(newText);
  };

  const formatButtons = [
    { label: 'B', action: () => setIsBold(!isBold), active: isBold },
    { label: 'I', action: () => setIsItalic(!isItalic), active: isItalic },
    { label: '•', action: () => insertText('\n• '), active: false },
    { label: '#', action: () => insertText('\n# '), active: false },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {t('common:richTextEditor.title', 'Rich Text Editor')}
      </Text>
      
      {/* Toolbar */}
      <View style={styles.toolbar}>
        {formatButtons.map((button, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.toolbarButton,
              { 
                backgroundColor: button.active ? '#8B5CF6' : colors.background,
                borderColor: colors.border 
              }
            ]}
            onPress={button.action}
          >
            <Text style={[
              styles.toolbarButtonText,
              { color: button.active ? 'white' : colors.text }
            ]}>
              {button.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Editor */}
      <ScrollView style={styles.editorContainer}>
        <TextInput
          style={[
            styles.editor,
            {
              color: colors.text,
              borderColor: colors.border,
              fontWeight: isBold ? 'bold' : 'normal',
              fontStyle: isItalic ? 'italic' : 'normal',
            }
          ]}
          value={text}
          onChangeText={handleTextChange}
          placeholder={defaultPlaceholder}
          placeholderTextColor={colors.text + '60'}
          multiline
          editable={editable}
          textAlignVertical="top"
        />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.text }]}>
          {t('common:richTextEditor.characters', 'Characters: {{count}}', { count: text.length })}
        </Text>
        <Text style={[styles.footerText, { color: colors.text }]}>
          {t('common:richTextEditor.comingSoon', 'Rich text formatting coming soon')}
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
    height: 300,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  toolbar: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  toolbarButton: {
    width: 36,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  toolbarButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  editorContainer: {
    flex: 1,
    marginBottom: 12,
  },
  editor: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 150,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    opacity: 0.7,
  },
});

export default RichTextEditor;