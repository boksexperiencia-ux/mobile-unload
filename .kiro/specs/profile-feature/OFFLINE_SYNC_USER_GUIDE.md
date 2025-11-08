# Offline Sync User Guide

## Overview
The Profile Feature now supports offline editing with automatic synchronization. This guide explains how the offline sync feature works from a user perspective.

## Visual Status Indicators

### Compact Indicator (Header)
Located in the top-right corner of the Edit Profile screen:

```
┌─────────────────────────────────────┐
│ ← Edit Profile        [Synced ✓]   │ ← Compact indicator
└─────────────────────────────────────┘
```

### Status States

#### 1. Offline
```
[🌐 Offline]
```
- **When**: No internet connection
- **Color**: Gray (#9CA3AF)
- **Icon**: Cloud with slash
- **Meaning**: Changes saved locally, will sync when online

#### 2. Syncing
```
[⟳ Syncing...]
```
- **When**: Uploading changes to server
- **Color**: Blue (primary color)
- **Icon**: Spinner animation
- **Meaning**: Changes being synchronized

#### 3. Synced
```
[✓ Synced ✓]
```
- **When**: All changes successfully saved
- **Color**: Green (#10B981)
- **Icon**: Checkmark circle
- **Meaning**: Everything up to date

#### 4. Sync Failed
```
[⚠ Sync Failed] [Retry]
```
- **When**: Sync attempt failed
- **Color**: Red (#EF4444)
- **Icon**: Alert circle
- **Button**: Retry button appears
- **Meaning**: Manual retry needed

## User Scenarios

### Scenario 1: Normal Online Editing
**Steps**:
1. User opens Edit Profile screen (online)
2. User changes name from "John" to "John Doe"
3. After 3 seconds of inactivity, auto-save triggers
4. Status shows "Syncing..." for 1-2 seconds
5. Status changes to "Synced ✓"
6. User sees green checkmark confirming save

**Timeline**:
```
0s: User types "John Doe"
3s: Auto-save triggered
3.1s: Status → "Syncing..."
4.5s: Sync complete
4.5s: Status → "Synced ✓"
6.5s: Status fades (returns to Save button)
```

### Scenario 2: Offline Editing
**Steps**:
1. User loses internet connection (airplane mode)
2. Status indicator shows "Offline"
3. User changes bio text
4. After 3 seconds, auto-save triggers
5. Changes saved to local database
6. Status remains "Offline"
7. User regains internet connection
8. Status changes to "Syncing..." automatically
9. Status changes to "Synced ✓" when complete

**Timeline**:
```
0s: Network disconnected
0.1s: Status → "Offline"
5s: User edits bio
8s: Auto-save (local only)
8.1s: Status → "Offline" (no change)
30s: Network reconnected
30.1s: Auto-sync triggered
30.2s: Status → "Syncing..."
32s: Sync complete
32s: Status → "Synced ✓"
```

### Scenario 3: Sync Failure and Retry
**Steps**:
1. User edits profile (online)
2. Sync attempt fails (server error)
3. Status shows "Sync Failed" with retry button
4. User taps "Retry" button
5. Sync succeeds on second attempt
6. Status shows "Synced ✓"

**Timeline**:
```
0s: User edits profile
3s: Auto-save triggered
3.1s: Status → "Syncing..."
5s: Server returns 500 error
5s: Status → "Sync Failed" [Retry]
10s: User taps "Retry"
10.1s: Status → "Syncing..."
11.5s: Sync succeeds
11.5s: Status → "Synced ✓"
```

### Scenario 4: Multiple Rapid Edits
**Steps**:
1. User changes name
2. User changes bio (before name syncs)
3. User changes favorite color (before bio syncs)
4. All changes queued in order
5. Sync processes queue sequentially
6. Status shows "Syncing..." until all complete

**Timeline**:
```
0s: Edit name → queued
2s: Edit bio → queued
4s: Edit color → queued
7s: Auto-save triggered (3s after last edit)
7.1s: Status → "Syncing..."
7.2s: Sync name (action 1)
7.8s: Sync bio (action 2)
8.4s: Sync color (action 3)
8.4s: Status → "Synced ✓"
```

## Detailed Indicator (Optional)

For debugging or advanced users, a detailed variant can be shown:

```
┌─────────────────────────────────────┐
│ ⚠ Sync Failed                       │
│ Network timeout after 30 seconds    │
│ 3 pending update(s)                 │
│                                     │
│ [        Retry Sync        ]        │
└─────────────────────────────────────┘
```

**Features**:
- Shows error message
- Shows pending update count
- Larger retry button
- More detailed status information

## Accessibility Features

### Screen Reader Announcements

#### Status Changes:
- "Offline" → "Your changes are saved locally and will sync when you're back online"
- "Syncing" → "Syncing your changes to the server"
- "Synced" → "All changes synced successfully"
- "Sync Failed" → "Sync failed: [error message]. Double tap retry button to try again"

#### Pending Updates:
- "3 pending updates" → "You have 3 profile updates waiting to sync"

### Keyboard Navigation:
- Tab to retry button when sync fails
- Enter/Space to activate retry
- Focus indicator visible on retry button

### Reduce Motion:
- Spinner animation disabled
- Status changes instant (no fade transitions)
- Maintains functionality without animations

## Technical Details

### Auto-Save Timing:
- **Debounce**: 3 seconds after last keystroke
- **Rationale**: Prevents excessive sync requests
- **Override**: Manual save button available

### Sync Priority:
- **High**: Profile fields, avatar (user-facing)
- **Medium**: Preferences (less critical)
- **Queue**: FIFO with priority sorting

### Retry Strategy:
- **Automatic**: Exponential backoff (1s, 2s, 4s, 8s, max 30s)
- **Manual**: Retry button for immediate retry
- **Max Retries**: 3 automatic attempts before requiring manual retry

### Conflict Resolution:
- **Strategy**: Last-write-wins
- **Behavior**: Most recent edit overwrites previous
- **Rationale**: Simple, predictable for single-user edits

## Error Messages

### User-Facing Messages:

#### Offline Queue Success:
```
"Changes saved locally and will sync when online"
```

#### Sync Failure:
```
"Failed to update profile"
```

#### Network Error:
```
"No internet connection. Changes saved locally."
```

#### Server Error:
```
"Server error. Your changes are saved and will retry automatically."
```

## Best Practices

### For Users:
1. **Don't worry about connectivity**: Edit anytime, sync happens automatically
2. **Check status indicator**: Green checkmark means everything is saved
3. **Use retry button**: If sync fails, tap retry when you have connection
4. **Wait for sync**: Don't close app immediately after editing

### For Developers:
1. **Test offline first**: Ensure local-first approach works
2. **Handle all error cases**: Network, server, validation errors
3. **Provide clear feedback**: Users should always know sync status
4. **Implement retry logic**: Don't leave users stuck with failed syncs
5. **Log sync events**: Track success/failure rates for monitoring

## Troubleshooting

### Issue: Status stuck on "Syncing..."
**Cause**: Network timeout or server not responding
**Solution**: Wait 30 seconds for timeout, then retry button appears

### Issue: Status shows "Offline" but I have internet
**Cause**: App hasn't detected network change yet
**Solution**: Pull down to refresh or restart app

### Issue: Changes not syncing
**Cause**: Validation error or server rejection
**Solution**: Check error message, fix validation issues, retry

### Issue: Multiple "Sync Failed" messages
**Cause**: Persistent network or server issues
**Solution**: Check internet connection, wait for server recovery, retry later

## Future Enhancements

### Planned Features:
1. **Sync History**: View log of recent sync operations
2. **Conflict Resolution UI**: Choose which version to keep
3. **Bandwidth Control**: Sync only on WiFi option
4. **Batch Sync**: Group multiple edits into one request
5. **Sync Progress**: Show percentage for large uploads

### Requested Features:
- Manual sync trigger (pull to refresh)
- Sync settings (auto-sync on/off)
- Sync notifications (toast on success/failure)
- Sync analytics (success rate, average time)

## Support

### Common Questions:

**Q: Will my changes be lost if I close the app while offline?**
A: No, changes are saved to local database and will sync when you're back online.

**Q: How long does sync take?**
A: Usually 1-2 seconds for profile updates, 3-5 seconds for avatar uploads.

**Q: What happens if I edit on two devices?**
A: Last edit wins. The most recent change will overwrite previous changes.

**Q: Can I disable auto-sync?**
A: Not currently, but this feature is planned for future release.

**Q: How do I know if sync failed?**
A: Status indicator shows "Sync Failed" in red with a retry button.

## Conclusion

The offline sync feature provides a seamless editing experience regardless of network connectivity. Users can edit their profile anytime, anywhere, with confidence that changes will be saved and synchronized automatically.

Key benefits:
- ✅ Edit offline without losing changes
- ✅ Automatic background synchronization
- ✅ Clear visual feedback on sync status
- ✅ Easy retry for failed syncs
- ✅ Fully accessible for all users
