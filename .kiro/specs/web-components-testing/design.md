# Design Document

## Overview

This design outlines a comprehensive testing strategy for 115 React components using Vitest and React Testing Library. The approach prioritizes systematic coverage, maintainable test patterns, and efficient execution while addressing the current 11% test coverage gap.

## Architecture

### Testing Framework Stack
- **Test Runner**: Vitest (already configured)
- **Component Testing**: React Testing Library
- **Mocking**: Vitest's built-in mocking capabilities
- **Coverage**: Vitest coverage with v8 provider
- **Assertions**: Vitest's expect API with @testing-library/jest-dom matchers

### Test Organization Structure
```
web/src/components/
├── __tests__/
│   ├── business-logic/     # 65 business components
│   ├── ui-library/         # 37 UI components  
│   ├── calendar/           # 10 calendar components
│   └── budget/             # 3 budget components
└── [component-categories]/
```

## Components and Interfaces

### Component Testing Categories

#### 1. Business Logic Components (65 components)
**Complexity**: High - Complex state, props, interactions
**Examples**: MissionCard, ChoreCard, QuestBoard, ChatRoom
**Testing Focus**: 
- Props validation and rendering
- User interactions and event handlers
- State management and side effects
- Integration with contexts and hooks

#### 2. UI Library Components (37 components)
**Complexity**: Medium - Reusable, standardized patterns
**Examples**: Button, Card, Dialog, Input, Select
**Testing Focus**:
- Prop variations and styling
- Accessibility attributes
- Keyboard navigation
- Visual states (hover, focus, disabled)

#### 3. Calendar Components (10 components)
**Complexity**: High - Date handling, complex interactions
**Examples**: CalendarView, EventForm, GoogleCalendarSync
**Testing Focus**:
- Date manipulation and formatting
- Event handling and scheduling
- External service integration (mocked)
- Time zone and localization

#### 4. Budget Components (3 components)
**Complexity**: Medium - Financial calculations, data visualization
**Examples**: BudgetDashboard, BudgetRewardsPanel
**Testing Focus**:
- Numerical calculations and formatting
- Chart and graph rendering
- Data transformation and display

### Test Pattern Templates

#### Standard Component Test Structure
```typescript
describe('ComponentName', () => {
  // Setup and mocks
  const defaultProps = { /* minimal required props */ };
  
  // Basic rendering tests
  it('should render with default props', () => {});
  it('should render with all props provided', () => {});
  
  // Interaction tests
  it('should handle user interactions', () => {});
  it('should call event handlers with correct parameters', () => {});
  
  // Conditional rendering tests
  it('should render different states conditionally', () => {});
  
  // Edge cases and error handling
  it('should handle edge cases gracefully', () => {});
});
```

#### UI Component Test Pattern
```typescript
describe('UIComponent', () => {
  // Variant testing
  it('should render all size variants', () => {});
  it('should render all color variants', () => {});
  
  // Accessibility testing
  it('should have proper ARIA attributes', () => {});
  it('should support keyboard navigation', () => {});
  
  // State testing
  it('should handle disabled state', () => {});
  it('should handle loading state', () => {});
});
```

## Data Models

### Test Data Factories
```typescript
// Mock data generators for consistent testing
export const createMockMission = (overrides = {}) => ({
  id: 'mission-1',
  title: 'Test Mission',
  description: 'Test Description',
  status: 'active',
  assignedTo: ['user-1'],
  ...overrides
});

export const createMockUser = (overrides = {}) => ({
  id: 'user-1',
  name: 'Test User',
  avatar: '/test-avatar.png',
  ...overrides
});
```

### Mock Strategy Patterns
```typescript
// Context mocking
const mockThemeContext = {
  isFamily: true,
  theme: 'light',
  toggleTheme: vi.fn()
};

// Hook mocking
vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: createMockUser(),
    isAuthenticated: true,
    login: vi.fn(),
    logout: vi.fn()
  })
}));

// API service mocking
vi.mock('@/services/api', () => ({
  missionService: {
    getMissions: vi.fn().mockResolvedValue([]),
    createMission: vi.fn().mockResolvedValue(createMockMission())
  }
}));
```

## Error Handling

### Test Error Scenarios
1. **Component Error Boundaries**: Test error boundary components catch and display errors
2. **API Failure Handling**: Mock failed API calls and verify error states
3. **Invalid Props**: Test components with missing or invalid required props
4. **Network Errors**: Mock network failures for components with external dependencies

### Error Testing Patterns
```typescript
// Error boundary testing
it('should catch and display component errors', () => {
  const ThrowError = () => { throw new Error('Test error'); };
  render(
    <ErrorBoundary>
      <ThrowError />
    </ErrorBoundary>
  );
  expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
});

// API error testing
it('should handle API errors gracefully', async () => {
  vi.mocked(apiService.getData).mockRejectedValue(new Error('API Error'));
  render(<ComponentWithAPI />);
  await waitFor(() => {
    expect(screen.getByText(/error loading data/i)).toBeInTheDocument();
  });
});
```

## Testing Strategy

### Phase 1: Foundation Setup (5 components)
- Establish testing utilities and shared mocks
- Create test data factories
- Set up coverage reporting
- Test 5 representative components from each category

### Phase 2: UI Library Components (37 components)
- Focus on reusable UI components first
- Establish consistent UI testing patterns
- Create accessibility testing utilities
- High test coverage due to standardized patterns

### Phase 3: Business Logic Components (65 components)
- Most complex testing phase
- Component-specific mocking strategies
- Integration testing with contexts and hooks
- Comprehensive interaction testing

### Phase 4: Specialized Components (13 components)
- Calendar components with date/time complexity
- Budget components with calculations
- Complex integration scenarios
- Performance and optimization testing

### Test Execution Strategy
```typescript
// Parallel test execution configuration
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json'],
      exclude: ['**/__tests__/**', '**/node_modules/**']
    },
    pool: 'threads',
    poolOptions: {
      threads: {
        maxThreads: 4,
        minThreads: 2
      }
    }
  }
});
```

### Coverage Goals and Metrics
- **Overall Coverage Target**: 80% minimum across all components
- **Component Coverage**: 100% of components have at least basic tests
- **Critical Path Coverage**: 95% for user-facing interactions
- **Edge Case Coverage**: 70% for error scenarios and edge cases

### Performance Considerations
- **Test Execution Time**: Target <30 seconds for full suite
- **Memory Usage**: Optimize mock cleanup between tests
- **Parallel Execution**: Utilize multi-threading for independent tests
- **Watch Mode**: Efficient incremental testing during development

## Integration Points

### Context and Hook Integration
```typescript
// Theme context integration
const renderWithTheme = (component, themeProps = {}) => {
  const mockTheme = { isFamily: true, ...themeProps };
  return render(
    <ThemeContext.Provider value={mockTheme}>
      {component}
    </ThemeContext.Provider>
  );
};

// Router integration
const renderWithRouter = (component, initialRoute = '/') => {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      {component}
    </MemoryRouter>
  );
};
```

### External Service Mocking
```typescript
// Supabase mocking
vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: () => ({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
      insert: vi.fn().mockResolvedValue({ data: {}, error: null })
    })
  })
}));

// React Query mocking
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
});
```

This design provides a systematic approach to testing all 115 components while maintaining consistency, performance, and comprehensive coverage across the entire component library.