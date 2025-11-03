#!/bin/bash

# Complete Restart Test Script for Database Fix
# This ensures a completely fresh start

echo "🧹 STEP 1: Killing all processes..."
killall node 2>/dev/null || true
killall Simulator 2>/dev/null || true
killall "Expo Go" 2>/dev/null || true
sleep 2

echo ""
echo "🗑️  STEP 2: Deleting old database files..."
find ~/Library/Developer/CoreSimulator/Devices -name "nestquest_offline.db" -delete 2>/dev/null || true
find ~/Library/Developer/CoreSimulator/Devices -name "*.db" -delete 2>/dev/null || true
echo "✓ Database files deleted"

echo ""
echo "🧹 STEP 3: Clearing all caches..."
rm -rf node_modules/.cache
rm -rf .expo
rm -rf ~/Library/Developer/Xcode/DerivedData/*
npm run clear:cache
echo "✓ Caches cleared"

echo ""
echo "🔄 STEP 4: Reinstalling watchman (if available)..."
if command -v watchman &> /dev/null; then
    watchman watch-del-all 2>/dev/null || true
    echo "✓ Watchman cache cleared"
else
    echo "⚠️  Watchman not installed (optional)"
fi

echo ""
echo "✅ Clean slate ready!"
echo ""
echo "📱 NEXT STEPS:"
echo "1. Close the Simulator app completely"
echo "2. Run: npm start -- --clear"
echo "3. Press 'i' for iOS or 'a' for Android"
echo "4. Watch console for:"
echo "   🔵 [offlineStorage] messages"
echo "   🟢 [offlineStorage] messages"
echo "   ✓ success messages"
echo ""
echo "Expected console output:"
echo "🔵 [offlineStorage] Opening database for the first time..."
echo "🔵 [offlineStorage] Database opened successfully"
echo "🟢 [offlineStorage] Starting database initialization..."
echo "🟢 [offlineStorage] Creating offline_actions table..."
echo "🟢 [offlineStorage] offline_actions table created"
echo "✓ Offline database tables created successfully"
echo ""
