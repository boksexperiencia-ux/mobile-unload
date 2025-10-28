#!/usr/bin/env node

/**
 * Comprehensive Validation Report Generator
 * 
 * This script generates a detailed report combining all validation results:
 * 1. Screen component validation status
 * 2. Sync service import failures and missing API references
 * 3. Specific file paths and line numbers for each issue
 * 4. Actionable recommendations for fixes
 */

const fs = require('fs');
const path = require('path');

// Configuration
const MOBILE_ROOT = path.join(__dirname, '..');
const LAZY_LOADING_FILE = path.join(MOBILE_ROOT, 'src/services/performance/lazyLoading.ts');
const SYNC_SERVICE_FILE = path.join(MOBILE_ROOT, 'src/services/sync/syncService.ts');

// Report file paths
const MODULE_VALIDATION_REPORT = path.join(MOBILE_ROOT, 'module-validation-report.json');
const IMPORT_VALIDATION_REPORT = path.join(MOBILE_ROOT, 'import-validation-report.json');
const LAZY_EXPORT_VALIDATION_REPORT = path.join(MOBILE_ROOT, 'lazy-export-validation-report.json');

class ComprehensiveReportGenerator {
  constructor() {
    this.report = {
      timestamp: new Date().toISOString(),
      summary: {
        totalIssues: 0,
        criticalIssues: 0,
        warningIssues: 0,
        resolvedIssues: 0
      },
      screenComponents: [],
      syncServices: [],
      lazyLoadingConfig: null,
      detailedFindings: [],
      actionableRecommendations: [],
      fileLocations: {}
    };
  }

  /**
   * Generate comprehensive validation report
   */
  async generateReport() {
    console.log('🔍 Generating comprehensive validation report...\n');

    try {
      // Load existing validation reports
      await this.loadExistingReports();
      
      // Analyze lazy loading configuration
      await this.analyzeLazyLoadingConfig();
      
      // Analyze sync service configuration
      await this.analyzeSyncServiceConfig();
      
      // Generate detailed findings
      await this.generateDetailedFindings();
      
      // Generate actionable recommendations
      await this.generateActionableRecommendations();
      
      // Calculate summary statistics
      this.calculateSummaryStats();
      
      return this.report;
      
    } catch (error) {
      console.error('❌ Error generating comprehensive report:', error);
      throw error;
    }
  }

  /**
   * Load existing validation reports
   */
  async loadExistingReports() {
    console.log('📄 Loading existing validation reports...');

    // Load module validation report
    if (fs.existsSync(MODULE_VALIDATION_REPORT)) {
      const moduleReport = JSON.parse(fs.readFileSync(MODULE_VALIDATION_REPORT, 'utf8'));
      this.report.screenComponents = moduleReport.components || [];
      this.report.syncServices = moduleReport.syncServices || [];
    }

    // Load lazy export validation report
    if (fs.existsSync(LAZY_EXPORT_VALIDATION_REPORT)) {
      const lazyExportReport = JSON.parse(fs.readFileSync(LAZY_EXPORT_VALIDATION_REPORT, 'utf8'));
      
      // Merge lazy export data with screen components
      this.mergeLazyExportData(lazyExportReport);
    }

    console.log(`✅ Loaded data for ${this.report.screenComponents.length} components and ${this.report.syncServices.length} sync services`);
  }

  /**
   * Merge lazy export validation data
   */
  mergeLazyExportData(lazyExportReport) {
    const lazyComponents = lazyExportReport.components || [];
    
    // Create a map for quick lookup
    const lazyComponentMap = new Map();
    lazyComponents.forEach(comp => {
      const componentName = comp.expectedComponentName;
      lazyComponentMap.set(componentName, comp);
    });

    // Merge data with existing screen components
    this.report.screenComponents.forEach(screenComp => {
      const lazyData = lazyComponentMap.get(screenComp.name);
      if (lazyData) {
        screenComp.lazyExportStatus = lazyData.status;
        screenComp.lazyExportRecommendation = lazyData.recommendation;
        screenComp.absolutePath = lazyData.absolutePath;
        screenComp.exportedNames = lazyData.exportedNames || [];
      }
    });
  }

