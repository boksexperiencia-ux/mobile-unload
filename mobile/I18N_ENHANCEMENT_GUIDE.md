# i18n Enhancement Guide for Converted Screens

**Purpose:** Step-by-step guide to add internationalization to the 23 converted medium-priority screens.

**Status:** Reference implementation patterns from GoogleCalendarIntegrationScreen and HelperLoginScreen

---

## Quick Reference

### Fully Enhanced Examples
1. **GoogleCalendarIntegrationScreen** - [View Source](src/features/sync/screens/GoogleCalendarIntegrationScreen.tsx)
2. **HelperLoginScreen** - [View Source](src/features/auth/screens/HelperLoginScreen.tsx)

### Available Translation Namespaces
- ✅ **sync** - 170+ keys (backup, export, integrations, conflicts)
- ✅ **health** - Health tracking, medication, records
- ✅ **missions** - Tasks, helpers, routines
- ✅ **chat** - Messages, channels
- ✅ **family** - Members, friends, pets
- ✅ **common** - Buttons, labels, errors
- ✅ **activities** - Complete (already done)

---

## Step-by-Step Enhancement Process

### Step 1: Import useI18n Hook

```typescript
// Add to imports
import { useI18n } from '@/i18n/hooks';

// Add inside component
export default function YourScreen() {
  const { t } = useI18n();
  // ...
}
```

### Step 2: Replace Hardcoded Strings

**Before:**
```typescript
<Heading>Backup & Export</Heading>
<Text>Save and export your data</Text>
<Button>Create Backup</Button>
```

**After:**
```typescript
<Heading>{t('sync:backup.title', 'Backup & Export')}</Heading>
<Text>{t('sync:backup.subtitle', 'Save and export your data')}</Text>
<Button>{t('sync:backup.createBackup', 'Create Backup')}</Button>
```

### Step 3: Handle Dynamic Content

**With Variables:**
```typescript
// Before
<Text>Last backup: {time}</Text>

// After
<Text>{t('sync:backup.lastBackup', 'Last backup: {{time}}', { time })}</Text>
```

**With Pluralization:**
```typescript
// Before
<Text>{count} items selected</Text>

// After
<Text>{t('sync:backup.itemsSelected', '{{count}} items selected', { count })}</Text>
```

### Step 4: Toast/Alert Messages

```typescript
// Before
toast.show({
  title: 'Success',
  description: 'Data exported successfully'
});

// After
toast.show({
  title: t('common:success.title', 'Success'),
  description: t('sync:backup.exportSuccess', 'Data exported successfully')
});
```

---

## Feature-Specific Patterns

### Sync Feature Screens (4 screens)

**Namespace:** `sync`
**Available Keys:** backup, export, import, integrations, conflicts, offline

**Example: BackupExportScreen**
```typescript
import { useI18n } from '@/i18n/hooks';

export default function BackupExportScreen() {
  const { t } = useI18n();

  return (
    <VStack space={6} p={4}>
      {/* Header */}
      <Heading>{t('sync:backup.title', 'Backup & Export')}</Heading>
      <Text>{t('sync:backup.subtitle', 'Save and export your data')}</Text>

      {/* Actions */}
      <Button onPress={handleBackup}>
        {t('sync:backup.createBackup', 'Create Backup')}
      </Button>
      <Button onPress={handleExport}>
        {t('sync:backup.exportData', 'Export Data')}
      </Button>

      {/* Status */}
      <Text>
        {t('sync:backup.lastBackup', 'Last backup: {{time}}', {
          time: lastBackupTime
        })}
      </Text>

      {/* Export Format */}
      <Heading size="sm">{t('sync:backup.export.format', 'Export Format')}</Heading>
      {/* JSON, CSV, Excel options with t() */}
    </VStack>
  );
}
```

**Key Translation Patterns:**
- Titles: `sync:backup.title`, `sync:export.title`, `sync:import.title`
- Actions: `sync:backup.createBackup`, `sync:backup.restoreBackup`
- Status: `sync:backup.lastBackup`, `sync:backup.neverBacked`
- Success: `sync:backup.backupSuccess`, `sync:backup.exportSuccess`
- Errors: `sync:backup.backupError`, `sync:errors.networkError`

---

### Health Feature Screens (3 screens)

**Namespace:** `health`
**Screens:** MedicineCabinetScreen, MemberHealthScreen, InsuranceScreen

