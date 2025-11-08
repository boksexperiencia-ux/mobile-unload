# Hardcoded Strings Analysis - Implementation Tasks

## Task Overview

This implementation plan breaks down the hardcoded strings analysis tool into discrete, actionable coding tasks. Each task builds incrementally on previous work to create a comprehensive analysis system.

---

## Tasks

- [ ] 1. Set up project structure and core types
  - Create `mobile/scripts/analyze-hardcoded-strings.ts` as the main entry point
  - Create `mobile/scripts/string-analysis/` directory for analysis modules
  - Define core TypeScript interfaces and types from design document
  - Create configuration interface and default config object
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 2. Implement String Detector component
  - [ ] 2.1 Create `StringDetector` class with file scanning capability
    - Implement `scanDirectory()` method to recursively find TypeScript/TSX files
    - Implement file filtering based on include/exclude patterns
    - Add error handling for file system operations
    - _Requirements: 1.1, 1.3_

  - [ ] 2.2 Implement pattern detection for hardcoded strings
    - Create regex patterns for Alert.alert, Alert.prompt
    - Create regex patterns for Text component content
    - Create regex patterns for common props (title, label, placeholder, description)
    - Create regex patterns for error messages (throw new Error)
    - Implement `detectStrings()` method that applies all patterns
    - _Requirements: 1.1, 1.2_

  - [ ] 2.3 Implement string categorization logic
    - Create `categorizeString()` method to classify strings
    - Implement detection of already-translated strings (t('namespace:key'))
    - Implement logic to distinguish user-facing vs technical strings
    - Add filtering for strings to ignore (test data, constants)
    - _Requirements: 1.5_

- [ ] 3. Implement File Pattern Analyzer component
  - [ ] 3.1 Create `FilePatternAnalyzer` class
    - Implement `analyzeFile()` method to process string occurrences
    - Calculate statistics per file (total strings, by pattern, by category)
    - Implement feature area detection based on file path and name
    - _Requirements: 2.1, 2.2, 3.1_

  - [ ] 3.2 Implement feature grouping and priority assignment
    - Create `groupByFeature()` method to aggregate files by feature area
    - Implement priority assignment logic (Critical, High, Medium, Low)
    - Calculate percentage of total work per feature
    - Identify top files per feature area
    - _Requirements: 2.3, 3.2, 3.3, 7.1, 7.2_

  - [ ] 3.3 Implement pattern statistics aggregation
    - Create `identifyPatterns()` method to aggregate pattern usage
    - Count occurrences of each pattern type across all files
    - Collect example occurrences for each pattern
    - Generate suggested translation strategies per pattern
    - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [ ] 4. Implement Namespace Scanner component
  - [ ] 4.1 Create `NamespaceScanner` class
    - Implement `scanNamespaces()` method to read i18n directory structure
    - Parse JSON translation files for each language (en, es, fr)
    - Count translation keys per namespace and language
    - Identify which source files use each namespace
    - _Requirements: 5.1, 5.2, 5.3_

  - [ ] 4.2 Implement namespace validation
    - Create `validateNamespaces()` method to check completeness
    - Verify all namespaces exist for all supported languages
    - Detect missing translation keys across languages
    - Identify unused namespaces or keys
    - _Requirements: 5.5, 8.4, 8.5_

  - [ ] 4.3 Implement gap detection
    - Create `findGaps()` method to identify missing coverage
    - Detect feature areas without corresponding namespaces
    - Suggest new namespaces needed based on file analysis
    - Identify files not using i18n that should be
    - _Requirements: 5.4_

- [ ] 5. Implement Metrics Calculator component
  - [ ] 5.1 Create `MetricsCalculator` class
    - Implement `calculateTotals()` method for aggregate statistics
    - Calculate total files, strings, and breakdowns by feature/pattern/priority
    - Calculate translation coverage percentage
    - Generate summary metrics object
    - _Requirements: 2.3, 3.3, 8.1_

  - [ ] 5.2 Implement effort estimation
    - Create `estimateEffort()` method with time calculations
    - Apply base rate and complexity multipliers per string
    - Add file overhead to estimates
    - Calculate effort by feature area
    - Generate timeline estimates for different team sizes
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ] 5.3 Implement file prioritization
    - Create `prioritizeFiles()` method to rank files
    - Calculate impact score based on user visibility and usage
    - Identify quick wins (high impact, low effort)
    - Detect blocking dependencies between files
    - Generate recommended sequence for translation work
    - _Requirements: 6.4, 7.3, 7.4, 7.5_

  - [ ] 5.4 Implement progress tracking
    - Create `calculateProgress()` method to compare with baseline
    - Calculate strings translated since baseline
    - Calculate percent complete and files completed
    - Estimate remaining effort
    - _Requirements: 8.2, 10.2, 10.3_

