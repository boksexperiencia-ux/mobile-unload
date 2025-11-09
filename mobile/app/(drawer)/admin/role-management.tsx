import React from 'react';
import { Box, Text } from 'native-base';
import RoleManagementScreen from '@/features/admin/screens/RoleManagementScreen';
import { useAppSelector } from '@/store';
import { selectUser } from '@/features/auth/store/authSlice';
import { router } from '@/utils/navigation';
import { useI18n } from '@/i18n/hooks';

/**
 * Role Management Route
 *
 * Expo Router route for the role management screen.
 * Includes access control to ensure only parents/guardians can access.
 */
export default function RoleManagementRoute() {
  const { t } = useI18n();
  const user = useAppSelector(selectUser);

  // Access control check
  const hasAccess =
    user && (user.role === 'PARENT' || user.role === 'GUARDIAN');

  // Redirect if no access
  React.useEffect(() => {
    if (user && !hasAccess) {
      // User is logged in but doesn't have permission
      router.replace('/profile');
    }
  }, [user, hasAccess]);

  // Show access denied message if no access
  if (!hasAccess) {
    return (
      <Box flex={1} alignItems="center" justifyContent="center" p={4}>
        <Text fontSize="lg" color="gray.600" textAlign="center">
          {t(
            'profile:roleManagement.accessDenied',
            'Access Denied. Only parents can manage roles.'
          )}
        </Text>
      </Box>
    );
  }

  // Render the actual screen
  return <RoleManagementScreen />;
}
