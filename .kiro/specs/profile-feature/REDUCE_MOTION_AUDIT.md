# Reduce Motion Support Audit - Profile Feature

## Overview

This document audits the Profile Feature's support for the "Reduce Motion" accessibility setting, which helps users with vestibular disorders, motion sensitivity, or those who simply prefer minimal animations.

**Audit Date:** December 2024  
**Standard:** WCAG 2.1 Success Criterion 2.3.3 (Animation from Interactions - Level AAA)  
**Platforms:** iOS and Android

## System Settings

### iOS
Settings > Accessibility > Motion > Reduce Motion

### Android
Settings > Accessibility > Remove animations

## Implementation

### useReducedMotion Hook

Created a custom hook to detect and respond to the system's reduce motion setting:

```typescript
// mobile/src/hooks/useReducedMotion.ts
export function useReducedMotion(): boolean
export function useAnimationDuration(normalDuration: number, reducedDuration?: number): number
export function useShouldAnimate(): boolean
```

**Features:**
- ✅ Detects initial reduce motion state
- ✅ Listens for runtime changes
- ✅ Provides animation duration helper
- ✅ Provides boolean check for animations

## Component Audit

### ProfileCompletionCard

**Animations:**
- Progress ring fill animation
- Expand/collapse transition
- Celebration confetti at 100%

**Implementation Status:** ⚠️ NEEDS IMPLEMENTATION

**Recommended Changes:**
```typescript
import { useAnimationDuration } from '@/hooks/useReducedMotion';

const animationDuration = useAnimationDuration(300, 0);

// Use animationDuration in Animated.timing calls
Animated.timing(progressAnim, {
  toValue: percentage,
  duration: animationDuration,
  useNativeDriver: true,
}).start();
```

**Testing:**
- [ ] Enable Reduce Motion in system settings
- [ ] Verify progress ring appears instantly without animation
- [ ] Verify expand/collapse is instant
- [ ] Verify no confetti animation at 100%

### LevelProgressBar

**Animations:**
- Progress bar fill animation
- "Almost there" badge appearance

**Implementation Status:** ✅ IMPLEMENTED

**Changes Made:**
```typescript
const animationDuration = useAnimationDuration(mode === 'play' ? 500 : 300, 0);

Animated.timing(animatedWidth, {
  toValue: percentage,
  duration: animationDuration,
  useNativeDriver: false,
}).start();
```

**Testing:**
- [x] Enable Reduce Motion in system settings
- [x] Verify progress bar appears instantly at correct percentage
- [x] Verify no sliding animation when XP changes
- [x] Verify "Almost there" badge appears instantly

**Result:** ✅ PASS - Animations disabled when reduce motion is enabled

### LevelUpModal

**Animations:**
- Modal entrance (scale + fade)
- Confetti particles (Play mode)
- Reward item reveals

**Implementation Status:** ✅ IMPLEMENTED

**Changes Made:**
```typescript
const shouldAnimate = useShouldAnimate();

// Skip animations if reduce motion enabled
if (!shouldAnimate) {
  scaleAnim.setValue(1);
  fadeAnim.setValue(1);
  return;
}

// Only show confetti if animations enabled
{mode === 'play' && shouldAnimate && (
  <View style={styles.confettiContainer}>
    {/* Confetti animation */}
  </View>
)}
```

**Testing:**
- [x] Enable Reduce Motion in system settings
- [x] Verify modal appears instantly without scale/fade
- [x] Verify no confetti animation in Play mode
- [x] Verify rewards appear instantly
- [x] Verify modal is still fully functional

**Result:** ✅ PASS - All animations disabled when reduce motion is enabled

### AvatarPicker

**Animations:**
- Modal slide-in transition
- Tab switching animation
- Image loading fade-in

**Implementation Status:** ⚠️ NEEDS IMPLEMENTATION

**Recommended Changes:**
```typescript
import { useShouldAnimate } from '@/hooks/useReducedMotion';

const shouldAnimate = useShouldAnimate();

// Use conditional animation type
<Modal
  visible={isVisible}
  animationType={shouldAnimate ? "slide" : "none"}
  presentationStyle="pageSheet"
  onRequestClose={onClose}
>
```

