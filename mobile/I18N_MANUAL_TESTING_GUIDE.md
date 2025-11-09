# I18N Manual Testing Guide

This guide provides detailed procedures for manually testing the i18n implementation across all three supported languages.

---

## Overview

**Languages to Test**: English (en), Spanish (es), French (fr)
**Estimated Time**: 8-12 hours
**Prerequisites**: 
- App running on iOS and/or Android device/simulator
- Access to all user roles (parent, child, guardian)
- Test data populated

---

## Test Environment Setup

### 1. Prepare Test Devices

- [ ] iOS device or simulator (iOS 13+)
- [ ] Android device or emulator (Android 8+)
- [ ] Clear app data before testing
- [ ] Ensure stable internet connection

### 2. Install Test Build

```bash
cd mobile

# For iOS
npm run ios

# For Android
npm run android
```

### 3. Prepare Test Data

- [ ] Create test user accounts
- [ ] Add family members
- [ ] Create sample budget items
- [ ] Add calendar events
- [ ] Create chat channels
- [ ] Add tasks and chores

---

## Task 21.3: Manual Testing in All Languages

### Critical User Flow 1: Budget Management

Test in: **English → Spanish → French**

#### Steps:

1. **Navigate to Budget Overview**
   - [ ] EN: Verify "Budget Overview" title displays
   - [ ] ES: Switch language, verify "Resumen del Presupuesto" displays
   - [ ] FR: Switch language, verify "Aperçu du Budget" displays
   - [ ] Check: No text overflow or truncation

2. **Create Transaction**
   - [ ] EN: Tap "Add Transaction", fill form
   - [ ] ES: Verify form labels in Spanish
   - [ ] FR: Verify form labels in French
   - [ ] Check: All buttons translated correctly

3. **View Transaction List**
   - [ ] EN: Verify transaction list displays
   - [ ] ES: Verify category names in Spanish
   - [ ] FR: Verify category names in French
   - [ ] Check: Date formatting uses correct locale

4. **Create Budget Goal**
   - [ ] EN: Navigate to Goals, tap "Create Goal"
   - [ ] ES: Verify goal creation form in Spanish
   - [ ] FR: Verify goal creation form in French
   - [ ] Check: Currency formatting correct for each locale

5. **View Budget Analytics**
   - [ ] EN: Navigate to Analytics
   - [ ] ES: Verify chart labels in Spanish
   - [ ] FR: Verify chart labels in French
   - [ ] Check: Number formatting uses correct locale

**Pass Criteria**:
- ✅ All text displays in correct language
- ✅ No layout issues with French (longest text)
- ✅ Currency formatting correct ($1,234.56 vs 1.234,56 €)
- ✅ Date formatting correct (MM/DD/YYYY vs DD/MM/YYYY)

---

### Critical User Flow 2: Calendar & Events

Test in: **English → Spanish → French**

#### Steps:

1. **View Calendar**
   - [ ] EN: Navigate to Calendar
   - [ ] ES: Switch language, verify month/day names in Spanish
   - [ ] FR: Switch language, verify month/day names in French
   - [ ] Check: Calendar grid displays correctly

2. **Create Event**
   - [ ] EN: Tap "Create Event", fill form
   - [ ] ES: Verify form fields in Spanish
   - [ ] FR: Verify form fields in French
   - [ ] Check: Date/time pickers use correct locale

3. **View Event Details**
   - [ ] EN: Tap on event, view details
   - [ ] ES: Verify event details in Spanish
   - [ ] FR: Verify event details in French
   - [ ] Check: Time formatting correct (12h vs 24h)

4. **Set Reminder**
   - [ ] EN: Add reminder to event
   - [ ] ES: Verify reminder options in Spanish
   - [ ] FR: Verify reminder options in French
   - [ ] Check: Reminder notification uses correct language

