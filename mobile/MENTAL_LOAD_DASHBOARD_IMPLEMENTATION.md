# Mental Load Dashboard - Implementation Guide

## Quick Start

### 1. Install Dependencies
```bash
cd mobile
npm install react-native-svg date-fns
```

### 2. Test the New Dashboard
The new dashboard is available at:
```
mobile/app/(drawer)/(tabs)/dashboard-v2.tsx
```

To view it in the app:
1. Start the development server: `npm start`
2. Navigate to the dashboard tab
3. Or temporarily rename `dashboard-v2.tsx` to `dashboard.tsx` (backing up the original)

### 3. Component Structure
```
src/features/dashboard/
├── components/
│   ├── MentalLoadDashboard.tsx    # Main container
│   ├── TodayOverview.tsx          # Today's critical info
│   ├── MentalLoadTracker.tsx      # Relief metrics
│   ├── QuickCaptureBar.tsx        # Quick input modal
│   ├── TimeOfDayGreeting.tsx      # Personalized greeting
│   ├── UpcomingCritical.tsx       # Next 7 days
│   └── FamilyStatusBar.tsx        # Family status
├── store/
│   └── dashboardSlice.ts          # Redux state (needs creation)
├── hooks/
│   └── useDashboardData.ts        # Data hooks (needs creation)
└── types/
    └── dashboard.ts                # TypeScript types (needs creation)
```

## Integration Steps

### Step 1: Redux Store Setup

Create the dashboard slice:

```typescript
// src/features/dashboard/store/dashboardSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface DashboardState {
  todayData: {
    dinner: {
      planned: string;
      prepTime: string;
      ingredientsReady: boolean;
    };
    criticalTasks: Array<{
      id: string;
      task: string;
      time?: string;
      deadline?: string;
      assigned: string;
    }>;
    appointments: Array<{
      id: string;
      title: string;
      time: string;
      location: string;
    }>;
  };
  mentalLoadMetrics: {
    thisWeek: {
      automatedReminders: number;
      familyCompletedTasks: number;
      hoursReclaimed: number;
      nothingForgottenDays: number;
    };
  };
  familyStatus: {
    members: Array<{
      id: string;
      name: string;
      status: 'active' | 'school' | 'home' | 'away';
      tasksToday?: number;
      tasksCompleted?: number;
    }>;
  };
}

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {} as DashboardState,
  reducers: {
    updateTodayData: (state, action) => {
      state.todayData = action.payload;
    },
    updateMetrics: (state, action) => {
      state.mentalLoadMetrics = action.payload;
    },
  },
});

export default dashboardSlice.reducer;
```

### Step 2: Connect to Existing Data Sources

Map existing Redux slices to dashboard needs:

```typescript
// src/features/dashboard/hooks/useDashboardData.ts
import { useAppSelector } from '@/store/hooks';

export const useDashboardData = () => {
  // Pull from existing slices
  const meals = useAppSelector(state => state.meals);
  const tasks = useAppSelector(state => state.missions);
  const calendar = useAppSelector(state => state.calendar);
  const family = useAppSelector(state => state.family);

  // Transform for dashboard
  return {
    todaysDinner: meals.mealPlans?.find(m => isToday(m.date)),
    criticalTasks: tasks.missions?.filter(t => t.priority === 'high'),
    familyMembers: family.members,
    // ... etc
  };
};
```

### Step 3: Voice & Photo Capture Integration

For voice capture, integrate with Expo Speech:

```bash
npx expo install expo-speech
```

```typescript
// src/features/dashboard/hooks/useVoiceCapture.ts
import * as Speech from 'expo-speech';

export const useVoiceCapture = () => {
  const startListening = async () => {
    // Implementation for speech-to-text
  };

  const processVoiceCommand = (text: string) => {
    // Parse natural language commands
    if (text.includes('grocery')) {
      // Add to grocery list
    } else if (text.includes('remind')) {
      // Create reminder
    }
  };

  return { startListening, processVoiceCommand };
};
```

### Step 4: Mental Load Metrics Calculation

Create service for calculating metrics:

