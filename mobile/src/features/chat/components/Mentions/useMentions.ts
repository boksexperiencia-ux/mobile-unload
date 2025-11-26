/**
 * useMentions Hook
 *
 * Handles mention detection, suggestion filtering, and mention parsing.
 */

import { useState, useCallback, useMemo } from 'react';
import type { MentionSuggestion, MessageMention } from '../../types/chat';

interface UseMentionsOptions {
  members: MentionSuggestion[];
  maxSuggestions?: number;
}

interface UseMentionsReturn {
  showSuggestions: boolean;
  suggestions: MentionSuggestion[];
  searchQuery: string;
  mentionStartIndex: number;
  handleTextChange: (text: string, cursorPosition: number) => void;
  selectMention: (user: MentionSuggestion) => { newText: string; newCursorPosition: number };
  parseMentions: (text: string) => MessageMention[];
  closeSuggestions: () => void;
}

// Regex to detect @mention pattern
const MENTION_REGEX = /@(\w*)$/;

export function useMentions({
  members,
  maxSuggestions = 5,
}: UseMentionsOptions): UseMentionsReturn {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mentionStartIndex, setMentionStartIndex] = useState(-1);
  const [currentText, setCurrentText] = useState('');

  // Filter suggestions based on search query
  const suggestions = useMemo(() => {
    if (!showSuggestions || !members.length) {
      return [];
    }

    const query = searchQuery.toLowerCase();
    return members
      .filter((member) => member.name.toLowerCase().includes(query))
      .slice(0, maxSuggestions);
  }, [showSuggestions, members, searchQuery, maxSuggestions]);

  // Handle text change to detect @mentions
  const handleTextChange = useCallback(
    (text: string, cursorPosition: number) => {
      setCurrentText(text);

      // Get text before cursor
      const textBeforeCursor = text.slice(0, cursorPosition);

      // Check for @mention pattern
      const match = textBeforeCursor.match(MENTION_REGEX);

      if (match) {
        const mentionStart = textBeforeCursor.lastIndexOf('@');
        setMentionStartIndex(mentionStart);
        setSearchQuery(match[1] || '');
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
        setSearchQuery('');
        setMentionStartIndex(-1);
      }
    },
    []
  );

  // Select a mention from suggestions
  const selectMention = useCallback(
    (user: MentionSuggestion): { newText: string; newCursorPosition: number } => {
      if (mentionStartIndex === -1) {
        return { newText: currentText, newCursorPosition: currentText.length };
      }

      // Replace @query with @username
      const mentionText = `@${user.name} `;
      const beforeMention = currentText.slice(0, mentionStartIndex);
      const afterMention = currentText.slice(
        mentionStartIndex + searchQuery.length + 1 // +1 for @
      );

      const newText = beforeMention + mentionText + afterMention;
      const newCursorPosition = mentionStartIndex + mentionText.length;

      // Reset state
      setShowSuggestions(false);
      setSearchQuery('');
      setMentionStartIndex(-1);
      setCurrentText(newText);

      return { newText, newCursorPosition };
    },
    [currentText, mentionStartIndex, searchQuery]
  );

  // Parse mentions from text
  const parseMentions = useCallback(
    (text: string): MessageMention[] => {
      const mentions: MessageMention[] = [];
      const mentionPattern = /@(\w+)/g;
      let match;

      while ((match = mentionPattern.exec(text)) !== null) {
        const userName = match[1];
        const member = members.find(
          (m) => m.name.toLowerCase() === userName.toLowerCase()
        );

        if (member) {
          mentions.push({
            userId: member.id,
            userName: member.name,
            startIndex: match.index,
            endIndex: match.index + match[0].length,
          });
        }
      }

      return mentions;
    },
    [members]
  );

  // Close suggestions manually
  const closeSuggestions = useCallback(() => {
    setShowSuggestions(false);
    setSearchQuery('');
    setMentionStartIndex(-1);
  }, []);

  return {
    showSuggestions,
    suggestions,
    searchQuery,
    mentionStartIndex,
    handleTextChange,
    selectMention,
    parseMentions,
    closeSuggestions,
  };
}

export default useMentions;
