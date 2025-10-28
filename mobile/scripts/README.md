# Module Loading Diagnostic Tools

This directory contains comprehensive diagnostic tools to analyze and fix module loading issues in the React Native application.

## Tools Overview

### 1. Dependency Analyzer (`dependency-analyzer.js`)
Analyzes the codebase for circular dependencies and module import issues.

**Features:**
- Scans all TypeScript/JavaScript files for import statements
- Detects circular dependency chains
- Generates dependency graph visualization data
- Provides detailed analysis reports

**Usage:**
```bash
# Analyze dependencies in src directory
npm run analyze:dependencies

# Or run directly
node scripts/dependency-analyzer.js src
```

**Output:**
- `dependency-analysis-report.json` - Detailed analysis report
- `dependency-graph.json` - Graph data for visualization

### 2. Import Path Validator (`import-path-validator.js`)
Validates all import paths and provides path normalization utilities.

**Features:**
- Verifies all import paths resolve correctly
- Validates path aliases from tsconfig.json
- Suggests corrections for invalid paths
- Can automatically fix import paths

**Usage:**
```bash
# Validate import paths (dry run)
npm run analyze:imports

# Fix invalid import paths automatically
npm run fix:imports

# Or run directly
node scripts/import-path-validator.js src
node scripts/import-path-validator.js src --fix
```

**Output:**
- `import-validation-report.json` - Validation results and suggestions

### 3. Metro Configuration Analyzer (`metro-config-analyzer.js`)
Analyzes and optimizes Metro bundler configuration.

**Features:**
- Validates Metro bundler settings
- Provides optimization recommendations
- Analyzes cache status and performance
- Can apply optimal configuration automatically

**Usage:**
```bash
# Analyze Metro configuration
npm run analyze:metro

# Apply optimal Metro configuration
npm run fix:metro

# Clear Metro cache
npm run clear:cache

# Or run directly
node scripts/metro-config-analyzer.js
node scripts/metro-config-analyzer.js --apply-config
node scripts/metro-config-analyzer.js --clear-cache
```

**Output:**
- `metro-analysis-report.json` - Configuration analysis and recommendations

### 4. Unified Module Diagnostics (`module-diagnostics.js`)
Runs all diagnostic tools in sequence and provides a comprehensive health report.

**Features:**
- Executes all three diagnostic tools
- Calculates module health score (0-100)
- Provides prioritized action items
- Generates unified diagnostic report

**Usage:**
```bash
# Run comprehensive module diagnostics
npm run analyze:modules

# Or run directly
node scripts/module-diagnostics.js src
```

**Output:**
- `unified-module-diagnostics.json` - Comprehensive health report
- Individual tool reports (as above)

## Package.json Scripts

The following scripts have been added to `package.json`:

```json
{
  "scripts": {
    "analyze:dependencies": "node scripts/dependency-analyzer.js",
    "analyze:imports": "node scripts/import-path-validator.js",
    "analyze:metro": "node scripts/metro-config-analyzer.js",
    "analyze:modules": "node scripts/module-diagnostics.js",
    "fix:imports": "node scripts/import-path-validator.js --fix",
    "fix:metro": "node scripts/metro-config-analyzer.js --apply-config",
    "clear:cache": "node scripts/metro-config-analyzer.js --clear-cache"
  }
}
```

## Typical Workflow

1. **Run comprehensive diagnostics:**
   ```bash
   npm run analyze:modules
   ```

2. **Fix critical issues first:**
   - Review circular dependencies in `dependency-analysis-report.json`
   - Fix circular imports by refactoring shared dependencies

3. **Fix import path issues:**
   ```bash
   npm run fix:imports
   ```

4. **Optimize Metro configuration:**
   ```bash
   npm run fix:metro
   ```

5. **Clear cache if needed:**
   ```bash
   npm run clear:cache
   ```

6. **Re-run diagnostics to verify fixes:**
   ```bash
   npm run analyze:modules
   ```

## Understanding the Reports

### Health Score
- **90-100**: Excellent - Module system is healthy
- **70-89**: Good - Minor issues to address  
- **50-69**: Fair - Several issues need attention
- **0-49**: Poor - Critical issues require immediate attention

### Issue Priorities
- **Critical**: Circular dependencies, import errors (blocks app functionality)
- **High**: Invalid import paths, missing Metro config (causes runtime errors)
- **Medium**: Metro configuration issues (affects performance)
- **Low**: Optimization opportunities (nice to have)

### Common Issues Found

1. **Circular Dependencies**: 
   - Usually between store slices and services
   - Fix by extracting shared types/interfaces to separate files

2. **Invalid Import Paths**:
   - Missing API files (chatApi, healthApi, etc.)
   - Incorrect path aliases (double src/ in paths)
   - Broken relative imports

3. **Metro Configuration**:
   - Missing path aliases
   - Suboptimal bundling settings
   - Large cache sizes

## Troubleshooting

### Permission Issues
If you get permission errors, make the scripts executable:
```bash
chmod +x scripts/*.js
```

### Path Resolution Issues
Ensure your `tsconfig.json` has proper path mapping:
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Metro Cache Issues
If experiencing persistent module loading issues:
```bash
npm run clear:cache
npx react-native start --reset-cache
```

## Integration with CI/CD

You can integrate these tools into your CI/CD pipeline:

```yaml
# Example GitHub Actions step
- name: Run Module Diagnostics
  run: |
    cd mobile
    npm run analyze:modules
    # Fail if health score is below threshold
    node -e "
      const report = require('./unified-module-diagnostics.json');
      if (report.healthScore < 70) {
        console.error('Module health score too low:', report.healthScore);
        process.exit(1);
      }
    "
```

This ensures module loading issues are caught early in the development process.