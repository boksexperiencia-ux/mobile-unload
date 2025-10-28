#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Import Path Validator
 * Validates all import paths resolve correctly and provides path normalization
 */
class ImportPathValidator {
  constructor(rootDir = './src') {
    this.rootDir = path.resolve(rootDir);
    this.tsConfig = this.loadTsConfig();
    this.validationResults = {
      validPaths: [],
      invalidPaths: [],
      suggestions: [],
      pathAliases: new Map()
    };
  }

  /**
   * Load TypeScript configuration for path mapping
   */
  loadTsConfig() {
    try {
      const tsConfigPath = path.join(process.cwd(), 'tsconfig.json');
      const tsConfigContent = fs.readFileSync(tsConfigPath, 'utf8');
      return JSON.parse(tsConfigContent);
    } catch (error) {
      console.warn('⚠️  Could not load tsconfig.json:', error.message);
      return { compilerOptions: {} };
    }
  }

  /**
   * Main validation function
   */
  async validate() {
    console.log('🔍 Starting import path validation...');
    console.log(`📁 Scanning directory: ${this.rootDir}`);
    
    // Load path aliases from tsconfig
    this.loadPathAliases();
    
    // Scan all files
    await this.scanDirectory(this.rootDir);
    
    // Generate validation report
    this.generateValidationReport();
    
    console.log('✅ Validation complete!');
  }

  /**
   * Load path aliases from TypeScript configuration
   */
  loadPathAliases() {
    const { compilerOptions } = this.tsConfig;
    if (compilerOptions && compilerOptions.paths) {
      for (const [alias, paths] of Object.entries(compilerOptions.paths)) {
        const cleanAlias = alias.replace('/*', '');
        const cleanPath = paths[0].replace('/*', '');
        this.validationResults.pathAliases.set(cleanAlias, cleanPath);
      }
    }
  }

