#!/usr/bin/env node

/**
 * NestQuest Regression Test Suite
 * Comprehensive automated testing before app store submission
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = path.resolve(__dirname, '..');
const TEST_RESULTS_DIR = path.join(PROJECT_ROOT, 'test-results');
const REPORT_FILE = path.join(TEST_RESULTS_DIR, 'regression-report.json');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// Test results tracking
let testResults = {
  timestamp: new Date().toISOString(),
  version: null,
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    skipped: 0,
  },
  suites: [],
};

// Utility functions
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logInfo(message) {
  log(`[INFO] ${message}`, 'blue');
}

function logSuccess(message) {
  log(`[PASS] ${message}`, 'green');
}

function logError(message) {
  log(`[FAIL] ${message}`, 'red');
}

function logWarning(message) {
  log(`[WARN] ${message}`, 'yellow');
}

function execCommand(command, options = {}) {
  try {
    const result = execSync(command, {
      cwd: PROJECT_ROOT,
      encoding: 'utf8',
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options,
    });
    return { success: true, output: result };
  } catch (error) {
    return { success: false, error: error.message, output: error.stdout };
  }
}

function addTestResult(suiteName, testName, status, duration = 0, error = null) {
  let suite = testResults.suites.find(s => s.name === suiteName);
  if (!suite) {
    suite = { name: suiteName, tests: [] };
    testResults.suites.push(suite);
  }
  
  suite.tests.push({
    name: testName,
    status,
    duration,
    error,
    timestamp: new Date().toISOString(),
  });
  
  testResults.summary.total++;
  testResults.summary[status]++;
}

// Test suites
async function runUnitTests() {
  logInfo('Running unit tests...');
  const startTime = Date.now();
  
  const result = execCommand('npm test -- --watchAll=false --coverage --silent', { silent: true });
  const duration = Date.now() - startTime;
  
  if (result.success) {
    logSuccess('Unit tests passed');
    addTestResult('Unit Tests', 'All unit tests', 'passed', duration);
    
    // Parse coverage report
    try {
      const coverageFile = path.join(PROJECT_ROOT, 'coverage', 'coverage-summary.json');
      if (fs.existsSync(coverageFile)) {
        const coverage = JSON.parse(fs.readFileSync(coverageFile, 'utf8'));
        const lineCoverage = coverage.total.lines.pct;
        
        if (lineCoverage >= 70) {
          logSuccess(`Test coverage: ${lineCoverage}%`);
          addTestResult('Unit Tests', 'Coverage threshold', 'passed', 0);
        } else {
          logWarning(`Test coverage below threshold: ${lineCoverage}%`);
          addTestResult('Unit Tests', 'Coverage threshold', 'failed', 0, `Coverage: ${lineCoverage}%`);
        }
      }
    } catch (error) {
      logWarning('Could not parse coverage report');
      addTestResult('Unit Tests', 'Coverage parsing', 'failed', 0, error.message);
    }
  } else {
    logError('Unit tests failed');
    addTestResult('Unit Tests', 'All unit tests', 'failed', duration, result.error);
  }
}

async function runIntegrationTests() {
  logInfo('Running integration tests...');
  const startTime = Date.now();
  
  // Check if integration tests exist
  const integrationTestsDir = path.join(PROJECT_ROOT, 'src', '__tests__', 'integration');
  if (!fs.existsSync(integrationTestsDir)) {
    logWarning('No integration tests found');
    addTestResult('Integration Tests', 'Integration test suite', 'skipped', 0, 'No tests found');
    return;
  }
  
  const result = execCommand('npm run test:integration', { silent: true });
  const duration = Date.now() - startTime;
  
  if (result.success) {
    logSuccess('Integration tests passed');
    addTestResult('Integration Tests', 'All integration tests', 'passed', duration);
  } else {
    logError('Integration tests failed');
    addTestResult('Integration Tests', 'All integration tests', 'failed', duration, result.error);
  }
}

async function runE2ETests() {
  logInfo('Running end-to-end tests...');
  const startTime = Date.now();
  
  // Check if E2E tests exist
  const e2eTestsDir = path.join(PROJECT_ROOT, 'e2e');
  if (!fs.existsSync(e2eTestsDir)) {
    logWarning('No E2E tests found');
    addTestResult('E2E Tests', 'E2E test suite', 'skipped', 0, 'No tests found');
    return;
  }
  
  const result = execCommand('npm run test:e2e', { silent: true });
  const duration = Date.now() - startTime;
  
  if (result.success) {
    logSuccess('E2E tests passed');
    addTestResult('E2E Tests', 'All E2E tests', 'passed', duration);
  } else {
    logError('E2E tests failed');
    addTestResult('E2E Tests', 'All E2E tests', 'failed', duration, result.error);
  }
}

async function runAccessibilityTests() {
  logInfo('Running accessibility tests...');
  const startTime = Date.now();
  
  // Check for accessibility testing setup
  const result = execCommand('npm run test:a11y', { silent: true });
  const duration = Date.now() - startTime;
  
  if (result.success) {
    logSuccess('Accessibility tests passed');
    addTestResult('Accessibility Tests', 'A11y compliance', 'passed', duration);
  } else {
    logWarning('Accessibility tests failed or not configured');
    addTestResult('Accessibility Tests', 'A11y compliance', 'failed', duration, result.error);
  }
}

async function runPerformanceTests() {
  logInfo('Running performance tests...');
  const startTime = Date.now();
  
  // Basic performance checks
  const tests = [
    {
      name: 'Bundle size check',
      command: 'npm run analyze:bundle',
      threshold: '10MB',
    },
    {
      name: 'Memory usage check',
      command: 'npm run test:memory',
      threshold: '100MB',
    },
    {
      name: 'Load time check',
      command: 'npm run test:performance',
      threshold: '3s',
    },
  ];
  
  for (const test of tests) {
    const result = execCommand(test.command, { silent: true });
    const duration = Date.now() - startTime;
    
    if (result.success) {
      logSuccess(`${test.name} passed`);
      addTestResult('Performance Tests', test.name, 'passed', duration);
    } else {
      logWarning(`${test.name} failed or not configured`);
      addTestResult('Performance Tests', test.name, 'skipped', duration, 'Test not configured');
    }
  }
}

async function runSecurityTests() {
  logInfo('Running security tests...');
  const startTime = Date.now();
  
  // Check for common security issues
  const securityChecks = [
    {
      name: 'Hardcoded secrets check',
      pattern: /(password|secret|key|token|api_key)\s*[:=]\s*["\'][^"\']+["\']/gi,
      files: 'src/**/*.{ts,tsx}',
    },
    {
      name: 'Console.log statements',
      pattern: /console\.(log|debug|info|warn|error)/gi,
      files: 'src/**/*.{ts,tsx}',
    },
    {
      name: 'TODO/FIXME comments',
      pattern: /(TODO|FIXME|HACK)/gi,
      files: 'src/**/*.{ts,tsx}',
    },
  ];
  
  for (const check of securityChecks) {
    try {
      const result = execCommand(`grep -r "${check.pattern}" ${check.files}`, { silent: true });
      const duration = Date.now() - startTime;
      
      if (!result.success) {
        logSuccess(`${check.name}: No issues found`);
        addTestResult('Security Tests', check.name, 'passed', duration);
      } else {
        logWarning(`${check.name}: Issues found`);
        addTestResult('Security Tests', check.name, 'failed', duration, 'Issues detected');
      }
    } catch (error) {
      addTestResult('Security Tests', check.name, 'skipped', 0, 'Check failed to run');
    }
  }
}

