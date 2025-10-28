#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * Dependency Analysis Script
 * Scans TypeScript/JavaScript files for import statements and detects circular dependencies
 */
class DependencyAnalyzer {
  constructor(rootDir = './src') {
    this.rootDir = path.resolve(rootDir);
    this.modules = new Map();
    this.circularDependencies = [];
    this.importErrors = [];
  }

  /**
   * Main analysis function
   */
  async analyze() {
    console.log('🔍 Starting dependency analysis...');
    console.log(`📁 Scanning directory: ${this.rootDir}`);
    
    // Scan all files
    await this.scanDirectory(this.rootDir);
    
    // Detect circular dependencies
    this.detectCircularDependencies();
    
    // Generate report
    this.generateReport();
    
    // Generate visualization data
    this.generateVisualizationData();
    
    console.log('✅ Analysis complete!');
  }

  /**
   * Recursively scan directory for TypeScript/JavaScript files
   */
  async scanDirectory(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory() && !this.shouldSkipDirectory(entry.name)) {
        await this.scanDirectory(fullPath);
      } else if (entry.isFile() && this.isSourceFile(entry.name)) {
        await this.analyzeFile(fullPath);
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
   * Check if file is a source file we should analyze
   */
  isSourceFile(fileName) {
    return /\.(ts|tsx|js|jsx)$/.test(fileName) && !fileName.endsWith('.test.ts') && !fileName.endsWith('.test.tsx');
  }

  /**
   * Analyze individual file for imports
   */
  async analyzeFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const relativePath = path.relative(this.rootDir, filePath);
      
      const moduleInfo = {
        path: relativePath,
        fullPath: filePath,
        imports: [],
        exports: [],
        dependencies: new Set(),
        dependents: new Set(),
        isCircular: false
      };

      // Extract import statements
      this.extractImports(content, moduleInfo);
      
      // Extract export statements
      this.extractExports(content, moduleInfo);
      
      this.modules.set(relativePath, moduleInfo);
      
    } catch (error) {
      this.importErrors.push({
        file: filePath,
        error: error.message
      });
    }
  }

  /**
   * Extract import statements from file content
   */
  extractImports(content, moduleInfo) {
    // Regular expressions for different import patterns
    const importPatterns = [
      // import { something } from 'module'
      /import\s+(?:{[^}]*}|\*\s+as\s+\w+|\w+)\s+from\s+['"`]([^'"`]+)['"`]/g,
      // import 'module'
      /import\s+['"`]([^'"`]+)['"`]/g,
      // const something = require('module')
      /(?:const|let|var)\s+.*?=\s*require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g,
      // Dynamic imports
      /import\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g
    ];

    for (const pattern of importPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const importPath = match[1];
        
        const importInfo = {
          path: importPath,
          isRelative: this.isRelativeImport(importPath),
          isExternal: this.isExternalImport(importPath),
          resolvedPath: this.resolveImportPath(importPath, moduleInfo.fullPath)
        };
        
        moduleInfo.imports.push(importInfo);
        
        // Add to dependencies if it's a local module
        if (importInfo.isRelative || importInfo.path.startsWith('@/')) {
          moduleInfo.dependencies.add(importInfo.resolvedPath);
        }
      }
    }
  }

  /**
   * Extract export statements from file content
   */
  extractExports(content, moduleInfo) {
    const exportPatterns = [
      // export { something }
      /export\s+{[^}]*}/g,
      // export const/let/var
      /export\s+(?:const|let|var)\s+(\w+)/g,
      // export function
      /export\s+function\s+(\w+)/g,
      // export class
      /export\s+class\s+(\w+)/g,
      // export default
      /export\s+default/g,
      // export * from
      /export\s+\*\s+from\s+['"`]([^'"`]+)['"`]/g
    ];

    for (const pattern of exportPatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        moduleInfo.exports.push(match[0]);
      }
    }
  }

  /**
   * Check if import is relative
   */
  isRelativeImport(importPath) {
    return importPath.startsWith('./') || importPath.startsWith('../');
  }

  /**
   * Check if import is external (node_modules)
   */
  isExternalImport(importPath) {
    return !this.isRelativeImport(importPath) && !importPath.startsWith('@/');
  }

  /**
   * Resolve import path to actual file path
   */
  resolveImportPath(importPath, fromFile) {
    if (this.isExternalImport(importPath)) {
      return importPath; // External module
    }

    let resolvedPath;
    
    if (importPath.startsWith('@/')) {
      // Handle path alias
      resolvedPath = path.join(this.rootDir, importPath.substring(2));
    } else if (this.isRelativeImport(importPath)) {
      // Handle relative import
      const fromDir = path.dirname(fromFile);
      resolvedPath = path.resolve(fromDir, importPath);
    } else {
      resolvedPath = importPath;
    }

    // Try to resolve to actual file
    const extensions = ['.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx', '/index.js'];
    
    for (const ext of extensions) {
      const testPath = resolvedPath + ext;
      if (fs.existsSync(testPath)) {
        return path.relative(this.rootDir, testPath);
      }
    }

    return path.relative(this.rootDir, resolvedPath);
  }

  /**
   * Detect circular dependencies using DFS
   */
  detectCircularDependencies() {
    console.log('🔄 Detecting circular dependencies...');
    
    const visited = new Set();
    const recursionStack = new Set();
    const currentPath = [];

    for (const [modulePath] of this.modules) {
      if (!visited.has(modulePath)) {
        this.dfsCircularDetection(modulePath, visited, recursionStack, currentPath);
      }
    }

    // Update module circular flags
    for (const cycle of this.circularDependencies) {
      for (const modulePath of cycle) {
        const module = this.modules.get(modulePath);
        if (module) {
          module.isCircular = true;
        }
      }
    }
  }

  /**
   * DFS helper for circular dependency detection
   */
  dfsCircularDetection(modulePath, visited, recursionStack, currentPath) {
    const module = this.modules.get(modulePath);
    if (!module) return;

    visited.add(modulePath);
    recursionStack.add(modulePath);
    currentPath.push(modulePath);

    for (const dependency of module.dependencies) {
      if (!visited.has(dependency)) {
        this.dfsCircularDetection(dependency, visited, recursionStack, currentPath);
      } else if (recursionStack.has(dependency)) {
        // Found circular dependency
        const cycleStart = currentPath.indexOf(dependency);
        const cycle = currentPath.slice(cycleStart).concat([dependency]);
        this.circularDependencies.push(cycle);
      }
    }

    recursionStack.delete(modulePath);
    currentPath.pop();
  }

  /**
   * Generate analysis report
   */
  generateReport() {
    const report = {
      summary: {
        totalModules: this.modules.size,
        circularDependencies: this.circularDependencies.length,
        importErrors: this.importErrors.length,
        timestamp: new Date().toISOString()
      },
      circularDependencies: this.circularDependencies,
      importErrors: this.importErrors,
      modules: Array.from(this.modules.entries()).map(([path, info]) => ({
        path,
        importsCount: info.imports.length,
        exportsCount: info.exports.length,
        dependenciesCount: info.dependencies.size,
        isCircular: info.isCircular
      }))
    };

    // Write report to file
    const reportPath = path.join(process.cwd(), 'dependency-analysis-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Console output
    console.log('\n📊 DEPENDENCY ANALYSIS REPORT');
    console.log('================================');
    console.log(`📦 Total modules analyzed: ${report.summary.totalModules}`);
    console.log(`🔄 Circular dependencies found: ${report.summary.circularDependencies}`);
    console.log(`❌ Import errors: ${report.summary.importErrors}`);
    
    if (this.circularDependencies.length > 0) {
      console.log('\n🔄 CIRCULAR DEPENDENCIES:');
      this.circularDependencies.forEach((cycle, index) => {
        console.log(`\n${index + 1}. ${cycle.join(' → ')}`);
      });
    }

    if (this.importErrors.length > 0) {
      console.log('\n❌ IMPORT ERRORS:');
      this.importErrors.forEach((error, index) => {
        console.log(`\n${index + 1}. ${error.file}`);
        console.log(`   Error: ${error.error}`);
      });
    }

    console.log(`\n📄 Full report saved to: ${reportPath}`);
  }

  /**
   * Generate visualization data for dependency graph
   */
  generateVisualizationData() {
    const nodes = [];
    const edges = [];

    // Create nodes
    for (const [path, info] of this.modules) {
      nodes.push({
        id: path,
        label: path.split('/').pop() || path,
        fullPath: path,
        isCircular: info.isCircular,
        importsCount: info.imports.length,
        exportsCount: info.exports.length
      });
    }

    // Create edges
    for (const [path, info] of this.modules) {
      for (const dependency of info.dependencies) {
        if (this.modules.has(dependency)) {
          edges.push({
            from: path,
            to: dependency,
            isCircular: info.isCircular && this.modules.get(dependency)?.isCircular
          });
        }
      }
    }

    const graphData = {
      nodes,
      edges,
      metadata: {
        totalNodes: nodes.length,
        totalEdges: edges.length,
        circularNodes: nodes.filter(n => n.isCircular).length,
        timestamp: new Date().toISOString()
      }
    };

    // Write graph data
    const graphPath = path.join(process.cwd(), 'dependency-graph.json');
    fs.writeFileSync(graphPath, JSON.stringify(graphData, null, 2));
    
    console.log(`📈 Dependency graph data saved to: ${graphPath}`);
  }
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const rootDir = args[0] || './src';
  
  const analyzer = new DependencyAnalyzer(rootDir);
  analyzer.analyze().catch(console.error);
}

module.exports = DependencyAnalyzer;