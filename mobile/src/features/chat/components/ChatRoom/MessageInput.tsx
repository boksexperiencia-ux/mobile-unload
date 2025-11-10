import React, { useState, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Keyboard } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { SendMessageRequest } from '../../types/chat';
import { useI18n } from '../../../../i18n/hooks';

interface MessageInputProps {
  onSendMessage: (message: SendMessageRequest) => void;
  onTyping: (isTyping: boolean) => void;
  onAttachmentPress: () => void;
  placeholder?: string;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSendMessage,
  onTyping,
  onAttachmentPress,
  placeholder,
  disabled = false,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  const defaultPlaceholder = placeholder || t('chat:messages.typeMessage', 'Type a message...');

  const handleTextChange = (text: string) => {
    setMessage(text);
    
    // Handle typing indicator
    if (text.length > 0 && !isTyping) {
      setIsTyping(true);
      onTyping(true);
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      onTyping(false);
    }, 1000);
  };

  const handleSend = () => {
    const trimmedMessage = message.trim();
    
    if (!trimmedMessage) {
      return;
    }

    if (trimmedMessage.length > 2000) {
      Alert.alert(
        t('chat:messages.messageTooLong', 'Message too long'),
        t('chat:messages.messageLengthLimit', 'Please keep your message under 2000 characters.')
      );
      return;
    }

    const messageRequest: SendMessageRequest = {
      content: trimmedMessage,
      type: 'text',
    };

    onSendMessage(messageRequest);
    setMessage('');
    
    // Stop typing indicator
    if (isTyping) {
      setIsTyping(false);
      onTyping(false);
    }
    
    // Clear timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Dismiss keyboard on send
    Keyboard.dismiss();
  };

  const handleAttachment = () => {
    if (disabled) return;
    onAttachmentPress();
  };

  const canSend = message.trim().length > 0 && !disabled;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
      <View style={[styles.inputContainer, { backgroundColor: colors.muted }]}>
        <TouchableOpacity
          style={styles.attachmentButton}
          onPress={handleAttachment}
          disabled={disabled}
        >
          <Text style={[styles.attachmentIcon, { color: disabled ? colors.mutedForeground : colors.primary }]}>
            📎
          </Text>
        </TouchableOpacity>
        
        <TextInput
          ref={inputRef}
          style={[
            styles.textInput,
            { 
              color: colors.foreground,
              backgroundColor: 'transparent',
            },
          ]}
          value={message}
          onChangeText={handleTextChange}
          placeholder={defaultPlaceholder}
          placeholderTextColor={colors.mutedForeground}
          multiline
          maxLength={2000}
          editable={!disabled}
          blurOnSubmit={false}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        
        <TouchableOpacity
          style={[
            styles.sendButton,
            {
              backgroundColor: canSend ? colors.primary : colors.muted,
            },
          ]}
          onPress={handleSend}
          disabled={!canSend}
        >
          <Text
            style={[
              styles.sendIcon,
              {
                color: canSend ? colors.primaryForeground : colors.mutedForeground,
              },
            ]}
          >
            ➤
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    paddingHorizontal: 4,
    paddingVertical: 4,
    minHeight: 48,
  },
  attachmentButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentIcon: {
    fontSize: 20,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxHeight: 100,
    textAlignVertical: 'center',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  sendIcon: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});