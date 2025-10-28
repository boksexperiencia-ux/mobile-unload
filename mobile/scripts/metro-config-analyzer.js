#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * Metro Configuration Analyzer
 * Validates Metro bundler settings and provides optimization recommendations
 */
class MetroConfigAnalyzer {
  constructor(projectRoot = process.cwd()) {
    this.projectRoot = projectRoot;
    this.metroConfigPath = path.join(projectRoot, 'metro.config.js');
    this.packageJsonPath = path.join(projectRoot, 'package.json');
    this.tsConfigPath = path.join(projectRoot, 'tsconfig.json');
    
    this.analysis = {
      configExists: false,
      configContent: null,
      recommendations: [],
      issues: [],
      cacheInfo: {},
      performance: {}
    };
  }

  /**
   * Main analysis function
   */
  async analyze() {
    console.log('🔍 Starting Metro configuration analysis...');
    console.log(`📁 Project root: ${this.projectRoot}`);
    
    // Load and analyze configuration
    await this.loadMetroConfig();
    await this.analyzeConfiguration();
    await this.analyzeCacheStatus();
    await this.analyzePerformance();
    await this.generateRecommendations();
    
    // Generate report
    this.generateReport();
    
    console.log('✅ Analysis complete!');
  }

  /**
   * Load Metro configuration
   */
  async loadMetroConfig() {
    try {
      if (fs.existsSync(this.metroConfigPath)) {
        this.analysis.configExists = true;
        
        // Read the config file content
        const configContent = fs.readFileSync(this.metroConfigPath, 'utf8');
        this.analysis.configContent = configContent;
        
        // Try to evaluate the config (safely)
        try {
          // Create a temporary file to safely evaluate the config
          const tempConfigPath = path.join(this.projectRoot, 'temp-metro-config.js');
          fs.writeFileSync(tempConfigPath, configContent);
          
          // Clear require cache and load config
          delete require.cache[require.resolve(tempConfigPath)];
          this.analysis.config = require(tempConfigPath);
          
          // Clean up temp file
          fs.unlinkSync(tempConfigPath);
          
        } catch (error) {
          this.analysis.issues.push({
            type: 'config_evaluation',
            severity: 'error',
            message: `Failed to evaluate metro.config.js: ${error.message}`
          });
        }
      } else {
        this.analysis.configExists = false;
        this.analysis.issues.push({
          type: 'missing_config',
          severity: 'warning',
          message: 'metro.config.js not found - using default configuration'
        });
      }
    } catch (error) {
      this.analysis.issues.push({
        type: 'config_load_error',
        severity: 'error',
        message: `Error loading Metro config: ${error.message}`
      });
    }
  }

  /**
   * Analyze Metro configuration settings
   */
  async analyzeConfiguration() {
    if (!this.analysis.config) {
      return;
    }

    const config = this.analysis.config;
    
    // Check resolver configuration
    this.analyzeResolver(config.resolver);
    
    // Check transformer configuration
    this.analyzeTransformer(config.transformer);
    
    // Check serializer configuration
    this.analyzeSerializer(config.serializer);
    
    // Check watchFolders
    this.analyzeWatchFolders(config.watchFolders);
    
    // Check cache configuration
    this.analyzeCacheConfig(config);
  }

  /**
   * Analyze resolver configuration
   */
  analyzeResolver(resolver) {
    if (!resolver) {
      this.analysis.recommendations.push({
        type: 'resolver',
        priority: 'medium',
        message: 'Consider configuring resolver settings for better module resolution',
        suggestion: 'Add resolver configuration with platforms, extensions, and alias settings'
      });
      return;
    }

    // Check platforms
    if (!resolver.platforms || resolver.platforms.length === 0) {
      this.analysis.issues.push({
        type: 'resolver_platforms',
        severity: 'warning',
        message: 'No platforms specified in resolver configuration'
      });
    }

    // Check source extensions
    if (!resolver.sourceExts || resolver.sourceExts.length === 0) {
      this.analysis.recommendations.push({
        type: 'resolver_extensions',
        priority: 'medium',
        message: 'Consider specifying source extensions for better resolution',
        suggestion: 'Add sourceExts: ["js", "jsx", "ts", "tsx", "json"]'
      });
    }

    // Check asset extensions
    if (!resolver.assetExts || resolver.assetExts.length === 0) {
      this.analysis.recommendations.push({
        type: 'resolver_assets',
        priority: 'low',
        message: 'Consider specifying asset extensions',
        suggestion: 'Add assetExts for images, fonts, and other assets'
      });
    }

    // Check alias configuration
    if (!resolver.alias) {
      this.analysis.recommendations.push({
        type: 'resolver_alias',
        priority: 'medium',
        message: 'Consider adding path aliases for cleaner imports',
        suggestion: 'Add alias configuration to match tsconfig.json paths'
      });
    }
  }

