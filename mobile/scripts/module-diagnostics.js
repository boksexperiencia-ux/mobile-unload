#!/usr/bin/env node

const DependencyAnalyzer = require('./dependency-analyzer');
const ImportPathValidator = require('./import-path-validator');
const MetroConfigAnalyzer = require('./metro-config-analyzer');

/**
 * Unified Module Diagnostics Tool
 * Runs all module loading diagnostic tools in sequence
 */
class ModuleDiagnostics {
  constructor(rootDir = './src') {
    this.rootDir = rootDir;
    this.projectRoot = process.cwd();
  }

  /**
   * Run comprehensive module diagnostics
   */
  async runDiagnostics() {
    console.log('🚀 Starting comprehensive module diagnostics...');
    console.log('================================================\n');

    const results = {
      dependencyAnalysis: null,
      importValidation: null,
      metroAnalysis: null,
      summary: {
        totalIssues: 0,
        criticalIssues: 0,
        recommendations: 0
      }
    };

    try {
      // 1. Dependency Analysis
      console.log('1️⃣  Running dependency analysis...');
      const dependencyAnalyzer = new DependencyAnalyzer(this.rootDir);
      await dependencyAnalyzer.analyze();
      results.dependencyAnalysis = {
        totalModules: dependencyAnalyzer.modules.size,
        circularDependencies: dependencyAnalyzer.circularDependencies.length,
        importErrors: dependencyAnalyzer.importErrors.length
      };
      console.log('✅ Dependency analysis complete\n');

      // 2. Import Path Validation
      console.log('2️⃣  Running import path validation...');
      const importValidator = new ImportPathValidator(this.rootDir);
      await importValidator.validate();
      results.importValidation = {
        totalImports: importValidator.validationResults.validPaths.length + importValidator.validationResults.invalidPaths.length,
        validImports: importValidator.validationResults.validPaths.length,
        invalidImports: importValidator.validationResults.invalidPaths.length
      };
      console.log('✅ Import validation complete\n');

      // 3. Metro Configuration Analysis
      console.log('3️⃣  Running Metro configuration analysis...');
      const metroAnalyzer = new MetroConfigAnalyzer(this.projectRoot);
      await metroAnalyzer.analyze();
      results.metroAnalysis = {
        configExists: metroAnalyzer.analysis.configExists,
        issues: metroAnalyzer.analysis.issues.length,
        recommendations: metroAnalyzer.analysis.recommendations.length
      };
      console.log('✅ Metro analysis complete\n');

      // Calculate summary
      results.summary.totalIssues = 
        results.dependencyAnalysis.circularDependencies +
        results.dependencyAnalysis.importErrors +
        results.importValidation.invalidImports +
        results.metroAnalysis.issues;

      results.summary.criticalIssues = 
        results.dependencyAnalysis.circularDependencies +
        results.dependencyAnalysis.importErrors +
        results.importValidation.invalidImports;

      results.summary.recommendations = results.metroAnalysis.recommendations;

      // Generate unified report
      this.generateUnifiedReport(results);

    } catch (error) {
      console.error('❌ Error during diagnostics:', error.message);
      process.exit(1);
    }
  }

  /**
   * Generate unified diagnostic report
   */
  generateUnifiedReport(results) {
    console.log('📊 UNIFIED MODULE DIAGNOSTICS REPORT');
    console.log('====================================\n');

    // Overall health score
    const healthScore = this.calculateHealthScore(results);
    console.log(`🏥 Module Health Score: ${healthScore}/100`);
    console.log(`${this.getHealthEmoji(healthScore)} ${this.getHealthStatus(healthScore)}\n`);

    // Summary statistics
    console.log('📈 SUMMARY STATISTICS');
    console.log('--------------------');
    console.log(`📦 Total modules analyzed: ${results.dependencyAnalysis.totalModules}`);
    console.log(`📥 Total imports checked: ${results.importValidation.totalImports}`);
    console.log(`🚨 Total issues found: ${results.summary.totalIssues}`);
    console.log(`⚠️  Critical issues: ${results.summary.criticalIssues}`);
    console.log(`💡 Recommendations: ${results.summary.recommendations}\n`);

    // Detailed breakdown
    console.log('🔍 DETAILED BREAKDOWN');
    console.log('--------------------');
    
    console.log('🔄 Dependency Analysis:');
    console.log(`   • Circular dependencies: ${results.dependencyAnalysis.circularDependencies}`);
    console.log(`   • Import errors: ${results.dependencyAnalysis.importErrors}`);
    
    console.log('📋 Import Validation:');
    console.log(`   • Valid imports: ${results.importValidation.validImports}`);
    console.log(`   • Invalid imports: ${results.importValidation.invalidImports}`);
    
    console.log('⚙️  Metro Configuration:');
    console.log(`   • Config exists: ${results.metroAnalysis.configExists ? '✅' : '❌'}`);
    console.log(`   • Issues found: ${results.metroAnalysis.issues}`);
    console.log(`   • Recommendations: ${results.metroAnalysis.recommendations}\n`);

    // Action items
    this.generateActionItems(results);

    // Save unified report
    const unifiedReport = {
      timestamp: new Date().toISOString(),
      healthScore,
      summary: results.summary,
      details: results,
      actionItems: this.getActionItems(results)
    };

    const fs = require('fs');
    const path = require('path');
    const reportPath = path.join(this.projectRoot, 'unified-module-diagnostics.json');
    fs.writeFileSync(reportPath, JSON.stringify(unifiedReport, null, 2));
    
    console.log(`📄 Unified report saved to: ${reportPath}`);
  }

