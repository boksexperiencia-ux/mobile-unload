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
    'i18next',
  ],
  rules: {
    // React rules - relaxed
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    'react/display-name': 'off',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'off', // Too strict for mobile development
    
    // TypeScript rules - relaxed for mobile development
    '@typescript-eslint/no-unused-vars': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-empty-function': 'off',
    '@typescript-eslint/no-non-null-assertion': 'off',
    
    // React Native specific - relaxed
    'react-native/no-unused-styles': 'off',
    'react-native/split-platform-components': 'off',
    'react-native/no-inline-styles': 'off',
    'react-native/no-color-literals': 'off',
    'react-native/no-raw-text': 'off',
    
    // General rules - relaxed
    'no-console': 'off',
    'prefer-const': 'off',
    'no-var': 'warn',
    'object-shorthand': 'off',
    'prefer-template': 'off',
    'no-bitwise': 'off',
    'no-void': 'off',
    
    // Import rules - disabled for now
    // 'import/order': 'off',

    // i18next rules - enforce translation usage
    'i18next/no-literal-string': [
      'warn',
      {
        markupOnly: false,
        onlyAttribute: [],
        ignoreAttribute: ['style', 'className', 'testID', 'accessibilityLabel', 'type', 'name', 'id', 'key', 'source', 'uri'],
        ignoreCallee: ['console.log', 'console.error', 'console.warn', 'console.info', 'require', 'Alert.alert'],
        ignoreProperty: ['children', 'style', 'className'],
        ignore: [
          // Common non-translatable patterns
          /^[A-Z_]+$/, // Constants like 'MONTHLY', 'WEEKLY'
          /^[0-9]+$/, // Numbers
          /^[a-z-]+$/, // IDs, keys like 'user-id', 'button-primary'
          /^\$/, // Variable interpolation starting with $
          /^@/, // Paths starting with @
          /^\./, // File extensions
          /^\//,  // Paths starting with /
        ],
        validateTemplate: true,
      },
    ],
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
  overrides: [
    {
      // Exclude debug tools from i18n linting (internal dev tools)
      files: [
        'src/components/debug/**/*.{ts,tsx}',
        'src/screens/**/Debug*.{ts,tsx}',
        'src/features/**/debug/**/*.{ts,tsx}',
      ],
      rules: {
        'i18next/no-literal-string': 'off',
      },
    },
  ],
};