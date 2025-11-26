/**
 * Bill Autopilot Components
 *
 * UI components for managing recurring bills and automatic payments.
 *
 * Usage:
 * ```typescript
 * import {
 *   BillCard,
 *   BillAutopilotDashboard,
 *   AddBillModal,
 *   AutopilotSettingsModal,
 * } from '@/features/budget/components/BillAutopilot';
 *
 * // Display a single bill
 * <BillCard
 *   bill={bill}
 *   onPress={handleBillPress}
 *   onToggleAutopilot={handleToggle}
 *   onPayNow={handlePayNow}
 * />
 *
 * // Full dashboard with summary
 * <BillAutopilotDashboard
 *   summary={billSummary}
 *   upcomingBills={bills}
 *   onViewAllBills={handleViewAll}
 *   onAddBill={handleAddBill}
 *   onBillPress={handleBillPress}
 *   onToggleAutopilot={handleToggle}
 *   onPayBill={handlePayBill}
 *   onSettingsPress={handleSettings}
 * />
 *
 * // Add/Edit bill modal
 * <AddBillModal
 *   visible={showAddModal}
 *   onClose={() => setShowAddModal(false)}
 *   onSubmit={handleCreateBill}
 *   editBill={selectedBill}
 * />
 *
 * // Autopilot settings modal
 * <AutopilotSettingsModal
 *   visible={showSettings}
 *   onClose={() => setShowSettings(false)}
 *   settings={autopilotSettings}
 *   onSave={handleSaveSettings}
 * />
 * ```
 */

export { BillCard } from './BillCard';
export { BillAutopilotDashboard } from './BillAutopilotDashboard';
export { AddBillModal } from './AddBillModal';
export { AutopilotSettingsModal } from './AutopilotSettingsModal';