  /**
   * Analyze transformer configuration
   */
  analyzeTransformer(transformer) {
    if (!transformer) {
      this.analysis.recommendations.push({
        type: 'transformer',
        priority: 'low',
        message: 'Consider configuring transformer settings for optimization',
        suggestion: 'Add transformer configuration for minification and optimization'
      });
      return;
    }

    // Check minifier configuration
    if (!transformer.minifierConfig) {
      this.analysis.recommendations.push({
        type: 'transformer_minifier',
        priority: 'medium',
        message: 'Consider configuring minifier for production builds',
        suggestion: 'Add minifierConfig for better bundle optimization'
      });
    }

    // Check Babel transformer path
    if (transformer.babelTransformerPath) {
      const babelPath = path.resolve(this.projectRoot, transformer.babelTransformerPath);
      if (!fs.existsSync(babelPath)) {
        this.analysis.issues.push({
          type: 'transformer_babel_path',
          severity: 'error',
          message: `Babel transformer path does not exist: ${babelPath}`
        });
      }
    }
  }

  /**
   * Analyze serializer configuration
   */
  analyzeSerializer(serializer) {
    if (!serializer) {
      return;
    }

    // Check custom serializer
    if (serializer.customSerializer && typeof serializer.customSerializer === 'string') {
      const serializerPath = path.resolve(this.projectRoot, serializer.customSerializer);
      if (!fs.existsSync(serializerPath)) {
        this.analysis.issues.push({
          type: 'serializer_path',
          severity: 'error',
          message: `Custom serializer path does not exist: ${serializerPath}`
        });
      }
    }

    // Check getModulesRunBeforeMainModule function
    if (serializer.getModulesRunBeforeMainModule && typeof serializer.getModulesRunBeforeMainModule === 'function') {
      try {
        const modules = serializer.getModulesRunBeforeMainModule();
        if (Array.isArray(modules)) {
          for (const modulePath of modules) {
            if (typeof modulePath === 'string' && !fs.existsSync(modulePath)) {
              this.analysis.issues.push({
                type: 'serializer_module',
                severity: 'warning',
                message: `Module in getModulesRunBeforeMainModule does not exist: ${modulePath}`
              });
            }
          }
        }
      } catch (error) {
        // Ignore function execution errors during analysis
      }
    }
  }

  /**
   * Analyze watch folders configuration
   */
  analyzeWatchFolders(watchFolders) {
    if (!watchFolders || watchFolders.length === 0) {
      return;
    }

    // Check if watch folders exist
    for (const folder of watchFolders) {
      const folderPath = path.resolve(this.projectRoot, folder);
      if (!fs.existsSync(folderPath)) {
        this.analysis.issues.push({
          type: 'watch_folder',
          severity: 'warning',
          message: `Watch folder does not exist: ${folderPath}`
        });
      }
    }
  }

  /**
   * Analyze cache configuration
   */
  analyzeCacheConfig(config) {
    // Check if cache is disabled
    if (config.resetCache === true) {
      this.analysis.recommendations.push({
        type: 'cache_reset',
        priority: 'high',
        message: 'Cache reset is enabled - this will slow down builds',
        suggestion: 'Remove resetCache: true for better performance'
      });
    }

    // Check cache store configuration
    if (!config.cacheStores) {
      this.analysis.recommendations.push({
        type: 'cache_stores',
        priority: 'low',
        message: 'Consider configuring cache stores for better performance',
        suggestion: 'Add cache store configuration for persistent caching'
      });
    }
  }

