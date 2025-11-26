/**
 * Storybook Entry Point
 *
 * Main entry for React Native Storybook UI.
 * This file initializes the Storybook UI and loads all stories.
 */

import { getStorybookUI } from '@storybook/react-native';

import './storybook.requires';

const StorybookUIRoot = getStorybookUI({
  // Customize Storybook options here
  enableWebsockets: false, // Enable if using remote control
  onDeviceUI: true,
  shouldPersistSelection: true,
});

export default StorybookUIRoot;