**Example: MedicineCabinetScreen**
```typescript
import { useI18n } from '@/i18n/hooks';

export default function MedicineCabinetScreen() {
  const { t } = useI18n();

  return (
    <VStack space={6} p={4}>
      <Heading>{t('health:medicine.title', 'Medicine Cabinet')}</Heading>
      <Text>{t('health:medicine.subtitle', 'Track medications and supplies')}</Text>

      {/* Add Medicine */}
      <Button>{t('health:medicine.addMedicine', 'Add Medicine')}</Button>

      {/* Medicine List */}
      {medicines.map(med => (
        <Box key={med.id}>
          <Text>{med.name}</Text>
          <Text>
            {t('health:medicine.dosage', 'Dosage: {{dose}}', { dose: med.dosage })}
          </Text>
          <Text>
            {t('health:medicine.quantity', '{{count}} remaining', { count: med.quantity })}
          </Text>
        </Box>
      ))}
    </VStack>
  );
}
```

**Key Translation Patterns:**
- Titles: `health:medicine.title`, `health:insurance.title`
- Actions: `health:medicine.addMedicine`, `health:records.addRecord`
- Labels: `health:medicine.dosage`, `health:medicine.frequency`
- Status: `health:medicine.inStock`, `health:medicine.lowStock`

---

### Missions Feature Screens (4 screens)

**Namespace:** `missions`
**Screens:** CreateHelperTaskScreen, HelperDashboardScreen, TasksWithHelpersScreen, RoutinesScreen

**Example: RoutinesScreen**
```typescript
import { useI18n } from '@/i18n/hooks';

export default function RoutinesScreen() {
  const { t } = useI18n();

  return (
    <VStack space={6} p={4}>
      <Heading>{t('missions:routines.title', 'Routines')}</Heading>
      <Text>{t('missions:routines.subtitle', 'Manage daily routines')}</Text>

      {/* Create Routine */}
      <Button>{t('missions:routines.createRoutine', 'Create Routine')}</Button>

      {/* Routine List */}
      {routines.map(routine => (
        <Box key={routine.id}>
          <Heading size="sm">{routine.name}</Heading>
          <Text>
            {t('missions:routines.frequency', 'Frequency: {{freq}}', {
              freq: routine.frequency
            })}
          </Text>
          <Text>
            {t('missions:routines.tasks', '{{count}} tasks', {
              count: routine.tasks.length
            })}
          </Text>
        </Box>
      ))}
    </VStack>
  );
}
```

**Key Translation Patterns:**
- Titles: `missions:routines.title`, `missions:helpers.title`
- Actions: `missions:routines.createRoutine`, `missions:helpers.assignTask`
- Labels: `missions:routines.frequency`, `missions:helpers.availability`
- Status: `missions:status.pending`, `missions:status.completed`

---

### Chat Feature (1 screen)

**Namespace:** `chat`
**Screen:** ChannelDetailScreen

```typescript
import { useI18n } from '@/i18n/hooks';

export default function ChannelDetailScreen() {
  const { t } = useI18n();

  return (
    <VStack>
      <Heading>{t('chat:channel.details', 'Channel Details')}</Heading>
      <Text>{t('chat:channel.members', '{{count}} members', { count })}</Text>
      <Button>{t('chat:channel.addMembers', 'Add Members')}</Button>
      <Button>{t('chat:channel.leaveChannel', 'Leave Channel')}</Button>
    </VStack>
  );
}
```

---

### Family Feature (2 screens)

**Namespace:** `family`
**Screens:** ChildsFriendsScreen, PetCareScreen

```typescript
import { useI18n } from '@/i18n/hooks';

export default function PetCareScreen() {
  const { t } = useI18n();

  return (
    <VStack>
      <Heading>{t('family:pets.title', 'Pet Care')}</Heading>
      <Text>{t('family:pets.subtitle', 'Manage pet information and care')}</Text>
      <Button>{t('family:pets.addPet', 'Add Pet')}</Button>

      {pets.map(pet => (
        <Box key={pet.id}>
          <Heading size="sm">{pet.name}</Heading>
          <Text>{t('family:pets.type', 'Type: {{type}}', { type: pet.type })}</Text>
          <Text>{t('family:pets.age', 'Age: {{age}}', { age: pet.age })}</Text>
        </Box>
      ))}
    </VStack>
  );
}
```

---

### Gamification Feature (3 screens)

**Namespace:** `achievements` or `store`
**Screens:** AvatarStoreScreen, MilestoneCompletionScreen, WorldScreen

