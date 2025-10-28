#!/usr/bin/env node

/**
 * Simple test to verify the validation script works correctly
 */

const LazyExportValidator = require('./validate-lazy-exports.js');
const fs = require('fs');
const path = require('path');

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

class ValidationTester {
  constructor() {
    this.testResults = [];
  }

  /**
   * Test that the validator correctly identifies ParentalControlsScreen
   */
  testParentalControlsScreen() {
    console.log(`${colors.blue}🧪 Testing ParentalControlsScreen detection...${colors.reset}`);
    
    const validator = new LazyExportValidator();
    validator.validateComponents();
    
    // Find ParentalControlsScreen in results
    const parentalControlsComponent = validator.results.components.find(c => 
      c.filePath && c.filePath.includes('ParentalControlsScreen.tsx')
    );
    
    if (!parentalControlsComponent) {
      this.testResults.push({
        test: 'ParentalControlsScreen Detection',
        status: 'FAIL',
        message: 'ParentalControlsScreen not found in validation results'
      });
      return;
    }

    // Check that it's correctly identified as needing default export
    if (parentalControlsComponent.status === 'needs_default_export') {
      this.testResults.push({
        test: 'ParentalControlsScreen Detection',
        status: 'PASS',
        message: 'Correctly identified as needing default export'
      });
    } else {
      this.testResults.push({
        test: 'ParentalControlsScreen Detection',
        status: 'FAIL',
        message: `Expected 'needs_default_export', got '${parentalControlsComponent.status}'`
      });
    }

    // Check that it has the expected named export
    if (parentalControlsComponent.exportedNames.includes('ParentalControlsScreen')) {
      this.testResults.push({
        test: 'ParentalControlsScreen Named Export',
        status: 'PASS',
        message: 'Correctly detected named export'
      });
    } else {
      this.testResults.push({
        test: 'ParentalControlsScreen Named Export',
        status: 'FAIL',
        message: `Expected 'ParentalControlsScreen' in exports, got: ${parentalControlsComponent.exportedNames.join(', ')}`
      });
    }
  }

  /**
   * Test that the validator correctly identifies valid components
   */
  testValidComponents() {
    console.log(`${colors.blue}🧪 Testing valid component detection...${colors.reset}`);
    
    const validator = new LazyExportValidator();
    validator.validateComponents();
    
    // Find a component that should be valid (has default export)
    const validComponent = validator.results.components.find(c => 
      c.status === 'default_only' || c.status === 'valid'
    );
    
    if (validComponent) {
      this.testResults.push({
        test: 'Valid Component Detection',
        status: 'PASS',
        message: `Found valid component: ${validComponent.filePath}`
      });
    } else {
      this.testResults.push({
        test: 'Valid Component Detection',
        status: 'FAIL',
        message: 'No valid components found'
      });
    }
  }

  /**
   * Test that the validator correctly identifies missing files
   */
  testMissingFiles() {
    console.log(`${colors.blue}🧪 Testing missing file detection...${colors.reset}`);
    
    const validator = new LazyExportValidator();
    validator.validateComponents();
    
    const missingFiles = validator.results.components.filter(c => c.status === 'missing');
    
    if (missingFiles.length > 0) {
      this.testResults.push({
        test: 'Missing File Detection',
        status: 'PASS',
        message: `Correctly identified ${missingFiles.length} missing files`
      });
    } else {
      this.testResults.push({
        test: 'Missing File Detection',
        status: 'WARN',
        message: 'No missing files detected (this might be correct)'
      });
    }
  }

  /**
   * Test the report generation
   */
  testReportGeneration() {
    console.log(`${colors.blue}🧪 Testing report generation...${colors.reset}`);
    
    const reportPath = path.join(__dirname, '../lazy-export-validation-report.json');
    
    if (fs.existsSync(reportPath)) {
      try {
        const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
        
        if (report.totalComponents > 0 && report.components && Array.isArray(report.components)) {
          this.testResults.push({
            test: 'Report Generation',
            status: 'PASS',
            message: `Report generated with ${report.totalComponents} components`
          });
        } else {
          this.testResults.push({
            test: 'Report Generation',
            status: 'FAIL',
            message: 'Report structure is invalid'
          });
        }
      } catch (error) {
        this.testResults.push({
          test: 'Report Generation',
          status: 'FAIL',
          message: `Failed to parse report: ${error.message}`
        });
      }
    } else {
      this.testResults.push({
        test: 'Report Generation',
        status: 'FAIL',
        message: 'Report file not found'
      });
    }
  }

  /**
   * Print test results
   */
  printResults() {
    console.log('\n' + '='.repeat(60));
    console.log(`${colors.cyan}🧪 VALIDATION SCRIPT TEST RESULTS${colors.reset}`);
    console.log('='.repeat(60));
    
    let passCount = 0;
    let failCount = 0;
    let warnCount = 0;
    
    this.testResults.forEach(result => {
      let statusColor = colors.green;
      let statusIcon = '✅';
      
      if (result.status === 'FAIL') {
        statusColor = colors.red;
        statusIcon = '❌';
        failCount++;
      } else if (result.status === 'WARN') {
        statusColor = colors.yellow;
        statusIcon = '⚠️';
        warnCount++;
      } else {
        passCount++;
      }
      
      console.log(`${statusColor}${statusIcon} ${result.test}: ${result.status}${colors.reset}`);
      console.log(`   ${result.message}`);
    });
    
    console.log('\n' + colors.cyan + 'Summary:' + colors.reset);
    console.log(`${colors.green}✅ Passed: ${passCount}${colors.reset}`);
    console.log(`${colors.yellow}⚠️  Warnings: ${warnCount}${colors.reset}`);
    console.log(`${colors.red}❌ Failed: ${failCount}${colors.reset}`);
    
    if (failCount === 0) {
      console.log(`\n${colors.green}🎉 All tests passed! Validation script is working correctly.${colors.reset}`);
    } else {
      console.log(`\n${colors.red}💥 ${failCount} test(s) failed. Please check the validation script.${colors.reset}`);
    }
  }

  /**
   * Run all tests
   */
  run() {
    try {
      console.log(`${colors.magenta}🚀 Starting Validation Script Tests...${colors.reset}\n`);
      
      this.testParentalControlsScreen();
      this.testValidComponents();
      this.testMissingFiles();
      this.testReportGeneration();
      
      this.printResults();
      
    } catch (error) {
      console.error(`${colors.red}💥 Test suite failed: ${error.message}${colors.reset}`);
      console.error(error.stack);
      process.exit(1);
    }
  }
}

// Run the tests if this script is executed directly
if (require.main === module) {
  const tester = new ValidationTester();
  tester.run();
}

module.exports = ValidationTester;