/**
 * MentionText Component
 *
 * Renders text with highlighted @mentions that can be tapped.
 */

import React, { memo, useMemo, useCallback } from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { theme } from '@/config/theme';
import type { MessageMention } from '../../types/chat';

interface MentionTextProps {
  text: string;
  mentions?: MessageMention[];
  style?: TextStyle;
  mentionStyle?: TextStyle;
  onMentionPress?: (mention: MessageMention) => void;
  currentUserId?: string;
}

interface TextPart {
  type: 'text' | 'mention';
  content: string;
  mention?: MessageMention;
}

export const MentionText = memo(function MentionText({
  text,
  mentions = [],
  style,
  mentionStyle,
  onMentionPress,
  currentUserId,
}: MentionTextProps) {
  // Parse text into parts (regular text and mentions)
  const parts = useMemo((): TextPart[] => {
    if (!mentions.length) {
      return [{ type: 'text', content: text }];
    }

    // Sort mentions by startIndex
    const sortedMentions = [...mentions].sort((a, b) => a.startIndex - b.startIndex);
    const result: TextPart[] = [];
    let lastIndex = 0;

    for (const mention of sortedMentions) {
      // Add text before mention
      if (mention.startIndex > lastIndex) {
        result.push({
          type: 'text',
          content: text.slice(lastIndex, mention.startIndex),
        });
      }

      // Add mention
      result.push({
        type: 'mention',
        content: text.slice(mention.startIndex, mention.endIndex),
        mention,
      });

      lastIndex = mention.endIndex;
    }

    // Add remaining text after last mention
    if (lastIndex < text.length) {
      result.push({
        type: 'text',
        content: text.slice(lastIndex),
      });
    }

    return result;
  }, [text, mentions]);

  const handleMentionPress = useCallback(
    (mention: MessageMention) => {
      onMentionPress?.(mention);
    },
    [onMentionPress]
  );

  return (
    <Text style={style}>
      {parts.map((part, index) => {
        if (part.type === 'mention' && part.mention) {
          const isCurrentUser = currentUserId === part.mention.userId;

          return (
            <Text
              key={`mention-${index}`}
              style={[
                styles.mention,
                isCurrentUser && styles.mentionCurrentUser,
                mentionStyle,
              ]}
              onPress={() => part.mention && handleMentionPress(part.mention)}
            >
              {part.content}
            </Text>
          );
        }

        return <Text key={`text-${index}`}>{part.content}</Text>;
      })}
    </Text>
  );
});

const styles = StyleSheet.create({
  mention: {
    color: theme.colors.primary,
    fontWeight: theme.typography.weights.semibold,
  },
  mentionCurrentUser: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    borderRadius: 4,
    paddingHorizontal: 2,
  },
});

export default MentionText;