```typescript
import { useI18n } from '@/i18n/hooks';

export default function AvatarStoreScreen() {
  const { t } = useI18n();

  return (
    <VStack>
      <Heading>{t('store:avatars.title', 'Avatar Store')}</Heading>
      <Text>{t('store:avatars.balance', 'Your balance: {{coins}} coins', { coins })}</Text>

      {avatars.map(avatar => (
        <Box key={avatar.id}>
          <Text>{avatar.name}</Text>
          <Text>{t('store:avatars.price', '{{price}} coins', { price: avatar.price })}</Text>
          <Button>
            {avatar.owned
              ? t('store:avatars.equipped', 'Equipped')
              : t('store:avatars.purchase', 'Purchase')
            }
          </Button>
        </Box>
      ))}
    </VStack>
  );
}
```

---

## Common Patterns

### Error Messages
```typescript
// Always use common:errors or feature-specific errors
toast.show({
  title: t('common:errors.error', 'Error'),
  description: t('sync:errors.networkError', 'Network error. Please check your connection.'),
  status: 'error'
});
```

### Success Messages
```typescript
toast.show({
  title: t('common:success.title', 'Success'),
  description: t('sync:backup.exportSuccess', 'Data exported successfully'),
  status: 'success'
});
```

### Buttons
```typescript
// Common buttons
<Button>{t('common:buttons.save', 'Save')}</Button>
<Button>{t('common:buttons.cancel', 'Cancel')}</Button>
<Button>{t('common:buttons.delete', 'Delete')}</Button>
<Button>{t('common:buttons.edit', 'Edit')}</Button>

// Feature-specific actions
<Button>{t('sync:actions.syncNow', 'Sync Now')}</Button>
<Button>{t('health:actions.addRecord', 'Add Record')}</Button>
```

### Form Labels
```typescript
<FormControl>
  <FormControl.Label>{t('common:form.name', 'Name')}</FormControl.Label>
  <Input placeholder={t('common:form.enterName', 'Enter name')} />
</FormControl>

<FormControl>
  <FormControl.Label>{t('common:form.description', 'Description')}</FormControl.Label>
  <Input placeholder={t('common:form.enterDescription', 'Enter description')} />
</FormControl>
```

### Status Text
```typescript
// Use feature-specific status keys
<Text color={status === 'active' ? 'green.500' : 'gray.500'}>
  {t(`sync:status.${status}`, status)}
</Text>

<Badge colorScheme={getStatusColor(status)}>
  {t(`missions:status.${status}`, status)}
</Badge>
```

---

## Verification Checklist

After adding i18n to a screen, verify:

- [ ] All user-facing text uses `t()` function
- [ ] No hardcoded strings in JSX (except technical/code values)
- [ ] Toast messages are translated
- [ ] Button labels are translated
- [ ] Form labels and placeholders are translated
- [ ] Error messages are translated
- [ ] Dynamic content uses interpolation: `{{variable}}`
- [ ] Plural forms work correctly (if applicable)
- [ ] All translations have fallback strings
- [ ] Proper namespace is used (sync, health, missions, etc.)

---

## Testing i18n

### Manual Testing
```typescript
// 1. Test with English
const { changeLanguage } = useI18n();
changeLanguage('en');

// 2. Test with Spanish
changeLanguage('es');

// 3. Test with French
changeLanguage('fr');

// 4. Verify all text changes
// 5. Check for layout issues with longer French text
```

### ESLint Validation
```bash
# Run lint to catch hardcoded strings
npm run lint

# Look for i18next/no-literal-string warnings
```

---

## Common Mistakes to Avoid

### ❌ DON'T: Hardcode strings
```typescript
<Heading>Medicine Cabinet</Heading>
<Button>Save Changes</Button>
```

### ✅ DO: Use translation keys
```typescript
<Heading>{t('health:medicine.title', 'Medicine Cabinet')}</Heading>
<Button>{t('common:buttons.saveChanges', 'Save Changes')}</Button>
```

### ❌ DON'T: Concatenate strings
```typescript
<Text>{count} {count === 1 ? 'item' : 'items'} selected</Text>
```

### ✅ DO: Use pluralization
```typescript
<Text>{t('common:itemsSelected', '{{count}} items selected', { count })}</Text>
// In translation file:
// "itemsSelected": "{{count}} items selected"
// "itemsSelected_one": "1 item selected"
```

### ❌ DON'T: Inline conditionals for text
```typescript
<Text>{isComplete ? 'Completed' : 'In Progress'}</Text>
```

