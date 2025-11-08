# Dev Menu Guide

## Overview

The Dev Menu is a development-only tool that allows developers and QA engineers to quickly switch between different test scenarios without creating multiple accounts or manually setting up data. It's accessible via a shake gesture and provides instant access to four pre-configured user profiles.

## Accessing the Dev Menu

### Prerequisites

- App must be running in **development mode** (not production)
- Device must have shake gesture capability (physical device or simulator)

### Opening the Menu

**Method 1: Shake Gesture (Recommended)**
1. Hold your device firmly
2. Shake it vigorously 2-3 times
3. The Dev Menu modal will appear

**Method 2: Simulator (iOS)**
1. With simulator focused, press `Cmd + Ctrl + Z`
2. Or use Hardware → Shake Gesture from the menu

**Method 3: Simulator (Android)**
1. With emulator focused, press `Cmd + M` (Mac) or `Ctrl + M` (Windows/Linux)
2. Select "Dev Menu" from the options

### Dev Menu Interface

The Dev Menu displays:
- **Current Scenario**: Shows which test scenario is currently active
- **Scenario Buttons**: Four buttons for switching scenarios
- **Clear Data Button**: Resets all data and logs out
- **Close Button**: Dismisses the menu

## Test Scenarios

### 1. Complete Profile (Level 5 Parent)

**Use Case**: Testing features with a fully completed profile

**Profile Details**:
- **Name**: Sarah Johnson
- **Role**: Parent
- **Level**: 5
- **XP**: 1,250 / 1,500 (83% to next level)
- **Tickets**: 450
- **Profile Completion**: 100%
- **Mode**: Play
- **Avatar**: Custom uploaded photo
- **Bio**: "Busy mom of two, love organizing family activities!"
- **Streak**: 12 days

**Achievements Unlocked**:
- Profile Master (100% profile completion)
- Early Bird (First mission completed)
- Social Butterfly (10 family chats sent)
- Streak Master (7-day streak)
- Mission Accomplished (10 missions completed)

**Permissions**: Full parent permissions

**Best For**:
- Testing achievement displays
- Testing level progression near level-up
- Testing Pro/Play mode switching
- Testing permission management features
- Testing family member profile views

### 2. New User (Level 1 Beginner)

**Use Case**: Testing onboarding and profile completion flow

**Profile Details**:
- **Name**: Alex Chen
- **Role**: Parent
- **Level**: 1
- **XP**: 0 / 100
- **Tickets**: 0
- **Profile Completion**: 25%
- **Mode**: Play (default)
- **Avatar**: Default emoji
- **Bio**: Empty
- **Streak**: 0 days

**Incomplete Sections**:
- Avatar (50 XP reward available)
- Bio (30 XP reward available)
- Preferences (20 XP reward available)
- First Mission (100 XP reward available)

**Achievements Unlocked**: None

**Permissions**: Full parent permissions

**Best For**:
- Testing profile completion flow
- Testing onboarding experience
- Testing first-time user experience
- Testing ProfileCompletionCard interactions
- Testing XP rewards for profile sections

### 3. Child User (Level 6 High Achiever)

**Use Case**: Testing child-specific features and restrictions

**Profile Details**:
- **Name**: Emma Rodriguez
- **Role**: Child (Age 10)
- **Level**: 6
- **XP**: 1,800 / 2,000 (90% to next level)
- **Tickets**: 320
- **Profile Completion**: 90%
- **Mode**: Play
- **Avatar**: Preset "Unicorn"
- **Bio**: "I love reading and playing soccer! ⚽📚"
- **Streak**: 8 days

**Achievements Unlocked**:
- Profile Master
- Early Bird
- Streak Master
- Mission Accomplished
- Overachiever (25 missions completed)
- Social Butterfly
- Helpful Helper (Helped 5 family members)

**Permissions**: Standard child permissions
- Can view budget (cannot edit)
- Can complete missions (requires approval)
- Can send chat messages
- Can purchase from store (requires approval for >100 tickets)
- Cannot manage family members
- Screen time limit: 2 hours/day
- Quiet hours: 9 PM - 7 AM

