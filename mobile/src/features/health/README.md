# Health Feature Documentation

## Overview

The Health feature in NestQuest provides comprehensive medication tracking and health management capabilities for families. It includes enhanced medication reminders, smart timing algorithms, family member profiles, adherence tracking, and refill management.

## Key Features

### 1. Enhanced Medication Tracking
- **Medication Profiles**: Detailed medication information including form, strength, manufacturer, and pharmacy details
- **Smart Reminder Timing**: Intelligent scheduling that considers sleep patterns, meal times, and work schedules
- **Recurring Templates**: Pre-configured schedules (twice daily, with meals, etc.)
- **Family Member Profiles**: Individual medication profiles for each family member with age-appropriate dosing

### 2. Adherence Tracking
- **Real-time Adherence Scores**: Daily, weekly, and monthly adherence percentages
- **Streak Tracking**: Current and longest streak monitoring
- **Pattern Detection**: Identifies adherence patterns (weekend skips, consistent missed times)
- **Recommendations**: Smart suggestions based on adherence patterns

### 3. Refill Management
- **Automatic Refill Calculation**: Based on pill count and consumption rate
- **Pharmacy Integration**: Store pharmacy contact information
- **Low Supply Alerts**: Configurable alerts before running out
- **Refill History**: Track all refill events

### 4. Medication Dashboard Widget
- **At-a-Glance View**: Today's medications organized by time of day
- **Family Summary**: Overview of all family members' medication status
- **Quick Actions**: Mark as taken, skip, or snooze directly from the dashboard
- **Adherence Stats**: Visual representation of adherence metrics

### 5. Medication History
- **Comprehensive Logging**: All medication events (started, stopped, dose changes)
- **Filtering Options**: Filter by time period and action type
- **Export Capability**: Export history to CSV for healthcare providers
- **Detailed Records**: Including who recorded the action and when

## Component Structure

```
health/
├── components/
│   ├── Dashboard/
│   │   └── EnhancedMedicationWidget.tsx  # Main dashboard widget
│   ├── MedicationHistoryView.tsx         # History viewing component
│   └── FamilyMedicationProfiles.tsx      # Family member profiles UI
├── services/
│   ├── medicationService.ts              # Enhanced medication service
│   └── smartReminderService.ts           # Smart timing algorithms
├── store/
│   └── healthSlice.ts                    # Redux state management
└── types/
    └── health.ts                          # TypeScript type definitions
```

## Usage Examples

### Creating a Medication with Smart Timing

```typescript
import { enhancedMedicationService } from '@/features/health/services/medicationService';

const medication = {
  id: 'med_123',
  familyMemberId: 'member_456',
  name: 'Lisinopril',
  dosage: '10mg',
  frequency: {
    type: 'twice_daily',
    times: ['08:00', '20:00'],
    smartTiming: {
      enabled: true,
      wakeUpTime: '07:00',
      bedTime: '22:00',
      mealTimes: {
        breakfast: '07:30',
        lunch: '12:30',
        dinner: '18:30'
      },
      avoidNotificationFatigue: true,
      minimumIntervalMinutes: 240
    }
  },
  startDate: new Date(),
  instructions: 'Take with food',
  prescribedBy: 'Dr. Smith',
  medicationProfile: {
    medicationType: 'prescription',
    strength: '10',
    unit: 'mg',
    form: 'tablet',
    foodRequirements: 'with_food',
    pharmacy: {
      name: 'CVS Pharmacy',
      phone: '555-0123'
    }
  },
  refillReminder: {
    enabled: true,
    pillCount: 30,
    pillsRemaining: 30,
    daysBeforeReminder: 7,
    autoCalculate: true
  },
  isActive: true
};

await enhancedMedicationService.createMedication(medication, true);
```

### Recording Medication Taken

```typescript
import { recordMedicationTaken } from '@/features/health/store/healthSlice';

dispatch(recordMedicationTaken({
  medicationId: 'med_123',
  reminderId: 'reminder_456',
  takenTime: new Date(),
  confirmedBy: 'parent_user_id',
  method: 'manual',
  notes: 'Taken after breakfast'
}));
```

### Using the Medication Dashboard Widget

```tsx
import { EnhancedMedicationWidget } from '@/features/health/components/Dashboard/EnhancedMedicationWidget';

<EnhancedMedicationWidget
  familyId="family_123"
  onViewAll={() => navigation.navigate('AllMedications')}
  compact={false}
/>
```

### Managing Family Profiles

