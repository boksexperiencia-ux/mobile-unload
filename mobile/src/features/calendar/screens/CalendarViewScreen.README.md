# CalendarViewScreen

## Overview

`CalendarViewScreen` is a production-ready, feature-rich calendar interface for the NestQuest mobile app. It provides a comprehensive calendar experience with multiple view modes, event filtering, statistics, and premium UI/UX design.

## Location

```
mobile/src/features/calendar/screens/CalendarViewScreen.tsx
```

## Features

### Core Functionality

1. **Multiple View Modes**
   - Month View: Traditional calendar grid with event indicators
   - Week View: Hourly schedule for the week with event blocks
   - Day View: Detailed daily schedule with all-day and timed events
   - Smooth animated transitions between views

2. **Event Management**
   - View events in calendar
   - Create new events (FAB button)
   - Navigate to event details
   - Event filtering by category and family members

3. **Calendar Navigation**
   - Swipe gestures to navigate between periods
   - Quick "Today" button to jump to current date
   - Date picker integration
   - Selected date highlighting

4. **Filtering & Search**
   - Filter by event category
   - Filter by family members
   - Active filter count badge
   - Clear all filters option

5. **Statistics Dashboard**
   - Events today count
   - Events this week count
   - Events this month count
   - Total upcoming events
   - Collapsible stats panel

6. **Quick Actions**
   - Today button (navigate to current date)
   - Create event FAB
   - Export calendar
   - Filter toggle
   - Stats toggle

### UI/UX Features

1. **Premium Design**
   - Gradient background (purple to pink gradient)
   - Glass morphism effects on header
   - Smooth animations (react-native-reanimated)
   - NativeBase component integration
   - Dark mode support

2. **Accessibility (WCAG 2.1 AA)**
   - All interactive elements have accessibility roles
   - Descriptive accessibility labels
   - Accessibility hints for complex actions
   - Screen reader support
   - Sufficient color contrast (4.5:1 minimum)
   - Touch targets (minimum 44x44 points)
   - Keyboard navigation support

3. **Internationalization**
   - Complete i18n support
   - Fallback strings for all text
   - Date/time formatting per locale
   - RTL language support ready
   - Translation namespaces: `calendar`, `common`

4. **Responsive Design**
   - Adapts to different screen sizes
   - Platform-specific behaviors (iOS/Android)
   - Keyboard avoiding view
   - Safe area handling
   - Optimized for tablets and phones

### Technical Features

1. **State Management**
   - Redux Toolkit integration
   - Optimized re-renders with useMemo
   - Derived state calculations
   - Efficient event filtering

2. **Performance**
   - Memoized calculations
   - Optimized re-renders
   - Lazy loading of views
   - Efficient event filtering
   - React.memo for child components

3. **Offline Support**
   - Redux Persist integration
   - Offline-first architecture
   - Local state backup
   - Sync status indicators

4. **Error Handling**
   - Loading states
   - Error boundaries
   - User-friendly error messages
   - Toast notifications
   - Graceful degradation

## Component API

### Props

The component doesn't accept props as it's a screen component that reads from Redux.

### Redux State

```typescript
interface CalendarState {
  events: CalendarEvent[];
  viewMode: 'month' | 'week' | 'day';
  selectedDate: string; // ISO date string
  loading: boolean;
  error: string | null;
}
```

### Redux Actions

- `setViewMode(mode: CalendarViewMode)` - Change calendar view
- `setSelectedDate(date: string)` - Update selected date

## Usage

### Basic Usage

```typescript
import { CalendarViewScreen } from '@/features/calendar/screens';

// In Expo Router
export default CalendarViewScreen;
```

### Integration with Expo Router

```typescript
// app/(drawer)/calendar-view.tsx
import CalendarViewScreen from '@/features/calendar/screens/CalendarViewScreen';

export default CalendarViewScreen;
```

### Navigation

```typescript
import { router } from '@/utils/navigation';

// Navigate to calendar view
router.push('/calendar-view');

// Navigate from within the app
navigation.navigate('/calendar-view');
```

## Dependencies

### Required Packages

- `react-native`: ^0.81.5
- `expo`: ~54.0.21
- `native-base`: Latest
- `expo-linear-gradient`: Latest
- `react-native-reanimated`: Latest
- `@expo/vector-icons`: Latest
- `react-native-safe-area-context`: Latest

### Internal Dependencies

- `@/i18n/hooks` - Internationalization
- `@/utils/navigation` - Navigation utilities
- `@/store` - Redux store
- `../store/calendarSlice` - Calendar Redux slice
- `../components/CalendarView/*` - Calendar view components
- `../components/EventFilters` - Event filtering component
- `../types/calendar` - TypeScript types