  /**
   * Recursively scan directory for source files
   */
  async scanDirectory(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory() && !this.shouldSkipDirectory(entry.name)) {
        await this.scanDirectory(fullPath);
      } else if (entry.isFile() && this.isSourceFile(entry.name)) {
        await this.validateFile(fullPath);
      }
    }
  }

  /**
   * Check if directory should be skipped
   */
  shouldSkipDirectory(dirName) {
    const skipDirs = ['node_modules', '.git', '.expo', 'dist', 'build', '__tests__'];
    return skipDirs.includes(dirName);
  }

  /**
   * Check if file is a source file
   */
  isSourceFile(fileName) {
    return /\.(ts|tsx|js|jsx)$/.test(fileName) && !fileName.endsWith('.test.ts') && !fileName.endsWith('.test.tsx');
  }

  /**
   * Validate imports in a single file
   */
  async validateFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const relativePath = path.relative(this.rootDir, filePath);
      
      // Extract all import statements
      const imports = this.extractImportStatements(content);
      
      // Validate each import
      for (const importInfo of imports) {
        const validation = this.validateImportPath(importInfo, filePath);
        
        if (validation.isValid) {
          this.validationResults.validPaths.push({
            file: relativePath,
            import: importInfo.path,
            line: importInfo.line,
            type: validation.type
          });
        } else {
          this.validationResults.invalidPaths.push({
            file: relativePath,
            import: importInfo.path,
            line: importInfo.line,
            error: validation.error,
            suggestion: validation.suggestion
          });
        }
      }
      
    } catch (error) {
      this.validationResults.invalidPaths.push({
        file: path.relative(this.rootDir, filePath),
        error: `File read error: ${error.message}`
      });
    }
  }

  /**
   * Extract import statements from file content
   */
  extractImportStatements(content) {
    const imports = [];
    const lines = content.split('\n');
    
    const importPatterns = [
      // import { something } from 'module'
      /import\s+(?:{[^}]*}|\*\s+as\s+\w+|\w+)\s+from\s+['"`]([^'"`]+)['"`]/,
      // import 'module'
      /import\s+['"`]([^'"`]+)['"`]/,
      // const something = require('module')
      /(?:const|let|var)\s+.*?=\s*require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/,
      // Dynamic imports
      /import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/
    ];

    lines.forEach((line, index) => {
      for (const pattern of importPatterns) {
        const match = line.match(pattern);
        if (match) {
          imports.push({
            path: match[1],
            line: index + 1,
            fullLine: line.trim()
          });
          break; // Only match first pattern per line
        }
      }
    });

    return imports;
  }

  /**
   * Validate a single import path
   */
  validateImportPath(importInfo, fromFile) {
    const importPath = importInfo.path;
    
    // Skip external modules (node_modules)
    if (this.isExternalModule(importPath)) {
      return {
        isValid: true,
        type: 'external',
        resolvedPath: importPath
      };
    }

    // Handle path aliases
    if (this.isPathAlias(importPath)) {
      const resolvedPath = this.resolvePathAlias(importPath);
      const exists = this.checkFileExists(resolvedPath);
      
      return {
        isValid: exists.exists,
        type: 'alias',
        resolvedPath: resolvedPath,
        error: exists.exists ? null : `Aliased path does not exist: ${resolvedPath}`,
        suggestion: exists.exists ? null : this.suggestCorrectPath(resolvedPath)
      };
    }

    // Handle relative imports
    if (this.isRelativeImport(importPath)) {
      const resolvedPath = this.resolveRelativeImport(importPath, fromFile);
      const exists = this.checkFileExists(resolvedPath);
      
      return {
        isValid: exists.exists,
        type: 'relative',
        resolvedPath: resolvedPath,
        error: exists.exists ? null : `Relative path does not exist: ${resolvedPath}`,
        suggestion: exists.exists ? null : this.suggestCorrectPath(resolvedPath)
      };
    }

    // Handle absolute imports (should probably be aliases)
    return {
      isValid: false,
      type: 'absolute',
      error: `Absolute import without alias: ${importPath}`,
      suggestion: this.suggestPathAlias(importPath)
    };
  }

  /**
   * Check if import is an external module
   */
  isExternalModule(importPath) {
    return !importPath.startsWith('.') && !importPath.startsWith('@/') && !importPath.startsWith('/');
  }

  /**
   * Check if import uses path alias
   */
  isPathAlias(importPath) {
    for (const alias of this.validationResults.pathAliases.keys()) {
      if (importPath.startsWith(alias)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if import is relative
   */
  isRelativeImport(importPath) {
    return importPath.startsWith('./') || importPath.startsWith('../');
  }

  /**
   * Resolve path alias to actual path
   */
  resolvePathAlias(importPath) {
    for (const [alias, aliasPath] of this.validationResults.pathAliases) {
      if (importPath.startsWith(alias)) {
        const relativePart = importPath.substring(alias.length);
        return path.join(this.rootDir, aliasPath, relativePart);
      }
    }
    return importPath;
  }

  /**
   * Resolve relative import to absolute path
   */
  resolveRelativeImport(importPath, fromFile) {
    const fromDir = path.dirname(fromFile);
    return path.resolve(fromDir, importPath);
  }

  /**
   * Check if file exists with common extensions
   */
  checkFileExists(filePath) {
    const extensions = ['', '.ts', '.tsx', '.js', '.jsx'];
    const indexFiles = ['/index.ts', '/index.tsx', '/index.js', '/index.jsx'];
    
    // Try direct file
    for (const ext of extensions) {
      const testPath = filePath + ext;
      if (fs.existsSync(testPath)) {
        return { exists: true, actualPath: testPath };
      }
    }
    
    // Try index files
    for (const indexFile of indexFiles) {
      const testPath = filePath + indexFile;
      if (fs.existsSync(testPath)) {
        return { exists: true, actualPath: testPath };
      }
    }
    
    return { exists: false };
  }

  /**
   * Suggest correct path for invalid imports
   */
  suggestCorrectPath(invalidPath) {
    const suggestions = [];
    
    // Try to find similar files
    const fileName = path.basename(invalidPath);
    const dirName = path.dirname(invalidPath);
    
    try {
      // Look in the same directory
      if (fs.existsSync(dirName)) {
        const files = fs.readdirSync(dirName);
        const similar = files.filter(file => 
          file.toLowerCase().includes(fileName.toLowerCase()) ||
          fileName.toLowerCase().includes(file.toLowerCase().replace(/\.(ts|tsx|js|jsx)$/, ''))
        );
        
        similar.forEach(file => {
          suggestions.push(path.join(dirName, file));
        });
      }
      
      // Look in parent directories
      let currentDir = dirName;
      for (let i = 0; i < 3; i++) {
        currentDir = path.dirname(currentDir);
        if (fs.existsSync(currentDir)) {
          const files = fs.readdirSync(currentDir, { recursive: true });
          const similar = files.filter(file => 
            typeof file === 'string' && 
            file.toLowerCase().includes(fileName.toLowerCase())
          );
          
          similar.slice(0, 3).forEach(file => {
            suggestions.push(path.join(currentDir, file));
          });
        }
      }
    } catch (error) {
      // Ignore errors in suggestion generation
    }
    
    return suggestions.length > 0 ? suggestions[0] : null;
  }

  /**
   * Suggest path alias for absolute imports
   */
  suggestPathAlias(importPath) {
    // Check if it should use existing alias
    for (const [alias, aliasPath] of this.validationResults.pathAliases) {
      const fullAliasPath = path.join(this.rootDir, aliasPath);
      if (importPath.startsWith(fullAliasPath)) {
        const relativePart = path.relative(fullAliasPath, importPath);
        return `${alias}/${relativePart}`;
      }
    }
    
    return `Consider using path alias: @/${path.relative(this.rootDir, importPath)}`;
  }

  /**
   * Normalize import path according to best practices
   */
  normalizeImportPath(importPath, fromFile) {
    // External modules - no change needed
    if (this.isExternalModule(importPath)) {
      return importPath;
    }

    // Convert to relative path if within same feature
    const fromDir = path.dirname(fromFile);
    const resolvedPath = this.resolveImportPath(importPath, fromFile);
    
    if (resolvedPath) {
      const relativePath = path.relative(fromDir, resolvedPath);
      
      // Use relative if it's shorter and within reasonable depth
      if (relativePath.split('/').length <= 3 && !relativePath.startsWith('../../..')) {
        return relativePath.startsWith('.') ? relativePath : `./${relativePath}`;
      }
    }

    // Use alias for longer paths
    for (const [alias, aliasPath] of this.validationResults.pathAliases) {
      const fullAliasPath = path.join(this.rootDir, aliasPath);
      if (resolvedPath && resolvedPath.startsWith(fullAliasPath)) {
        const relativePart = path.relative(fullAliasPath, resolvedPath);
        return `${alias}/${relativePart}`;
      }
    }

    return importPath;
  }

  /**
   * Resolve import path to actual file path
   */
  resolveImportPath(importPath, fromFile) {
    if (this.isExternalModule(importPath)) {
      return null;
    }

    if (this.isPathAlias(importPath)) {
      return this.resolvePathAlias(importPath);
    }

    if (this.isRelativeImport(importPath)) {
      return this.resolveRelativeImport(importPath, fromFile);
    }

    return null;
  }

  /**
   * Generate validation report
   */
  generateValidationReport() {
    const report = {
      summary: {
        totalImports: this.validationResults.validPaths.length + this.validationResults.invalidPaths.length,
        validImports: this.validationResults.validPaths.length,
        invalidImports: this.validationResults.invalidPaths.length,
        pathAliases: Array.from(this.validationResults.pathAliases.entries()),
        timestamp: new Date().toISOString()
      },
      validPaths: this.validationResults.validPaths,
      invalidPaths: this.validationResults.invalidPaths,
      pathAliases: Object.fromEntries(this.validationResults.pathAliases)
    };

    // Write report to file
    const reportPath = path.join(process.cwd(), 'import-validation-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Console output
    console.log('\n📊 IMPORT PATH VALIDATION REPORT');
    console.log('==================================');
    console.log(`📦 Total imports analyzed: ${report.summary.totalImports}`);
    console.log(`✅ Valid imports: ${report.summary.validImports}`);
    console.log(`❌ Invalid imports: ${report.summary.invalidImports}`);
    console.log(`🔗 Path aliases configured: ${report.summary.pathAliases.length}`);

    if (this.validationResults.invalidPaths.length > 0) {
      console.log('\n❌ INVALID IMPORTS:');
      this.validationResults.invalidPaths.forEach((invalid, index) => {
        console.log(`\n${index + 1}. ${invalid.file}:${invalid.line || '?'}`);
        console.log(`   Import: ${invalid.import}`);
        console.log(`   Error: ${invalid.error}`);
        if (invalid.suggestion) {
          console.log(`   Suggestion: ${invalid.suggestion}`);
        }
      });
    }

    if (report.summary.pathAliases.length > 0) {
      console.log('\n🔗 CONFIGURED PATH ALIASES:');
      report.summary.pathAliases.forEach(([alias, path]) => {
        console.log(`   ${alias} → ${path}`);
      });
    }

    console.log(`\n📄 Full report saved to: ${reportPath}`);
  }

  /**
   * Fix import paths automatically (dry run by default)
   */
  async fixImportPaths(dryRun = true) {
    console.log(`\n🔧 ${dryRun ? 'DRY RUN - ' : ''}Fixing import paths...`);
    
    const fixes = [];
    
    for (const invalid of this.validationResults.invalidPaths) {
      if (invalid.suggestion && invalid.file && invalid.line) {
        const filePath = path.join(this.rootDir, invalid.file);
        
        try {
          const content = fs.readFileSync(filePath, 'utf8');
          const lines = content.split('\n');
          
          if (lines[invalid.line - 1]) {
            const oldLine = lines[invalid.line - 1];
            const newLine = oldLine.replace(invalid.import, invalid.suggestion);
            
            fixes.push({
              file: invalid.file,
              line: invalid.line,
              oldImport: invalid.import,
              newImport: invalid.suggestion,
              oldLine,
              newLine
            });
            
            if (!dryRun) {
              lines[invalid.line - 1] = newLine;
              fs.writeFileSync(filePath, lines.join('\n'));
            }
          }
        } catch (error) {
          console.error(`Error processing ${invalid.file}:`, error.message);
        }
      }
    }

    console.log(`\n${dryRun ? 'WOULD FIX' : 'FIXED'} ${fixes.length} import paths:`);
    fixes.forEach((fix, index) => {
      console.log(`\n${index + 1}. ${fix.file}:${fix.line}`);
      console.log(`   - ${fix.oldImport}`);
      console.log(`   + ${fix.newImport}`);
    });

    if (dryRun && fixes.length > 0) {
      console.log('\n💡 Run with --fix flag to apply these changes');
    }

    return fixes;
  }
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const rootDir = args.find(arg => !arg.startsWith('--')) || './src';
  const shouldFix = args.includes('--fix');
  
  const validator = new ImportPathValidator(rootDir);
  
  validator.validate()
    .then(() => {
      if (validator.validationResults.invalidPaths.length > 0) {
        return validator.fixImportPaths(!shouldFix);
      }
    })
    .catch(console.error);
}

module.exports = ImportPathValidator;