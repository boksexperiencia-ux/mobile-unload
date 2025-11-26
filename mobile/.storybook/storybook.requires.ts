/**
 * Storybook Requirements
 *
 * This file is auto-generated and loads all story files.
 * Run `npx sb-rn-get-stories` to regenerate this file.
 */

import { configure, addDecorator } from '@storybook/react-native';

// Import preview configurations
import preview from './preview';

// Apply decorators
if (preview.decorators) {
  preview.decorators.forEach((decorator) => addDecorator(decorator));
}

// Import all stories
const stories = [
  // UI Components
  require('../src/components/ui/Button.stories'),
  require('../src/components/ui/Card.stories'),
  require('../src/components/ui/Input.stories'),
  require('../src/components/ui/Modal.stories'),
  require('../src/components/ui/Typography.stories'),
];

// Configure stories
configure(() => stories, module);