5. **View Renewals**
   - [ ] EN: Navigate to Renewals
   - [ ] ES: Verify renewal list in Spanish
   - [ ] FR: Verify renewal list in French
   - [ ] Check: Frequency labels translated (Monthly, Yearly, etc.)

**Pass Criteria**:
- ✅ All calendar text in correct language
- ✅ Date/time formatting uses correct locale
- ✅ Month and day names translated
- ✅ Reminder notifications in correct language

---

### Critical User Flow 3: Chat & Messaging

Test in: **English → Spanish → French**

#### Steps:

1. **View Chat Dashboard**
   - [ ] EN: Navigate to Chat
   - [ ] ES: Switch language, verify chat list in Spanish
   - [ ] FR: Switch language, verify chat list in French
   - [ ] Check: Channel names display correctly

2. **Create Channel**
   - [ ] EN: Tap "Create Channel", fill form
   - [ ] ES: Verify form in Spanish
   - [ ] FR: Verify form in French
   - [ ] Check: Member selection UI translated

3. **Send Message**
   - [ ] EN: Open channel, send message
   - [ ] ES: Verify message input placeholder in Spanish
   - [ ] FR: Verify message input placeholder in French
   - [ ] Check: Timestamp formatting correct

4. **Upload Media**
   - [ ] EN: Tap media button, upload image
   - [ ] ES: Verify upload UI in Spanish
   - [ ] FR: Verify upload UI in French
   - [ ] Check: Progress messages translated

5. **Parental Controls**
   - [ ] EN: Navigate to Parental Controls
   - [ ] ES: Verify settings in Spanish
   - [ ] FR: Verify settings in French
   - [ ] Check: Warning messages translated

**Pass Criteria**:
- ✅ All chat UI in correct language
- ✅ Real-time messages display correctly
- ✅ Media upload/download messages translated
- ✅ Parental control warnings in correct language

---

### Critical User Flow 4: Tasks & Chores

Test in: **English → Spanish → French**

#### Steps:

1. **View Task List**
   - [ ] EN: Navigate to Tasks
   - [ ] ES: Switch language, verify task list in Spanish
   - [ ] FR: Switch language, verify task list in French
   - [ ] Check: Task status labels translated

2. **Create Task**
   - [ ] EN: Tap "Add Task", fill form
   - [ ] ES: Verify form in Spanish
   - [ ] FR: Verify form in French
   - [ ] Check: Priority labels translated

3. **Complete Task**
   - [ ] EN: Mark task as complete
   - [ ] ES: Verify completion message in Spanish
   - [ ] FR: Verify completion message in French
   - [ ] Check: XP reward message translated

4. **View Chores**
   - [ ] EN: Navigate to Chores
   - [ ] ES: Verify chore list in Spanish
   - [ ] FR: Verify chore list in French
   - [ ] Check: Recurring frequency labels translated

5. **Assign Chore**
   - [ ] EN: Assign chore to family member
   - [ ] ES: Verify assignment UI in Spanish
   - [ ] FR: Verify assignment UI in French
   - [ ] Check: Notification sent in correct language

**Pass Criteria**:
- ✅ All task/chore text in correct language
- ✅ Status labels translated
- ✅ Notifications in correct language
- ✅ XP rewards display correctly

---

### Language Switching Test

Test mid-session language switching:

1. **Start in English**
   - [ ] Navigate through app (Budget → Calendar → Chat → Tasks)
   - [ ] Note current state (open screens, forms, etc.)

2. **Switch to Spanish**
   - [ ] Go to Settings → Language → Select Spanish
   - [ ] Verify all visible text updates immediately
   - [ ] Verify app state maintained (no data loss)
   - [ ] Navigate through same screens

3. **Switch to French**
   - [ ] Go to Settings → Language → Select French
   - [ ] Verify all visible text updates immediately
   - [ ] Verify app state maintained
   - [ ] Navigate through same screens

4. **Switch back to English**
   - [ ] Verify everything returns to English
   - [ ] Verify no issues after multiple switches

