# Hardcoded Strings Analysis - Design Document

## Overview

This design document outlines the approach for analyzing hardcoded strings in the NestQuest Mobile application. Based on existing i18n documentation and codebase analysis, we'll create a comprehensive report that provides actionable insights for completing internationalization work.

The analysis leverages existing data from `I18N_SUMMARY.md` and extends it with real-time code analysis to provide current, accurate metrics.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Analysis Orchestrator                     │
│  (Coordinates all analysis components and generates report)  │
└───────────────┬─────────────────────────────────────────────┘
                │
    ┌───────────┴───────────┬──────────────┬─────────────────┐
    │                       │              │                 │
┌───▼────────┐   ┌─────────▼──────┐   ┌──▼──────────┐   ┌──▼─────────┐
│   String   │   │  File Pattern  │   │  Namespace  │   │  Metrics   │
│  Detector  │   │    Analyzer    │   │   Scanner   │   │ Calculator │
└────────────┘   └────────────────┘   └─────────────┘   └────────────┘
     │                   │                    │                 │
     └───────────────────┴────────────────────┴─────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │  Report Generator  │
                    │  (Markdown, JSON)  │
                    └────────────────────┘
```

### Component Responsibilities

1. **String Detector**: Scans source files for hardcoded strings using regex patterns
2. **File Pattern Analyzer**: Identifies common patterns (Alert.alert, Text, errors)
3. **Namespace Scanner**: Analyzes existing i18n structure and usage
4. **Metrics Calculator**: Computes statistics, estimates, and priorities
5. **Report Generator**: Creates formatted output documents

## Components and Interfaces

### 1. String Detector Component

**Purpose**: Identify all hardcoded strings in TypeScript/TSX files

**Interface**:
```typescript
interface StringDetector {
  scanDirectory(path: string): Promise<FileAnalysis[]>;
  detectStrings(fileContent: string, filePath: string): StringOccurrence[];
  categorizeString(occurrence: StringOccurrence): StringCategory;
}

interface StringOccurrence {
  text: string;
  line: number;
  column: number;
  context: string; // Surrounding code
  pattern: PatternType;
}

enum PatternType {
  ALERT_MESSAGE = 'alert',
  TEXT_COMPONENT = 'text',
  ERROR_MESSAGE = 'error',
  LABEL = 'label',
  PLACEHOLDER = 'placeholder',
  TITLE = 'title',
  DESCRIPTION = 'description',
  OTHER = 'other'
}

