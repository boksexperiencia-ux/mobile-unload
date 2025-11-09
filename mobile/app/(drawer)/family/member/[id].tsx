import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import FamilyMemberProfileScreen from '@/features/family/screens/FamilyMemberProfileScreen';

/**
 * Family Member Profile Route
 * 
 * This route displays a family member's profile with privacy-aware content.
 * It shows the member's avatar, name, role, bio, and optionally their stats,
 * achievements, and activity feed based on privacy settings.
 * 
 * Route: /family/member/[id]
 * Params:
 *   - id: The family member's user ID
 * 
 * Requirements: 9.1, 9.2, 9.3, 9.4, 9.5
 */
export default function FamilyMemberProfileRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  if (!id) {
    // This shouldn't happen with proper routing, but handle it gracefully
    return null;
  }

  return <FamilyMemberProfileScreen memberId={id} />;
}