### ✅ DO: Use separate translation keys
```typescript
<Text>{t(isComplete ? 'missions:status.completed' : 'missions:status.inProgress')}</Text>
```

---

## Quick Reference: Translation Key Patterns

### Sync Feature
- `sync:backup.{action|status|message}`
- `sync:export.{action|format|option}`
- `sync:import.{action|status}`
- `sync:integrations.{service}.{action|status}`
- `sync:offline.{status|action}`

### Health Feature
- `health:medicine.{action|label|status}`
- `health:records.{action|type}`
- `health:insurance.{field|action}`

### Missions Feature
- `missions:routines.{action|label}`
- `missions:helpers.{action|status}`
- `missions:tasks.{action|status}`

### Chat Feature
- `chat:channel.{action|label}`
- `chat:messages.{action|status}`

### Family Feature
- `family:pets.{action|label|field}`
- `family:friends.{action|label}`

### Common
- `common:buttons.{action}`
- `common:form.{label|placeholder}`
- `common:errors.{type}`
- `common:success.{type}`

---

## Example: Complete Screen Enhancement

**Before (No i18n):**
```typescript
export default function BackupExportScreen() {
  return (
    <VStack space={6} p={4}>
      <Heading>Backup & Export</Heading>
      <Text>Save and export your data</Text>

      <Button onPress={handleBackup}>Create Backup</Button>
      <Button onPress={handleExport}>Export Data</Button>

      <Text>Last backup: Just now</Text>

      <Heading size="sm">Export Format</Heading>
      <Button>JSON</Button>
      <Button>CSV</Button>
      <Button>Excel</Button>
    </VStack>
  );
}
```

**After (Full i18n):**
```typescript
import { useI18n } from '@/i18n/hooks';

export default function BackupExportScreen() {
  const { t } = useI18n();

  return (
    <VStack space={6} p={4}>
      <Heading>{t('sync:backup.title', 'Backup & Export')}</Heading>
      <Text>{t('sync:backup.subtitle', 'Save and export your data')}</Text>

      <Button onPress={handleBackup}>
        {t('sync:backup.createBackup', 'Create Backup')}
      </Button>
      <Button onPress={handleExport}>
        {t('sync:backup.exportData', 'Export Data')}
      </Button>

      <Text>
        {t('sync:backup.lastBackup', 'Last backup: {{time}}', {
          time: t('sync:backup.justNow', 'Just now')
        })}
      </Text>

      <Heading size="sm">{t('sync:backup.export.format', 'Export Format')}</Heading>
      <Button>{t('sync:backup.export.json', 'JSON')}</Button>
      <Button>{t('sync:backup.export.csv', 'CSV')}</Button>
      <Button>{t('sync:backup.export.xlsx', 'Excel')}</Button>
    </VStack>
  );
}
```

---

## Next Steps

1. **Start with sync screens** - Use this guide to enhance:
   - BackupExportScreen
   - ImportExportScreen
   - OfflineSyncScreen
   - AuthCallbackScreen

2. **Move to health screens** - Apply patterns to:
   - MedicineCabinetScreen
   - MemberHealthScreen
   - InsuranceScreen

3. **Continue with missions** - Enhance:
   - CreateHelperTaskScreen
   - HelperDashboardScreen
   - TasksWithHelpersScreen
   - RoutinesScreen

4. **Finish with remaining** - Complete:
   - ChannelDetailScreen
   - InboxScreen
   - ChildsFriendsScreen
   - PetCareScreen
   - AvatarStoreScreen
   - MilestoneCompletionScreen
   - WorldScreen

---

## Resources

- **Example Screens:**
  - [GoogleCalendarIntegrationScreen.tsx](src/features/sync/screens/GoogleCalendarIntegrationScreen.tsx)
  - [HelperLoginScreen.tsx](src/features/auth/screens/HelperLoginScreen.tsx)

- **Translation Files:**
  - `src/i18n/locales/en/*.json`
  - `src/i18n/locales/es/*.json`
  - `src/i18n/locales/fr/*.json`

- **Documentation:**
  - [I18N_IMPLEMENTATION_PLAN.md](I18N_IMPLEMENTATION_PLAN.md)
  - [I18N_TESTING_CHECKLIST.md](I18N_TESTING_CHECKLIST.md)
  - [CLAUDE.md](CLAUDE.md) - Section on i18n

---

**Status:** Guide complete - Ready for systematic implementation
**Estimated Time:** ~30-45 minutes per screen for full i18n enhancement
**Total Effort:** ~12-17 hours for all 23 remaining screens
