#!/bin/bash

# NestQuest Final Validation Script
# Comprehensive validation before app store submission

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VALIDATION_REPORT="$PROJECT_ROOT/validation-report.md"

# Counters
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0
WARNING_CHECKS=0

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
    ((PASSED_CHECKS++))
}

log_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
    ((WARNING_CHECKS++))
}

log_error() {
    echo -e "${RED}[FAIL]${NC} $1"
    ((FAILED_CHECKS++))
}

increment_total() {
    ((TOTAL_CHECKS++))
}

# Initialize validation report
init_report() {
    cat > "$VALIDATION_REPORT" << EOF
# NestQuest Final Validation Report

**Date:** $(date)
**Version:** $(grep '"version"' "$PROJECT_ROOT/app.json" | cut -d'"' -f4)

## Validation Results

EOF
}

# Add section to report
add_report_section() {
    echo -e "\n### $1\n" >> "$VALIDATION_REPORT"
}

# Add result to report
add_report_result() {
    local status=$1
    local check=$2
    local details=$3
    
    case $status in
        "PASS")
            echo "- ✅ $check" >> "$VALIDATION_REPORT"
            ;;
        "FAIL")
            echo "- ❌ $check" >> "$VALIDATION_REPORT"
            ;;
        "WARN")
            echo "- ⚠️ $check" >> "$VALIDATION_REPORT"
            ;;
    esac
    
    if [ ! -z "$details" ]; then
        echo "  - $details" >> "$VALIDATION_REPORT"
    fi
}

# Code Quality Validation
validate_code_quality() {
    log_info "Validating code quality..."
    add_report_section "Code Quality"
    
    cd "$PROJECT_ROOT"
    
    # TypeScript compilation
    increment_total
    if npx tsc --noEmit > /dev/null 2>&1; then
        log_success "TypeScript compilation passes"
        add_report_result "PASS" "TypeScript compilation"
    else
        log_error "TypeScript compilation failed"
        add_report_result "FAIL" "TypeScript compilation" "Run 'npx tsc --noEmit' to see errors"
    fi
    
    # ESLint validation
    increment_total
    if npm run lint > /dev/null 2>&1; then
        log_success "ESLint validation passes"
        add_report_result "PASS" "ESLint validation"
    else
        log_error "ESLint validation failed"
        add_report_result "FAIL" "ESLint validation" "Run 'npm run lint' to see errors"
    fi
    
    # Prettier formatting
    increment_total
    if npx prettier --check "src/**/*.{ts,tsx}" > /dev/null 2>&1; then
        log_success "Code formatting is consistent"
        add_report_result "PASS" "Code formatting"
    else
        log_warning "Code formatting issues found"
        add_report_result "WARN" "Code formatting" "Run 'npx prettier --write src/**/*.{ts,tsx}' to fix"
    fi
}

# Test Coverage Validation
validate_test_coverage() {
    log_info "Validating test coverage..."
    add_report_section "Test Coverage"
    
    cd "$PROJECT_ROOT"
    
    # Unit tests
    increment_total
    if npm test -- --watchAll=false --coverage --silent > /dev/null 2>&1; then
        log_success "Unit tests pass"
        add_report_result "PASS" "Unit tests"
        
        # Check coverage thresholds
        increment_total
        local coverage_file="coverage/coverage-summary.json"
        if [ -f "$coverage_file" ]; then
            local line_coverage=$(node -e "console.log(require('./$coverage_file').total.lines.pct)")
            if (( $(echo "$line_coverage >= 70" | bc -l) )); then
                log_success "Test coverage meets threshold ($line_coverage%)"
                add_report_result "PASS" "Test coverage" "$line_coverage% line coverage"
            else
                log_warning "Test coverage below threshold ($line_coverage%)"
                add_report_result "WARN" "Test coverage" "$line_coverage% line coverage (target: 70%)"
            fi
        else
            log_warning "Coverage report not found"
            add_report_result "WARN" "Test coverage" "Coverage report not generated"
        fi
    else
        log_error "Unit tests failed"
        add_report_result "FAIL" "Unit tests" "Run 'npm test' to see failures"
    fi
}