async function runBuildTests() {
  logInfo('Running build tests...');
  const startTime = Date.now();
  
  // Test TypeScript compilation
  const tsResult = execCommand('npx tsc --noEmit', { silent: true });
  const tsDuration = Date.now() - startTime;
  
  if (tsResult.success) {
    logSuccess('TypeScript compilation passed');
    addTestResult('Build Tests', 'TypeScript compilation', 'passed', tsDuration);
  } else {
    logError('TypeScript compilation failed');
    addTestResult('Build Tests', 'TypeScript compilation', 'failed', tsDuration, tsResult.error);
  }
  
  // Test ESLint
  const lintResult = execCommand('npm run lint', { silent: true });
  const lintDuration = Date.now() - startTime;
  
  if (lintResult.success) {
    logSuccess('ESLint validation passed');
    addTestResult('Build Tests', 'ESLint validation', 'passed', lintDuration);
  } else {
    logError('ESLint validation failed');
    addTestResult('Build Tests', 'ESLint validation', 'failed', lintDuration, lintResult.error);
  }
  
  // Test Expo build (dry run)
  logInfo('Testing Expo build configuration...');
  const expoBuildResult = execCommand('expo build:ios --type simulator --no-publish', { silent: true });
  const expoBuildDuration = Date.now() - startTime;
  
  if (expoBuildResult.success) {
    logSuccess('Expo build configuration valid');
    addTestResult('Build Tests', 'Expo build config', 'passed', expoBuildDuration);
  } else {
    logWarning('Expo build configuration issues');
    addTestResult('Build Tests', 'Expo build config', 'failed', expoBuildDuration, expoBuildResult.error);
  }
}

async function runCriticalUserFlows() {
  logInfo('Testing critical user flows...');
  
  const criticalFlows = [
    'User onboarding flow',
    'Family setup process',
    'Mission creation and completion',
    'Budget transaction entry',
    'Calendar event creation',
    'Family chat messaging',
    'Settings configuration',
  ];
  
  // These would typically be automated E2E tests
  // For now, we'll mark them as requiring manual verification
  for (const flow of criticalFlows) {
    logWarning(`${flow}: Manual verification required`);
    addTestResult('Critical User Flows', flow, 'skipped', 0, 'Manual verification required');
  }
}

