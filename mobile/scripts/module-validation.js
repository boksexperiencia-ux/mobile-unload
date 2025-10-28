#!/usr/bin/env node

/**
 * Module Validation Script
 * 
 * This script validates the existence and proper exports of all failing screen components
 * identified in the component loading resolution issue. It checks:
 * 1. File existence for each failing component
 * 2. Proper default exports in component files
 * 3. Import path validation in lazyLoading.ts
 * 4. Sync service dynamic import validation
 */

const fs = require('fs');
const path = require('path');

// Configuration
const MOBILE_ROOT = path.join(__dirname, '..');
const LAZY_LOADING_FILE = path.join(MOBILE_ROOT, 'src/services/performance/lazyLoading.ts');
const SYNC_SERVICE_FILE = path.join(MOBILE_ROOT, 'src/services/sync/syncService.ts');

// Failing components from the requirements
const FAILING_COMPONENTS = [
  {
    name: 'BudgetHubScreen',
    moduleId: 1523,
    expectedPath: 'mobile/src/features/budget/screens/BudgetHubScreen.tsx',
    importPath: '../../features/budget/screens/BudgetHubScreen',
    lazyScreensKey: 'BudgetHubScreen'
  },
  {
    name: 'CalendarScreen',
    moduleId: 1531,
    expectedPath: 'mobile/src/screens/CalendarScreen.tsx',
    importPath: '../../screens/CalendarScreen',
    lazyScreensKey: 'CalendarScreen'
  },
  {
    name: 'ChatScreen',
    moduleId: 1536,
    expectedPath: 'mobile/src/features/chat/screens/ChatScreen.tsx',
    importPath: '../../features/chat/screens/ChatScreen',
    lazyScreensKey: 'ChatScreen'
  },
  {
    name: 'MissionBoardScreen',
    moduleId: 1541,
    expectedPath: 'mobile/src/features/missions/screens/MissionBoardScreen.tsx',
    importPath: '../../features/missions/screens/MissionBoardScreen',
    lazyScreensKey: 'MissionBoardScreen'
  },
  {
    name: 'SimpleDashboardScreen',
    moduleId: 1564,
    expectedPath: 'mobile/src/screens/SimpleDashboardScreen.tsx',
    importPath: '../../screens/SimpleDashboardScreen',
    lazyScreensKey: 'SimpleDashboardScreen'
  },
  {
    name: 'HomeDashboardScreen',
    moduleId: 1565,
    expectedPath: 'mobile/src/screens/HomeDashboardScreen.tsx',
    importPath: '../../screens/HomeDashboardScreen',
    lazyScreensKey: 'HomeDashboardScreen'
  },
  {
    name: 'ProfileScreen',
    moduleId: 1566,
    expectedPath: 'mobile/src/screens/ProfileScreen.tsx',
    importPath: '../../screens/ProfileScreen',
    lazyScreensKey: 'ProfileScreen'
  }
];

// Sync services to validate
const SYNC_SERVICES = [
  {
    name: 'mission',
    serviceFile: 'mobile/src/features/missions/services/missionService.ts',
    storeFile: 'mobile/src/features/missions/store/missionSlice.ts'
  },
  {
    name: 'calendar',
    serviceFile: 'mobile/src/features/calendar/services/calendarService.ts',
    storeFile: 'mobile/src/features/calendar/store/calendarSlice.ts'
  },
  {
    name: 'budget',
    serviceFile: 'mobile/src/features/budget/services/budgetService.ts',
    storeFile: 'mobile/src/features/budget/store/budgetSlice.ts'
  },
  {
    name: 'chat',
    serviceFile: 'mobile/src/features/chat/services/chatService.ts',
    storeFile: 'mobile/src/features/chat/store/chatSlice.ts',
    apiFile: 'mobile/src/features/chat/services/chatApi.ts'
  },
  {
    name: 'family',
    serviceFile: 'mobile/src/features/family/services/familyService.ts',
    storeFile: 'mobile/src/features/family/store/familySlice.ts'
  }
];

class ModuleValidator {
  constructor() {
    this.results = {
      components: [],
      syncServices: [],
      summary: {
        totalComponents: FAILING_COMPONENTS.length,
        validComponents: 0,
        invalidComponents: 0,
        totalSyncServices: SYNC_SERVICES.length,
        validSyncServices: 0,
        invalidSyncServices: 0
      }
    };
  }