```typescript
// src/features/dashboard/services/mentalLoadCalculator.ts

export const calculateWeeklyMetrics = (data: any) => {
  const metrics = {
    automatedReminders: 0,
    familyCompletedTasks: 0,
    hoursReclaimed: 0,
    nothingForgottenDays: 0,
  };

  // Calculate from actual data
  // Each automated reminder = 2 minutes saved
  metrics.hoursReclaimed =
    (metrics.automatedReminders * 2 +
     metrics.familyCompletedTasks * 15) / 60;

  return metrics;
};
```

### Step 5: Performance Optimizations

```typescript
// Memoize expensive calculations
import { useMemo } from 'react';

const MentalLoadDashboard = () => {
  const dashboardData = useDashboardData();

  const todaysPriorities = useMemo(() => {
    return calculatePriorities(dashboardData);
  }, [dashboardData.tasks, dashboardData.appointments]);

  // Lazy load heavy components
  const MentalLoadTracker = lazy(() =>
    import('./MentalLoadTracker')
  );
};
```

## Testing Checklist

### Functional Tests
- [ ] Dashboard loads in <100ms
- [ ] Pull-to-refresh works
- [ ] Quick capture FAB opens modal
- [ ] Voice capture activates (when implemented)
- [ ] Navigation to detail screens works
- [ ] Time-based greeting changes correctly
- [ ] Offline mode works

### Visual Tests
- [ ] Responsive on different screen sizes
- [ ] Dark mode compatible
- [ ] Accessibility: Screen reader compatible
- [ ] Touch targets ≥44px
- [ ] Text remains readable when scaled

### User Flow Tests
- [ ] Morning check takes <30 seconds
- [ ] Can add grocery item in ≤2 taps
- [ ] Can check dinner in 1 tap
- [ ] Can capture by voice
- [ ] Family status updates real-time

## Migration Plan

### Phase 1: Parallel Deployment (Week 1)
1. Deploy as `dashboard-v2` alongside existing dashboard
2. Add feature flag to toggle between versions
3. Gather feedback from beta users

### Phase 2: Gradual Rollout (Week 2-3)
1. Enable for 10% of users
2. Monitor metrics and feedback
3. Fix issues and optimize
4. Increase to 50%, then 100%

### Phase 3: Cleanup (Week 4)
1. Remove old dashboard code
2. Clean up unused components
3. Update documentation

## Performance Monitoring

Add analytics to track:

```typescript
// Track mental load reduction
analytics.track('mental_load_reduced', {
  hoursReclaimed: metrics.hoursReclaimed,
  automatedTasks: metrics.automatedReminders,
  familyContribution: metrics.familyCompletedTasks,
});

// Track feature usage
analytics.track('quick_capture_used', {
  method: 'voice' | 'text' | 'photo',
  category: 'grocery' | 'task' | 'reminder',
  timeToComplete: duration,
});
```

## Troubleshooting

### Common Issues

**Dashboard not updating:**
- Check Redux store connection
- Verify data subscriptions
- Check network connectivity

**Performance issues:**
- Reduce re-renders with React.memo
- Implement virtual scrolling for long lists
- Optimize images and assets

**Voice capture not working:**
- Check microphone permissions
- Verify speech API configuration
- Test on physical device (not simulator)

## Next Steps

### Immediate (This Sprint)
1. Connect to real data sources
2. Implement voice capture
3. Add pull-to-refresh
4. Connect navigation

### Short Term (Next Sprint)
1. Photo capture with OCR
2. Smart categorization
3. Notification integration
4. Family member updates

### Long Term (Future Sprints)
1. ML-based predictions
2. Advanced metrics
3. Customization options
4. Widget support

## Resources

- [Design Specification](/MENTAL_LOAD_DASHBOARD_DESIGN.md)
- [Figma Mockups](#) (Add link when created)
- [User Research](#) (Add findings)
- [Analytics Dashboard](#) (Add monitoring link)

## Support

For questions or issues:
1. Check this documentation
2. Review the design specification
3. Contact the UX team for clarification
4. File issues in the project tracker

Remember: Every decision should reduce cognitive load, not add to it.