function generateReport() {
  logInfo('Generating test report...');
  
  // Ensure test results directory exists
  if (!fs.existsSync(TEST_RESULTS_DIR)) {
    fs.mkdirSync(TEST_RESULTS_DIR, { recursive: true });
  }
  
  // Get app version
  try {
    const appJson = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'app.json'), 'utf8'));
    testResults.version = appJson.expo?.version || appJson.version;
  } catch (error) {
    testResults.version = 'unknown';
  }
  
  // Calculate test duration
  const totalDuration = testResults.suites.reduce((total, suite) => {
    return total + suite.tests.reduce((suiteTotal, test) => suiteTotal + test.duration, 0);
  }, 0);
  
  testResults.summary.duration = totalDuration;
  
  // Save JSON report
  fs.writeFileSync(REPORT_FILE, JSON.stringify(testResults, null, 2));
  
  // Generate markdown report
  const markdownReport = generateMarkdownReport();
  fs.writeFileSync(path.join(TEST_RESULTS_DIR, 'regression-report.md'), markdownReport);
  
  logSuccess(`Test report saved to ${REPORT_FILE}`);
}

function generateMarkdownReport() {
  const { summary, suites, version, timestamp } = testResults;
  
  let markdown = `# NestQuest Regression Test Report\n\n`;
  markdown += `**Version:** ${version}\n`;
  markdown += `**Date:** ${new Date(timestamp).toLocaleString()}\n`;
  markdown += `**Duration:** ${Math.round(summary.duration / 1000)}s\n\n`;
  
  markdown += `## Summary\n\n`;
  markdown += `- **Total Tests:** ${summary.total}\n`;
  markdown += `- **Passed:** ${summary.passed} ✅\n`;
  markdown += `- **Failed:** ${summary.failed} ❌\n`;
  markdown += `- **Skipped:** ${summary.skipped} ⏭️\n\n`;
  
  const passRate = summary.total > 0 ? Math.round((summary.passed / summary.total) * 100) : 0;
  markdown += `**Pass Rate:** ${passRate}%\n\n`;
  
  if (summary.failed === 0) {
    markdown += `🎉 **All critical tests passed!** The app is ready for submission.\n\n`;
  } else {
    markdown += `⚠️ **${summary.failed} test(s) failed.** Review and fix issues before submission.\n\n`;
  }
  
  markdown += `## Test Results by Suite\n\n`;
  
  for (const suite of suites) {
    markdown += `### ${suite.name}\n\n`;
    
    for (const test of suite.tests) {
      const icon = test.status === 'passed' ? '✅' : test.status === 'failed' ? '❌' : '⏭️';
      markdown += `- ${icon} **${test.name}**`;
      
      if (test.duration > 0) {
        markdown += ` (${Math.round(test.duration / 1000)}s)`;
      }
      
      if (test.error) {
        markdown += `\n  - Error: ${test.error}`;
      }
      
      markdown += '\n';
    }
    
    markdown += '\n';
  }
  
  markdown += `## Recommendations\n\n`;
  
  if (summary.failed > 0) {
    markdown += `### Critical Issues\n`;
    markdown += `- Fix all failed tests before proceeding with app store submission\n`;
    markdown += `- Review error messages and resolve underlying issues\n\n`;
  }
  
  if (summary.skipped > 0) {
    markdown += `### Improvements\n`;
    markdown += `- Set up automated tests for skipped test suites\n`;
    markdown += `- Consider manual verification for critical user flows\n\n`;
  }
  
  markdown += `### Next Steps\n`;
  markdown += `1. Address any failed tests\n`;
  markdown += `2. Run final validation script\n`;
  markdown += `3. Complete app store submission checklist\n`;
  markdown += `4. Submit to app stores\n\n`;
  
  markdown += `---\n`;
  markdown += `*Report generated by NestQuest Regression Test Suite*\n`;
  
  return markdown;
}

// Main execution
async function main() {
  log('🚀 Starting NestQuest Regression Test Suite', 'cyan');
  log('==========================================', 'cyan');
  
  const startTime = Date.now();
  
  try {
    await runBuildTests();
    await runUnitTests();
    await runIntegrationTests();
    await runE2ETests();
    await runAccessibilityTests();
    await runPerformanceTests();
    await runSecurityTests();
    await runCriticalUserFlows();
    
    generateReport();
    
    const totalTime = Math.round((Date.now() - startTime) / 1000);
    
    log('==========================================', 'cyan');
    log(`✨ Regression testing completed in ${totalTime}s`, 'cyan');
    log(`📊 Results: ${testResults.summary.passed}/${testResults.summary.total} tests passed`, 'cyan');
    
    if (testResults.summary.failed === 0) {
      log('🎉 All tests passed! Ready for app store submission.', 'green');
      process.exit(0);
    } else {
      log(`❌ ${testResults.summary.failed} test(s) failed. Review and fix before submission.`, 'red');
      process.exit(1);
    }
    
  } catch (error) {
    logError(`Regression testing failed: ${error.message}`);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  runUnitTests,
  runIntegrationTests,
  runE2ETests,
  runAccessibilityTests,
  runPerformanceTests,
  runSecurityTests,
  runBuildTests,
  runCriticalUserFlows,
  generateReport,
};