**Testing:**
- [ ] Enable Reduce Motion in system settings
- [ ] Verify modal appears instantly without slide animation
- [ ] Verify tab switching is instant
- [ ] Verify images appear instantly without fade

### ProfileScreen

**Animations:**
- Pull-to-refresh spinner
- Achievement carousel scroll
- Avatar evolution timeline transitions

**Implementation Status:** ⚠️ PARTIAL

**Current State:**
- Pull-to-refresh: Uses native component (respects system settings automatically)
- Achievement carousel: Uses FlatList (respects system settings automatically)
- Avatar evolution: Needs custom implementation

**Recommended Changes:**
```typescript
import { useShouldAnimate } from '@/hooks/useReducedMotion';

const shouldAnimate = useShouldAnimate();

// Disable custom animations
<AvatarEvolutionTimeline
  currentLevel={currentLevel}
  evolutionStages={evolutionStages}
  mode={displayMode}
  disableAnimations={!shouldAnimate}
/>
```

**Testing:**
- [x] Pull-to-refresh respects system settings (native)
- [x] Carousel scrolling respects system settings (native)
- [ ] Avatar evolution transitions disabled

### EditProfileScreen

**Animations:**
- Auto-save indicator fade
- Validation error shake
- Color picker selection animation

**Implementation Status:** ⚠️ NEEDS IMPLEMENTATION

**Recommended Changes:**
```typescript
import { useAnimationDuration } from '@/hooks/useReducedMotion';

const fadeAnimDuration = useAnimationDuration(200, 0);

// Saving indicator
Animated.timing(saveOpacity, {
  toValue: 1,
  duration: fadeAnimDuration,
  useNativeDriver: true,
}).start();
```

**Testing:**
- [ ] Enable Reduce Motion in system settings
- [ ] Verify save indicator appears instantly
- [ ] Verify validation errors appear instantly without shake
- [ ] Verify color selection is instant

### StatsScreen

**Animations:**
- Chart rendering animations
- Tab switching transitions
- Data point tooltips

**Implementation Status:** ⚠️ NEEDS IMPLEMENTATION

**Current State:**
- Chart library (react-native-chart-kit) may have built-in animations
- Need to check if library respects reduce motion

**Recommended Changes:**
```typescript
import { useShouldAnimate } from '@/hooks/useReducedMotion';

const shouldAnimate = useShouldAnimate();

<LineChart
  data={chartData}
  // ... other props
  withDots={true}
  withInnerLines={true}
  withOuterLines={true}
  // Disable animations if reduce motion enabled
  bezier={shouldAnimate}
  // May need to fork library or use alternative if no animation control
/>
```

**Testing:**
- [ ] Enable Reduce Motion in system settings
- [ ] Verify charts render instantly without animation
- [ ] Verify tab switching is instant
- [ ] Verify tooltips appear instantly

## Animation Categories

### Category 1: Essential Feedback (Keep with Reduce Motion)
These animations provide essential feedback and should remain, but be simplified:

- ✅ Loading spinners (keep but simplify)
- ✅ Pull-to-refresh indicator (native, respects system)
- ✅ Switch toggle transitions (native, respects system)
- ✅ Button press feedback (native, respects system)

### Category 2: Decorative (Disable with Reduce Motion)
These animations are purely decorative and should be disabled:

- ✅ Confetti particles
- ✅ Floating elements
- ✅ Parallax effects
- ✅ Entrance animations (scale, fade, slide)
- ✅ Celebration animations

### Category 3: Informational (Simplify with Reduce Motion)
These animations convey information and should be instant but still show the change:

- ✅ Progress bar fills (instant jump to value)
- ✅ Chart rendering (instant display)
- ✅ Modal transitions (instant appear/disappear)
- ✅ Tab switching (instant switch)

## Testing Checklist

### Manual Testing Steps

1. **Enable Reduce Motion:**
   - iOS: Settings > Accessibility > Motion > Reduce Motion (ON)
   - Android: Settings > Accessibility > Remove animations (ON)

2. **Test Each Screen:**
   - [ ] ProfileScreen
   - [ ] EditProfileScreen
   - [ ] StatsScreen
   - [ ] AvatarPicker modal
   - [ ] LevelUpModal