```tsx
import { FamilyMedicationProfiles } from '@/features/health/components/FamilyMedicationProfiles';

<FamilyMedicationProfiles
  familyId="family_123"
  onSelectMember={(memberId) => {
    // Handle member selection
    console.log('Selected member:', memberId);
  }}
/>
```

## Smart Reminder Timing Algorithm

The smart reminder timing system considers multiple factors:

1. **Sleep Schedule**: Adjusts reminders to avoid sleep hours
2. **Meal Requirements**: Aligns medication with meal times if required
3. **Work Schedule**: Considers work hours and suggests break times
4. **Notification Fatigue**: Spaces out reminders to avoid clustering
5. **Time Zone**: Adjusts for travel and time zone changes

### Algorithm Flow

```mermaid
graph TD
    A[Base Schedule] --> B{Smart Timing Enabled?}
    B -->|Yes| C[Apply Sleep Constraints]
    B -->|No| Z[Use Default Times]
    C --> D[Check Meal Requirements]
    D --> E[Apply Work Schedule]
    E --> F[Avoid Clustering]
    F --> G[Generate Final Schedule]
    G --> H[Schedule Notifications]
```

## Notification System Integration

The medication feature integrates with the notification service to:

- Schedule recurring medication reminders
- Send refill alerts
- Provide snooze functionality
- Support notification actions (Take, Skip, Snooze)

### Notification Categories

- **Medication Reminders**: Time-based medication alerts
- **Refill Alerts**: Low supply warnings
- **Adherence Notifications**: Streak achievements and pattern alerts
- **Caregiver Notifications**: Alerts for family caregivers

## Data Storage

The feature uses AsyncStorage for offline-first functionality:

- **Medications**: Stored locally with sync to cloud
- **Medication History**: Complete audit trail
- **Taken/Missed Doses**: Tracked for adherence
- **Family Profiles**: Cached locally
- **Smart Preferences**: User timing preferences

## Testing

### Unit Tests
```bash
npm test -- health
```

### Integration Tests
Test the complete medication flow including notifications:

```typescript
describe('Medication Reminder Flow', () => {
  it('should create medication and schedule reminders', async () => {
    // Test implementation
  });

  it('should calculate adherence correctly', async () => {
    // Test implementation
  });

  it('should detect adherence patterns', async () => {
    // Test implementation
  });
});
```

## Security Considerations

- **PHI Protection**: All health data is encrypted at rest
- **Access Control**: Family members can only access their assigned medications
- **Audit Trail**: Complete history of all medication actions
- **Notification Privacy**: Medication names can be hidden in notifications

## Future Enhancements

1. **Medication Interactions**: Check for drug interactions
2. **Photo Recognition**: Identify pills by photo
3. **Healthcare Provider Portal**: Share data with doctors
4. **Insurance Integration**: Track insurance coverage
5. **Wearable Integration**: Sync with health devices
6. **AI Predictions**: Predict adherence issues before they occur

## Troubleshooting

### Common Issues

1. **Notifications Not Appearing**
   - Check notification permissions
   - Verify quiet hours settings
   - Ensure notifications are enabled for health category

2. **Adherence Not Calculating**
   - Ensure doses are being recorded
   - Check that medication is marked as active
   - Verify reminder times are set

3. **Smart Timing Conflicts**
   - Review sleep and work schedules
   - Adjust minimum interval settings
   - Check for overlapping medication schedules

## API Reference

### Services

#### EnhancedMedicationService
- `createMedication(medication, smartTimingEnabled)`
- `recordMedicationTaken(request)`
- `recordMissedDose(request)`
- `getMedicationDashboard(familyId)`
- `getMedicationHistory(medicationId, familyMemberId)`
- `exportMedicationHistory(familyMemberId, startDate, endDate)`

#### SmartReminderService
- `calculateOptimalTimes(medication, preferences, existingMedications)`
- `detectConflicts(proposedTimes, existingMedications, preferences)`
- `generateScheduleRecommendations(medicationType, foodRequirement, preferences)`
- `calculateNextDoseTime(medication, currentTime)`

### Redux Actions

- `fetchMedicationDashboard(familyId)`
- `recordMedicationTaken(request)`
- `recordMissedDose(request)`
- `fetchFamilyMedicationProfiles(familyId)`
- `saveFamilyMemberProfile(profile)`
- `fetchMedicationHistory({ medicationId, familyMemberId })`
- `exportMedicationHistory({ familyMemberId, startDate, endDate })`
- `createEnhancedMedication({ medication, smartTimingEnabled })`

## Support

For issues or questions about the health feature, please refer to:
- Technical documentation: `/docs/health-feature.md`
- API documentation: `/docs/api/health.md`
- User guide: In-app help section