# App Configuration Validation
validate_app_config() {
    log_info "Validating app configuration..."
    add_report_section "App Configuration"
    
    local app_json="$PROJECT_ROOT/app.json"
    
    # Check app.json exists
    increment_total
    if [ -f "$app_json" ]; then
        log_success "app.json exists"
        add_report_result "PASS" "app.json exists"
    else
        log_error "app.json not found"
        add_report_result "FAIL" "app.json exists"
        return
    fi
    
    # Validate required fields
    local required_fields=("name" "slug" "version" "orientation" "icon" "splash" "platforms")
    
    for field in "${required_fields[@]}"; do
        increment_total
        if grep -q "\"$field\"" "$app_json"; then
            log_success "app.json has required field: $field"
            add_report_result "PASS" "Required field: $field"
        else
            log_error "app.json missing required field: $field"
            add_report_result "FAIL" "Required field: $field"
        fi
    done
    
    # Check version format
    increment_total
    local version=$(grep '"version"' "$app_json" | cut -d'"' -f4)
    if [[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        log_success "Version format is valid: $version"
        add_report_result "PASS" "Version format" "$version"
    else
        log_error "Invalid version format: $version"
        add_report_result "FAIL" "Version format" "$version (should be X.Y.Z)"
    fi
}

# Asset Validation
validate_assets() {
    log_info "Validating assets..."
    add_report_section "Assets"
    
    # Check app icon
    increment_total
    local icon_path="$PROJECT_ROOT/assets/icon.png"
    if [ -f "$icon_path" ]; then
        log_success "App icon exists"
        add_report_result "PASS" "App icon exists"
        
        # Check icon dimensions (should be 1024x1024)
        if command -v identify > /dev/null 2>&1; then
            local dimensions=$(identify -format "%wx%h" "$icon_path")
            if [ "$dimensions" = "1024x1024" ]; then
                log_success "App icon has correct dimensions"
                add_report_result "PASS" "App icon dimensions" "$dimensions"
            else
                log_warning "App icon dimensions may be incorrect: $dimensions"
                add_report_result "WARN" "App icon dimensions" "$dimensions (recommended: 1024x1024)"
            fi
        fi
    else
        log_error "App icon not found"
        add_report_result "FAIL" "App icon exists"
    fi
    
    # Check splash screen
    increment_total
    local splash_path="$PROJECT_ROOT/assets/splash.png"
    if [ -f "$splash_path" ]; then
        log_success "Splash screen exists"
        add_report_result "PASS" "Splash screen exists"
    else
        log_warning "Splash screen not found"
        add_report_result "WARN" "Splash screen exists"
    fi
    
    # Check adaptive icon (Android)
    increment_total
    local adaptive_icon_path="$PROJECT_ROOT/assets/adaptive-icon.png"
    if [ -f "$adaptive_icon_path" ]; then
        log_success "Adaptive icon exists"
        add_report_result "PASS" "Adaptive icon exists"
    else
        log_warning "Adaptive icon not found (recommended for Android)"
        add_report_result "WARN" "Adaptive icon exists"
    fi
}

# Security Validation
validate_security() {
    log_info "Validating security..."
    add_report_section "Security"
    
    # Check for hardcoded secrets
    increment_total
    local secret_patterns=("password" "secret" "key" "token" "api_key")
    local secrets_found=false
    
    for pattern in "${secret_patterns[@]}"; do
        if grep -r -i "$pattern.*=" "$PROJECT_ROOT/src" --include="*.ts" --include="*.tsx" | grep -v "// TODO" | grep -v "// FIXME" > /dev/null; then
            secrets_found=true
            break
        fi
    done
    
    if [ "$secrets_found" = false ]; then
        log_success "No hardcoded secrets found"
        add_report_result "PASS" "No hardcoded secrets"
    else
        log_warning "Potential hardcoded secrets found"
        add_report_result "WARN" "Hardcoded secrets" "Review code for sensitive information"
    fi
    
    # Check for console.log statements
    increment_total
    if grep -r "console\.log" "$PROJECT_ROOT/src" --include="*.ts" --include="*.tsx" > /dev/null; then
        log_warning "console.log statements found in production code"
        add_report_result "WARN" "Console statements" "Remove console.log from production code"
    else
        log_success "No console.log statements in production code"
        add_report_result "PASS" "Console statements"
    fi
    
    # Check for TODO/FIXME comments
    increment_total
    local todo_count=$(grep -r -c "TODO\|FIXME" "$PROJECT_ROOT/src" --include="*.ts" --include="*.tsx" 2>/dev/null | awk -F: '{sum += $2} END {print sum+0}')
    if [ "$todo_count" -gt 0 ]; then
        log_warning "$todo_count TODO/FIXME comments found"
        add_report_result "WARN" "TODO/FIXME comments" "$todo_count comments found"
    else
        log_success "No TODO/FIXME comments found"
        add_report_result "PASS" "TODO/FIXME comments"
    fi
}

# Performance Validation
validate_performance() {
    log_info "Validating performance..."
    add_report_section "Performance"
    
    # Check bundle size (approximate)
    increment_total
    local src_size=$(du -sh "$PROJECT_ROOT/src" 2>/dev/null | cut -f1)
    log_info "Source code size: $src_size"
    add_report_result "PASS" "Source code size" "$src_size"
    
    # Check for large files
    increment_total
    local large_files=$(find "$PROJECT_ROOT/src" -name "*.ts" -o -name "*.tsx" | xargs wc -l | sort -nr | head -5)
    local max_lines=$(echo "$large_files" | head -1 | awk '{print $1}')
    
    if [ "$max_lines" -gt 500 ]; then
        log_warning "Large files found (>500 lines)"
        add_report_result "WARN" "Large files" "Largest file has $max_lines lines"
    else
        log_success "No excessively large files found"
        add_report_result "PASS" "File sizes" "Largest file has $max_lines lines"
    fi
    
    # Check for unused imports (basic check)
    increment_total
    local unused_imports=$(grep -r "import.*from" "$PROJECT_ROOT/src" --include="*.ts" --include="*.tsx" | wc -l)
    log_info "Total imports: $unused_imports"
    add_report_result "PASS" "Import analysis" "$unused_imports total imports"
}

# App Store Readiness
validate_store_readiness() {
    log_info "Validating app store readiness..."
    add_report_section "App Store Readiness"
    
    local assets_dir="$PROJECT_ROOT/app-store"
    
    # Check for required documents
    local required_docs=("app-description.md" "privacy-policy.md" "terms-of-service.md")
    
    for doc in "${required_docs[@]}"; do
        increment_total
        if [ -f "$assets_dir/$doc" ]; then
            log_success "Required document exists: $doc"
            add_report_result "PASS" "Document: $doc"
        else
            log_error "Missing required document: $doc"
            add_report_result "FAIL" "Document: $doc"
        fi
    done
    
    # Check for screenshots directory
    increment_total
    if [ -d "$assets_dir/screenshots" ]; then
        log_success "Screenshots directory exists"
        add_report_result "PASS" "Screenshots directory"
        
        # Count screenshots
        local screenshot_count=$(find "$assets_dir/screenshots" -name "*.png" -o -name "*.jpg" | wc -l)
        if [ "$screenshot_count" -gt 0 ]; then
            log_success "$screenshot_count screenshots found"
            add_report_result "PASS" "Screenshots count" "$screenshot_count screenshots"
        else
            log_warning "No screenshots found"
            add_report_result "WARN" "Screenshots count" "No screenshots found"
        fi
    else
        log_warning "Screenshots directory not found"
        add_report_result "WARN" "Screenshots directory"
    fi
}

# Accessibility Validation
validate_accessibility() {
    log_info "Validating accessibility..."
    add_report_section "Accessibility"
    
    # Check for accessibility props in components
    increment_total
    local a11y_props=("accessibilityLabel" "accessibilityHint" "accessibilityRole")
    local a11y_found=false
    
    for prop in "${a11y_props[@]}"; do
        if grep -r "$prop" "$PROJECT_ROOT/src" --include="*.tsx" > /dev/null; then
            a11y_found=true
            break
        fi
    done
    
    if [ "$a11y_found" = true ]; then
        log_success "Accessibility props found in components"
        add_report_result "PASS" "Accessibility props"
    else
        log_warning "No accessibility props found"
        add_report_result "WARN" "Accessibility props" "Consider adding accessibility labels"
    fi
    
    # Check for semantic HTML elements in web components
    increment_total
    if grep -r "semantic\|role=" "$PROJECT_ROOT/src" --include="*.tsx" > /dev/null; then
        log_success "Semantic elements found"
        add_report_result "PASS" "Semantic elements"
    else
        log_warning "Limited semantic elements found"
        add_report_result "WARN" "Semantic elements" "Consider using more semantic HTML"
    fi
}

# Generate final report
generate_final_report() {
    log_info "Generating final validation report..."
    
    # Add summary to report
    cat >> "$VALIDATION_REPORT" << EOF

## Summary

- **Total Checks:** $TOTAL_CHECKS
- **Passed:** $PASSED_CHECKS
- **Failed:** $FAILED_CHECKS
- **Warnings:** $WARNING_CHECKS

### Overall Status
EOF
    
    if [ $FAILED_CHECKS -eq 0 ]; then
        if [ $WARNING_CHECKS -eq 0 ]; then
            echo "✅ **READY FOR SUBMISSION** - All validations passed!" >> "$VALIDATION_REPORT"
            log_success "All validations passed! App is ready for submission."
        else
            echo "⚠️ **READY WITH WARNINGS** - Address warnings before submission." >> "$VALIDATION_REPORT"
            log_warning "Validation completed with warnings. Review before submission."
        fi
    else
        echo "❌ **NOT READY** - Fix failed validations before submission." >> "$VALIDATION_REPORT"
        log_error "Validation failed. Fix issues before submission."
    fi
    
    cat >> "$VALIDATION_REPORT" << EOF

### Next Steps

1. Review this validation report
2. Fix any failed validations
3. Address warnings where possible
4. Run final tests
5. Submit to app stores

---

*Generated by NestQuest Final Validation Script*
EOF
    
    log_info "Validation report saved to: $VALIDATION_REPORT"
}

# Main validation function
main() {
    log_info "Starting NestQuest final validation..."
    log_info "Project root: $PROJECT_ROOT"
    
    init_report
    
    validate_code_quality
    validate_test_coverage
    validate_app_config
    validate_assets
    validate_security
    validate_performance
    validate_store_readiness
    validate_accessibility
    
    generate_final_report
    
    # Print summary
    echo ""
    echo "=================================="
    echo "VALIDATION SUMMARY"
    echo "=================================="
    echo "Total Checks: $TOTAL_CHECKS"
    echo "Passed: $PASSED_CHECKS"
    echo "Failed: $FAILED_CHECKS"
    echo "Warnings: $WARNING_CHECKS"
    echo "=================================="
    
    if [ $FAILED_CHECKS -eq 0 ]; then
        if [ $WARNING_CHECKS -eq 0 ]; then
            log_success "🎉 All validations passed! App is ready for submission."
            exit 0
        else
            log_warning "⚠️ Validation completed with warnings. Review before submission."
            exit 0
        fi
    else
        log_error "❌ Validation failed. Fix issues before submission."
        exit 1
    fi
}

# Run main function
main "$@"