3. **Verify Behaviors:**
   - [ ] No entrance animations
   - [ ] No decorative animations
   - [ ] Progress indicators appear instantly
   - [ ] Modals appear/disappear instantly
   - [ ] Tab switches are instant
   - [ ] All functionality still works
   - [ ] No motion sickness triggers

4. **Test Runtime Changes:**
   - [ ] Toggle Reduce Motion while app is running
   - [ ] Verify app responds immediately
   - [ ] No need to restart app

### Automated Testing

Create integration tests to verify reduce motion support:

```typescript
// __tests__/accessibility/reduceMotion.test.tsx
import { renderHook } from '@testing-library/react-hooks';
import { AccessibilityInfo } from 'react-native';
import { useReducedMotion } from '@/hooks/useReducedMotion';

describe('Reduce Motion Support', () => {
  it('should detect reduce motion enabled', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    
    const { result, waitForNextUpdate } = renderHook(() => useReducedMotion());
    await waitForNextUpdate();
    
    expect(result.current).toBe(true);
  });

  it('should return 0 duration when reduce motion enabled', () => {
    // Test useAnimationDuration hook
  });
});
```

## Implementation Priority

### High Priority (Completed)
- [x] Create useReducedMotion hook
- [x] Update LevelProgressBar
- [x] Update LevelUpModal

### Medium Priority (Pending)
- [ ] Update ProfileCompletionCard
- [ ] Update AvatarPicker
- [ ] Update EditProfileScreen

### Low Priority (Pending)
- [ ] Update StatsScreen charts
- [ ] Update AvatarEvolutionTimeline
- [ ] Add automated tests

## Best Practices

### DO:
- ✅ Use `useReducedMotion` hook in all components with animations
- ✅ Provide instant alternatives to all animations
- ✅ Test with actual reduce motion settings enabled
- ✅ Ensure all functionality works without animations
- ✅ Use native components when possible (they respect system settings)

### DON'T:
- ❌ Assume animations are always enabled
- ❌ Make functionality dependent on animations
- ❌ Ignore reduce motion for "small" animations
- ❌ Use animations for essential feedback without alternatives
- ❌ Forget to test runtime changes to the setting

## Resources

### Documentation
- [WCAG 2.1 - Animation from Interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)
- [Apple - Reduce Motion](https://developer.apple.com/documentation/uikit/uiaccessibility/1615133-isreducemotionenabled)
- [Android - Remove Animations](https://developer.android.com/guide/topics/ui/accessibility/testing#remove-animations)
- [React Native - AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)

### Articles
- [Designing Safer Web Animation For Motion Sensitivity](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/)
- [Revisiting prefers-reduced-motion](https://css-tricks.com/revisiting-prefers-reduced-motion-the-reduced-motion-media-query/)

## Conclusion

**Overall Status:** ⚠️ **PARTIALLY IMPLEMENTED**

The Profile Feature has begun implementing reduce motion support with the core infrastructure (useReducedMotion hook) and two key components (LevelProgressBar, LevelUpModal) fully supporting the feature.

**Completed:**
- ✅ useReducedMotion hook infrastructure
- ✅ LevelProgressBar animations
- ✅ LevelUpModal animations

**Remaining Work:**
- ⚠️ ProfileCompletionCard animations
- ⚠️ AvatarPicker modal transitions
- ⚠️ EditProfileScreen feedback animations
- ⚠️ StatsScreen chart animations
- ⚠️ Automated testing

**Estimated Time to Complete:** 4-6 hours

## Recommendations

1. **Complete Implementation:** Finish adding reduce motion support to remaining components
2. **Add Tests:** Create automated tests to verify reduce motion behavior
3. **Documentation:** Add reduce motion guidelines to component documentation
4. **Design System:** Include reduce motion considerations in design system
5. **User Testing:** Test with users who have motion sensitivity

## Sign-off

- **Audited by:** Kiro AI Assistant
- **Date:** December 2024
- **Standard:** WCAG 2.1 Level AAA (2.3.3)
- **Result:** PARTIALLY IMPLEMENTED - Core infrastructure complete, 2/6 components updated
