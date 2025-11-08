# Level-Up Detection Testing Guide

## Overview

The `useLevelUpDetection` hook has been implemented to automatically detect when a user levels up and display a celebration modal with rewards.

## Implementation Details

### Hook Location
- **File**: `mobile/src/hooks/useLevelUpDetection.ts`
- **Integration**: `mobile/src/screens/ProfileScreen.tsx`

### Redux Changes
- Added `LevelUpEvent` interface to gamification slice
- Added `levelUpQueue` array to store uncelebrated level-up events
- Added actions: `queueLevelUp`, `celebrateLevelUp`, `clearCelebratedLevelUps`
- Added selector: `selectLevelUpQueue`

### Features
1. **Automatic Detection**: Detects level changes by comparing previous and current level
2. **Queue Management**: Handles multiple level-ups (e.g., gaining 500 XP at once)
3. **Reward Calculation**: Automatically calculates rewards based on level reached
4. **Modal Display**: Shows LevelUpModal for each uncelebrated event
5. **Celebration Tracking**: Marks events as celebrated when modal is dismissed

## Reward Structure

### Base Rewards
- **Tickets**: 50 per level
- **Milestone Bonuses**:
  - Every 5 levels: +50 tickets
  - Every 10 levels: +100 tickets

### Avatar Unlocks
- Level 5: 2 advanced presets
- Level 10: 3 expert presets
- Level 20: 2 master presets
- Level 50: 1 legendary preset

### Feature Unlocks
- Level 5: Advanced stats
- Level 10: Custom themes
- Level 20: AI avatar generator
- Level 50: Legendary badge

### Accessory Unlocks
- Levels 5-9: Basic hat
- Levels 10-19: Cool glasses, advanced hat
- Levels 20-49: Crown, cape
- Level 50+: Legendary aura

## Testing Instructions

### Method 1: Using Dev Menu (Recommended)

1. **Open Dev Menu**:
   - Shake your device (physical device)
   - OR tap the floating 🛠️ button (bottom right)

2. **Add XP**:
   - In the "Test Level-Up" section, tap:
     - `+50 XP` - Small XP gain
     - `+100 XP` - Level up (if close to next level)
     - `+500 XP` - Multiple level-ups

3. **Observe**:
   - Level-up modal should appear automatically
   - Modal shows new level, rewards, and unlocks
   - Dismiss modal to see next level-up (if multiple)

### Method 2: Using Test Scenarios

1. **Open Dev Menu**
2. **Select "New User" scenario** (Level 1, 0 XP)
3. **Add +100 XP** to trigger level 2
4. **Add +500 XP** to trigger multiple level-ups (levels 3-7)

### Method 3: Manual Redux Dispatch

```typescript
import { addXP } from '@/features/gamification/store/gamificationSlice';
import { updateUser } from '@/features/auth/store/authSlice';

// Add XP
dispatch(addXP({ userId: user.id, xp: 100, source: 'test' }));

// Update user level
const newXP = user.xp + 100;
const newLevel = Math.floor(newXP / 100) + 1;
dispatch(updateUser({ xp: newXP, level: newLevel }));
```

## Expected Behavior

### Single Level-Up
1. User gains XP that crosses level threshold
2. Hook detects level change
3. `LevelUpEvent` is queued in Redux
4. Modal appears with:
   - Trophy icon
   - New level badge
   - Rewards list (tickets, avatars, features, accessories)
   - Confetti animation (Play mode only)
5. User dismisses modal
6. Event is marked as celebrated

### Multiple Level-Ups
1. User gains large amount of XP (e.g., 500 XP)
2. Hook detects multiple level changes (e.g., level 1 → 6)
3. Multiple `LevelUpEvent`s are queued
4. First modal appears
5. User dismisses, next modal appears immediately
6. Process repeats until all events are celebrated

### Pro Mode vs Play Mode
- **Play Mode**: Full modal with confetti animation
- **Pro Mode**: Same modal but with minimal animations (as per design)

## Verification Checklist

- [ ] Level-up modal appears when XP crosses threshold
- [ ] Correct level is displayed in modal
- [ ] Rewards are calculated correctly based on level
- [ ] Tickets are awarded immediately
- [ ] Multiple level-ups are handled sequentially
- [ ] Modal dismisses properly
- [ ] Events are marked as celebrated
- [ ] No duplicate modals appear
- [ ] Works in both Pro and Play modes
- [ ] Dev menu XP buttons work correctly

## Troubleshooting

### Modal doesn't appear
- Check that user is logged in
- Verify XP gain actually triggered level-up
- Check Redux DevTools for `levelUpQueue` state
- Ensure `useLevelUpDetection` hook is called in ProfileScreen

### Multiple modals appear at once
- This shouldn't happen - hook manages queue sequentially
- Check for duplicate hook calls
- Verify `celebrated` flag is being set correctly

### Rewards not showing
- Check `calculateRewards` function in hook
- Verify level thresholds in reward structure
- Check modal props are being passed correctly

### XP not updating
- Verify both `addXP` (gamification) and `updateUser` (auth) are dispatched
- Check Redux state for both slices
- Ensure level calculation formula is correct: `Math.floor(xp / 100) + 1`

## Next Steps

After testing, you can:
1. Adjust reward amounts in `calculateRewards` function
2. Add more milestone rewards
3. Customize modal appearance per mode
4. Add haptic feedback on level-up
5. Add sound effects
6. Implement share functionality
7. Add analytics tracking for level-ups

## Related Files

- `mobile/src/hooks/useLevelUpDetection.ts` - Main hook
- `mobile/src/screens/ProfileScreen.tsx` - Integration
- `mobile/src/components/profile/LevelUpModal.tsx` - Modal component
- `mobile/src/features/gamification/store/gamificationSlice.ts` - Redux state
- `mobile/src/components/debug/DevMenu.tsx` - Testing tools