## Calendar Views

### Month View

Displays a traditional monthly calendar grid with:
- 7-column layout (Sun-Sat)
- Event indicators (dots)
- Current day highlighting
- Selected date highlighting
- Swipe gestures for month navigation

### Week View

Shows hourly schedule for a week with:
- 7-day columns
- 24-hour time slots
- Event blocks positioned by time
- Swipe gestures for week navigation
- Scrollable time grid

### Day View

Detailed daily schedule with:
- All-day events section
- Hourly time slots (24 hours)
- Event blocks with details
- Current time indicator (for today)
- Swipe gestures for day navigation

## Event Types

```typescript
type EventType =
  | 'event'
  | 'task'
  | 'reminder'
  | 'birthday'
  | 'appointment'
  | 'meeting'
  | 'medical'
  | 'medication'
  | 'activity'
  | 'school'
  | 'family'
  | 'work'
  | 'other';
```

## Filtering

### Category Filters

Filter events by category:
- Work
- Personal
- Family
- Health
- Education
- Social
- Travel
- Other

### Family Member Filters

Filter events by attendees or creator:
- Show only events for specific family members
- Multiple selection supported
- Includes events where member is attendee or creator

### Filter UI

- Modal presentation
- Checkbox selection
- Active filter count badge
- Clear all option
- Apply/cancel actions

## Statistics

The stats panel shows:

1. **Events Today**: Count of events on current date
2. **Events This Week**: Count of events in next 7 days
3. **Events This Month**: Count of events in current month
4. **Upcoming Events**: Total count of future events

## Accessibility

### Screen Reader Support

All interactive elements include:
- `accessibilityRole` - Semantic role (button, radio, header, etc.)
- `accessibilityLabel` - Descriptive label
- `accessibilityHint` - Action hint
- `accessibilityState` - Current state (checked, selected, etc.)

### Keyboard Navigation

- All buttons are keyboard accessible
- Focus indicators visible
- Logical tab order
- Enter/Space to activate

### Color Contrast

- Primary text: 4.5:1 minimum
- Large text: 3:1 minimum
- Interactive elements: 3:1 minimum
- Focus indicators: 3:1 minimum

### Touch Targets

All touch targets meet minimum size:
- Buttons: 44x44 points minimum
- Interactive elements: 44x44 points minimum
- Sufficient spacing between targets

## Internationalization

### Supported Languages

- English (en)
- Spanish (es)
- French (fr)

### Translation Keys

#### View Labels

```typescript
t('calendar:title') // "Family Calendar"
t('calendar:views.month') // "Month"
t('calendar:views.week') // "Week"
t('calendar:views.day') // "Day"
t('calendar:views.today') // "Today"
```

#### Actions

```typescript
t('calendar:actions.create') // "Create Event"
t('calendar:actions.export') // "Export"
t('calendar:filters.filter') // "Filter"
```

#### Statistics

```typescript
t('calendar:stats.eventsToday') // "Today"
t('calendar:stats.eventsThisWeek') // "This Week"
t('calendar:stats.eventsThisMonth') // "This Month"
```

### Adding Translations

1. Add keys to translation files:
   - `mobile/src/i18n/locales/en/calendar.json`
   - `mobile/src/i18n/locales/es/calendar.json`
   - `mobile/src/i18n/locales/fr/calendar.json`

2. Use in component:
   ```typescript
   const { t } = useI18n();
   <Text>{t('calendar:key', 'Fallback text')}</Text>
   ```

## Styling

### Theme Colors

```typescript
// Light mode
bg: 'white'
text: 'gray.900'
border: 'gray.200'

// Dark mode
bg: 'gray.800'
text: 'white'
border: 'gray.700'

// Primary
primary: 'primary.500'
secondary: 'secondary.500'
tertiary: 'tertiary.500'
```

### Gradient Background

```typescript
colors={['#667eea', '#764ba2', '#f093fb']}
start={{ x: 0, y: 0 }}
end={{ x: 1, y: 1 }}
```

### Custom Styles

Use NativeBase's utility props:
```typescript
<Box
  bg="white"
  _dark={{ bg: 'gray.800' }}
  px={4}
  py={3}
  borderRadius="md"
>
  {/* Content */}
</Box>
```

## Performance Optimization

### Memoization

```typescript
// Memoize derived state
const filteredEvents = useMemo(() => {
  return events.filter(/* ... */);
}, [events, filters]);

// Memoize callbacks
const handleDateSelect = useCallback((date: Date) => {
  dispatch(setSelectedDate(date.toISOString()));
}, [dispatch]);
```

