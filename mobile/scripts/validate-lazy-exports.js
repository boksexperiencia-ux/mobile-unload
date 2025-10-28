#!/usr/bin/env node

/**
 * Validation script to identify components needing export fixes for lazy loading
 * 
 * This script:
 * 1. Scans all components referenced in LazyScreens
 * 2. Checks each component file for proper export patterns (default vs named)
 * 3. Generates a report of components that need to be updated
 * 4. Validates that all import paths in lazyLoading.ts are correct
 */

const fs = require('fs');
const path = require('path');

// Configuration
const LAZY_LOADING_FILE = path.join(__dirname, '../src/services/performance/lazyLoading.ts');
const MOBILE_SRC_ROOT = path.join(__dirname, '../src');
const REPORT_FILE = path.join(__dirname, '../lazy-export-validation-report.json');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

class LazyExportValidator {
  constructor() {
    this.results = {
      totalComponents: 0,
      validComponents: 0,
      invalidComponents: 0,
      missingFiles: 0,
      components: [],
      summary: {},
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Extract all import paths from the lazy loading file
   */
  extractImportPaths() {
    console.log(`${colors.blue}📖 Reading lazy loading file...${colors.reset}`);
    
    if (!fs.existsSync(LAZY_LOADING_FILE)) {
      throw new Error(`Lazy loading file not found: ${LAZY_LOADING_FILE}`);
    }

    const content = fs.readFileSync(LAZY_LOADING_FILE, 'utf8');
    
    // Extract import paths using regex
    const importRegex = /import\('([^']+)'\)/g;
    const imports = [];
    let match;

    while ((match = importRegex.exec(content)) !== null) {
      const importPath = match[1];
      // Convert relative path to absolute file path
      const absolutePath = path.resolve(path.dirname(LAZY_LOADING_FILE), importPath);
      
      // Try different extensions
      const possibleExtensions = ['.tsx', '.ts', '.jsx', '.js'];
      let resolvedPath = null;
      
      for (const ext of possibleExtensions) {
        const testPath = absolutePath + ext;
        if (fs.existsSync(testPath)) {
          resolvedPath = testPath;
          break;
        }
      }

      imports.push({
        originalPath: importPath,
        absolutePath: resolvedPath,
        relativePath: resolvedPath ? path.relative(MOBILE_SRC_ROOT, resolvedPath) : null
      });
    }

    console.log(`${colors.green}✅ Found ${imports.length} import statements${colors.reset}`);
    return imports;
  }

  /**
   * Analyze a component file for export patterns
   */
  analyzeComponentFile(filePath) {
    if (!fs.existsSync(filePath)) {
      return {
        exists: false,
        hasDefaultExport: false,
        hasNamedExport: false,
        exportedNames: [],
        error: 'File not found'
      };
    }

    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Check for default export
      const defaultExportRegex = /export\s+default\s+/;
      const hasDefaultExport = defaultExportRegex.test(content);

      // Check for named exports (component functions/constants)
      const namedExportRegex = /export\s+(?:const|function|class)\s+(\w+)/g;
      const exportedNames = [];
      let match;

      while ((match = namedExportRegex.exec(content)) !== null) {
        exportedNames.push(match[1]);
      }

      // Also check for export { ComponentName } patterns
      const exportListRegex = /export\s*\{\s*([^}]+)\s*\}/g;
      while ((match = exportListRegex.exec(content)) !== null) {
        const exports = match[1].split(',').map(name => name.trim().split(' as ')[0]);
        exportedNames.push(...exports);
      }

      const hasNamedExport = exportedNames.length > 0;

      // Determine component name from file path
      const fileName = path.basename(filePath, path.extname(filePath));
      const expectedComponentName = fileName;

      // Check if the expected component is exported
      const hasExpectedNamedExport = exportedNames.some(name => 
        name === expectedComponentName || 
        name.toLowerCase() === expectedComponentName.toLowerCase()
      );

      return {
        exists: true,
        hasDefaultExport,
        hasNamedExport,
        hasExpectedNamedExport,
        exportedNames,
        expectedComponentName,
        content: content.substring(0, 500) // First 500 chars for debugging
      };
    } catch (error) {
      return {
        exists: true,
        hasDefaultExport: false,
        hasNamedExport: false,
        exportedNames: [],
        error: error.message
      };
    }
  }

  /**
   * Validate all components
   */
  validateComponents() {
    console.log(`${colors.blue}🔍 Extracting import paths...${colors.reset}`);
    const imports = this.extractImportPaths();

    console.log(`${colors.blue}📋 Analyzing ${imports.length} components...${colors.reset}`);
    
    for (const importInfo of imports) {
      const analysis = this.analyzeComponentFile(importInfo.absolutePath);
      
      const componentResult = {
        importPath: importInfo.originalPath,
        filePath: importInfo.relativePath,
        absolutePath: importInfo.absolutePath,
        ...analysis
      };

      // Determine status
      if (!analysis.exists) {
        componentResult.status = 'missing';
        componentResult.needsAction = true;
        componentResult.recommendation = 'Create the missing component file';
        this.results.missingFiles++;
      } else if (analysis.error) {
        componentResult.status = 'error';
        componentResult.needsAction = true;
        componentResult.recommendation = `Fix error: ${analysis.error}`;
        this.results.invalidComponents++;
      } else if (!analysis.hasDefaultExport) {
        componentResult.status = 'needs_default_export';
        componentResult.needsAction = true;
        componentResult.recommendation = 'Add default export to component';
        this.results.invalidComponents++;
      } else if (analysis.hasDefaultExport && analysis.hasNamedExport) {
        componentResult.status = 'valid';
        componentResult.needsAction = false;
        componentResult.recommendation = 'Component has both exports - no action needed';
        this.results.validComponents++;
      } else if (analysis.hasDefaultExport && !analysis.hasNamedExport) {
        componentResult.status = 'default_only';
        componentResult.needsAction = false;
        componentResult.recommendation = 'Component has default export only - acceptable for lazy loading';
        this.results.validComponents++;
      } else {
        componentResult.status = 'unknown';
        componentResult.needsAction = true;
        componentResult.recommendation = 'Manual review required';
        this.results.invalidComponents++;
      }

      this.results.components.push(componentResult);
      this.results.totalComponents++;

      // Progress indicator
      const statusIcon = componentResult.needsAction ? '❌' : '✅';
      const statusColor = componentResult.needsAction ? colors.red : colors.green;
      console.log(`${statusColor}${statusIcon} ${componentResult.filePath || 'MISSING'} - ${componentResult.status}${colors.reset}`);
    }
  }

  /**
   * Generate summary statistics
   */
  generateSummary() {
    const { totalComponents, validComponents, invalidComponents, missingFiles } = this.results;
    
    this.results.summary = {
      totalComponents,
      validComponents,
      invalidComponents,
      missingFiles,
      validPercentage: totalComponents > 0 ? Math.round((validComponents / totalComponents) * 100) : 0,
      needsActionCount: invalidComponents + missingFiles,
      categories: {
        valid: this.results.components.filter(c => c.status === 'valid').length,
        needs_default_export: this.results.components.filter(c => c.status === 'needs_default_export').length,
        default_only: this.results.components.filter(c => c.status === 'default_only').length,
        missing: this.results.components.filter(c => c.status === 'missing').length,
        error: this.results.components.filter(c => c.status === 'error').length,
        unknown: this.results.components.filter(c => c.status === 'unknown').length
      }
    };
  }

  /**
   * Print console report
   */
  printReport() {
    const { summary } = this.results;
    
    console.log('\n' + '='.repeat(60));
    console.log(`${colors.cyan}📊 LAZY LOADING EXPORT VALIDATION REPORT${colors.reset}`);
    console.log('='.repeat(60));
    
    console.log(`${colors.white}Total Components: ${summary.totalComponents}${colors.reset}`);
    console.log(`${colors.green}✅ Valid Components: ${summary.validComponents} (${summary.validPercentage}%)${colors.reset}`);
    console.log(`${colors.red}❌ Components Needing Action: ${summary.needsActionCount}${colors.reset}`);
    console.log(`${colors.yellow}📁 Missing Files: ${summary.missingFiles}${colors.reset}`);
    
    console.log('\n' + colors.cyan + 'Breakdown by Category:' + colors.reset);
    Object.entries(summary.categories).forEach(([category, count]) => {
      if (count > 0) {
        const icon = category === 'valid' || category === 'default_only' ? '✅' : '❌';
        console.log(`  ${icon} ${category.replace(/_/g, ' ')}: ${count}`);
      }
    });

    if (summary.needsActionCount > 0) {
      console.log('\n' + colors.yellow + '🔧 Components Requiring Action:' + colors.reset);
      this.results.components
        .filter(c => c.needsAction)
        .forEach(component => {
          console.log(`${colors.red}❌ ${component.filePath || 'MISSING'}${colors.reset}`);
          console.log(`   Status: ${component.status}`);
          console.log(`   Action: ${component.recommendation}`);
          if (component.exportedNames && component.exportedNames.length > 0) {
            console.log(`   Current exports: ${component.exportedNames.join(', ')}`);
          }
          console.log('');
        });
    }

    console.log('\n' + colors.green + '📝 Next Steps:' + colors.reset);
    if (summary.needsActionCount === 0) {
      console.log('🎉 All components are properly configured for lazy loading!');
    } else {
      console.log('1. Review the components listed above');
      console.log('2. Add default exports to components that need them');
      console.log('3. Create missing component files');
      console.log('4. Re-run this script to verify fixes');
    }
    
    console.log(`\n${colors.blue}📄 Detailed report saved to: ${REPORT_FILE}${colors.reset}`);
  }

  /**
   * Save detailed report to JSON file
   */
  saveReport() {
    try {
      fs.writeFileSync(REPORT_FILE, JSON.stringify(this.results, null, 2));
      return true;
    } catch (error) {
      console.error(`${colors.red}❌ Failed to save report: ${error.message}${colors.reset}`);
      return false;
    }
  }

  /**
   * Generate fix suggestions
   */
  generateFixSuggestions() {
    const suggestions = [];
    
    this.results.components
      .filter(c => c.status === 'needs_default_export')
      .forEach(component => {
        if (component.exportedNames.length > 0) {
          const primaryExport = component.exportedNames[0];
          suggestions.push({
            file: component.filePath,
            action: 'add_default_export',
            suggestion: `Add "export default ${primaryExport};" to the end of the file`,
            currentExports: component.exportedNames
          });
        }
      });

    this.results.components
      .filter(c => c.status === 'missing')
      .forEach(component => {
        suggestions.push({
          file: component.filePath,
          action: 'create_file',
          suggestion: `Create component file at ${component.filePath}`,
          template: 'React functional component with default export'
        });
      });

    return suggestions;
  }

  /**
   * Run the complete validation process
   */
  async run() {
    try {
      console.log(`${colors.magenta}🚀 Starting Lazy Loading Export Validation...${colors.reset}\n`);
      
      this.validateComponents();
      this.generateSummary();
      
      // Add fix suggestions to results
      this.results.fixSuggestions = this.generateFixSuggestions();
      
      this.printReport();
      this.saveReport();
      
      // Exit with appropriate code
      const hasErrors = this.results.summary.needsActionCount > 0;
      if (hasErrors) {
        console.log(`\n${colors.red}❌ Validation completed with ${this.results.summary.needsActionCount} issues${colors.reset}`);
        process.exit(1);
      } else {
        console.log(`\n${colors.green}✅ All components are valid for lazy loading!${colors.reset}`);
        process.exit(0);
      }
      
    } catch (error) {
      console.error(`${colors.red}💥 Validation failed: ${error.message}${colors.reset}`);
      console.error(error.stack);
      process.exit(1);
    }
  }
}

// Run the validator if this script is executed directly
if (require.main === module) {
  const validator = new LazyExportValidator();
  validator.run();
}

module.exports = LazyExportValidator;