#!/bin/bash

echo "🧹 Cleaning all processes and caches..."
echo ""

# Kill all node processes
killall node 2>/dev/null || true
killall "Expo Go" 2>/dev/null || true

# Clear ports
lsof -ti:8081,19000,19001,19002 | xargs kill -9 2>/dev/null || true

# Clear caches
rm -rf node_modules/.cache
rm -rf .expo
rm -rf ~/Library/Developer/Xcode/DerivedData/* 2>/dev/null || true

# Clear Metro cache
npm run clear:cache 2>/dev/null || true

echo ""
echo "✅ Everything cleaned!"
echo ""
echo "🚀 Starting app with --clear flag..."
echo ""
echo "📱 Expected console output:"
echo "  🔷 Blue diamonds = Layout lifecycle"
echo "  🟢 Green circles = Database success"
echo "  ✅ Checkmarks = All systems go"
echo ""

# Start with clear
npm start -- --clear
