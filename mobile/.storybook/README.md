# Storybook for NestQuest Mobile

This directory contains the Storybook configuration for documenting and developing UI components.

## Getting Started

### Installation

First, install the Storybook dependencies:

```bash
npm install --save-dev @storybook/react-native @storybook/addon-ondevice-controls @storybook/addon-ondevice-actions
```

### Running Storybook

There are two ways to run Storybook:

#### 1. In-App Storybook (Development Mode)

You can toggle Storybook mode in development by modifying `app/_layout.tsx`:

```typescript
// Temporarily change this to view Storybook
const SHOW_STORYBOOK = true; // Set to false for normal app

if (SHOW_STORYBOOK) {
  return <StorybookUIRoot />;
}
```

#### 2. Standalone Storybook Server (Recommended)

```bash
# Start the Storybook server
npm run storybook

# In another terminal, start the app
npm start
```

## File Structure

```
.storybook/
├── main.ts           # Main Storybook configuration
├── preview.tsx       # Global decorators and parameters
├── index.tsx         # Storybook UI entry point
├── storybook.requires.ts  # Story imports (auto-generated)
└── README.md         # This file

src/components/ui/
├── Button.tsx        # Component implementation
├── Button.stories.tsx # Component stories
└── ...
```

## Writing Stories

### Basic Story Structure

```typescript
import type { Meta, StoryObj } from '@storybook/react';
import { MyComponent, MyComponentProps } from './MyComponent';

const meta: Meta<MyComponentProps> = {
  title: 'Category/MyComponent',
  component: MyComponent,
  argTypes: {
    // Define controls for props
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
    },
  },
  args: {
    // Default props
    variant: 'primary',
  },
};

export default meta;

type Story = StoryObj<MyComponentProps>;

// Default story
export const Default: Story = {
  args: {
    // Story-specific props
  },
};

// Interactive story with render function
export const Interactive: Story = {
  render: () => <MyComponent onPress={() => console.log('Pressed')} />,
};
```

### Story Categories

Organize stories by category in the `title` field:

- `UI/Button` - Core UI components
- `Forms/Input` - Form-related components
- `Layout/Card` - Layout components
- `Features/Missions/MissionCard` - Feature-specific components

### Best Practices

1. **Document all variants**: Create stories for each prop variant
2. **Show states**: Include stories for loading, error, disabled states
3. **Add controls**: Use argTypes to make stories interactive
4. **Include real-world examples**: Show components in context
5. **Write descriptions**: Document when and how to use components

## Available Scripts

```bash
# Start Storybook server
npm run storybook

# Generate story requirements file
npx sb-rn-get-stories

# Build static Storybook (web only)
npm run build-storybook
```

## Adding New Stories

1. Create a `.stories.tsx` file next to your component
2. Import and configure the meta object
3. Export story variations
4. Run `npx sb-rn-get-stories` to update requirements
5. View in Storybook UI

## Troubleshooting

### Stories not showing up

Run `npx sb-rn-get-stories` to regenerate the requirements file.

### Hot reload not working

Try restarting both the Storybook server and Metro bundler.

### Styles not applying

Make sure decorators in `preview.tsx` include necessary providers (theme, etc.).