  /**
   * Main validation function
   */
  async validate() {
    console.log('🔍 Starting module validation...\n');

    // Validate failing components
    console.log('📱 Validating failing screen components...');
    for (const component of FAILING_COMPONENTS) {
      const result = await this.validateComponent(component);
      this.results.components.push(result);
      
      if (result.isValid) {
        this.results.summary.validComponents++;
      } else {
        this.results.summary.invalidComponents++;
      }
    }

    // Validate sync services
    console.log('\n🔄 Validating sync services...');
    for (const service of SYNC_SERVICES) {
      const result = await this.validateSyncService(service);
      this.results.syncServices.push(result);
      
      if (result.isValid) {
        this.results.summary.validSyncServices++;
      } else {
        this.results.summary.invalidSyncServices++;
      }
    }

    // Validate lazy loading configuration
    console.log('\n⚡ Validating lazy loading configuration...');
    await this.validateLazyLoadingConfig();

    return this.results;
  }

  /**
   * Validate individual component
   */
  async validateComponent(component) {
    const result = {
      name: component.name,
      moduleId: component.moduleId,
      expectedPath: component.expectedPath,
      importPath: component.importPath,
      exists: false,
      hasDefaultExport: false,
      hasNamedExport: false,
      actualPath: null,
      errors: [],
      warnings: [],
      isValid: false
    };

    try {
      // Check if file exists at expected path
      const fullPath = path.join(process.cwd(), component.expectedPath);
      result.exists = fs.existsSync(fullPath);
      
      if (result.exists) {
        result.actualPath = component.expectedPath;
        
        // Read file content to check exports
        const content = fs.readFileSync(fullPath, 'utf8');
        result.hasDefaultExport = this.checkDefaultExport(content, component.name);
        result.hasNamedExport = this.checkNamedExport(content, component.name);
        
        if (!result.hasDefaultExport) {
          result.errors.push(`Missing default export for ${component.name}`);
        }
        
        // Validate import path in lazy loading
        const lazyLoadingValid = await this.validateImportPathInLazyLoading(component);
        if (!lazyLoadingValid) {
          result.errors.push(`Import path mismatch in lazyLoading.ts for ${component.name}`);
        }
        
      } else {
        result.errors.push(`File not found at expected path: ${component.expectedPath}`);
        
        // Try to find the file in alternative locations
        const alternativePath = await this.findAlternativeComponentPath(component.name);
        if (alternativePath) {
          result.warnings.push(`Component found at alternative path: ${alternativePath}`);
          result.actualPath = alternativePath;
        }
      }
      
      result.isValid = result.exists && result.hasDefaultExport;
      
    } catch (error) {
      result.errors.push(`Validation error: ${error.message}`);
    }

    return result;
  }

  /**
   * Validate sync service
   */
  async validateSyncService(service) {
    const result = {
      name: service.name,
      serviceFile: service.serviceFile,
      storeFile: service.storeFile,
      apiFile: service.apiFile,
      serviceExists: false,
      storeExists: false,
      apiExists: false,
      dynamicImportValid: false,
      errors: [],
      warnings: [],
      isValid: false
    };

    try {
      // Check service file
      const serviceFullPath = path.join(process.cwd(), service.serviceFile);
      result.serviceExists = fs.existsSync(serviceFullPath);
      
      if (!result.serviceExists) {
        result.errors.push(`Service file not found: ${service.serviceFile}`);
      }

      // Check store file
      const storeFullPath = path.join(process.cwd(), service.storeFile);
      result.storeExists = fs.existsSync(storeFullPath);
      
      if (!result.storeExists) {
        result.errors.push(`Store file not found: ${service.storeFile}`);
      }

      // Check API file (if specified)
      if (service.apiFile) {
        const apiFullPath = path.join(process.cwd(), service.apiFile);
        result.apiExists = fs.existsSync(apiFullPath);
        
        if (!result.apiExists) {
          result.errors.push(`API file not found: ${service.apiFile}`);
        }
      } else {
        result.apiExists = true; // Not required
      }

      // Check dynamic import in sync service
      result.dynamicImportValid = await this.validateDynamicImportInSyncService(service);
      
      if (!result.dynamicImportValid) {
        result.errors.push(`Dynamic import validation failed for ${service.name} sync`);
      }

      result.isValid = result.serviceExists && result.storeExists && result.apiExists && result.dynamicImportValid;
      
    } catch (error) {
      result.errors.push(`Sync service validation error: ${error.message}`);
    }

    return result;
  }

  /**
   * Check if file has default export
   */
  checkDefaultExport(content, componentName) {
    // Check for various default export patterns
    const patterns = [
      new RegExp(`export\\s+default\\s+${componentName}`, 'i'),
      new RegExp(`export\\s*{[^}]*${componentName}[^}]*as\\s+default[^}]*}`, 'i'),
      new RegExp(`export\\s+default\\s+function\\s+${componentName}`, 'i'),
      new RegExp(`export\\s+default\\s+const\\s+${componentName}`, 'i'),
      /export\s+default\s+\w+/i // Generic default export
    ];

    return patterns.some(pattern => pattern.test(content));
  }

  /**
   * Check if file has named export
   */
  checkNamedExport(content, componentName) {
    const patterns = [
      new RegExp(`export\\s+(const|function|class)\\s+${componentName}`, 'i'),
      new RegExp(`export\\s*{[^}]*${componentName}[^}]*}`, 'i')
    ];

    return patterns.some(pattern => pattern.test(content));
  }

  /**
   * Validate import path in lazy loading configuration
   */
  async validateImportPathInLazyLoading(component) {
    try {
      if (!fs.existsSync(LAZY_LOADING_FILE)) {
        return false;
      }

      const content = fs.readFileSync(LAZY_LOADING_FILE, 'utf8');
      
      // Look for the component in LazyScreens
      const lazyScreensPattern = new RegExp(
        `${component.lazyScreensKey}:\\s*LazyLoader\\.createLazyComponent\\s*\\(\\s*\\(\\)\\s*=>\\s*import\\s*\\(\\s*['"\`]([^'"\`]+)['"\`]\\s*\\)`,
        'i'
      );
      
      const match = content.match(lazyScreensPattern);
      if (match) {
        const foundImportPath = match[1];
        return foundImportPath === component.importPath;
      }

      return false;
    } catch (error) {
      console.error(`Error validating import path for ${component.name}:`, error);
      return false;
    }
  }

  /**
   * Validate dynamic import in sync service
   */
  async validateDynamicImportInSyncService(service) {
    try {
      if (!fs.existsSync(SYNC_SERVICE_FILE)) {
        return false;
      }

      const content = fs.readFileSync(SYNC_SERVICE_FILE, 'utf8');
      
      // Look for dynamic imports related to this service
      const serviceImportPattern = new RegExp(`import.*${service.name}.*from`, 'i');
      const dynamicImportPattern = new RegExp(`import\\s*\\(.*${service.name}`, 'i');
      
      return serviceImportPattern.test(content) || dynamicImportPattern.test(content);
    } catch (error) {
      console.error(`Error validating dynamic import for ${service.name}:`, error);
      return false;
    }
  }

  /**
   * Find alternative component path
   */
  async findAlternativeComponentPath(componentName) {
    const searchPaths = [
      `mobile/src/screens/${componentName}.tsx`,
      `mobile/src/features/*/screens/${componentName}.tsx`,
      `mobile/src/components/${componentName}.tsx`,
      `mobile/src/features/*/components/${componentName}.tsx`
    ];

    for (const searchPath of searchPaths) {
      try {
        if (searchPath.includes('*')) {
          // Handle wildcard paths
          const basePath = searchPath.split('*')[0];
          const suffix = searchPath.split('*')[1];
          const baseDir = path.join(process.cwd(), basePath);
          
          if (fs.existsSync(baseDir)) {
            const subdirs = fs.readdirSync(baseDir, { withFileTypes: true })
              .filter(dirent => dirent.isDirectory())
              .map(dirent => dirent.name);
            
            for (const subdir of subdirs) {
              const fullPath = path.join(baseDir, subdir, suffix);
              if (fs.existsSync(fullPath)) {
                return path.relative(process.cwd(), fullPath);
              }
            }
          }
        } else {
          const fullPath = path.join(process.cwd(), searchPath);
          if (fs.existsSync(fullPath)) {
            return searchPath;
          }
        }
      } catch (error) {
        // Continue searching
      }
    }

    return null;
  }