**Pass Criteria**:
- ✅ Language switches instantly (< 100ms)
- ✅ All visible text updates
- ✅ App state maintained
- ✅ No crashes or errors

---

### Layout Testing with French

French text is typically 20-30% longer than English. Test all screens with French:

1. **Check for Text Overflow**
   - [ ] Budget screens
   - [ ] Calendar screens
   - [ ] Chat screens
   - [ ] Settings screens
   - [ ] Profile screens

2. **Check Button Labels**
   - [ ] All buttons display full text
   - [ ] No truncation with "..."
   - [ ] Buttons don't overlap

3. **Check Form Labels**
   - [ ] All form labels visible
   - [ ] Input fields properly sized
   - [ ] Validation messages fit

4. **Check Navigation**
   - [ ] Drawer menu items fit
   - [ ] Tab bar labels fit
   - [ ] Header titles fit

**Pass Criteria**:
- ✅ No text overflow
- ✅ No truncation
- ✅ All text readable
- ✅ Proper text wrapping

---

## Task 21.4: Date, Time, and Number Formatting

### Date Formatting Tests

Test in each language:

1. **Short Date Format**
   - [ ] EN: MM/DD/YYYY (e.g., 11/09/2025)
   - [ ] ES: DD/MM/YYYY (e.g., 09/11/2025)
   - [ ] FR: DD/MM/YYYY (e.g., 09/11/2025)

2. **Long Date Format**
   - [ ] EN: November 9, 2025
   - [ ] ES: 9 de noviembre de 2025
   - [ ] FR: 9 novembre 2025

3. **Relative Dates**
   - [ ] EN: Today, Yesterday, Tomorrow
   - [ ] ES: Hoy, Ayer, Mañana
   - [ ] FR: Aujourd'hui, Hier, Demain

**Test Locations**:
- Budget transaction dates
- Calendar event dates
- Chat message timestamps
- Task due dates

---

### Time Formatting Tests

Test in each language:

1. **12-Hour Format (EN)**
   - [ ] 9:30 AM
   - [ ] 2:45 PM
   - [ ] 12:00 PM (noon)
   - [ ] 12:00 AM (midnight)

2. **24-Hour Format (ES, FR)**
   - [ ] 09:30
   - [ ] 14:45
   - [ ] 12:00
   - [ ] 00:00

**Test Locations**:
- Calendar event times
- Chat message timestamps
- Reminder times
- Task deadlines

---

### Currency Formatting Tests

Test in each language:

1. **English (en-US)**
   - [ ] $1,234.56
   - [ ] $0.99
   - [ ] $1,000,000.00

2. **Spanish (es-ES)**
   - [ ] 1.234,56 €
   - [ ] 0,99 €
   - [ ] 1.000.000,00 €

3. **French (fr-FR)**
   - [ ] 1 234,56 €
   - [ ] 0,99 €
   - [ ] 1 000 000,00 €

**Test Locations**:
- Budget transactions
- Budget goals
- Reward store prices
- Shared wallet balances

---

### Number Formatting Tests

Test in each language:

1. **Large Numbers**
   - [ ] EN: 1,234,567
   - [ ] ES: 1.234.567
   - [ ] FR: 1 234 567

2. **Decimals**
   - [ ] EN: 3.14159
   - [ ] ES: 3,14159
   - [ ] FR: 3,14159

3. **Percentages**
   - [ ] EN: 75.5%
   - [ ] ES: 75,5%
   - [ ] FR: 75,5%

**Test Locations**:
- Budget analytics
- Profile completion percentage
- Achievement progress

---

### Timezone Handling Tests

1. **Create Event in Different Timezones**
   - [ ] Create event in PST
   - [ ] View in EST
   - [ ] Verify time displays correctly

2. **Recurring Events**
   - [ ] Create recurring event
   - [ ] Verify all instances display correctly
   - [ ] Check DST transitions

3. **Reminders**
   - [ ] Set reminder for specific time
   - [ ] Verify reminder fires at correct time
   - [ ] Check notification time display

