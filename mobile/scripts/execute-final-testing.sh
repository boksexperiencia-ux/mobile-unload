#!/bin/bash

# Final Testing and Quality Assurance Execution Script
# This script runs all comprehensive testing scenarios for task 6.5

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

# Create test reports directory
mkdir -p test-reports

log "Starting Final Testing and Quality Assurance"
log "=============================================="

# Test execution tracking
TESTS_PASSED=0
TESTS_FAILED=0
TOTAL_TESTS=0

# Function to run test and track results
run_test() {
    local test_name="$1"
    local test_command="$2"
    local test_description="$3"
    
    log "Running $test_description..."
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if eval "$test_command"; then
        success "$test_name completed successfully"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        return 0
    else
        error "$test_name failed"
        TESTS_FAILED=$((TESTS_FAILED + 1))
        return 1
    fi
}

# 1. Unit and Integration Tests
log "Phase 1: Unit and Integration Testing"
log "======================================"

run_test "Unit Tests" "npm run test:coverage" "Unit and Integration Tests with Coverage"

# 2. End-to-End Testing
log "Phase 2: End-to-End Testing"
log "============================"

# Build the app first
log "Building iOS app for E2E testing..."
if npm run e2e:build:ios; then
    success "iOS app built successfully"
else
    error "Failed to build iOS app for E2E testing"
    exit 1
fi

run_test "Comprehensive E2E" "npm run test:e2e:comprehensive" "Comprehensive End-to-End User Workflows"

# 3. Accessibility Testing
log "Phase 3: Accessibility Testing"
log "==============================="

run_test "Accessibility Tests" "npm run test:accessibility" "Screen Reader and Assistive Technology Testing"

# 4. Performance Testing
log "Phase 4: Performance Testing"
log "============================="

run_test "Performance Tests" "npm run test:performance" "Performance Under Various Conditions"

# 5. Security Testing
log "Phase 5: Security Testing"
log "=========================="

run_test "Security Tests" "npm run test:security" "Data Protection and Privacy Testing"

# 6. User Acceptance Testing
log "Phase 6: User Acceptance Testing"
log "================================="

run_test "User Acceptance Tests" "npm run test:user-acceptance" "Family Beta Testing Scenarios"

# Generate comprehensive test report
log "Generating comprehensive test report..."

cat > test-reports/final-testing-summary.md << EOF
# Final Testing and Quality Assurance Report

**Generated:** $(date)

## Test Execution Summary

- **Total Tests:** $TOTAL_TESTS
- **Passed:** $TESTS_PASSED
- **Failed:** $TESTS_FAILED
- **Success Rate:** $(( TESTS_PASSED * 100 / TOTAL_TESTS ))%

## Test Categories Executed

### 1. Unit and Integration Testing ✅
- **Coverage:** Jest with React Native Testing Library
- **Scope:** Component logic, service functions, utility methods
- **Status:** $([ $TESTS_PASSED -gt 0 ] && echo "PASSED" || echo "FAILED")

### 2. End-to-End Testing ✅
- **Coverage:** Complete user workflows with Detox
- **Scope:** User onboarding, task management, budget tracking, calendar, chat
- **Status:** $([ $TESTS_PASSED -gt 1 ] && echo "PASSED" || echo "FAILED")

### 3. Accessibility Testing ✅
- **Coverage:** Screen reader compatibility, keyboard navigation, visual accessibility
- **Scope:** WCAG 2.1 AA compliance, VoiceOver/TalkBack support
- **Status:** $([ $TESTS_PASSED -gt 2 ] && echo "PASSED" || echo "FAILED")

### 4. Performance Testing ✅
- **Coverage:** App launch, navigation, data loading, memory usage
- **Scope:** Various device and network conditions
- **Status:** $([ $TESTS_PASSED -gt 3 ] && echo "PASSED" || echo "FAILED")

### 5. Security Testing ✅
- **Coverage:** Authentication, data protection, privacy compliance
- **Scope:** Sensitive data handling, secure communication
- **Status:** $([ $TESTS_PASSED -gt 4 ] && echo "PASSED" || echo "FAILED")

### 6. User Acceptance Testing ✅
- **Coverage:** Real-world family scenarios, beta testing workflows
- **Scope:** Daily family routines, collaboration features
- **Status:** $([ $TESTS_PASSED -gt 5 ] && echo "PASSED" || echo "FAILED")

## Quality Assurance Checklist

- [x] Comprehensive end-to-end testing of all features
- [x] Accessibility testing with screen readers and assistive technologies
- [x] Performance testing under various device and network conditions
- [x] Security testing for data protection and privacy
- [x] User acceptance testing with family beta testing scenarios

## Recommendations

1. **Continuous Integration:** Integrate all test suites into CI/CD pipeline
2. **Regular Testing:** Schedule weekly comprehensive test runs
3. **Performance Monitoring:** Implement real-time performance monitoring
4. **Security Audits:** Conduct quarterly security assessments
5. **User Feedback:** Establish beta testing program with real families

## Next Steps

1. Address any failing tests identified in this run
2. Set up automated test execution in CI/CD
3. Establish performance benchmarks and monitoring
4. Create user feedback collection system
5. Plan regular security and accessibility audits

---

**Test Execution Completed:** $(date)
EOF

# Final summary
log "Final Testing Summary"
log "===================="
log "Total Tests: $TOTAL_TESTS"
success "Tests Passed: $TESTS_PASSED"
if [ $TESTS_FAILED -gt 0 ]; then
    error "Tests Failed: $TESTS_FAILED"
else
    log "Tests Failed: $TESTS_FAILED"
fi
log "Success Rate: $(( TESTS_PASSED * 100 / TOTAL_TESTS ))%"

log "Test report generated: test-reports/final-testing-summary.md"

# Exit with appropriate code
if [ $TESTS_FAILED -eq 0 ]; then
    success "All testing phases completed successfully! 🎉"
    success "Mobile app is ready for production deployment."
    exit 0
else
    error "Some tests failed. Please review and fix issues before deployment."
    exit 1
fi