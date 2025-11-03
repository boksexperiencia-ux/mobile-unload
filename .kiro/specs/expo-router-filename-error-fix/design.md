# Design Document

## Overview

The "No filename found" error in expo-router typically occurs due to route resolution issues, missing index files, or improper file naming conventions. Based on analysis of the current codebase, the error likely stems from:

1. **Route Group Resolution Issues**: The nested structure `(drawer)/(tabs)` may have ambiguous route resolution
2. **Missing or Improper Index Files**: Index files that don't properly export default components
3. **Circular Redirect Patterns**: Multiple redirects that create resolution loops
4. **Metro Bundler Cache Issues**: Stale cache causing outdated route mappings

## Architecture

### Current Route Structure Analysis
```
app/
├── _layout.tsx ✅ (Root layout with providers)
├── index.tsx ⚠️ (Direct redirect - potential issue)
├── (auth)/
│   ├── _layout.tsx ✅
│   ├── sign-in.tsx ✅
│   └── sign-up.tsx ✅
├── (drawer)/
│   ├── _layout.tsx ✅ (Drawer configuration)
│   ├── index.tsx ⚠️ (Redirect to tabs - potential loop)
│   ├── (tabs)/
│   │   ├── _layout.tsx ✅ (Tab configuration)
│   │   ├── index.tsx ⚠️ (Redirect to dashboard - potential loop)
│   │   ├── dashboard.tsx ✅
│   │   ├── tasks.tsx ✅
│   │   ├── quests.tsx ✅
│   │   ├── achievements.tsx ✅
│   │   └── store.tsx ✅
│   └── [other-screens].tsx ✅
└── (modals)/
    ├── _layout.tsx ✅
    └── help.tsx ✅
```

### Identified Issues

1. **Redirect Chain Problem**: 
   - `app/index.tsx` → `/(drawer)/(tabs)/dashboard`
   - `app/(drawer)/index.tsx` → `/(drawer)/(tabs)`
   - `app/(drawer)/(tabs)/index.tsx` → `/(drawer)/(tabs)/dashboard`

2. **Route Resolution Ambiguity**: Multiple paths to the same destination creating confusion in expo-router's resolution algorithm

3. **Missing Explicit Route Definitions**: Relying on file-based routing without explicit route configuration

## Components and Interfaces

### 1. Route Configuration Service
```typescript
interface RouteConfig {
  path: string;
  component: React.ComponentType;
  layout?: React.ComponentType;
  fallback?: React.ComponentType;
}

interface RouteValidator {
  validateRouteStructure(): ValidationResult;
  checkForCircularRedirects(): CircularRedirectResult;
  verifyFileConventions(): FileConventionResult;
}
```

### 2. Enhanced Error Boundary
```typescript
interface RouterErrorBoundaryProps {
  fallbackComponent?: React.ComponentType;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  enableDebugMode?: boolean;
}

interface RouterErrorState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  routeAttempted?: string;
}
```

### 3. Route Resolution Debugger
```typescript
interface RouteDebugger {
  logRouteResolution(path: string): void;
  trackNavigationAttempts(): NavigationLog[];
  validateCurrentRoute(): RouteValidationResult;
}
```

## Data Models

### Route Validation Result
```typescript
interface ValidationResult {
  isValid: boolean;
  errors: RouteError[];
  warnings: RouteWarning[];
  suggestions: RouteSuggestion[];
}

interface RouteError {
  type: 'MISSING_FILE' | 'INVALID_EXPORT' | 'CIRCULAR_REDIRECT' | 'NAMING_CONVENTION';
  file: string;
  message: string;
  suggestedFix?: string;
}
```

### Navigation State
```typescript
interface NavigationState {
  currentRoute: string;
  routeHistory: string[];
  pendingNavigation?: string;
  lastError?: RouterError;
}
```

## Error Handling

### 1. Route Resolution Error Handler
- **Detection**: Monitor expo-router errors and filename resolution failures
- **Logging**: Capture detailed route resolution attempts and failures
- **Recovery**: Implement fallback routes and safe navigation paths
- **User Feedback**: Display user-friendly error messages instead of crashes

### 2. Fallback Route System
```typescript
const fallbackRoutes = {
  '/': '/(drawer)/(tabs)/dashboard',
  '/(drawer)': '/(drawer)/(tabs)/dashboard',
  '/(drawer)/(tabs)': '/(drawer)/(tabs)/dashboard',
  '*': '/error' // Catch-all for unresolved routes
};
```

### 3. Development Mode Debugging
- **Route Tree Visualization**: Display current route structure in dev mode
- **Resolution Tracing**: Log each step of route resolution process
- **File Validation**: Check file existence and export validity at startup

## Testing Strategy

### 1. Route Resolution Testing
```typescript
describe('Route Resolution', () => {
  test('should resolve all defined routes without errors');
  test('should handle missing files gracefully');
  test('should detect circular redirects');
  test('should validate file naming conventions');
});
```

### 2. Navigation Flow Testing
```typescript
describe('Navigation Flows', () => {
  test('should navigate from root to dashboard successfully');
  test('should handle deep linking to specific screens');
  test('should maintain navigation state during route changes');
  test('should recover from navigation errors');
});
```

### 3. Error Boundary Testing
```typescript
describe('Error Handling', () => {
  test('should catch and handle expo-router errors');
  test('should display fallback UI for broken routes');
  test('should log detailed error information');
  test('should allow recovery from error states');
});
```

## Implementation Approach

### Phase 1: Route Structure Cleanup
1. **Eliminate Redirect Chains**: Remove unnecessary index.tsx redirects
2. **Simplify Route Paths**: Use direct component exports instead of redirects
3. **Standardize File Naming**: Ensure all route files follow expo-router conventions

### Phase 2: Error Handling Enhancement
1. **Implement Router Error Boundary**: Catch and handle routing errors gracefully
2. **Add Route Validation**: Validate route structure at startup
3. **Create Fallback System**: Implement safe fallback routes for error recovery

### Phase 3: Debugging and Monitoring
1. **Add Route Debugging**: Implement detailed route resolution logging
2. **Create Development Tools**: Build route visualization and debugging tools
3. **Implement Health Checks**: Add route health monitoring and validation

### Phase 4: Testing and Validation
1. **Comprehensive Route Testing**: Test all navigation paths and edge cases
2. **Error Scenario Testing**: Validate error handling and recovery mechanisms
3. **Performance Testing**: Ensure route resolution doesn't impact app performance

## Technical Considerations

### Metro Bundler Configuration
- **Cache Management**: Implement proper cache invalidation for route changes
- **Module Resolution**: Ensure proper module resolution for nested route groups
- **Hot Reloading**: Maintain route integrity during development hot reloads

### Expo Router Version Compatibility
- **Version Alignment**: Ensure expo-router version compatibility with other dependencies
- **Feature Usage**: Use only stable expo-router features to avoid beta bugs
- **Migration Path**: Plan for future expo-router version upgrades

### Performance Optimization
- **Lazy Loading**: Implement proper lazy loading for route components
- **Bundle Splitting**: Optimize bundle size for route-based code splitting
- **Memory Management**: Prevent memory leaks in navigation state management