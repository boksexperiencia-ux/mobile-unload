/**
 * Feedback Components
 *
 * A collection of UI components for collecting user feedback,
 * ratings, bug reports, and feature requests.
 *
 * Usage:
 * ```typescript
 * import {
 *   FeedbackButton,
 *   RatingPromptModal,
 *   FeedbackFormModal,
 *   QuickFeedbackModal,
 *   StarRating,
 * } from '@/components/feedback';
 *
 * // Add floating feedback button to a screen
 * <FeedbackButton variant="fab" />
 *
 * // Show rating prompt
 * <RatingPromptModal visible={showRating} onClose={() => setShowRating(false)} />
 *
 * // Show full feedback form
 * <FeedbackFormModal visible={showForm} onClose={() => setShowForm(false)} />
 *
 * // Show quick yes/no feedback
 * <QuickFeedbackModal
 *   visible={showQuick}
 *   onClose={() => setShowQuick(false)}
 *   question="Was this feature helpful?"
 * />
 * ```
 */

export { StarRating } from './StarRating';
export { RatingPromptModal } from './RatingPromptModal';
export { FeedbackFormModal } from './FeedbackFormModal';
export { QuickFeedbackModal } from './QuickFeedbackModal';
export { FeedbackButton } from './FeedbackButton';
