# Navigation Debug Guide

## Expected Console Output Sequence

After reloading the app, you should see logs in this order:

### 1. Layout Initialization
```
🔷 [_layout.tsx] useEffect triggered - starting initialization
🔶 [_layout.tsx] Render: showing loading screen (storageReady=false)
🚀 [_layout.tsx] Initializing storage systems...
```

### 2. Database Initialization (Already Fixed ✅)
```
🟢 [offlineStorage] Starting database initialization...
🔵 [offlineStorage] Opening database for the first time...
🔵 [offlineStorage] Database opened successfully
🟢 [offlineStorage] Creating offline_actions table...
✓ Offline database tables created successfully
✓ Offline database initialized
```

### 3. Storage Complete
```
✅ [_layout.tsx] Storage initialization successful
✅ [_layout.tsx] Offline queue processed
✅ [_layout.tsx] Setting storageReady to true
✅ [_layout.tsx] storageReady is now true, app should navigate
```

### 4. App Navigation (The Problem Area)
```
🟢 [_layout.tsx] Render: storage ready, showing app structure with <Slot />
🔷 [index.tsx] Render called
🔷 [index.tsx] Component mounted
🔷 [index.tsx] Attempting navigation to dashboard...
🔷 [index.tsx] Executing router.replace...
```

## If You See This Error:
```
ERROR  [Error: No filename found. This is likely a bug in expo-router.]
```

**Check:**
1. Does it appear BEFORE or AFTER the `🔷 [index.tsx]` logs?
2. Is there any other error message with it?
3. Share the FULL console output from when you reload

## Quick Actions

### Reload App
- **Android**: Press `r` twice in terminal OR `Cmd+M` → Reload
- **iOS**: Press `Cmd+R` in simulator

### Clear Everything (Nuclear Option)
```bash
# Stop the app (Ctrl+C)
npm run clear:cache
rm -rf ~/Library/Developer/CoreSimulator/Devices/*/data/Containers/Data/Application/*/Documents/*.db
npm start -- --clear
```

## Next Steps

After reloading, copy and paste the **last 50 lines** of console output here so we can see exactly where it's failing.