---

### Pluralization Tests

Test with 0, 1, and many items:

1. **Items Count**
   - [ ] EN: "0 items", "1 item", "5 items"
   - [ ] ES: "0 elementos", "1 elemento", "5 elementos"
   - [ ] FR: "0 élément", "1 élément", "5 éléments"

2. **Days Count**
   - [ ] EN: "0 days", "1 day", "7 days"
   - [ ] ES: "0 días", "1 día", "7 días"
   - [ ] FR: "0 jour", "1 jour", "7 jours"

3. **Notifications Count**
   - [ ] EN: "No notifications", "1 notification", "10 notifications"
   - [ ] ES: "Sin notificaciones", "1 notificación", "10 notificaciones"
   - [ ] FR: "Aucune notification", "1 notification", "10 notifications"

**Test Locations**:
- Budget transaction counts
- Calendar event counts
- Chat message counts
- Task counts

---

## Task 21.5: Performance and Accessibility Testing

### Performance Tests

#### 1. Bundle Size Test

```bash
cd mobile

# Build production bundle
npm run build

# Check bundle size
du -sh .expo/dist

# Compare with pre-i18n bundle
# Target: < 100KB increase
```

**Pass Criteria**:
- ✅ Bundle size increase < 100KB
- ✅ App loads in < 3 seconds

---

#### 2. Language Switching Performance

Test language switching speed:

1. **Measure Switch Time**
   - [ ] Start timer
   - [ ] Switch from EN to ES
   - [ ] Stop timer when UI updates
   - [ ] Target: < 100ms

2. **Test Multiple Switches**
   - [ ] EN → ES → FR → EN
   - [ ] Verify no performance degradation
   - [ ] Check for memory leaks

3. **Test on Different Screens**
   - [ ] Switch on Budget screen
   - [ ] Switch on Calendar screen
   - [ ] Switch on Chat screen
   - [ ] Verify consistent performance

**Pass Criteria**:
- ✅ Language switch < 100ms
- ✅ No UI lag or freezing
- ✅ Smooth animations

---

#### 3. Memory Usage Test

Monitor memory usage:

```bash
# iOS
# Use Xcode Instruments

# Android
adb shell dumpsys meminfo [package-name]
```

**Test Steps**:
1. [ ] Measure baseline memory (English only)
2. [ ] Load all 3 languages
3. [ ] Measure memory increase
4. [ ] Switch languages multiple times
5. [ ] Check for memory leaks

**Pass Criteria**:
- ✅ Memory increase < 10MB
- ✅ No memory leaks
- ✅ Stable memory usage

---

### Accessibility Tests

#### 1. Font Size Testing

Test with different font sizes:

1. **Small Font**
   - [ ] iOS: Settings → Display & Brightness → Text Size → Smallest
   - [ ] Android: Settings → Display → Font size → Small
   - [ ] Verify all text readable

2. **Large Font**
   - [ ] iOS: Settings → Display & Brightness → Text Size → Largest
   - [ ] Android: Settings → Display → Font size → Largest
   - [ ] Verify no text overflow

3. **Extra Large Font (Accessibility)**
   - [ ] iOS: Settings → Accessibility → Larger Text → Enable
   - [ ] Android: Settings → Accessibility → Font size → Largest
   - [ ] Verify layout adapts

**Test in All Languages**:
- [ ] English
- [ ] Spanish
- [ ] French

**Pass Criteria**:
- ✅ All text readable at all sizes
- ✅ No text overflow
- ✅ Proper text wrapping
- ✅ Buttons remain tappable

---

#### 2. Screen Reader Testing

Test with screen readers:

**iOS (VoiceOver)**:
1. [ ] Enable: Settings → Accessibility → VoiceOver
2. [ ] Navigate Budget screen
3. [ ] Navigate Calendar screen
4. [ ] Navigate Chat screen
5. [ ] Verify all elements announced correctly