**Best For**:
- Testing permission restrictions
- Testing approval workflows
- Testing child-specific UI elements
- Testing spending limits
- Testing screen time enforcement
- Testing Play mode features

### 4. Parent Pro (Level 4 Efficiency User)

**Use Case**: Testing Pro mode and parent management features

**Profile Details**:
- **Name**: Michael Thompson
- **Role**: Parent
- **Level**: 4
- **XP**: 900 / 1,200 (75% to next level)
- **Tickets**: 180
- **Profile Completion**: 85%
- **Mode**: Pro
- **Avatar**: Preset "Professional"
- **Bio**: "Dad of three, keeping the family organized."
- **Streak**: 5 days

**Incomplete Sections**:
- Favorite color not set (15 XP reward available)

**Achievements Unlocked**:
- Profile Master
- Early Bird
- Mission Accomplished
- Family Organizer (Created 10 family events)

**Permissions**: Full parent permissions

**Best For**:
- Testing Pro mode UI and features
- Testing compact layouts
- Testing minimal animations
- Testing parent management features
- Testing role management
- Testing permission matrix
- Testing efficiency-focused workflows

## Using the Dev Menu

### Switching Scenarios

1. Open the Dev Menu (shake device)
2. Tap one of the four scenario buttons
3. Wait for the toast notification confirming the switch
4. The app will reload with the new scenario data
5. Navigate to the profile screen to see the changes

**Note**: Switching scenarios:
- Replaces all Redux state with scenario data
- Clears any unsaved changes
- Resets navigation stack
- Does NOT require re-authentication

### Clearing Data

1. Open the Dev Menu
2. Tap **Clear Data**
3. Confirm the action in the dialog
4. The app will:
   - Clear all Redux state
   - Clear AsyncStorage
   - Log out the user
   - Return to the login screen

**Warning**: This action cannot be undone. Use only when you need a completely fresh start.

### Closing the Menu

- Tap the **Close** button
- Tap outside the modal (on the backdrop)
- Shake the device again

## Development Workflow

### Typical Testing Flow

1. **Start with New User** to test onboarding
2. Complete profile sections and verify XP rewards
3. **Switch to Complete Profile** to test advanced features
4. Test achievement displays and level progression
5. **Switch to Child User** to test restrictions
6. Verify permission enforcement and approval workflows
7. **Switch to Parent Pro** to test Pro mode
8. Verify compact layouts and minimal animations
9. **Clear Data** when done testing

### Testing Specific Features

#### Testing Profile Completion
1. Switch to **New User** scenario
2. Navigate to profile screen
3. Verify ProfileCompletionCard shows 25%
4. Tap "Add avatar" action
5. Select an avatar
6. Verify completion increases to 50%
7. Continue with other sections

#### Testing Level-Up
1. Switch to **Complete Profile** scenario (83% to next level)
2. Complete a mission to gain XP
3. Verify LevelUpModal appears
4. Test confetti animation (Play mode)
5. Dismiss modal and verify level increased

#### Testing Permissions
1. Switch to **Child User** scenario
2. Navigate to Budget screen
3. Verify "View Only" mode (cannot edit)
4. Attempt to make a purchase >100 tickets
5. Verify approval request is created
6. Switch to **Parent Pro** scenario
7. Navigate to Notifications
8. Approve or deny the request

#### Testing Pro/Play Mode
1. Switch to **Parent Pro** scenario (Pro mode active)
2. Note compact layouts and minimal animations
3. Navigate to Settings → Appearance
4. Switch to Play mode
5. Verify transition animation
6. Note spacious layouts and playful animations
7. Switch back to Pro mode

## Troubleshooting

### Dev Menu Not Appearing

**Problem**: Shake gesture doesn't open the Dev Menu

**Solutions**:
1. Verify app is in development mode (check `__DEV__` flag)
2. Try shaking more vigorously
3. Use simulator keyboard shortcut instead
4. Check console for errors
5. Restart the app

### Scenario Not Switching

**Problem**: Tapping scenario button doesn't change data

