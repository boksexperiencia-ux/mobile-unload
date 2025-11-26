/**
 * MessageInputWithMentions Component
 *
 * Enhanced message input with @mention support.
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Keyboard,
  NativeSyntheticEvent,
  TextInputSelectionChangeEventData,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { SendMessageRequest, MentionSuggestion } from '../../types/chat';
import { MentionSuggestions } from '../Mentions/MentionSuggestions';
import { useMentions } from '../Mentions/useMentions';

interface MessageInputWithMentionsProps {
  onSendMessage: (message: SendMessageRequest) => void;
  onTyping: (isTyping: boolean) => void;
  onAttachmentPress: () => void;
  channelMembers: MentionSuggestion[];
  placeholder?: string;
  disabled?: boolean;
}

export const MessageInputWithMentions: React.FC<MessageInputWithMentionsProps> = ({
  onSendMessage,
  onTyping,
  onAttachmentPress,
  channelMembers,
  placeholder = 'Type a message...',
  disabled = false,
}) => {
  const { colors } = useTheme();
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const inputRef = useRef<TextInput>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const {
    showSuggestions,
    suggestions,
    searchQuery,
    handleTextChange: handleMentionTextChange,
    selectMention,
    parseMentions,
    closeSuggestions,
  } = useMentions({ members: channelMembers });

  const handleTextChange = useCallback(
    (text: string) => {
      setMessage(text);

      // Check for mentions
      handleMentionTextChange(text, cursorPosition);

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
    },
    [cursorPosition, handleMentionTextChange, isTyping, onTyping]
  );

  const handleSelectionChange = useCallback(
    (event: NativeSyntheticEvent<TextInputSelectionChangeEventData>) => {
      const { selection } = event.nativeEvent;
      setCursorPosition(selection.end);

      // Update mention detection with new cursor position
      handleMentionTextChange(message, selection.end);
    },
    [message, handleMentionTextChange]
  );

  const handleMentionSelect = useCallback(
    (user: MentionSuggestion) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const { newText, newCursorPosition } = selectMention(user);
      setMessage(newText);
      setCursorPosition(newCursorPosition);

      // Focus input and set cursor position
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.setNativeProps({
          selection: { start: newCursorPosition, end: newCursorPosition },
        });
      }, 100);
    },
    [selectMention]
  );

  const handleSend = useCallback(() => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    if (trimmedMessage.length > 2000) {
      Alert.alert('Message too long', 'Please keep your message under 2000 characters.');
      return;
    }

    // Parse mentions from the message
    const mentions = parseMentions(trimmedMessage);

    const messageRequest: SendMessageRequest = {
      content: trimmedMessage,
      type: 'text',
      mentions: mentions.length > 0 ? mentions : undefined,
    };

    onSendMessage(messageRequest);
    setMessage('');
    closeSuggestions();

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
  }, [message, parseMentions, onSendMessage, closeSuggestions, isTyping, onTyping]);

  const handleAttachment = useCallback(() => {
    if (disabled) return;
    closeSuggestions();
    onAttachmentPress();
  }, [disabled, closeSuggestions, onAttachmentPress]);

  const canSend = message.trim().length > 0 && !disabled;

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.background }]}>
      <MentionSuggestions
        visible={showSuggestions}
        suggestions={suggestions}
        searchQuery={searchQuery}
        onSelect={handleMentionSelect}
      />

      <View style={[styles.container, { borderTopColor: colors.border }]}>
        <View style={[styles.inputContainer, { backgroundColor: colors.muted }]}>
          <TouchableOpacity
            style={styles.attachmentButton}
            onPress={handleAttachment}
            disabled={disabled}
          >
            <Ionicons
              name="attach"
              size={24}
              color={disabled ? colors.mutedForeground : colors.primary}
            />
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
            onSelectionChange={handleSelectionChange}
            placeholder={placeholder}
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={2000}
            editable={!disabled}
            blurOnSubmit={false}
            returnKeyType="default"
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
            <Ionicons
              name="send"
              size={20}
              color={canSend ? colors.primaryForeground : colors.mutedForeground}
            />
          </TouchableOpacity>
        </View>

        {/* Mention hint */}
        {!showSuggestions && message.length === 0 && (
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            Type @ to mention someone
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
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
  hint: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
});

export default MessageInputWithMentions;