  /**
   * Analyze lazy loading configuration
   */
  async analyzeLazyLoadingConfig() {
    console.log('⚡ Analyzing lazy loading configuration...');

    if (!fs.existsSync(LAZY_LOADING_FILE)) {
      this.report.lazyLoadingConfig = {
        exists: false,
        error: 'LazyLoading file not found',
        filePath: LAZY_LOADING_FILE
      };
      return;
    }

    try {
      const content = fs.readFileSync(LAZY_LOADING_FILE, 'utf8');
      const lines = content.split('\n');
      
      this.report.lazyLoadingConfig = {
        exists: true,
        filePath: LAZY_LOADING_FILE,
        totalLines: lines.length,
        lazyScreensFound: false,
        componentMappings: [],
        issues: []
      };

      // Find LazyScreens object
      let inLazyScreens = false;
      let braceCount = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lineNumber = i + 1;
        
        if (line.includes('export const LazyScreens')) {
          this.report.lazyLoadingConfig.lazyScreensFound = true;
          this.report.lazyLoadingConfig.lazyScreensStartLine = lineNumber;
          inLazyScreens = true;
          continue;
        }
        
        if (inLazyScreens) {
          // Count braces to find end of LazyScreens object
          braceCount += (line.match(/{/g) || []).length;
          braceCount -= (line.match(/}/g) || []).length;
          
          // Look for component mappings
          const componentMatch = line.match(/(\w+):\s*LazyLoader\.createLazyComponent\s*\(\s*\(\)\s*=>\s*import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/);
          if (componentMatch) {
            this.report.lazyLoadingConfig.componentMappings.push({
              componentName: componentMatch[1],
              importPath: componentMatch[2],
              lineNumber: lineNumber,
              line: line.trim()
            });
          }
          
          if (braceCount === 0) {
            this.report.lazyLoadingConfig.lazyScreensEndLine = lineNumber;
            break;
          }
        }
      }

      console.log(`✅ Found ${this.report.lazyLoadingConfig.componentMappings.length} component mappings in LazyScreens`);
      
    } catch (error) {
      this.report.lazyLoadingConfig.error = error.message;
    }
  }