**Solutions**:
1. Check console for errors
2. Verify Redux store is properly configured
3. Verify mock data files exist
4. Try clearing data and switching again
5. Restart the app

### Data Persisting After Clear

**Problem**: Data remains after tapping "Clear Data"

**Solutions**:
1. Verify AsyncStorage is being cleared
2. Check Redux Persist configuration
3. Manually clear app data from device settings
4. Uninstall and reinstall the app

### Wrong Scenario Displayed

**Problem**: Current scenario label doesn't match actual data

**Solutions**:
1. Clear data and switch to desired scenario
2. Check Redux state in debugger
3. Verify scenario injection logic
4. Restart the app

## Best Practices

### For Developers

1. **Always start with New User** when testing new features
2. **Test all scenarios** before marking a feature complete
3. **Clear data between major test sessions** to avoid state pollution
4. **Document any scenario-specific bugs** in issue tracker
5. **Don't commit with dev menu enabled** in production builds

### For QA Engineers

1. **Create test cases for each scenario** in your test plan
2. **Verify scenario data matches specifications** before testing
3. **Test scenario switching** as part of regression testing
4. **Report any inconsistencies** in scenario data
5. **Use scenarios to reproduce bugs** reported by users

### For Product Managers

1. **Use scenarios for demos** to stakeholders
2. **Show different user personas** using appropriate scenarios
3. **Demonstrate permission system** using Child User scenario
4. **Show Pro/Play mode differences** using appropriate scenarios
5. **Gather feedback** on each persona's experience

## Technical Implementation

### Code Location

The Dev Menu is implemented in:
- **Component**: `mobile/src/components/debug/DevMenu.tsx`
- **Integration**: `mobile/app/_layout.tsx` (shake gesture detector)
- **Mock Data**: `mobile/src/data/mockProfileData.ts`
- **Injection Logic**: `mobile/src/data/injectMockData.ts`

### Shake Gesture Detection

```typescript
// In app/_layout.tsx
import { ShakeEventListener } from 'react-native-shake';

useEffect(() => {
  if (__DEV__) {
    const subscription = ShakeEventListener.addListener(() => {
      setDevMenuVisible(true);
    });
    
    return () => subscription.remove();
  }
}, []);
```

### Scenario Injection

```typescript
// In DevMenu.tsx
const handleScenarioSwitch = async (scenario: string) => {
  try {
    // Inject mock data into Redux
    await injectMockData(scenario);
    
    // Show confirmation
    Toast.show({
      type: 'success',
      text1: 'Scenario Switched',
      text2: `Now using: ${scenario}`,
    });
    
    // Close menu
    onClose();
  } catch (error) {
    Toast.show({
      type: 'error',
      text1: 'Switch Failed',
      text2: error.message,
    });
  }
};
```

## Security Considerations

### Production Safety

The Dev Menu is **automatically disabled** in production builds:

```typescript
if (!__DEV__) {
  return null; // Don't render in production
}
```

### Data Privacy

- Mock data contains **no real user information**
- All names, emails, and personal details are fictional
- Avatar images are stock photos or generated graphics
- No production data is ever used in dev scenarios

### Access Control

- Dev Menu is only accessible in development mode
- No API calls are made when switching scenarios
- All data is local and temporary
- Clearing data removes all traces

## FAQ

**Q: Can I add my own test scenarios?**
A: Yes, edit `mobile/src/data/mockProfileData.ts` and add a new scenario object. Then add a button in `DevMenu.tsx`.

**Q: Will dev menu data sync to the backend?**
A: No, dev menu data is local only. Any changes made will not persist or sync.

**Q: Can I use dev menu on a physical device?**
A: Yes, as long as the app is in development mode. Use the shake gesture to open it.

**Q: How do I disable the dev menu temporarily?**
A: Set a flag in your environment config or comment out the shake listener in `app/_layout.tsx`.

**Q: Can I export dev menu data?**
A: Yes, use the "Export Data" feature in Settings → Privacy. This works with dev menu data just like real data.

---

*Last updated: November 7, 2025*
