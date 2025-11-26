/**
 * Mentions Components
 *
 * Components for handling @mentions in chat.
 *
 * Usage:
 * ```typescript
 * import { MentionSuggestions, MentionText, useMentions } from './Mentions';
 *
 * // Use the hook to manage mention state
 * const {
 *   showSuggestions,
 *   suggestions,
 *   handleTextChange,
 *   selectMention,
 *   parseMentions,
 * } = useMentions({ members });
 *
 * // Show suggestions when user types @
 * <MentionSuggestions
 *   visible={showSuggestions}
 *   suggestions={suggestions}
 *   onSelect={handleSelect}
 * />
 *
 * // Render text with highlighted mentions
 * <MentionText text={message.content} mentions={message.mentions} />
 * ```
 */

export { MentionSuggestions } from './MentionSuggestions';
export { MentionText } from './MentionText';
export { useMentions } from './useMentions';
