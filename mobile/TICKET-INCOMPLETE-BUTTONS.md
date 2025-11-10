# Ticket: Implement Remaining Placeholder Buttons

**Status:** Open
**Priority:** Medium
**Estimated Effort:** 2 hours
**Type:** Feature Implementation
**Created:** 2025-11-10

---

## Summary

Implement 4 placeholder buttons that currently have TODO comments or console.log-only handlers. These are non-critical features but should be completed for production readiness.

---

## Background

Architectural audit revealed that 99.75% of buttons (1,598 out of 1,602) are fully functional. Only 4 buttons remain as placeholders with incomplete implementations.

---

## Tasks to Complete

### 1. Share Report Button
**File:** `mobile/src/features/budget/screens/ReportsChartsScreen.tsx:801`
**Current State:** TODO comment - not implemented
**Required Action:**
- Implement share functionality using `expo-sharing` or native share API
- Share report as PDF, image, or data export
- Include sharing options (email, messaging, social media)
- Add loading state during report generation

**Acceptance Criteria:**
- [ ] User can tap "Share Report" button
- [ ] Native share dialog opens with report data
- [ ] Report is properly formatted for sharing
- [ ] Loading indicator shows during generation
- [ ] Error handling for failed shares

---

### 2. Export Report Button
**File:** `mobile/src/features/budget/screens/ReportsChartsScreen.tsx:815`
**Current State:** TODO comment - not implemented
**Required Action:**
- Implement export functionality using `expo-file-system` and `expo-sharing`
- Export formats: CSV, PDF, or JSON
- Save to device storage or share directly
- Add format selection dialog

**Acceptance Criteria:**
- [ ] User can tap "Export Report" button
- [ ] Format selection dialog appears (CSV/PDF/JSON)
- [ ] File is generated and saved/shared
- [ ] Success confirmation message shown
- [ ] Error handling for failed exports

---

### 3. Export Permissions Button
**File:** `mobile/src/components/profile/PermissionMatrix.tsx:299`
**Current State:** TODO comment - not implemented
**Required Action:**
- Export current permission matrix to JSON format
- Allow save to file or copy to clipboard
- Include all family member permissions
- Add timestamp and metadata

**Acceptance Criteria:**
- [ ] User can tap "Export Permissions" button
- [ ] Permissions exported as JSON file
- [ ] Option to save or share file
- [ ] Confirmation message on success
- [ ] Validation that export contains all data

---

### 4. Import Permissions Button
**File:** `mobile/src/components/profile/PermissionMatrix.tsx:310`
**Current State:** TODO comment - not implemented
**Required Action:**
- Import permission matrix from JSON file
- Validate file format and structure
- Preview changes before applying
- Merge or replace existing permissions
- Add confirmation dialog

**Acceptance Criteria:**
- [ ] User can tap "Import Permissions" button
- [ ] File picker opens for JSON selection
- [ ] File is validated before import
- [ ] Preview shows what will change
- [ ] Confirmation required before applying
- [ ] Error handling for invalid files
- [ ] Success message on completion

---

## Technical Requirements

### Dependencies to Add/Use:
```bash
npm install expo-sharing expo-file-system
```

### APIs to Implement:
- `expo-sharing` - Share functionality
- `expo-file-system` - File read/write
- `expo-document-picker` - File selection for import
- Native Share API (React Native)

### Code Patterns to Follow:
```typescript
// Example share implementation
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

const handleShareReport = async () => {
  try {
    setLoading(true);
    const reportData = generateReportData();
    const fileUri = FileSystem.documentDirectory + 'report.pdf';
    await FileSystem.writeAsStringAsync(fileUri, reportData);
    await Sharing.shareAsync(fileUri);
  } catch (error) {
    showError(t('errors:shareFailure'));
  } finally {
    setLoading(false);
  }
};
```

---

## Implementation Order

**Recommended sequence:**

1. **Export Permissions** (30 min) - Simplest, just JSON serialization
2. **Import Permissions** (45 min) - Add validation and confirmation
3. **Export Report** (30 min) - Similar to permissions export
4. **Share Report** (15 min) - Builds on export functionality

**Total: ~2 hours**

---

## Testing Requirements

### Unit Tests:
- [ ] Test report generation logic
- [ ] Test permissions serialization/deserialization
- [ ] Test file validation
- [ ] Test error handling

### Integration Tests:
- [ ] Test share dialog opens
- [ ] Test file picker opens
- [ ] Test file save/load
- [ ] Test permission updates after import

### Manual Testing:
- [ ] Test on iOS device
- [ ] Test on Android device
- [ ] Test with various report sizes
- [ ] Test with invalid import files
- [ ] Test offline behavior

---

## i18n Requirements

Add translations to relevant namespace files:

### `mobile/src/i18n/locales/en/budget.json`:
```json
{
  "reports": {
    "shareReport": "Share Report",
    "exportReport": "Export Report",
    "exportSuccess": "Report exported successfully",
    "shareSuccess": "Report shared successfully",
    "selectFormat": "Select Export Format",
    "formats": {
      "csv": "CSV",
      "pdf": "PDF",
      "json": "JSON"
    }
  }
}
```

### `mobile/src/i18n/locales/en/settings.json`:
```json
{
  "permissions": {
    "exportPermissions": "Export Permissions",
    "importPermissions": "Import Permissions",
    "exportSuccess": "Permissions exported successfully",
    "importSuccess": "Permissions imported successfully",
    "invalidFile": "Invalid permissions file",
    "confirmImport": "Import will update {{count}} permissions. Continue?",
    "previewChanges": "Preview Changes"
  }
}
```

**Don't forget Spanish (es) and French (fr) translations!**

---

## Files to Modify

1. `mobile/src/features/budget/screens/ReportsChartsScreen.tsx` (2 buttons)
2. `mobile/src/components/profile/PermissionMatrix.tsx` (2 buttons)
3. `mobile/src/i18n/locales/en/budget.json` (add translations)
4. `mobile/src/i18n/locales/es/budget.json` (add translations)
5. `mobile/src/i18n/locales/fr/budget.json` (add translations)
6. `mobile/src/i18n/locales/en/settings.json` (add translations)
7. `mobile/src/i18n/locales/es/settings.json` (add translations)
8. `mobile/src/i18n/locales/fr/settings.json` (add translations)
9. `mobile/package.json` (add dependencies if not present)

---

## Related Documentation

- Expo Sharing: https://docs.expo.dev/versions/latest/sdk/sharing/
- Expo FileSystem: https://docs.expo.dev/versions/latest/sdk/filesystem/
- Expo DocumentPicker: https://docs.expo.dev/versions/latest/sdk/document-picker/
- React Native Share API: https://reactnative.dev/docs/share

---

## Success Metrics

- [ ] All 4 buttons have functional implementations
- [ ] No console.log or TODO comments remain
- [ ] All acceptance criteria met
- [ ] Unit tests pass with >70% coverage
- [ ] Manual testing complete on iOS and Android
- [ ] i18n complete for all 3 languages
- [ ] Code review approved
- [ ] Architecture audit score increases to 9/10

---

## Notes

- These are non-critical features (not on critical user paths)
- Can be implemented incrementally (one button at a time)
- Good opportunity for junior developer onboarding
- Share/export patterns can be reused across app
- Consider creating reusable share/export utilities

---

## Assignee

_To be assigned_

---

## Related Issues

- Architecture Audit: 99.75% feature complete → 100%
- Button functionality analysis
- Production readiness checklist

---

## Labels

`enhancement` `good-first-issue` `low-priority` `2-hours` `budget` `settings`