  /**
   * Analyze cache status and health
   */
  async analyzeCacheStatus() {
    try {
      // Check Metro cache directory
      const metroCacheDir = path.join(this.projectRoot, 'node_modules/.cache/metro');
      const tempDir = path.join(require('os').tmpdir(), 'metro-*');
      
      this.analysis.cacheInfo = {
        metroCacheExists: fs.existsSync(metroCacheDir),
        metroCacheSize: 0,
        tempCacheExists: false,
        recommendations: []
      };

      if (this.analysis.cacheInfo.metroCacheExists) {
        this.analysis.cacheInfo.metroCacheSize = this.getDirectorySize(metroCacheDir);
        
        // Check cache age
        const stats = fs.statSync(metroCacheDir);
        const ageInDays = (Date.now() - stats.mtime.getTime()) / (1000 * 60 * 60 * 24);
        
        if (ageInDays > 7) {
          this.analysis.cacheInfo.recommendations.push({
            type: 'cache_age',
            priority: 'medium',
            message: `Metro cache is ${Math.round(ageInDays)} days old`,
            suggestion: 'Consider clearing cache if experiencing issues'
          });
        }
      }

      // Check for React Native cache
      const rnCacheDir = path.join(require('os').tmpdir(), 'react-native-*');
      try {
        const tempFiles = execSync('ls -la /tmp/react-native-* 2>/dev/null || echo "none"', { encoding: 'utf8' });
        this.analysis.cacheInfo.tempCacheExists = !tempFiles.includes('none');
      } catch (error) {
        // Ignore error - temp cache check is optional
      }

    } catch (error) {
      this.analysis.issues.push({
        type: 'cache_analysis',
        severity: 'warning',
        message: `Could not analyze cache status: ${error.message}`
      });
    }
  }

  /**
   * Analyze performance settings
   */
  async analyzePerformance() {
    try {
      // Check package.json for performance-related settings
      const packageJson = JSON.parse(fs.readFileSync(this.packageJsonPath, 'utf8'));
      
      this.analysis.performance = {
        hasMetroConfig: this.analysis.configExists,
        hasBabelConfig: fs.existsSync(path.join(this.projectRoot, 'babel.config.js')),
        hasTypeScript: fs.existsSync(this.tsConfigPath),
        nodeModulesSize: 0,
        recommendations: []
      };

      // Check node_modules size
      const nodeModulesPath = path.join(this.projectRoot, 'node_modules');
      if (fs.existsSync(nodeModulesPath)) {
        this.analysis.performance.nodeModulesSize = this.getDirectorySize(nodeModulesPath);
      }

      // Performance recommendations
      if (!this.analysis.performance.hasMetroConfig) {
        this.analysis.performance.recommendations.push({
          type: 'performance_config',
          priority: 'high',
          message: 'No Metro configuration found',
          suggestion: 'Create metro.config.js for better bundling performance'
        });
      }

      if (this.analysis.performance.nodeModulesSize > 500 * 1024 * 1024) { // 500MB
        this.analysis.performance.recommendations.push({
          type: 'performance_modules',
          priority: 'medium',
          message: `Large node_modules directory (${this.formatBytes(this.analysis.performance.nodeModulesSize)})`,
          suggestion: 'Consider removing unused dependencies or using yarn/npm dedupe'
        });
      }

    } catch (error) {
      this.analysis.issues.push({
        type: 'performance_analysis',
        severity: 'warning',
        message: `Could not analyze performance: ${error.message}`
      });
    }
  }

  /**
   * Generate optimization recommendations
   */
  async generateRecommendations() {
    const recommendations = [];

    // Load TypeScript config for path mapping recommendations
    let tsConfig = null;
    try {
      if (fs.existsSync(this.tsConfigPath)) {
        tsConfig = JSON.parse(fs.readFileSync(this.tsConfigPath, 'utf8'));
      }
    } catch (error) {
      // Ignore TypeScript config errors
    }

    // Recommend optimal Metro configuration
    if (!this.analysis.configExists) {
      recommendations.push({
        type: 'create_config',
        priority: 'high',
        message: 'Create optimized Metro configuration',
        suggestion: this.generateOptimalConfig(tsConfig),
        action: 'create_metro_config'
      });
    } else {
      // Recommend improvements to existing config
      recommendations.push({
        type: 'optimize_config',
        priority: 'medium',
        message: 'Optimize existing Metro configuration',
        suggestion: this.generateConfigImprovements(tsConfig),
        action: 'update_metro_config'
      });
    }

    // Cache management recommendations
    if (this.analysis.cacheInfo.metroCacheSize > 100 * 1024 * 1024) { // 100MB
      recommendations.push({
        type: 'cache_cleanup',
        priority: 'medium',
        message: `Large Metro cache (${this.formatBytes(this.analysis.cacheInfo.metroCacheSize)})`,
        suggestion: 'Clear Metro cache to free space and resolve potential issues',
        action: 'clear_cache'
      });
    }

    this.analysis.recommendations.push(...recommendations);
  }