enum StringCategory {
  USER_FACING = 'user_facing',
  TECHNICAL = 'technical',
  ALREADY_TRANSLATED = 'translated',
  IGNORE = 'ignore' // e.g., test data, constants
}
```

**Detection Patterns**:
- Alert dialogs: `Alert.alert(`, `Alert.prompt(`
- Text components: `<Text>`, `<Heading>`, `<Caption>`
- Props: `title=`, `label=`, `placeholder=`, `description=`
- Error messages: `throw new Error(`, `console.error(`
- Already translated: `t('namespace:key')`

### 2. File Pattern Analyzer Component

**Purpose**: Analyze patterns and group by feature areas

**Interface**:
```typescript
interface FilePatternAnalyzer {
  analyzeFile(filePath: string, occurrences: StringOccurrence[]): FileAnalysis;
  groupByFeature(analyses: FileAnalysis[]): FeatureBreakdown[];
  identifyPatterns(analyses: FileAnalysis[]): PatternStatistics;
}

interface FileAnalysis {
  path: string;
  totalStrings: number;
  byPattern: Record<PatternType, number>;
  byCategory: Record<StringCategory, number>;
  featureArea: FeatureArea;
  priority: Priority;
  estimatedHours: number;
}

enum FeatureArea {
  BUDGET = 'budget',
  CALENDAR = 'calendar',
  CHAT = 'chat',
  ANALYTICS = 'analytics',
  GAMIFICATION = 'gamification',
  SETTINGS = 'settings',
  PROFILE = 'profile',
  TASKS = 'tasks',
  MEALS = 'meals',
  HEALTH = 'health',
  UI_COMPONENTS = 'ui_components',
  COMMON = 'common',
  OTHER = 'other'
}

enum Priority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}
```

**Feature Detection Logic**:
- Path-based: `/budget/` → Budget feature
- Filename-based: `ChatScreen.tsx` → Chat feature
- Import-based: Analyze imports to determine feature context

### 3. Namespace Scanner Component

**Purpose**: Analyze existing i18n infrastructure

**Interface**:
```typescript
interface NamespaceScanner {
  scanNamespaces(): Promise<NamespaceInfo[]>;
  validateNamespaces(): ValidationResult[];
  findGaps(): NamespaceGap[];
}

interface NamespaceInfo {
  name: string;
  languages: LanguageInfo[];
  totalKeys: number;
  filesUsing: string[];
}

interface LanguageInfo {
  code: 'en' | 'es' | 'fr';
  keyCount: number;
  missingKeys: string[];
  filePath: string;
  exists: boolean;
}

interface NamespaceGap {
  namespace: string;
  missingLanguages: string[];
  suggestedKeys: string[];
  affectedFiles: string[];
}
```

**Scanning Logic**:
1. Read all files in `mobile/src/i18n/locales/{en,es,fr}/`
2. Parse JSON to count keys
3. Cross-reference with code usage
4. Identify missing namespaces or languages

### 4. Metrics Calculator Component

**Purpose**: Compute statistics and estimates

**Interface**:
```typescript
interface MetricsCalculator {
  calculateTotals(analyses: FileAnalysis[]): TotalMetrics;
  estimateEffort(analyses: FileAnalysis[]): EffortEstimate;
  prioritizeFiles(analyses: FileAnalysis[]): PrioritizedFile[];
  calculateProgress(current: TotalMetrics, baseline: TotalMetrics): Progress;
}

interface TotalMetrics {
  totalFiles: number;
  totalStrings: number;
  byFeature: Record<FeatureArea, number>;
  byPattern: Record<PatternType, number>;
  byPriority: Record<Priority, number>;
  translationCoverage: number; // percentage
}

interface EffortEstimate {
  totalHours: {
    min: number;
    expected: number;
    max: number;
  };
  byFeature: Record<FeatureArea, number>;
  timelines: {
    soloPartTime: string; // "6-8 weeks"
    soloFullTime: string; // "3-4 weeks"
    team: string; // "2-3 weeks"
  };
}

interface PrioritizedFile {
  path: string;
  priority: Priority;
  impact: number; // 1-10 scale
  effort: number; // hours
  dependencies: string[];
  reason: string;
}
```

**Estimation Logic**:
- Base rate: 2-3 minutes per string (find, translate, test)
- Complexity multipliers:
  - Simple text: 1x
  - With interpolation: 1.5x
  - With pluralization: 2x
  - Complex formatting: 2.5x
- File overhead: 10 minutes per file (setup, testing)

### 5. Report Generator Component

**Purpose**: Create formatted output documents

**Interface**:
```typescript
interface ReportGenerator {
  generateMarkdown(data: AnalysisData): string;
  generateJSON(data: AnalysisData): object;
  generateCSV(data: AnalysisData): string;
  generateSummary(data: AnalysisData): string;
}

interface AnalysisData {
  timestamp: Date;
  metrics: TotalMetrics;
  files: FileAnalysis[];
  features: FeatureBreakdown[];
  patterns: PatternStatistics;
  namespaces: NamespaceInfo[];
  estimates: EffortEstimate;
  priorities: PrioritizedFile[];
  recommendations: Recommendation[];
}

interface Recommendation {
  type: 'quick_win' | 'blocker' | 'dependency' | 'best_practice';
  title: string;
  description: string;
  actionItems: string[];
  priority: Priority;
}
```

## Data Models

### Core Data Structures

```typescript
// Aggregated analysis result
interface HardcodedStringsAnalysis {
  summary: {
    totalFiles: number;
    totalStrings: number;
    filesWithStrings: number;
    filesFullyTranslated: number;
    translationCoverage: number;
    eslintViolations: number;
  };
  
  breakdown: {
    byFeature: FeatureBreakdown[];
    byFile: FileAnalysis[];
    byPattern: PatternStatistics;
    byPriority: Record<Priority, FileAnalysis[]>;
  };
  
  i18nStatus: {
    namespaces: NamespaceInfo[];
    gaps: NamespaceGap[];
    coverage: number;
  };
  
  estimates: EffortEstimate;
  recommendations: Recommendation[];
  progress: Progress | null;
}

interface FeatureBreakdown {
  feature: FeatureArea;
  totalStrings: number;
  fileCount: number;
  percentOfTotal: number;
  priority: Priority;
  estimatedHours: number;
  topFiles: string[]; // Top 5 files by string count
}

interface PatternStatistics {
  patterns: Record<PatternType, {
    count: number;
    examples: StringOccurrence[];
    suggestedStrategy: string;
  }>;
}

interface Progress {
  baseline: TotalMetrics;
  current: TotalMetrics;
  stringsTranslated: number;
  percentComplete: number;
  filesCompleted: number;
  estimatedRemaining: number; // hours
}
```

## Error Handling

### Error Categories

1. **File System Errors**
   - Missing directories
   - Permission issues
   - Invalid file paths

2. **Parsing Errors**
   - Invalid TypeScript/TSX syntax
   - Malformed JSON in translation files
   - Encoding issues

3. **Analysis Errors**
   - Regex pattern failures
   - Unexpected code structures
   - Memory constraints for large files

### Error Handling Strategy

```typescript
interface AnalysisError {
  type: ErrorType;
  severity: 'warning' | 'error' | 'critical';
  message: string;
  file?: string;
  line?: number;
  recoverable: boolean;
}

enum ErrorType {
  FILE_NOT_FOUND = 'file_not_found',
  PARSE_ERROR = 'parse_error',
  PATTERN_MATCH_ERROR = 'pattern_match_error',
  NAMESPACE_ERROR = 'namespace_error',
  VALIDATION_ERROR = 'validation_error'
}
```

**Handling Approach**:
- Log all errors with context
- Continue analysis for recoverable errors
- Collect errors and report at end
- Provide suggestions for fixing errors
- Graceful degradation (partial results better than none)

## Testing Strategy

### Unit Tests

1. **String Detector Tests**
   - Test each regex pattern independently
   - Verify correct categorization
   - Test edge cases (escaped quotes, multiline strings)
   - Test false positive filtering

2. **File Pattern Analyzer Tests**
   - Test feature area detection
   - Test priority assignment logic
   - Test effort estimation calculations
   - Test pattern grouping

3. **Namespace Scanner Tests**
   - Test JSON parsing
   - Test gap detection
   - Test validation logic
   - Test cross-language comparison

4. **Metrics Calculator Tests**
   - Test calculation accuracy
   - Test estimation formulas
   - Test prioritization algorithm
   - Test progress tracking

### Integration Tests

1. **End-to-End Analysis**
   - Run on sample directory structure
   - Verify complete analysis pipeline
   - Test report generation
   - Validate output formats

2. **Real Codebase Tests**
   - Run on actual mobile directory
   - Compare with known baseline (I18N_SUMMARY.md)
   - Verify accuracy of counts
   - Test performance on large codebase

### Test Data

Create test fixtures:
- Sample files with known string counts
- Mock translation files
- Expected output for validation
- Edge case examples

## Performance Considerations

### Optimization Strategies

1. **Parallel Processing**
   - Analyze files concurrently
   - Use worker threads for large directories
   - Batch file reads

2. **Caching**
   - Cache file analysis results
   - Store intermediate calculations
   - Reuse regex compilations

3. **Incremental Analysis**
   - Only re-analyze changed files
   - Store previous results
   - Delta reporting

4. **Memory Management**
   - Stream large files
   - Limit concurrent file operations
   - Clear caches periodically

### Performance Targets

- Analyze 500+ files in < 30 seconds
- Generate report in < 5 seconds
- Memory usage < 500MB
- Support incremental updates in < 5 seconds

## Implementation Phases

### Phase 1: Core Detection (Foundation)
- Implement String Detector
- Basic pattern matching
- File scanning infrastructure
- Simple console output

### Phase 2: Analysis & Metrics
- Implement File Pattern Analyzer
- Implement Metrics Calculator
- Feature area detection
- Effort estimation

### Phase 3: i18n Integration
- Implement Namespace Scanner
- Validate existing translations
- Gap detection
- Coverage calculation

### Phase 4: Reporting
- Implement Report Generator
- Markdown output
- JSON export
- Summary generation

### Phase 5: Advanced Features
- Progress tracking
- Comparison with baseline
- Recommendations engine
- CI/CD integration

## Integration Points

### Existing Systems

1. **ESLint Integration**
   - Parse ESLint output for i18n violations
   - Cross-reference with detected strings
   - Validate against linting rules

2. **i18n System**
   - Read existing translation files
   - Validate namespace structure
   - Check translation completeness

3. **Build System**
   - Run as npm script
   - Integrate with CI/CD
   - Generate reports on build

### External Tools

1. **ripgrep (rg)**
   - Fast text search for patterns
   - Used for initial string detection
   - Fallback to Node.js regex if unavailable

2. **TypeScript Compiler API**
   - Parse TypeScript/TSX files
   - AST-based analysis (future enhancement)
   - More accurate than regex

## Configuration

### Analysis Configuration

```typescript
interface AnalysisConfig {
  // Paths
  sourceDir: string; // Default: 'mobile/src'
  i18nDir: string; // Default: 'mobile/src/i18n'
  outputDir: string; // Default: '.kiro/specs/hardcoded-strings-analysis'
  
  // Patterns
  includePatterns: string[]; // Default: ['**/*.ts', '**/*.tsx']
  excludePatterns: string[]; // Default: ['**/*.test.ts', '**/__tests__/**']
  
  // Analysis options
  detectPatterns: PatternType[];
  ignoreCategories: StringCategory[];
  minStringLength: number; // Ignore very short strings
  
  // Estimation
  baseMinutesPerString: number; // Default: 2.5
  fileOverheadMinutes: number; // Default: 10
  
  // Output
  formats: ('markdown' | 'json' | 'csv')[];
  includeExamples: boolean;
  maxExamplesPerPattern: number;
  
  // Comparison
  baselineFile?: string; // For progress tracking
}
```

### Default Configuration

```typescript
const DEFAULT_CONFIG: AnalysisConfig = {
  sourceDir: 'mobile/src',
  i18nDir: 'mobile/src/i18n',
  outputDir: '.kiro/specs/hardcoded-strings-analysis',
  includePatterns: ['**/*.ts', '**/*.tsx'],
  excludePatterns: [
    '**/*.test.ts',
    '**/*.test.tsx',
    '**/__tests__/**',
    '**/node_modules/**',
    '**/*.d.ts'
  ],
  detectPatterns: Object.values(PatternType),
  ignoreCategories: [StringCategory.IGNORE],
  minStringLength: 2,
  baseMinutesPerString: 2.5,
  fileOverheadMinutes: 10,
  formats: ['markdown', 'json'],
  includeExamples: true,
  maxExamplesPerPattern: 5,
};
```

## Security Considerations

1. **File Access**
   - Validate all file paths
   - Prevent directory traversal
   - Respect file permissions

2. **Data Privacy**
   - Don't log sensitive strings
   - Sanitize examples in reports
   - Exclude test data with PII

3. **Resource Limits**
   - Limit file size for analysis
   - Timeout long-running operations
   - Prevent memory exhaustion

## Deployment

### As npm Script

```json
{
  "scripts": {
    "analyze:strings": "ts-node scripts/analyze-hardcoded-strings.ts",
    "analyze:strings:json": "ts-node scripts/analyze-hardcoded-strings.ts --format json",
    "analyze:strings:progress": "ts-node scripts/analyze-hardcoded-strings.ts --compare baseline.json"
  }
}
```

### As CLI Tool

```bash
# Basic analysis
npm run analyze:strings

# With options
npm run analyze:strings -- --output ./reports --format markdown,json

# Compare with baseline
npm run analyze:strings -- --baseline .kiro/specs/hardcoded-strings-analysis/baseline.json

# Specific directory
npm run analyze:strings -- --source mobile/src/features/budget
```

## Future Enhancements

1. **AI-Powered Translation Suggestions**
   - Use LLM to suggest translation keys
   - Auto-generate translation files
   - Detect similar strings for reuse

2. **Visual Dashboard**
   - Web-based interactive report
   - Charts and graphs
   - Drill-down capabilities

3. **IDE Integration**
   - VS Code extension
   - Inline suggestions
   - Quick fixes for hardcoded strings

4. **Automated Fixes**
   - Generate pull requests
   - Auto-replace simple strings
   - Create translation files

5. **Translation Management**
   - Integration with translation services
   - Crowdsourced translations
   - Professional translator workflow