  /**
   * Calculate module health score (0-100)
   */
  calculateHealthScore(results) {
    let score = 100;
    
    // Deduct points for issues
    score -= results.dependencyAnalysis.circularDependencies * 15; // Critical
    score -= results.dependencyAnalysis.importErrors * 10; // High
    score -= results.importValidation.invalidImports * 5; // Medium
    score -= results.metroAnalysis.issues * 3; // Low to medium
    
    // Bonus points for good practices
    if (results.metroAnalysis.configExists) score += 5;
    if (results.importValidation.invalidImports === 0) score += 10;
    if (results.dependencyAnalysis.circularDependencies === 0) score += 15;
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Get health status emoji
   */
  getHealthEmoji(score) {
    if (score >= 90) return '🟢';
    if (score >= 70) return '🟡';
    if (score >= 50) return '🟠';
    return '🔴';
  }

  /**
   * Get health status text
   */
  getHealthStatus(score) {
    if (score >= 90) return 'Excellent - Module system is healthy';
    if (score >= 70) return 'Good - Minor issues to address';
    if (score >= 50) return 'Fair - Several issues need attention';
    return 'Poor - Critical issues require immediate attention';
  }

  /**
   * Generate action items
   */
  generateActionItems(results) {
    console.log('🎯 RECOMMENDED ACTIONS');
    console.log('---------------------');

    const actions = this.getActionItems(results);
    
    if (actions.length === 0) {
      console.log('🎉 No critical actions needed - module system looks healthy!');
      return;
    }

    actions.forEach((action, index) => {
      console.log(`${index + 1}. [${action.priority.toUpperCase()}] ${action.title}`);
      console.log(`   ${action.description}`);
      if (action.command) {
        console.log(`   Command: ${action.command}`);
      }
      console.log('');
    });
  }

  /**
   * Get prioritized action items
   */
  getActionItems(results) {
    const actions = [];

    // Critical actions
    if (results.dependencyAnalysis.circularDependencies > 0) {
      actions.push({
        priority: 'critical',
        title: 'Fix circular dependencies',
        description: `Found ${results.dependencyAnalysis.circularDependencies} circular dependency chains that must be resolved`,
        command: 'Check dependency-analysis-report.json for details'
      });
    }

    if (results.dependencyAnalysis.importErrors > 0) {
      actions.push({
        priority: 'critical',
        title: 'Fix import errors',
        description: `Found ${results.dependencyAnalysis.importErrors} import errors that prevent proper module loading`,
        command: 'Check dependency-analysis-report.json for details'
      });
    }

    // High priority actions
    if (results.importValidation.invalidImports > 0) {
      actions.push({
        priority: 'high',
        title: 'Fix invalid import paths',
        description: `Found ${results.importValidation.invalidImports} invalid import paths`,
        command: 'node scripts/import-path-validator.js --fix'
      });
    }

    if (!results.metroAnalysis.configExists) {
      actions.push({
        priority: 'high',
        title: 'Create Metro configuration',
        description: 'No Metro configuration found - this can cause module resolution issues',
        command: 'node scripts/metro-config-analyzer.js --apply-config'
      });
    }

    // Medium priority actions
    if (results.metroAnalysis.issues > 0) {
      actions.push({
        priority: 'medium',
        title: 'Address Metro configuration issues',
        description: `Found ${results.metroAnalysis.issues} Metro configuration issues`,
        command: 'Check metro-analysis-report.json for details'
      });
    }

    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return actions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  }
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const rootDir = args.find(arg => !arg.startsWith('--')) || './src';
  
  const diagnostics = new ModuleDiagnostics(rootDir);
  diagnostics.runDiagnostics().catch(console.error);
}

module.exports = ModuleDiagnostics;