  /**
   * Generate optimal Metro configuration
   */
  generateOptimalConfig(tsConfig) {
    const config = {
      resolver: {
        sourceExts: ['js', 'jsx', 'ts', 'tsx', 'json'],
        assetExts: ['png', 'jpg', 'jpeg', 'gif', 'svg', 'ttf', 'otf', 'woff', 'woff2'],
        platforms: ['ios', 'android', 'native', 'web']
      },
      transformer: {
        getTransformOptions: async () => ({
          transform: {
            experimentalImportSupport: false,
            inlineRequires: true,
          },
        }),
      },
      serializer: {
        getModulesRunBeforeMainModule: () => [
          require.resolve('react-native/Libraries/Core/InitializeCore'),
        ],
      },
    };

    // Add path aliases from TypeScript config
    if (tsConfig && tsConfig.compilerOptions && tsConfig.compilerOptions.paths) {
      config.resolver.alias = {};
      
      for (const [alias, paths] of Object.entries(tsConfig.compilerOptions.paths)) {
        const cleanAlias = alias.replace('/*', '');
        const cleanPath = paths[0].replace('/*', '');
        config.resolver.alias[cleanAlias] = path.join('./src', cleanPath);
      }
    }

    return `const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Optimize resolver
config.resolver.sourceExts = ${JSON.stringify(config.resolver.sourceExts, null, 2)};
config.resolver.assetExts = ${JSON.stringify(config.resolver.assetExts, null, 2)};
config.resolver.platforms = ${JSON.stringify(config.resolver.platforms, null, 2)};

${config.resolver.alias ? `// Path aliases
config.resolver.alias = ${JSON.stringify(config.resolver.alias, null, 2)};` : ''}

// Optimize transformer
config.transformer.getTransformOptions = async () => ({
  transform: {
    experimentalImportSupport: false,
    inlineRequires: true,
  },
});

// Optimize serializer
config.serializer.getModulesRunBeforeMainModule = () => [
  require.resolve('react-native/Libraries/Core/InitializeCore'),
];

module.exports = config;`;
  }

  /**
   * Generate configuration improvements
   */
  generateConfigImprovements(tsConfig) {
    const improvements = [];

    // Check for missing optimizations
    if (!this.analysis.configContent.includes('inlineRequires')) {
      improvements.push('Add inlineRequires: true for better performance');
    }

    if (!this.analysis.configContent.includes('alias') && tsConfig?.compilerOptions?.paths) {
      improvements.push('Add path aliases to match TypeScript configuration');
    }

    if (!this.analysis.configContent.includes('sourceExts')) {
      improvements.push('Specify source extensions for better resolution');
    }

    return improvements.length > 0 ? improvements.join('\n• ') : 'Configuration looks good!';
  }

