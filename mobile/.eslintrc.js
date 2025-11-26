module.exports = {
  root: true,
  extends: [
    '@react-native/eslint-config',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
    ecmaVersion: 2020,
    sourceType: 'module',
  },
  plugins: [
    'react',
    'react-hooks',
    'react-native',
    '@typescript-eslint',
  ],
  rules: {
    // React rules
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react/display-name': 'off',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn', // Enable to catch stale closure bugs
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],

    // TypeScript rules - relaxed for MVP, can be tightened later
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    '@typescript-eslint/no-explicit-any': 'off', // Disabled for MVP - many any types in codebase
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-empty-function': 'off', // Common pattern with event handlers
    '@typescript-eslint/no-non-null-assertion': 'off', // Disabled for MVP
    '@typescript-eslint/no-shadow': 'off', // Common pattern in closures

    // React Native specific - relaxed for MVP
    'react-native/no-unused-styles': 'warn',
    'react-native/split-platform-components': 'off',
    'react-native/no-inline-styles': 'off', // Disabled - many inline styles in codebase
    'react-native/no-color-literals': 'off', // Disabled - would require major theming refactor
    'react-native/no-raw-text': 'off',

    // General rules
    'no-console': 'off', // Disabled for MVP - console statements are guarded with __DEV__
    'prefer-const': 'warn',
    'no-var': 'error',
    'object-shorthand': 'off', // Disabled for MVP
    'prefer-template': 'off',
    'no-bitwise': 'off',
    'no-void': 'off',
    'no-catch-shadow': 'off', // Obsolete rule, IE8 support not needed
    'radix': 'off', // Disabled - parseInt works without radix in modern JS

    // Import rules - disabled for now
    // 'import/order': 'off',
  },
  settings: {
    react: {
      version: 'detect',
    },
  },
  env: {
    'react-native/react-native': true,
    es6: true,
    node: true,
    jest: true,
  },
  ignorePatterns: [
    'node_modules/',
    'android/',
    'ios/',
    '.expo/',
    'dist/',
    'build/',
    '*.config.js',
    '*.config.ts',
  ],
};