  /**
   * Analyze sync service configuration
   */
  async analyzeSyncServiceConfig() {
    console.log('🔄 Analyzing sync service configuration...');

    if (!fs.existsSync(SYNC_SERVICE_FILE)) {
      this.report.syncServiceConfig = {
        exists: false,
        error: 'Sync service file not found',
        filePath: SYNC_SERVICE_FILE
      };
      return;
    }

    try {
      const content = fs.readFileSync(SYNC_SERVICE_FILE, 'utf8');
      const lines = content.split('\n');
      
      this.report.syncServiceConfig = {
        exists: true,
        filePath: SYNC_SERVICE_FILE,
        totalLines: lines.length,
        dynamicImports: [],
        staticImports: [],
        issues: []
      };

      // Analyze imports and dynamic imports
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lineNumber = i + 1;
        
        // Static imports
        const staticImportMatch = line.match(/import\s+.*from\s+['"`]([^'"`]+)['"`]/);
        if (staticImportMatch) {
          this.report.syncServiceConfig.staticImports.push({
            importPath: staticImportMatch[1],
            lineNumber: lineNumber,
            line: line.trim()
          });
        }
        
        // Dynamic imports
        const dynamicImportMatch = line.match(/import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/);
        if (dynamicImportMatch) {
          this.report.syncServiceConfig.dynamicImports.push({
            importPath: dynamicImportMatch[1],
            lineNumber: lineNumber,
            line: line.trim()
          });
        }
      }

      console.log(`✅ Found ${this.report.syncServiceConfig.staticImports.length} static imports and ${this.report.syncServiceConfig.dynamicImports.length} dynamic imports`);
      
    } catch (error) {
      this.report.syncServiceConfig.error = error.message;
    }
  }

  /**
   * Generate detailed findings
   */
  async generateDetailedFindings() {
    console.log('🔍 Generating detailed findings...');

    // Analyze screen component issues
    this.report.screenComponents.forEach(component => {
      if (!component.isValid) {
        const finding = {
          type: 'component_loading_failure',
          severity: 'critical',
          component: component.name,
          moduleId: component.moduleId,
          issues: component.errors,
          filePath: component.expectedPath,
          actualPath: component.actualPath,
          lazyLoadingLine: this.findComponentInLazyLoading(component.name),
          recommendations: []
        };

        if (!component.exists) {
          finding.recommendations.push(`Create missing component file at ${component.expectedPath}`);
        }
        
        if (component.exists && !component.hasDefaultExport) {
          finding.recommendations.push(`Add default export: 'export default ${component.name};' to ${component.actualPath}`);
        }

        this.report.detailedFindings.push(finding);
      }
    });

    // Analyze sync service issues
    this.report.syncServices.forEach(service => {
      if (!service.isValid) {
        const finding = {
          type: 'sync_service_failure',
          severity: 'critical',
          service: service.name,
          issues: service.errors,
          serviceFile: service.serviceFile,
          storeFile: service.storeFile,
          apiFile: service.apiFile,
          syncServiceLines: this.findServiceInSyncService(service.name),
          recommendations: []
        };

        if (!service.serviceExists) {
          finding.recommendations.push(`Create missing service file: ${service.serviceFile}`);
        }
        
        if (!service.storeExists) {
          finding.recommendations.push(`Create missing store file: ${service.storeFile}`);
        }
        
        if (service.apiFile && !service.apiExists) {
          finding.recommendations.push(`Create missing API file: ${service.apiFile}`);
        }
        
        if (!service.dynamicImportValid) {
          finding.recommendations.push(`Fix dynamic import references in ${SYNC_SERVICE_FILE}`);
        }

        this.report.detailedFindings.push(finding);
      }
    });

    console.log(`✅ Generated ${this.report.detailedFindings.length} detailed findings`);
  }

  /**
   * Find component reference in lazy loading configuration
   */
  findComponentInLazyLoading(componentName) {
    if (!this.report.lazyLoadingConfig || !this.report.lazyLoadingConfig.componentMappings) {
      return null;
    }

    const mapping = this.report.lazyLoadingConfig.componentMappings.find(
      m => m.componentName === componentName
    );

    return mapping ? {
      lineNumber: mapping.lineNumber,
      line: mapping.line,
      importPath: mapping.importPath
    } : null;
  }

  /**
   * Find service reference in sync service configuration
   */
  findServiceInSyncService(serviceName) {
    if (!this.report.syncServiceConfig) {
      return [];
    }

    const references = [];
    
    // Check static imports
    this.report.syncServiceConfig.staticImports.forEach(imp => {
      if (imp.importPath.includes(serviceName) || imp.line.toLowerCase().includes(serviceName)) {
        references.push({
          type: 'static_import',
          lineNumber: imp.lineNumber,
          line: imp.line,
          importPath: imp.importPath
        });
      }
    });

    // Check dynamic imports
    this.report.syncServiceConfig.dynamicImports.forEach(imp => {
      if (imp.importPath.includes(serviceName) || imp.line.toLowerCase().includes(serviceName)) {
        references.push({
          type: 'dynamic_import',
          lineNumber: imp.lineNumber,
          line: imp.line,
          importPath: imp.importPath
        });
      }
    });

    return references;
  }

  /**
   * Generate actionable recommendations
   */
  async generateActionableRecommendations() {
    console.log('💡 Generating actionable recommendations...');

    const recommendations = [];

    // High priority: Missing files
    const missingFiles = this.report.detailedFindings.filter(f => 
      f.issues.some(issue => issue.includes('not found'))
    );

    if (missingFiles.length > 0) {
      recommendations.push({
        priority: 'high',
        category: 'missing_files',
        title: 'Create Missing Component and Service Files',
        description: `${missingFiles.length} files are missing and need to be created`,
        actions: missingFiles.map(f => ({
          type: 'create_file',
          file: f.filePath || f.serviceFile,
          component: f.component || f.service,
          template: f.type === 'component_loading_failure' ? 'react_component' : 'service_class'
        }))
      });
    }

    // Medium priority: Missing exports
    const missingExports = this.report.detailedFindings.filter(f => 
      f.issues.some(issue => issue.includes('default export'))
    );

    if (missingExports.length > 0) {
      recommendations.push({
        priority: 'medium',
        category: 'missing_exports',
        title: 'Add Missing Default Exports',
        description: `${missingExports.length} components need default exports added`,
        actions: missingExports.map(f => ({
          type: 'add_export',
          file: f.actualPath || f.filePath,
          component: f.component,
          exportStatement: `export default ${f.component};`
        }))
      });
    }

    // Medium priority: Dynamic import failures
    const dynamicImportFailures = this.report.detailedFindings.filter(f => 
      f.type === 'sync_service_failure' && !f.dynamicImportValid
    );

    if (dynamicImportFailures.length > 0) {
      recommendations.push({
        priority: 'medium',
        category: 'dynamic_imports',
        title: 'Fix Sync Service Dynamic Import Failures',
        description: `${dynamicImportFailures.length} sync services have dynamic import issues`,
        actions: dynamicImportFailures.map(f => ({
          type: 'fix_dynamic_import',
          service: f.service,
          syncServiceFile: SYNC_SERVICE_FILE,
          serviceFile: f.serviceFile,
          storeFile: f.storeFile,
          apiFile: f.apiFile
        }))
      });
    }

    // Low priority: Configuration optimization
    recommendations.push({
      priority: 'low',
      category: 'optimization',
      title: 'Optimize Metro Configuration and Clear Caches',
      description: 'Clear caches and rebuild to ensure consistent module resolution',
      actions: [
        {
          type: 'clear_cache',
          command: 'npx react-native start --reset-cache'
        },
        {
          type: 'clean_install',
          command: 'rm -rf node_modules && npm install'
        },
        {
          type: 'rebuild',
          command: 'npm run build'
        }
      ]
    });

    this.report.actionableRecommendations = recommendations;
    console.log(`✅ Generated ${recommendations.length} actionable recommendations`);
  }

  /**
   * Calculate summary statistics
   */
  calculateSummaryStats() {
    let totalIssues = 0;
    let criticalIssues = 0;
    let warningIssues = 0;
    let resolvedIssues = 0;

    // Count component issues
    this.report.screenComponents.forEach(comp => {
      if (!comp.isValid) {
        totalIssues++;
        criticalIssues++;
      } else {
        resolvedIssues++;
      }
    });

    // Count sync service issues
    this.report.syncServices.forEach(service => {
      if (!service.isValid) {
        totalIssues++;
        criticalIssues++;
      } else {
        resolvedIssues++;
      }
    });

    // Count detailed findings
    this.report.detailedFindings.forEach(finding => {
      if (finding.severity === 'critical') {
        criticalIssues++;
      } else if (finding.severity === 'warning') {
        warningIssues++;
      }
    });

    this.report.summary = {
      totalIssues,
      criticalIssues,
      warningIssues,
      resolvedIssues,
      totalComponents: this.report.screenComponents.length,
      totalSyncServices: this.report.syncServices.length,
      validComponents: this.report.screenComponents.filter(c => c.isValid).length,
      validSyncServices: this.report.syncServices.filter(s => s.isValid).length
    };
  }

  /**
   * Print comprehensive report
   */
  printReport() {
    console.log('\n📊 COMPREHENSIVE VALIDATION REPORT');
    console.log('='.repeat(60));
    
    // Summary
    console.log('\n📈 Executive Summary:');
    console.log(`Total Issues: ${this.report.summary.totalIssues}`);
    console.log(`Critical Issues: ${this.report.summary.criticalIssues}`);
    console.log(`Warning Issues: ${this.report.summary.warningIssues}`);
    console.log(`Resolved Issues: ${this.report.summary.resolvedIssues}`);
    console.log(`Components: ${this.report.summary.validComponents}/${this.report.summary.totalComponents} valid`);
    console.log(`Sync Services: ${this.report.summary.validSyncServices}/${this.report.summary.totalSyncServices} valid`);

    // Detailed findings
    if (this.report.detailedFindings.length > 0) {
      console.log('\n🔍 Detailed Findings:');
      this.report.detailedFindings.forEach((finding, index) => {
        console.log(`\n${index + 1}. ${finding.type.toUpperCase()} - ${finding.component || finding.service}`);
        console.log(`   Severity: ${finding.severity.toUpperCase()}`);
        
        if (finding.moduleId) {
          console.log(`   Module ID: ${finding.moduleId}`);
        }
        
        if (finding.filePath) {
          console.log(`   File Path: ${finding.filePath}`);
        }
        
        if (finding.lazyLoadingLine) {
          console.log(`   LazyLoading Line ${finding.lazyLoadingLine.lineNumber}: ${finding.lazyLoadingLine.line}`);
        }
        
        if (finding.syncServiceLines && finding.syncServiceLines.length > 0) {
          console.log(`   Sync Service References:`);
          finding.syncServiceLines.forEach(ref => {
            console.log(`     Line ${ref.lineNumber} (${ref.type}): ${ref.line}`);
          });
        }
        
        console.log(`   Issues:`);
        finding.issues.forEach(issue => {
          console.log(`     ❌ ${issue}`);
        });
        
        if (finding.recommendations.length > 0) {
          console.log(`   Recommendations:`);
          finding.recommendations.forEach(rec => {
            console.log(`     💡 ${rec}`);
          });
        }
      });
    }

    // Actionable recommendations
    if (this.report.actionableRecommendations.length > 0) {
      console.log('\n💡 Actionable Recommendations:');
      this.report.actionableRecommendations.forEach((rec, index) => {
        console.log(`\n${index + 1}. ${rec.title} (${rec.priority.toUpperCase()} PRIORITY)`);
        console.log(`   ${rec.description}`);
        console.log(`   Actions:`);
        rec.actions.forEach((action, actionIndex) => {
          console.log(`     ${actionIndex + 1}. ${action.type}: ${action.file || action.command || action.service}`);
          if (action.exportStatement) {
            console.log(`        Add: ${action.exportStatement}`);
          }
        });
      });
    }

    // File locations summary
    console.log('\n📁 Key File Locations:');
    console.log(`LazyLoading Config: ${this.report.lazyLoadingConfig?.filePath || 'Not found'}`);
    console.log(`Sync Service Config: ${this.report.syncServiceConfig?.filePath || 'Not found'}`);
    
    if (this.report.lazyLoadingConfig?.lazyScreensStartLine) {
      console.log(`LazyScreens Object: Lines ${this.report.lazyLoadingConfig.lazyScreensStartLine}-${this.report.lazyLoadingConfig.lazyScreensEndLine}`);
    }
  }

  /**
   * Save report to file
   */
  saveReport(outputPath) {
    const reportPath = outputPath || path.join(MOBILE_ROOT, 'comprehensive-validation-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(this.report, null, 2));
    console.log(`\n📄 Comprehensive report saved to: ${reportPath}`);
    return reportPath;
  }
}

// Main execution
async function main() {
  try {
    const generator = new ComprehensiveReportGenerator();
    await generator.generateReport();
    
    // Print report to console
    generator.printReport();
    
    // Save report to file
    const reportPath = generator.saveReport();
    
    // Exit with appropriate code
    const hasErrors = generator.report.summary.criticalIssues > 0;
    
    if (hasErrors) {
      console.log('\n❌ Validation completed with critical issues that need attention');
      process.exit(1);
    } else {
      console.log('\n✅ Validation completed successfully - all components and services are valid');
      process.exit(0);
    }
    
  } catch (error) {
    console.error('❌ Comprehensive validation failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { ComprehensiveReportGenerator };