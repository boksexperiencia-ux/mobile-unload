#!/usr/bin/env node

/**
 * Generate automated fixes for components needing default exports
 * 
 * This script reads the validation report and generates fix commands
 * or applies fixes automatically for components that need default exports.
 */

const fs = require('fs');
const path = require('path');

const REPORT_FILE = path.join(__dirname, '../lazy-export-validation-report.json');
const MOBILE_SRC_ROOT = path.join(__dirname, '../src');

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

class ExportFixer {
  constructor() {
    this.report = null;
    this.fixedCount = 0;
    this.errorCount = 0;
  }

  /**
   * Load the validation report
   */
  loadReport() {
    if (!fs.existsSync(REPORT_FILE)) {
      throw new Error(`Report file not found: ${REPORT_FILE}. Run validate-lazy-exports.js first.`);
    }

    this.report = JSON.parse(fs.readFileSync(REPORT_FILE, 'utf8'));
    console.log(`${colors.blue}📖 Loaded report with ${this.report.totalComponents} components${colors.reset}`);
  }

  /**
   * Get components that need default exports
   */
  getComponentsNeedingFixes() {
    return this.report.components.filter(c => 
      c.status === 'needs_default_export' && 
      c.exists && 
      c.exportedNames.length > 0
    );
  }

  /**
   * Add default export to a component file
   */
  addDefaultExport(component) {
    try {
      const filePath = component.absolutePath;
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Get the primary export name (usually the first one)
      const exportName = component.exportedNames[0];
      
      // Check if default export already exists (shouldn't happen based on validation)
      if (content.includes('export default')) {
        console.log(`${colors.yellow}⚠️  ${component.filePath} already has default export${colors.reset}`);
        return false;
      }

      // Add default export at the end of the file
      const defaultExportLine = `\nexport default ${exportName};\n`;
      const updatedContent = content + defaultExportLine;
      
      // Write the updated content
      fs.writeFileSync(filePath, updatedContent);
      
      console.log(`${colors.green}✅ Fixed ${component.filePath} - added default export for ${exportName}${colors.reset}`);
      this.fixedCount++;
      return true;
      
    } catch (error) {
      console.error(`${colors.red}❌ Failed to fix ${component.filePath}: ${error.message}${colors.reset}`);
      this.errorCount++;
      return false;
    }
  }

  /**
   * Generate fix commands for manual execution
   */
  generateFixCommands() {
    const componentsToFix = this.getComponentsNeedingFixes();
    
    console.log(`\n${colors.cyan}🔧 Generated Fix Commands:${colors.reset}`);
    console.log(`${colors.yellow}Copy and run these commands to add default exports:${colors.reset}\n`);

    componentsToFix.forEach(component => {
      const exportName = component.exportedNames[0];
      const relativePath = component.filePath;
      
      console.log(`# Fix ${relativePath}`);
      console.log(`echo "\\nexport default ${exportName};" >> mobile/src/${relativePath}`);
      console.log('');
    });

    return componentsToFix.length;
  }

  /**
   * Apply fixes automatically
   */
  applyFixes() {
    const componentsToFix = this.getComponentsNeedingFixes();
    
    console.log(`\n${colors.cyan}🔧 Applying automatic fixes...${colors.reset}`);
    console.log(`${colors.white}Found ${componentsToFix.length} components needing default exports${colors.reset}\n`);

    componentsToFix.forEach(component => {
      this.addDefaultExport(component);
    });

    console.log(`\n${colors.cyan}📊 Fix Summary:${colors.reset}`);
    console.log(`${colors.green}✅ Successfully fixed: ${this.fixedCount}${colors.reset}`);
    console.log(`${colors.red}❌ Failed to fix: ${this.errorCount}${colors.reset}`);

    return this.fixedCount;
  }

  /**
   * Show summary of issues
   */
  showSummary() {
    const componentsNeedingFixes = this.getComponentsNeedingFixes();
    const missingFiles = this.report.components.filter(c => c.status === 'missing');
    
    console.log(`\n${colors.cyan}📋 Issue Summary:${colors.reset}`);
    console.log(`${colors.white}Total components analyzed: ${this.report.totalComponents}${colors.reset}`);
    console.log(`${colors.green}✅ Valid components: ${this.report.validComponents}${colors.reset}`);
    console.log(`${colors.yellow}🔧 Need default exports: ${componentsNeedingFixes.length}${colors.reset}`);
    console.log(`${colors.red}📁 Missing files: ${missingFiles.length}${colors.reset}`);

    if (componentsNeedingFixes.length > 0) {
      console.log(`\n${colors.yellow}Components needing default exports:${colors.reset}`);
      componentsNeedingFixes.forEach(component => {
        console.log(`  • ${component.filePath} (export: ${component.exportedNames[0]})`);
      });
    }

    if (missingFiles.length > 0) {
      console.log(`\n${colors.red}Missing component files:${colors.reset}`);
      missingFiles.slice(0, 10).forEach(component => {
        console.log(`  • ${component.importPath}`);
      });
      if (missingFiles.length > 10) {
        console.log(`  ... and ${missingFiles.length - 10} more`);
      }
    }
  }

  /**
   * Run the fixer
   */
  run(mode = 'summary') {
    try {
      console.log(`${colors.magenta}🚀 Starting Export Fixer...${colors.reset}\n`);
      
      this.loadReport();
      
      switch (mode) {
        case 'fix':
          this.applyFixes();
          break;
        case 'commands':
          this.generateFixCommands();
          break;
        case 'summary':
        default:
          this.showSummary();
          break;
      }

      console.log(`\n${colors.blue}💡 Usage:${colors.reset}`);
      console.log(`  node scripts/generate-export-fixes.js summary   # Show summary (default)`);
      console.log(`  node scripts/generate-export-fixes.js commands # Generate fix commands`);
      console.log(`  node scripts/generate-export-fixes.js fix      # Apply fixes automatically`);
      
    } catch (error) {
      console.error(`${colors.red}💥 Fixer failed: ${error.message}${colors.reset}`);
      process.exit(1);
    }
  }
}

// Run the fixer if this script is executed directly
if (require.main === module) {
  const mode = process.argv[2] || 'summary';
  const fixer = new ExportFixer();
  fixer.run(mode);
}

module.exports = ExportFixer;