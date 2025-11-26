# Calendar Mental Load View Documentation

## Overview
The Calendar Mental Load View feature enhances the existing calendar functionality by visualizing and analyzing the mental burden associated with scheduled events and tasks. This feature helps users identify high-stress periods, balance their workload, and make informed decisions about task delegation and scheduling.

## Core Components

### 1. Mental Load Calculation Service
**File:** `services/mentalLoadCalculationService.ts`
- Calculates mental load metrics for individual events
- Aggregates daily and weekly load scores
- Considers factors: complexity, urgency, emotional weight, time required, decision count
- Integrates with invisible tasks from the mental load system

### 2. Heat Map Visualization
**File:** `components/MentalLoadHeatMap.tsx`
- Visual representation of load intensity across days
- Color-coded cells (green to red) based on load levels
- Supports month and week views
- Interactive date selection with load details

### 3. Load Legend Component
**File:** `components/MentalLoadLegend.tsx`
- Visual guide for understanding load intensity levels
- Shows current load score and intensity
- Provides contextual tips based on current load
- Supports compact and detailed views

### 4. Load Distribution Analytics
**File:** `components/LoadDistributionAnalytics.tsx`
- Weekly trend analysis with charts
- Category breakdown showing load distribution
- Peak time identification
- Family member load distribution
- AI-powered recommendations

### 5. Mental Load Filter
**File:** `components/MentalLoadFilter.tsx`
- Filter events by load intensity levels
- Set custom load thresholds
- Toggle between regular and heat map views
- Quick actions for common filter combinations

## Redux Integration

### Enhanced Calendar Slice
The calendar slice has been extended with:
- Load filter state management
- Daily and weekly metrics caching
- Heat map view toggle
- Memoized selectors for filtered events

### New Actions
- `setLoadFilters` - Configure load filtering options
- `toggleHeatMapView` - Switch between view modes
- `cacheDailyLoad` - Store calculated daily metrics
- `cacheWeeklyLoad` - Store calculated weekly metrics
- `setLoadIntensityFilter` - Filter by specific intensity levels

### New Selectors
- `selectFilteredEventsByLoad` - Get events filtered by load criteria
- `selectDailyLoadMetrics` - Get or calculate daily load metrics
- `selectWeeklyLoadMetrics` - Get or calculate weekly load metrics
- `selectEventsWithLoad` - Get events with mental load data attached

## Load Intensity Levels

### Low (0-25)
- Manageable load with plenty of capacity
- Green color indicator
- No intervention needed

### Moderate (26-50)
- Balanced load requiring attention
- Amber color indicator
- Consider batching similar tasks

### High (51-75)
- Elevated load requiring careful management
- Orange color indicator
- Delegation recommended

### Overwhelming (76-100)
- Critical load level
- Red color indicator
- Immediate action required

## Integration Points

### With Mental Load System
- Pulls invisible tasks for comprehensive load calculation
- Uses mental load categories for categorization
- Integrates with delegation recommendations

### With Calendar Events
- Extends CalendarEvent type with mental load metrics
- Calculates load based on event type and properties
- Considers recurring events and attendee count

### With Delegation System
- Identifies delegatable tasks
- Links to delegation screen for high-load days
- Shows family member load distribution

## Usage Example

```typescript
import { CalendarMentalLoadScreen } from '@/features/calendar/screens/CalendarMentalLoadScreen';

// In navigation
<Stack.Screen
  name="calendar/mental-load"
  component={CalendarMentalLoadScreen}
/>

// Using components individually
import { MentalLoadHeatMap } from '@/features/calendar/components/MentalLoadHeatMap';
import { MentalLoadLegend } from '@/features/calendar/components/MentalLoadLegend';

// In a component
<MentalLoadHeatMap
  viewMode="month"
  onDatePress={handleDateSelection}
/>

<MentalLoadLegend
  currentScore={75}
  currentIntensity="high"
  showDetails
/>
```

## Testing

### Unit Tests
- `__tests__/mentalLoadCalculation.test.ts` - Service logic tests
- `__tests__/calendarSliceMentalLoad.test.ts` - Redux integration tests

### Test Coverage
- Mental load calculation algorithms
- Redux state management
- Selector memoization
- Filter logic
- Cache behavior

## Performance Optimizations

1. **Memoization**: All selectors use createSelector for optimal re-renders
2. **Caching**: Daily and weekly metrics are cached in Redux
3. **Lazy Calculation**: Metrics calculated only when needed
4. **Optimized Rendering**: Heat map uses React.memo and optimized date ranges

## i18n Support

Complete translations available in:
- English (`en/calendar.json`)
- Spanish (`es/calendar.json`)
- French (`fr/calendar.json`)

Key translation namespaces:
- `calendar.mentalLoad.*` - Mental load specific strings
- `analytics.*` - Analytics and metrics strings
- `common.*` - Shared UI strings

## Future Enhancements

1. **Predictive Analysis**: Use historical data to predict future high-load periods
2. **Smart Scheduling**: AI suggestions for optimal event scheduling
3. **Automated Alerts**: Proactive notifications for upcoming high-load periods
4. **Integration with Wearables**: Pull stress data from fitness trackers
5. **Collaborative Load Balancing**: Family-wide load optimization algorithms