### Animations

- Use `react-native-reanimated` for smooth animations
- Hardware-accelerated transitions
- 60 FPS animations
- Gesture-based interactions

### Rendering

- Conditional rendering for stats panel
- Lazy loading of calendar views
- Efficient list rendering
- Avoid unnecessary re-renders

## Error Handling

### Loading State

```typescript
if (loading) {
  return <Spinner />;
}
```

### Error State

```typescript
if (error) {
  return (
    <ErrorDisplay
      message={error}
      onRetry={handleRetry}
    />
  );
}
```

### Toast Notifications

```typescript
toast.show({
  description: t('calendar:filters.applyFilters'),
  duration: 2000,
});
```

## Testing

### Unit Tests

Test the following:
- Event filtering logic
- Statistics calculations
- Date navigation
- View mode switching

### Integration Tests

Test the following:
- Redux state updates
- Navigation flows
- Filter application
- Event creation

### Accessibility Tests

Test the following:
- Screen reader labels
- Keyboard navigation
- Focus management
- Color contrast

### Example Test

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import { CalendarViewScreen } from './CalendarViewScreen';

describe('CalendarViewScreen', () => {
  it('renders calendar title', () => {
    const { getByText } = render(<CalendarViewScreen />);
    expect(getByText('Family Calendar')).toBeTruthy();
  });

  it('switches view mode on button press', () => {
    const { getByText } = render(<CalendarViewScreen />);
    fireEvent.press(getByText('Week'));
    // Assert view mode changed
  });

  it('opens filters modal', () => {
    const { getByLabelText } = render(<CalendarViewScreen />);
    fireEvent.press(getByLabelText('Filter events'));
    // Assert modal is visible
  });
});
```

## Common Issues & Solutions

### Issue: Events not showing

**Solution**: Check that:
1. Events are loaded in Redux state
2. Filters are not hiding events
3. Date range includes events
4. Event dates are valid ISO strings

### Issue: View mode not switching

**Solution**: Verify:
1. Redux action is dispatched
2. State is updated
3. Component re-renders
4. Animation completes

### Issue: Gestures not working

**Solution**: Ensure:
1. `react-native-gesture-handler` is installed
2. GestureHandlerRootView wraps app
3. Gesture detectors are configured
4. No conflicting scroll views

### Issue: Accessibility warnings

**Solution**: Add:
1. `accessibilityRole` to all interactive elements
2. `accessibilityLabel` with descriptive text
3. `accessibilityHint` for complex actions
4. `accessibilityState` for stateful elements

## Future Enhancements

### Planned Features

1. **Mini Calendar**
   - Compact month view overlay
   - Quick date selection
   - Event count indicators

2. **Search & Filter**
   - Search events by title
   - Advanced filters (date range, type)
   - Saved filter presets

3. **Event Templates**
   - Quick event creation
   - Recurring event templates
   - Category-specific templates

4. **Calendar Sharing**
   - Export to ICS format
   - Share via messaging apps
   - Public calendar links

5. **Integrations**
   - Google Calendar sync
   - Apple Calendar sync
   - Outlook integration
   - Import from external calendars

6. **Notifications**
   - Event reminders
   - Daily digest
   - Upcoming events alert
   - Conflict notifications

## Related Components

- `MonthView` - Monthly calendar grid view
- `WeekView` - Weekly schedule view
- `DayView` - Daily schedule view
- `CalendarGrid` - Calendar day grid component
- `EventFilters` - Event filtering UI
- `CreateEventScreen` - Event creation form
- `EventDetailScreen` - Event details view

## Related Files

- `mobile/src/features/calendar/store/calendarSlice.ts` - Redux slice
- `mobile/src/features/calendar/types/calendar.ts` - TypeScript types
- `mobile/src/i18n/locales/en/calendar.json` - English translations
- `mobile/app/(drawer)/calendar.tsx` - Route file

## Resources

- [React Native Calendar Libraries](https://github.com/wix/react-native-calendars)
- [Expo Calendar API](https://docs.expo.dev/versions/latest/sdk/calendar/)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- [NativeBase Documentation](https://docs.nativebase.io/)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

## Contributing

When modifying this screen:

1. Maintain accessibility features
2. Update i18n translations for all languages
3. Add tests for new functionality
4. Update this README
5. Follow TypeScript strict mode
6. Use NativeBase components
7. Preserve offline-first behavior

## License

This component is part of the NestQuest mobile application.

---

**Last Updated**: 2025-11-10
**Version**: 1.0.0
**Author**: Claude Code (Anthropic)
