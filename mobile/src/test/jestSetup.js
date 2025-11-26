/**
 * Jest Setup - Runs before test environment
 * This file patches React Native modules to add missing methods
 * which are required by NativeBase v3 but not available in the test environment.
 */

// Patch PixelRatio first
const {PixelRatio} = require('react-native');
if (!PixelRatio.roundToNearestPixel) {
  PixelRatio.roundToNearestPixel = (size) => Math.round(size);
}

// Patch StyleSheet
const {StyleSheet} = require('react-native');
if (!StyleSheet.roundToNearestPixel) {
  StyleSheet.roundToNearestPixel = (size) => Math.round(size);
}

// Also patch the default export if it exists
if (StyleSheet.default && !StyleSheet.default.roundToNearestPixel) {
  StyleSheet.default.roundToNearestPixel = (size) => Math.round(size);
}

// Patch Dimensions
const {Dimensions} = require('react-native');
if (!Dimensions.get) {
  Dimensions.get = () => ({ width: 375, height: 812, scale: 2, fontScale: 1 });
}
if (!Dimensions.addEventListener) {
  Dimensions.addEventListener = () => ({ remove: () => {} });
}
if (!Dimensions.removeEventListener) {
  Dimensions.removeEventListener = () => {};
}

// Patch Platform
const {Platform} = require('react-native');
if (!Platform.OS) {
  Platform.OS = 'ios';
}
if (!Platform.Version) {
  Platform.Version = '14.0';
}
if (!Platform.select) {
  Platform.select = (obj) => obj.ios || obj.default;
}

// Mock expo-notifications
jest.mock('expo-notifications', () => ({
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
  getAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve([])),
  setNotificationHandler: jest.fn(),
}));