**Android (TalkBack)**:
1. [ ] Enable: Settings → Accessibility → TalkBack
2. [ ] Navigate Budget screen
3. [ ] Navigate Calendar screen
4. [ ] Navigate Chat screen
5. [ ] Verify all elements announced correctly

**Test in All Languages**:
- [ ] English: Verify English announcements
- [ ] Spanish: Verify Spanish announcements
- [ ] French: Verify French announcements

**Pass Criteria**:
- ✅ All interactive elements announced
- ✅ Announcements in correct language
- ✅ Proper focus order
- ✅ No missing labels

---

#### 3. Color Contrast Testing

Test with different color modes:

1. **Light Mode**
   - [ ] Verify text readable in all languages
   - [ ] Check contrast ratios (WCAG AA: 4.5:1)

2. **Dark Mode**
   - [ ] Verify text readable in all languages
   - [ ] Check contrast ratios

3. **High Contrast Mode**
   - [ ] iOS: Settings → Accessibility → Display → Increase Contrast
   - [ ] Android: Settings → Accessibility → High contrast text
   - [ ] Verify all text readable

**Pass Criteria**:
- ✅ Contrast ratio ≥ 4.5:1 for normal text
- ✅ Contrast ratio ≥ 3:1 for large text
- ✅ Readable in all modes

---

#### 4. Keyboard Navigation Testing

Test keyboard navigation (tablets/external keyboards):

1. **Tab Navigation**
   - [ ] Tab through Budget form
   - [ ] Tab through Calendar form
   - [ ] Tab through Chat input
   - [ ] Verify focus order logical

2. **Enter/Return Key**
   - [ ] Submit forms with Enter
   - [ ] Send messages with Enter
   - [ ] Verify actions work

3. **Escape Key**
   - [ ] Close modals with Escape
   - [ ] Cancel forms with Escape
   - [ ] Verify navigation works

**Test in All Languages**:
- [ ] English
- [ ] Spanish
- [ ] French

**Pass Criteria**:
- ✅ All interactive elements reachable
- ✅ Logical focus order
- ✅ Visible focus indicators
- ✅ Keyboard shortcuts work

---

## Test Results Template

Use this template to document test results:

```markdown
# I18N Manual Testing Results

**Date**: [Date]
**Tester**: [Name]
**Device**: [iOS/Android version]
**Build**: [Build number]

## Task 21.3: Manual Testing in All Languages

### Budget Management
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Calendar & Events
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Chat & Messaging
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Tasks & Chores
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Language Switching
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Layout with French
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

## Task 21.4: Date, Time, and Number Formatting

### Date Formatting
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Time Formatting
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Currency Formatting
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Number Formatting
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Timezone Handling
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Pluralization
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

## Task 21.5: Performance and Accessibility

### Bundle Size
- Baseline: [Size]
- With i18n: [Size]
- Increase: [Size]
- [ ] PASS / [ ] FAIL

### Language Switching Performance
- Average time: [ms]
- [ ] PASS / [ ] FAIL

### Memory Usage
- Baseline: [MB]
- With i18n: [MB]
- Increase: [MB]
- [ ] PASS / [ ] FAIL

### Font Size Testing
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Screen Reader Testing
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Color Contrast
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

### Keyboard Navigation
- [ ] PASS / [ ] FAIL
- Issues: [List any issues]

## Overall Result

- [ ] ALL TESTS PASSED
- [ ] SOME TESTS FAILED (see issues above)

## Recommendations

[List any recommendations for improvements]
```

---

## Summary

This manual testing guide covers:
- ✅ Critical user flows in all 3 languages
- ✅ Language switching functionality
- ✅ Layout testing with French text
- ✅ Date, time, and number formatting
- ✅ Timezone handling
- ✅ Pluralization
- ✅ Performance metrics
- ✅ Accessibility compliance

**Estimated Time**: 8-12 hours
**Required**: Before production release

---

**Last Updated**: November 9, 2025
**Version**: 1.0