  /**
   * Validate lazy loading configuration
   */
  async validateLazyLoadingConfig() {
    try {
      if (!fs.existsSync(LAZY_LOADING_FILE)) {
        console.log('❌ LazyLoading file not found');
        return;
      }

      const content = fs.readFileSync(LAZY_LOADING_FILE, 'utf8');
      
      // Check if LazyScreens object exists
      if (!content.includes('export const LazyScreens')) {
        console.log('❌ LazyScreens export not found');
        return;
      }

      // Count total lazy screens
      const lazyScreenMatches = content.match(/\w+:\s*LazyLoader\.createLazyComponent/g);
      const totalLazyScreens = lazyScreenMatches ? lazyScreenMatches.length : 0;
      
      console.log(`✅ LazyLoading configuration found with ${totalLazyScreens} lazy screens`);
      
    } catch (error) {
      console.log(`❌ Error validating lazy loading config: ${error.message}`);
    }
  }

  /**
   * Generate validation report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: this.results.summary,
      components: this.results.components,
      syncServices: this.results.syncServices,
      recommendations: this.generateRecommendations()
    };

    return report;
  }

  /**
   * Generate recommendations based on validation results
   */
  generateRecommendations() {
    const recommendations = [];

    // Component recommendations
    this.results.components.forEach(component => {
      if (!component.isValid) {
        if (!component.exists) {
          recommendations.push({
            type: 'error',
            component: component.name,
            issue: 'Missing component file',
            action: `Create ${component.expectedPath} or update import path in lazyLoading.ts`
          });
        }
        
        if (component.exists && !component.hasDefaultExport) {
          recommendations.push({
            type: 'error',
            component: component.name,
            issue: 'Missing default export',
            action: `Add 'export default ${component.name};' to ${component.actualPath}`
          });
        }
      }
    });

    // Sync service recommendations
    this.results.syncServices.forEach(service => {
      if (!service.isValid) {
        if (!service.serviceExists) {
          recommendations.push({
            type: 'error',
            service: service.name,
            issue: 'Missing service file',
            action: `Create ${service.serviceFile}`
          });
        }
        
        if (!service.storeExists) {
          recommendations.push({
            type: 'error',
            service: service.name,
            issue: 'Missing store file',
            action: `Create ${service.storeFile}`
          });
        }
        
        if (service.apiFile && !service.apiExists) {
          recommendations.push({
            type: 'error',
            service: service.name,
            issue: 'Missing API file',
            action: `Create ${service.apiFile}`
          });
        }
      }
    });

    return recommendations;
  }

  /**
   * Print validation results to console
   */
  printResults() {
    console.log('\n📊 VALIDATION RESULTS');
    console.log('='.repeat(50));
    
    // Summary
    console.log('\n📈 Summary:');
    console.log(`Components: ${this.results.summary.validComponents}/${this.results.summary.totalComponents} valid`);
    console.log(`Sync Services: ${this.results.summary.validSyncServices}/${this.results.summary.totalSyncServices} valid`);
    
    // Component details
    console.log('\n📱 Component Validation:');
    this.results.components.forEach(component => {
      const status = component.isValid ? '✅' : '❌';
      console.log(`${status} ${component.name} (Module ${component.moduleId})`);
      
      if (!component.isValid) {
        component.errors.forEach(error => {
          console.log(`   ❌ ${error}`);
        });
      }
      
      component.warnings.forEach(warning => {
        console.log(`   ⚠️  ${warning}`);
      });
    });
    
    // Sync service details
    console.log('\n🔄 Sync Service Validation:');
    this.results.syncServices.forEach(service => {
      const status = service.isValid ? '✅' : '❌';
      console.log(`${status} ${service.name} sync`);
      
      if (!service.isValid) {
        service.errors.forEach(error => {
          console.log(`   ❌ ${error}`);
        });
      }
    });
    
    // Recommendations
    const recommendations = this.generateRecommendations();
    if (recommendations.length > 0) {
      console.log('\n💡 Recommendations:');
      recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec.issue} (${rec.component || rec.service})`);
        console.log(`   Action: ${rec.action}`);
      });
    }
  }
}

// Main execution
async function main() {
  try {
    const validator = new ModuleValidator();
    await validator.validate();
    
    // Print results to console
    validator.printResults();
    
    // Generate and save report
    const report = validator.generateReport();
    const reportPath = path.join(MOBILE_ROOT, 'module-validation-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📄 Detailed report saved to: ${reportPath}`);
    
    // Exit with appropriate code
    const hasErrors = report.summary.invalidComponents > 0 || report.summary.invalidSyncServices > 0;
    process.exit(hasErrors ? 1 : 0);
    
  } catch (error) {
    console.error('❌ Validation failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { ModuleValidator, FAILING_COMPONENTS, SYNC_SERVICES };