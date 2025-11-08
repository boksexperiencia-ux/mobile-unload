# Profile Feature Troubleshooting Guide

## Table of Contents

1. [Common Issues](#common-issues)
2. [Profile Display Issues](#profile-display-issues)
3. [Avatar Upload Issues](#avatar-upload-issues)
4. [Level and XP Issues](#level-and-xp-issues)
5. [Permission Issues](#permission-issues)
6. [Sync and Offline Issues](#sync-and-offline-issues)
7. [Performance Issues](#performance-issues)
8. [Dev Menu Issues](#dev-menu-issues)
9. [Testing Issues](#testing-issues)
10. [Error Messages](#error-messages)

---

## Common Issues

### Profile Not Loading

**Symptoms**:
- Blank screen when navigating to profile
- Loading spinner that never completes
- "Failed to load profile" error

**Possible Causes**:
1. Network connectivity issues
2. Redux state not initialized
3. User not authenticated
4. API endpoint down

**Solutions**:

1. **Check network connection**:
   ```bash
   # Test API connectivity
   curl https://api.nestquest.app/health
   ```

2. **Verify Redux state**:
   ```typescript
   // In Redux DevTools or console
   store.getState().auth.user
   // Should return user object, not null
   ```

3. **Check authentication**:
   ```typescript
   // Verify token exists
   store.getState().auth.token
   // Should return JWT token string
   ```

4. **Clear cache and retry**:
   - Settings → Storage → Clear Cache
   - Force close app
   - Reopen and try again

5. **Check console for errors**:
   ```bash
   # Look for error messages
   npx react-native log-android
   # or
   npx react-native log-ios
   ```

### Profile Data Not Updating

**Symptoms**:
- Changes made in EditProfileScreen don't appear in ProfileScreen
- Profile completion percentage stuck
- XP not increasing after completing tasks

**Possible Causes**:
1. Auto-save not triggering
2. Redux state not updating
3. Offline mode with failed sync
4. Stale cache

**Solutions**:

1. **Force save**:
   - Make a change in EditProfileScreen
   - Wait 3 seconds for auto-save
   - Navigate back and check

2. **Check Redux updates**:
   ```typescript
   // Add logging to reducer
   console.log('Profile updated:', action.payload);
   ```

3. **Verify sync status**:
   - Check sync indicator in UI
   - Look for "Syncing..." or "Sync Failed" messages
   - Try manual sync if available

4. **Clear Redux Persist**:
   ```typescript
   // In app code or console
   import { persistor } from '@/store';
   persistor.purge();
   ```

5. **Pull to refresh**:
   - On ProfileScreen, pull down to refresh
   - This forces a fresh data fetch

---

## Profile Display Issues

### Avatar Not Displaying

**Symptoms**:
- Broken image icon instead of avatar
- Default avatar showing instead of custom
- Avatar appears in some places but not others

**Possible Causes**:
1. Image URL invalid or expired
2. Network issue loading image
3. Image format not supported
4. Cache issue

**Solutions**:

1. **Check image URL**:
   ```typescript
   console.log('Avatar URL:', user.avatar);
   // Should be valid HTTPS URL
   ```

2. **Test URL directly**:
   - Copy avatar URL
   - Open in browser
   - Verify image loads

3. **Clear image cache**:
   ```typescript
   import FastImage from 'react-native-fast-image';
   FastImage.clearMemoryCache();
   FastImage.clearDiskCache();
   ```

4. **Re-upload avatar**:
   - Go to EditProfileScreen
   - Select new avatar
   - Save and verify

5. **Check image format**:
   - Supported: JPEG, PNG, WebP
   - Not supported: GIF, BMP, TIFF

### Profile Completion Percentage Wrong

**Symptoms**:
- Percentage doesn't match completed sections
- Stuck at certain percentage
- Shows >100% or negative values

**Possible Causes**:
1. Calculation logic error
2. Stale data in Redux
3. Missing profile fields
4. Weight configuration mismatch

**Solutions**:

1. **Recalculate manually**:
   ```typescript
   import { profileCompletionService } from '@/services';
   const completion = profileCompletionService.calculateCompletion(user);
   console.log('Calculated completion:', completion);
   ```

2. **Verify section weights**:
   ```typescript
   // Check PROFILE_SECTIONS in profileCompletionService.ts
   // Total weight should equal 100
   const totalWeight = PROFILE_SECTIONS.reduce((sum, s) => sum + s.weight, 0);
   console.log('Total weight:', totalWeight); // Should be 100
   ```

3. **Check each section**:
   ```typescript
   PROFILE_SECTIONS.forEach(section => {
     const complete = section.checkComplete(user);
     console.log(`${section.id}: ${complete ? '✓' : '✗'}`);
   });
   ```

4. **Force recalculation**:
   - Log out and log back in
   - This triggers fresh calculation

### Achievements Not Showing

**Symptoms**:
- Achievement carousel empty
- Unlocked achievements not appearing
- Achievement count incorrect

**Possible Causes**:
1. Achievements not loaded from API
2. Filter hiding achievements
3. Redux state issue
4. Achievement unlock logic not triggered

**Solutions**:

1. **Check Redux state**:
   ```typescript
   const achievements = store.getState().gamification.achievements;
   console.log('Achievements:', achievements);
   ```

2. **Verify unlock conditions**:
   ```typescript
   // Check if achievement should be unlocked
   const achievement = achievements.find(a => a.id === 'profile-master');
   console.log('Unlock criteria:', achievement.criteria);
   console.log('User progress:', user.profileCompletionPercentage);
   ```

3. **Force achievement check**:
   ```typescript
   import { checkAchievements } from '@/services/gamificationService';
   await checkAchievements(userId);
   ```

4. **Clear and reload**:
   - Pull to refresh on ProfileScreen
   - Or restart app

---

## Avatar Upload Issues

### Upload Fails

**Symptoms**:
- "Upload failed" error message
- Upload progress stuck at certain percentage
- Image selected but not uploaded

**Possible Causes**:
1. Network connectivity
2. File size too large
3. Invalid image format
4. Server error
5. Insufficient permissions

**Solutions**:

1. **Check file size**:
   ```typescript
   import RNFS from 'react-native-fs';
   const stats = await RNFS.stat(imageUri);
   console.log('File size:', stats.size / 1024, 'KB');
   // Should be < 5MB before compression
   ```

2. **Verify compression**:
   ```typescript
   // Check compression settings in avatarService
   const compressed = await avatarService.compressImage(imageUri);
   const compressedStats = await RNFS.stat(compressed);
   console.log('Compressed size:', compressedStats.size / 1024, 'KB');
   // Should be < 500KB
   ```

3. **Test with smaller image**:
   - Try uploading a very small image (< 100KB)
   - If successful, issue is with compression

4. **Check network**:
   ```bash
   # Test upload endpoint
   curl -X POST https://api.nestquest.app/avatars \
     -H "Authorization: Bearer $TOKEN" \
     -F "file=@test.jpg"
   ```

5. **Review error logs**:
   ```typescript
   // Add detailed logging in avatarService
   try {
     await uploadToStorage(imageUri);
   } catch (error) {
     console.error('Upload error:', {
       message: error.message,
       code: error.code,
       response: error.response,
     });
   }
   ```

### Image Quality Poor After Upload

**Symptoms**:
- Uploaded avatar looks pixelated
- Colors look washed out
- Image appears blurry

**Possible Causes**:
1. Over-compression
2. Incorrect image dimensions
3. Format conversion issues

**Solutions**:

1. **Adjust compression quality**:
   ```typescript
   // In avatarService.ts
   const compressed = await ImageManipulator.manipulateAsync(
     imageUri,
     [{ resize: { width: 512 } }],
     { compress: 0.9, format: SaveFormat.JPEG } // Increase from 0.8 to 0.9
   );
   ```

2. **Use higher resolution source**:
   - Take photo with higher quality setting
   - Select larger image from gallery

3. **Try PNG format**:
   ```typescript
   { compress: 1.0, format: SaveFormat.PNG }
   ```

### Cropping Not Working

**Symptoms**:
- Crop interface doesn't appear
- Cropped image not saved correctly
- Crop area not adjustable

**Possible Causes**:
1. Image picker library issue
2. Crop library not installed
3. Image format incompatibility

**Solutions**:

1. **Verify library installation**:
   ```bash
   npm list react-native-image-crop-picker
   # Should show installed version
   ```

2. **Reinstall library**:
   ```bash
   npm uninstall react-native-image-crop-picker
   npm install react-native-image-crop-picker
   cd ios && pod install && cd ..
   ```

3. **Check permissions**:
   ```typescript
   import { check, request, PERMISSIONS } from 'react-native-permissions';
   
   const status = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);
   if (status !== 'granted') {
     await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
   }
   ```

4. **Use alternative cropping**:
   ```typescript
   // Fallback to ImageManipulator
   import * as ImageManipulator from 'expo-image-manipulator';
   
   const cropped = await ImageManipulator.manipulateAsync(
     imageUri,
     [{ crop: { originX: 0, originY: 0, width: 512, height: 512 } }]
   );
   ```

---

## Level and XP Issues

### XP Not Increasing

**Symptoms**:
- Completed tasks but XP unchanged
- XP bar not filling
- Level not increasing despite XP gain

**Possible Causes**:
1. XP award logic not triggered
2. Redux action not dispatched
3. XP calculation error
4. Sync issue

**Solutions**:

1. **Verify XP award**:
   ```typescript
   // Check if XP was awarded
   console.log('XP before:', user.xp);
   await completeTask(taskId);
   console.log('XP after:', user.xp);
   ```

2. **Check Redux action**:
   ```typescript
   // Add logging to reducer
   case 'gamification/awardXP':
     console.log('Awarding XP:', action.payload);
     return {
       ...state,
       user: {
         ...state.user,
         xp: state.user.xp + action.payload.amount,
       },
     };
   ```

3. **Force XP recalculation**:
   ```typescript
   import { recalculateXP } from '@/services/gamificationService';
   await recalculateXP(userId);
   ```

4. **Check XP formula**:
   ```typescript
   // Verify level calculation
   const level = calculateLevel(xp);
   console.log(`XP: ${xp}, Level: ${level}`);
   ```

### Level-Up Modal Not Appearing

**Symptoms**:
- Level increased but no celebration
- Modal appears late or not at all
- Modal appears multiple times

**Possible Causes**:
1. useLevelUpDetection hook not used
2. Modal visibility state issue
3. Level change not detected
4. Pro mode using toast instead

**Solutions**:

1. **Verify hook usage**:
   ```typescript
   // In ProfileScreen.tsx
   const { isModalVisible, currentEvent, handleDismiss } = useLevelUpDetection();
   ```

2. **Check level detection**:
   ```typescript
   // In useLevelUpDetection.ts
   useEffect(() => {
     console.log('Previous level:', prevLevelRef.current);
     console.log('Current level:', user?.level);
     if (user && user.level > prevLevelRef.current) {
       console.log('Level up detected!');
     }
   }, [user?.level]);
   ```

3. **Verify mode**:
   ```typescript
   const { mode } = useTheme();
   console.log('Current mode:', mode);
   // Pro mode shows toast, Play mode shows modal
   ```

4. **Check event queue**:
   ```typescript
   const levelUpQueue = useAppSelector(selectLevelUpQueue);
   console.log('Level-up queue:', levelUpQueue);
   ```

### XP Calculation Incorrect

**Symptoms**:
- XP amount doesn't match expected
- Level progression too fast or slow
- XP to next level incorrect

**Possible Causes**:
1. XP formula error
2. Multiplier not applied
3. Bonus XP not calculated
4. Rounding errors

**Solutions**:

1. **Verify XP formula**:
   ```typescript
   // Standard formula: XP = baseXP * level^1.5
   function calculateXPForLevel(level: number): number {
     return Math.floor(100 * Math.pow(level, 1.5));
   }
   
   console.log('Level 1:', calculateXPForLevel(1)); // 100
   console.log('Level 2:', calculateXPForLevel(2)); // 282
   console.log('Level 5:', calculateXPForLevel(5)); // 1,118
   ```

2. **Check multipliers**:
   ```typescript
   // Verify streak multiplier
   const multiplier = 1 + (streak * 0.1); // 10% per day
   const finalXP = baseXP * multiplier;
   console.log(`Base: ${baseXP}, Multiplier: ${multiplier}, Final: ${finalXP}`);
   ```

3. **Audit XP sources**:
   ```typescript
   // Log all XP awards
   const xpHistory = await getXPHistory(userId, 'today');
   xpHistory.forEach(entry => {
     console.log(`${entry.source}: +${entry.amount} XP`);
   });
   ```

---

## Permission Issues

### Permission Changes Not Saving

**Symptoms**:
- Toggle permissions but they revert
- "Save" button doesn't work
- Changes not reflected for child user

**Possible Causes**:
1. Validation error
2. API call failing
3. Redux not updating
4. Insufficient permissions to change

**Solutions**:

1. **Check validation**:
   ```typescript
   // Verify at least one parent remains
   const parents = familyMembers.filter(m => m.role === 'parent');
   if (parents.length < 1) {
     console.error('Cannot remove last parent');
   }
   ```

2. **Test API call**:
   ```bash
   curl -X PUT https://api.nestquest.app/family/members/$MEMBER_ID/permissions \
     -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"permissions": ["missions.view", "missions.complete"]}'
   ```

3. **Check Redux update**:
   ```typescript
   // Add logging
   case 'family/updateMemberPermissions':
     console.log('Updating permissions:', action.payload);
     // ...
   ```

4. **Verify parent role**:
   ```typescript
   const currentUser = store.getState().auth.user;
   if (currentUser.role !== 'parent') {
     console.error('Only parents can change permissions');
   }
   ```

### Child Can Access Restricted Features

**Symptoms**:
- Child can view/edit features they shouldn't
- Permission checks not working
- Restrictions not enforced

**Possible Causes**:
1. Permission check not implemented
2. Custom permissions overriding role
3. Permission service not used
4. Cache issue

**Solutions**:

1. **Add permission check**:
   ```typescript
   import { permissionService } from '@/services';
   
   function BudgetScreen() {
     const user = useAppSelector(selectCurrentUser);
     const canEdit = permissionService.hasPermission(user.id, 'budget.edit');
     
     if (!canEdit) {
       return <Text>View Only</Text>;
     }
     
     // ... editable UI
   }
   ```

2. **Verify permission logic**:
   ```typescript
   const permissions = permissionService.getUserPermissions(userId);
   console.log('User permissions:', permissions);
   ```

3. **Check custom permissions**:
   ```typescript
   const member = familyMembers.find(m => m.id === userId);
   console.log('Custom permissions:', member.customPermissions);
   // Custom permissions override role defaults
   ```

4. **Clear permission cache**:
   ```typescript
   permissionService.clearCache();
   ```

### Permission Matrix Not Loading

**Symptoms**:
- Empty permission matrix
- Loading spinner indefinitely
- Error loading permissions

**Possible Causes**:
1. Family members not loaded
2. API error
3. Redux state issue

**Solutions**:

1. **Check family members**:
   ```typescript
   const familyMembers = store.getState().family.members;
   console.log('Family members:', familyMembers);
   ```

2. **Verify API call**:
   ```bash
   curl https://api.nestquest.app/family/members \
     -H "Authorization: Bearer $TOKEN"
   ```

3. **Force reload**:
   ```typescript
   dispatch(fetchFamilyMembers());
   ```

---

## Sync and Offline Issues

### Changes Not Syncing

**Symptoms**:
- "Syncing..." indicator stuck
- Changes made offline not appearing online
- "Sync Failed" error

**Possible Causes**:
1. Network connectivity
2. Sync queue full
3. Conflict resolution failing
4. API error

**Solutions**:

1. **Check sync queue**:
   ```typescript
   const syncQueue = store.getState().sync.queue;
   console.log('Pending syncs:', syncQueue.length);
   syncQueue.forEach(item => {
     console.log(`${item.type}: ${item.status}`);
   });
   ```

2. **Force sync**:
   ```typescript
   import { syncService } from '@/services';
   await syncService.syncNow();
   ```

3. **Clear failed syncs**:
   ```typescript
   dispatch(clearFailedSyncs());
   ```

4. **Check conflict resolution**:
   ```typescript
   // Review conflict resolution strategy
   const conflicts = syncQueue.filter(item => item.status === 'conflict');
   conflicts.forEach(conflict => {
     console.log('Conflict:', conflict);
     // Manual resolution may be needed
   });
   ```

### Offline Mode Not Working

**Symptoms**:
- Can't view profile offline
- "No internet connection" error
- Data not cached

**Possible Causes**:
1. Redux Persist not configured
2. Cache not populated
3. Offline detection not working

**Solutions**:

1. **Verify Redux Persist**:
   ```typescript
   import { persistor } from '@/store';
   console.log('Persist state:', persistor.getState());
   ```

2. **Check cache**:
   ```typescript
   import AsyncStorage from '@react-native-async-storage/async-storage';
   const keys = await AsyncStorage.getAllKeys();
   console.log('Cached keys:', keys);
   ```

3. **Test offline detection**:
   ```typescript
   import NetInfo from '@react-native-community/netinfo';
   const state = await NetInfo.fetch();
   console.log('Network state:', state);
   ```

4. **Populate cache**:
   - Go online
   - Navigate to profile
   - Wait for data to load
   - Go offline and test

---

## Performance Issues

### Profile Screen Slow to Load

**Symptoms**:
- Takes >2 seconds to render
- Laggy animations
- App freezes when opening profile

**Possible Causes**:
1. Too many components rendering
2. Large images not optimized
3. Expensive calculations on render
4. Memory leak

**Solutions**:

1. **Profile render time**:
   ```typescript
   import { PerformanceMonitor } from '@/services/performance';
   
   function ProfileScreen() {
     useEffect(() => {
       const monitor = PerformanceMonitor.start('profile_screen_load');
       return () => {
         const duration = monitor.end();
         console.log('Profile load time:', duration, 'ms');
         // Target: < 500ms
       };
     }, []);
   }
   ```

2. **Optimize images**:
   ```typescript
   import FastImage from 'react-native-fast-image';
   
   <FastImage
     source={{ uri: avatar, priority: FastImage.priority.high }}
     resizeMode={FastImage.resizeMode.cover}
   />
   ```

3. **Memoize expensive calculations**:
   ```typescript
   const completion = useMemo(
     () => profileCompletionService.calculateCompletion(user),
     [user.id, user.avatar, user.bio, user.preferences]
   );
   ```

4. **Use React.memo**:
   ```typescript
   export const ProfileCompletionCard = React.memo(({ completion }) => {
     // ...
   });
   ```

### Scrolling Laggy

**Symptoms**:
- Achievement carousel stutters
- List scrolling not smooth
- Frame drops during scroll

**Possible Causes**:
1. Not using FlatList
2. Too many items rendering
3. Complex item components
4. Images loading during scroll

**Solutions**:

1. **Use FlatList**:
   ```typescript
   <FlatList
     data={achievements}
     renderItem={({ item }) => <AchievementCard achievement={item} />}
     keyExtractor={item => item.id}
     getItemLayout={(data, index) => ({
       length: ITEM_HEIGHT,
       offset: ITEM_HEIGHT * index,
       index,
     })}
     windowSize={5}
     maxToRenderPerBatch={10}
     removeClippedSubviews={true}
   />
   ```

2. **Optimize item components**:
   ```typescript
   const AchievementCard = React.memo(({ achievement }) => {
     // ...
   });
   ```

3. **Lazy load images**:
   ```typescript
   <FastImage
     source={{ uri: achievement.icon }}
     resizeMode="contain"
   />
   ```

### Memory Usage High

**Symptoms**:
- App crashes after using profile feature
- Device becomes slow
- "Out of memory" errors

**Possible Causes**:
1. Image cache not cleared
2. Memory leaks in components
3. Too many images loaded
4. Large Redux state

**Solutions**:

1. **Clear image cache**:
   ```typescript
   import FastImage from 'react-native-fast-image';
   FastImage.clearMemoryCache();
   ```

2. **Check for memory leaks**:
   ```typescript
   useEffect(() => {
     const subscription = someObservable.subscribe();
     
     return () => {
       subscription.unsubscribe(); // Important!
     };
   }, []);
   ```

3. **Limit loaded images**:
   ```typescript
   // Only load visible achievements
   const visibleAchievements = achievements.slice(0, 6);
   ```

4. **Monitor memory**:
   ```bash
   # iOS
   instruments -t "Allocations" -D trace.trace -w $DEVICE_ID $APP_PATH
   
   # Android
   adb shell dumpsys meminfo com.nestquest.mobile
   ```

---

## Dev Menu Issues

### Dev Menu Not Opening

**Symptoms**:
- Shake gesture doesn't work
- No dev menu appears
- Keyboard shortcut doesn't work

**Solutions**:

See [Dev Menu Guide](./DEV_MENU_GUIDE.md#troubleshooting) for detailed troubleshooting.

### Scenario Not Switching

**Symptoms**:
- Tap scenario button but data doesn't change
- Wrong scenario displayed

**Solutions**:

See [Dev Menu Guide](./DEV_MENU_GUIDE.md#troubleshooting) for detailed troubleshooting.

---

## Testing Issues

### Tests Failing

**Symptoms**:
- Unit tests fail unexpectedly
- Integration tests timeout
- Snapshot tests don't match

**Solutions**:

1. **Update snapshots**:
   ```bash
   npm test -- -u
   ```

2. **Check test environment**:
   ```typescript
   // Verify mocks are set up
   jest.mock('@/services/avatarService');
   ```

3. **Increase timeout**:
   ```typescript
   it('uploads avatar', async () => {
     // ...
   }, 10000); // 10 second timeout
   ```

4. **Check async handling**:
   ```typescript
   await waitFor(() => {
     expect(getByText('Saved')).toBeTruthy();
   });
   ```

### Mock Data Not Working

**Symptoms**:
- Mock data not injecting
- Tests using real API
- Unexpected data in tests

**Solutions**:

1. **Verify mock setup**:
   ```typescript
   import { injectMockData } from '@/data/injectMockData';
   
   beforeEach(() => {
     injectMockData('new-user');
   });
   ```

2. **Check mock implementation**:
   ```typescript
   jest.mock('@/services/api', () => ({
     get: jest.fn(),
     post: jest.fn(),
   }));
   ```

3. **Clear mocks between tests**:
   ```typescript
   afterEach(() => {
     jest.clearAllMocks();
   });
   ```

---

## Error Messages

### "Failed to load profile"

**Cause**: API request failed or returned error

**Solution**:
1. Check network connection
2. Verify API endpoint is accessible
3. Check authentication token
4. Review API logs for errors

### "Upload failed: File too large"

**Cause**: Image exceeds size limit after compression

**Solution**:
1. Use smaller source image
2. Increase compression in avatarService
3. Check compression settings

### "Permission denied"

**Cause**: User doesn't have required permission

**Solution**:
1. Verify user role
2. Check custom permissions
3. Have parent grant permission
4. Review permission matrix

### "Sync conflict detected"

**Cause**: Changes made on multiple devices conflict

**Solution**:
1. Review conflicting changes
2. Choose which version to keep
3. Manually resolve conflict
4. Sync again

### "Invalid profile data"

**Cause**: Profile data doesn't pass validation

**Solution**:
1. Check field requirements
2. Verify data types
3. Review validation rules
4. Fix invalid fields

---

## Getting Help

If you can't resolve an issue:

1. **Check logs**:
   ```bash
   npx react-native log-ios
   npx react-native log-android
   ```

2. **Enable debug mode**:
   ```typescript
   // In app config
   DEBUG: true
   ```

3. **Reproduce with dev menu**:
   - Use test scenarios to isolate issue
   - Document steps to reproduce

4. **Report bug**:
   - Include error messages
   - Include device/OS info
   - Include steps to reproduce
   - Include relevant logs

5. **Contact support**:
   - Email: dev-support@nestquest.app
   - Slack: #profile-feature-help
   - GitHub: Open an issue

---

*Last updated: November 7, 2025*
