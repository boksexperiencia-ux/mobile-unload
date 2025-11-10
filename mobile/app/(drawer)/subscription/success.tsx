/**
 * app/(drawer)/subscription/success.tsx
 *
 * Route wrapper for SuccessScreen
 * Path: /subscription/success
 *
 * This route is shown after successful subscription purchase.
 * URL params:
 * - plan: Name of the subscribed plan (e.g., "Family Pro")
 * - amount: Subscription amount (e.g., "19.99")
 * - orderId: Order ID (optional, will be generated if not provided)
 */

import SuccessScreen from '@/features/monetization/screens/SuccessScreen';

export default SuccessScreen;