- [ ] 6. Implement Report Generator component
  - [ ] 6.1 Create `ReportGenerator` class
    - Implement `generateMarkdown()` method for human-readable reports
    - Create summary section with key metrics
    - Create detailed breakdowns by file, feature, and pattern
    - Include examples and code snippets
    - Add recommendations and action items
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [ ] 6.2 Implement JSON export
    - Create `generateJSON()` method for machine-readable output
    - Structure data for programmatic consumption
    - Include all analysis data and metadata
    - _Requirements: 9.5_

  - [ ] 6.3 Implement CSV export
    - Create `generateCSV()` method for spreadsheet analysis
    - Export file-level data with key metrics
    - Export feature-level summary
    - _Requirements: 9.5_

  - [ ] 6.4 Implement summary generation
    - Create `generateSummary()` method for quick overview
    - Generate executive summary with top-level metrics
    - Include quick wins and critical priorities
    - Add next steps and recommendations
    - _Requirements: 9.1_

- [ ] 7. Implement main orchestrator and CLI
  - [ ] 7.1 Create main analysis orchestrator
    - Implement `analyzeHardcodedStrings()` function to coordinate all components
    - Initialize all analyzer components with configuration
    - Execute analysis pipeline in correct order
    - Collect and aggregate results
    - Handle errors and generate error report
    - _Requirements: 1.1, 1.2, 1.3_

  - [ ] 7.2 Implement CLI argument parsing
    - Parse command-line arguments for configuration options
    - Support --output, --format, --source, --baseline flags
    - Validate arguments and provide helpful error messages
    - Display usage help with --help flag
    - _Requirements: 10.1_

  - [ ] 7.3 Implement file output and reporting
    - Write generated reports to specified output directory
    - Create output directory if it doesn't exist
    - Save reports in requested formats (markdown, json, csv)
    - Display summary to console
    - _Requirements: 9.1, 9.5_

- [ ] 8. Implement ESLint integration
  - [ ] 8.1 Create ESLint violation parser
    - Execute ESLint with i18next rules on source directory
    - Parse ESLint JSON output
    - Extract i18next/no-literal-string violations
    - Map violations to files and line numbers
    - _Requirements: 8.1_

  - [ ] 8.2 Cross-reference with detected strings
    - Compare ESLint violations with String Detector results
    - Identify discrepancies between tools
    - Enhance detection accuracy using both sources
    - _Requirements: 8.1, 8.2_

- [ ] 9. Implement comparison and progress tracking
  - [ ] 9.1 Create baseline storage
    - Save current analysis results as baseline JSON
    - Include timestamp and metadata
    - Store in output directory for future comparison
    - _Requirements: 10.1, 10.2_

  - [ ] 9.2 Implement comparison logic
    - Load previous baseline from file
    - Compare current results with baseline
    - Calculate delta (strings added/removed/translated)
    - Identify regression (new hardcoded strings)
    - _Requirements: 10.2, 10.3, 10.4_

  - [ ] 9.3 Generate progress report
    - Create progress-specific report showing changes over time
    - Highlight improvements and regressions
    - Show velocity (strings translated per day/week)
    - Project completion date based on current velocity
    - _Requirements: 10.3_

- [ ] 10. Add npm scripts and documentation
  - [ ] 10.1 Create npm scripts
    - Add `analyze:strings` script to package.json
    - Add variants for different output formats
    - Add script for progress tracking
    - _Requirements: 10.1_

  - [ ] 10.2 Create usage documentation
    - Write README for the analysis tool
    - Document all CLI options and flags
    - Provide usage examples
    - Explain output format and interpretation
    - _Requirements: 9.1, 9.4_

  - [ ] 10.3 Generate initial analysis report
    - Run the tool on the current codebase
    - Generate comprehensive report
    - Save as baseline for future comparisons
    - Review and validate accuracy against I18N_SUMMARY.md
    - _Requirements: 1.3, 2.1, 3.1, 9.1_

---

## Implementation Notes

### Dependencies Between Tasks
- Task 1 must be completed before all others (foundation)
- Tasks 2-6 can be developed in parallel after Task 1
- Task 7 requires Tasks 2-6 to be complete
- Tasks 8-9 can be added after Task 7 is working
- Task 10 is final integration and documentation

### Testing Strategy
- Write unit tests alongside each component implementation
- Test with sample files before running on full codebase
- Validate against known baseline (I18N_SUMMARY.md shows 1025 strings)
- Test error handling with malformed files

### Quick Wins
- Task 2.1-2.2: Basic string detection provides immediate value
- Task 6.1: Markdown report makes results actionable quickly
- Task 10.3: Initial report validates entire system

### Performance Considerations
- Use streaming for large files in Task 2.1
- Implement parallel file processing in Task 7.1
- Cache regex compilations in Task 2.2
- Limit example collection in Task 3.3 to avoid memory issues
