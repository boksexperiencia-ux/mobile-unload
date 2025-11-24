import React from 'react';
import { MentalLoadDashboard } from '@/features/dashboard/components/MentalLoadDashboard';
import { router } from '@/utils/navigation';

/**
 * Mental Load Reduction Dashboard
 *
 * This is the new dashboard designed specifically to reduce
 * cognitive load for mothers managing households.
 *
 * To make this the default dashboard:
 * 1. Rename dashboard.tsx to dashboard-old.tsx
 * 2. Rename this file to dashboard.tsx
 * 3. Update navigation references if needed
 */
export default function MentalLoadDashboardScreen() {
  const handleNavigate = (screen: string, params?: any) => {
    // Map screen names to actual routes
    const routeMap: Record<string, string> = {
      '/calendar': '/(drawer)/calendar',
      '/meal-planner': '/(drawer)/meal-planner',
      '/tasks': '/(drawer)/tasks',
      '/family-member': '/(drawer)/family',
      '/notifications': '/(drawer)/notifications',
      '/create-event': '/(drawer)/create-event',
      '/analytics/mental-load': '/(drawer)/analytics',
      '/deadline': '/(drawer)/reminders',
      '/appointment': '/(drawer)/calendar',
      '/supply': '/(drawer)/grocery-list',
      '/renewal': '/(drawer)/renewals',
    };

    const route = routeMap[screen] || screen;

    if (params) {
      router.push({ pathname: route as any, params });
    } else {
      router.push(route as any);
    }
  };

  return <MentalLoadDashboard onNavigate={handleNavigate} />;
}