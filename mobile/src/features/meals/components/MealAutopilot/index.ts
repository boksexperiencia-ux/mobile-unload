/**
 * Meal Autopilot Components
 *
 * UI components for automatic meal planning and scheduling.
 *
 * Usage:
 * ```typescript
 * import {
 *   MealAutopilotDashboard,
 *   GeneratedPlanCard,
 *   AutopilotSettingsModal,
 * } from '@/features/meals/components/MealAutopilot';
 *
 * // Main dashboard
 * <MealAutopilotDashboard
 *   settings={settings}
 *   pendingPlans={pendingPlans}
 *   stats={stats}
 *   onToggleAutopilot={handleToggle}
 *   onSettingsPress={handleSettings}
 *   onGenerateNow={handleGenerate}
 *   onPlanPress={handlePlanPress}
 *   onApprovePlan={handleApprove}
 *   onRejectPlan={handleReject}
 * />
 *
 * // Generated plan card
 * <GeneratedPlanCard
 *   plan={plan}
 *   onPress={handlePress}
 *   onApprove={handleApprove}
 *   onReject={handleReject}
 * />
 *
 * // Settings modal
 * <AutopilotSettingsModal
 *   visible={showSettings}
 *   onClose={() => setShowSettings(false)}
 *   settings={settings}
 *   onSave={handleSaveSettings}
 * />
 * ```
 */

export { MealAutopilotDashboard } from './MealAutopilotDashboard';
export { GeneratedPlanCard } from './GeneratedPlanCard';
export { AutopilotSettingsModal } from './AutopilotSettingsModal';
