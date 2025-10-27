#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Test configuration
const TEST_CONFIG = {
  unit: {
    command: 'npm run test:coverage',
    timeout: 300000, // 5 minutes
    description: 'Unit and Integration Tests'
  },
  e2e: {
    command: 'npm run e2e:test:ios',
    timeout: 1800000, // 30 minutes
    description: 'End-to-End Tests'
  },
  accessibility: {
    command: 'detox test e2e/accessibility.test.js --configuration ios.sim.debug',
    timeout: 900000, // 15 minutes
    description: 'Accessibility Tests'
  },
  performance: {
    command: 'detox test e2e/performance.test.js --configuration ios.sim.debug',
    timeout: 900000, // 15 minutes
    description: 'Performance Tests'
  },
  security: {
    command: 'detox test e2e/security.test.js --configuration ios.sim.debug',
    timeout: 900000, // 15 minutes
    description: 'Security Tests'
  },
  userAcceptance: {
    command: 'detox test e2e/user-acceptance.test.js --configuration ios.sim.debug',
    timeout: 1200000, // 20 minutes
    description: 'User Acceptance Tests'
  }
};

// Results tracking
const testResults = {
  passed: [],
  failed: [],
  skipped: []
};

// Utility functions
function log(message, type = 'info') {
  const timestamp = new Date().toISOString();
  const prefix = {
    info: '📋',
    success: '✅',
    error: '❌',
    warning: '⚠️'
  }[type];
  
  console.log(`${prefix} [${timestamp}] ${message}`);
}

function runCommand(command, timeout = 300000) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    
    try {
      const result = execSync(command, {
        stdio: 'pipe',
        timeout: timeout,
        encoding: 'utf8'
      });
      
      const duration = Date.now() - startTime;
      resolve({ success: true, output: result, duration });
    } catch (error) {
      const duration = Date.now() - startTime;
      reject({ success: false, error: error.message, duration });
    }
  });
}

async function runTestSuite(suiteName, config) {
  log(`Starting ${config.description}...`, 'info');
  
  try {
    const result = await runCommand(config.command, config.timeout);
    
    log(`${config.description} completed successfully in ${result.duration}ms`, 'success');
    testResults.passed.push({
      suite: suiteName,
      description: config.description,
      duration: result.duration
    });
    
    return true;
  } catch (error) {
    log(`${config.description} failed: ${error.error}`, 'error');
    testResults.failed.push({
      suite: suiteName,
      description: config.description,
      error: error.error,
      duration: error.duration
    });
    
    return false;
  }
}

async function generateTestReport() {
  const reportPath = path.join(__dirname, '../test-reports/comprehensive-test-report.json');
  const reportDir = path.dirname(reportPath);
  
  // Ensure report directory exists
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir, { recursive: true });
  }
  
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      total: testResults.passed.length + testResults.failed.length + testResults.skipped.length,
      passed: testResults.passed.length,
      failed: testResults.failed.length,
      skipped: testResults.skipped.length,
      successRate: testResults.passed.length / (testResults.passed.length + testResults.failed.length) * 100
    },
    results: testResults
  };
  
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  log(`Test report generated: ${reportPath}`, 'info');
  
  return report;
}

async function main() {
  log('Starting Comprehensive Testing Suite', 'info');
  log('This will run all test categories for final quality assurance', 'info');
  
  const startTime = Date.now();
  
  // Run all test suites
  for (const [suiteName, config] of Object.entries(TEST_CONFIG)) {
    await runTestSuite(suiteName, config);
  }
  
  const totalDuration = Date.now() - startTime;
  
  // Generate report
  const report = await generateTestReport();
  
  // Print summary
  log('='.repeat(60), 'info');
  log('COMPREHENSIVE TESTING COMPLETE', 'info');
  log('='.repeat(60), 'info');
  log(`Total Duration: ${totalDuration}ms`, 'info');
  log(`Tests Passed: ${report.summary.passed}`, 'success');
  log(`Tests Failed: ${report.summary.failed}`, report.summary.failed > 0 ? 'error' : 'info');
  log(`Success Rate: ${report.summary.successRate.toFixed(2)}%`, 'info');
  
  if (report.summary.failed > 0) {
    log('Failed Tests:', 'error');
    testResults.failed.forEach(failure => {
      log(`  - ${failure.description}: ${failure.error}`, 'error');
    });
  }
  
  // Exit with appropriate code
  process.exit(report.summary.failed > 0 ? 1 : 0);
}

// Run if called directly
if (require.main === module) {
  main().catch(error => {
    log(`Fatal error: ${error.message}`, 'error');
    process.exit(1);
  });
}

module.exports = { runTestSuite, generateTestReport, TEST_CONFIG };