  /**
   * Get directory size in bytes
   */
  getDirectorySize(dirPath) {
    try {
      const result = execSync(`du -sb "${dirPath}" 2>/dev/null | cut -f1`, { encoding: 'utf8' });
      return parseInt(result.trim()) || 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Format bytes to human readable format
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Generate analysis report
   */
  generateReport() {
    const report = {
      summary: {
        configExists: this.analysis.configExists,
        totalIssues: this.analysis.issues.length,
        totalRecommendations: this.analysis.recommendations.length,
        cacheSize: this.analysis.cacheInfo.metroCacheSize,
        timestamp: new Date().toISOString()
      },
      configuration: {
        exists: this.analysis.configExists,
        content: this.analysis.configContent,
        evaluated: !!this.analysis.config
      },
      issues: this.analysis.issues,
      recommendations: this.analysis.recommendations,
      cache: this.analysis.cacheInfo,
      performance: this.analysis.performance
    };

    // Write report to file
    const reportPath = path.join(this.projectRoot, 'metro-analysis-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

    // Console output
    console.log('\n📊 METRO CONFIGURATION ANALYSIS REPORT');
    console.log('======================================');
    console.log(`⚙️  Configuration exists: ${report.summary.configExists ? '✅' : '❌'}`);
    console.log(`🚨 Issues found: ${report.summary.totalIssues}`);
    console.log(`💡 Recommendations: ${report.summary.totalRecommendations}`);
    console.log(`💾 Cache size: ${this.formatBytes(report.summary.cacheSize)}`);

    if (this.analysis.issues.length > 0) {
      console.log('\n🚨 ISSUES FOUND:');
      this.analysis.issues.forEach((issue, index) => {
        console.log(`\n${index + 1}. [${issue.severity.toUpperCase()}] ${issue.message}`);
      });
    }

    if (this.analysis.recommendations.length > 0) {
      console.log('\n💡 RECOMMENDATIONS:');
      this.analysis.recommendations.forEach((rec, index) => {
        console.log(`\n${index + 1}. [${rec.priority.toUpperCase()}] ${rec.message}`);
        if (rec.suggestion) {
          console.log(`   Suggestion: ${rec.suggestion}`);
        }
      });
    }

    console.log(`\n📄 Full report saved to: ${reportPath}`);
  }

  /**
   * Clear Metro cache
   */
  async clearCache() {
    console.log('🧹 Clearing Metro cache...');
    
    const cachePaths = [
      path.join(this.projectRoot, 'node_modules/.cache/metro'),
      path.join(require('os').tmpdir(), 'metro-*'),
      path.join(require('os').tmpdir(), 'react-native-*')
    ];

    for (const cachePath of cachePaths) {
      try {
        if (cachePath.includes('*')) {
          // Use shell command for wildcard paths
          execSync(`rm -rf ${cachePath}`, { stdio: 'inherit' });
        } else if (fs.existsSync(cachePath)) {
          execSync(`rm -rf "${cachePath}"`, { stdio: 'inherit' });
        }
        console.log(`✅ Cleared: ${cachePath}`);
      } catch (error) {
        console.log(`⚠️  Could not clear: ${cachePath} - ${error.message}`);
      }
    }

    console.log('✅ Cache clearing complete!');
  }

  /**
   * Apply recommended Metro configuration
   */
  async applyOptimalConfig() {
    console.log('⚙️  Applying optimal Metro configuration...');
    
    try {
      // Load TypeScript config for path aliases
      let tsConfig = null;
      if (fs.existsSync(this.tsConfigPath)) {
        tsConfig = JSON.parse(fs.readFileSync(this.tsConfigPath, 'utf8'));
      }

      // Generate optimal configuration
      const optimalConfig = this.generateOptimalConfig(tsConfig);
      
      // Backup existing config if it exists
      if (fs.existsSync(this.metroConfigPath)) {
        const backupPath = `${this.metroConfigPath}.backup`;
        fs.copyFileSync(this.metroConfigPath, backupPath);
        console.log(`📋 Backed up existing config to: ${backupPath}`);
      }

      // Write new configuration
      fs.writeFileSync(this.metroConfigPath, optimalConfig);
      console.log(`✅ Applied optimal Metro configuration to: ${this.metroConfigPath}`);
      
    } catch (error) {
      console.error(`❌ Failed to apply configuration: ${error.message}`);
    }
  }
}

// CLI execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const projectRoot = args.find(arg => !arg.startsWith('--')) || process.cwd();
  const shouldClearCache = args.includes('--clear-cache');
  const shouldApplyConfig = args.includes('--apply-config');
  
  const analyzer = new MetroConfigAnalyzer(projectRoot);
  
  analyzer.analyze()
    .then(async () => {
      if (shouldClearCache) {
        await analyzer.clearCache();
      }
      
      if (shouldApplyConfig) {
        await analyzer.applyOptimalConfig();
      }
    })
    .catch(console.error);
}

module.exports = MetroConfigAnalyzer;