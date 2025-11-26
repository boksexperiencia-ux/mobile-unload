/**
 * Partner Collaboration Components
 *
 * UI components for spouse/partner task coordination.
 *
 * Usage:
 * ```typescript
 * import {
 *   PartnerDashboard,
 *   QuickHandoffModal,
 * } from '@/features/delegation/components/PartnerCollaboration';
 *
 * // Show partner coordination dashboard
 * <PartnerDashboard
 *   currentUser={currentUser}
 *   partner={partner}
 *   tasks={tasks}
 *   stats={stats}
 *   onQuickDelegatePress={() => setShowHandoff(true)}
 * />
 *
 * // Quick task handoff modal
 * <QuickHandoffModal
 *   visible={showHandoff}
 *   onClose={() => setShowHandoff(false)}
 *   partner={partner}
 *   onSubmit={handleHandoff}
 * />
 * ```
 */

export { PartnerDashboard } from './PartnerDashboard';
export { QuickHandoffModal } from './QuickHandoffModal';
