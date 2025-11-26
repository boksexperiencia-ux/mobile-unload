/**
 * Storybook Preview Configuration
 *
 * Global decorators, parameters, and preview settings.
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import type { Preview } from '@storybook/react';
import { theme } from '../src/config/theme';

// Global decorator to wrap all stories
const withThemeProvider = (Story: React.ComponentType) => (
  <View style={styles.container}>
    <Story />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.background,
  },
});

const preview: Preview = {
  decorators: [withThemeProvider],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    backgrounds: {
      default: 'light',
      values: [
        { name: 'light', value: theme.colors.background },
        { name: 'dark', value: '#1f2937' },
        { name: 'surface', value: theme.colors.surface },
      ],
    },
  },
};

export default preview;
