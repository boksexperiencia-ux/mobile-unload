#!/usr/bin/env node

/**
 * Web to React Native Conversion Script
 *
 * Automates 80% of the repetitive work when converting web pages to mobile screens.
 *
 * Usage:
 *   node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals --output ShoppingListScreen.tsx
 *
 * Or with auto-detection:
 *   node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals
 */

const fs = require('fs');
const path = require('path');

// ============================================================================
// CONFIGURATION
// ============================================================================

const ICON_MAPPINGS = {
  'ArrowLeft': 'arrow-back',
  'ArrowRight': 'arrow-forward',
  'Save': 'save',
  'Settings': 'settings',
  'Calendar': 'calendar',
  'DollarSign': 'cash',
  'Users': 'people',
  'Star': 'star',
  'Heart': 'heart',
  'Check': 'checkmark',
  'X': 'close',
  'Plus': 'add',
  'Minus': 'remove',
  'Edit': 'create',
  'Edit2': 'create',
  'Trash': 'trash',
  'Trash2': 'trash',
  'Search': 'search',
  'Bell': 'notifications',
  'Menu': 'menu',
  'Home': 'home',
  'ChevronLeft': 'chevron-back',
  'ChevronRight': 'chevron-forward',
  'ChevronDown': 'chevron-down',
  'ChevronUp': 'chevron-up',
  'RefreshCw': 'refresh',
  'Download': 'download',
  'Upload': 'cloud-upload',
  'Eye': 'eye',
  'EyeOff': 'eye-off',
  'Lock': 'lock-closed',
  'Unlock': 'lock-open',
  'Mail': 'mail',
  'Phone': 'call',
  'MapPin': 'location',
  'Camera': 'camera',
  'Image': 'image',
  'File': 'document',
  'Folder': 'folder',
  'AlertCircle': 'alert-circle',
  'Info': 'information-circle',
  'CheckCircle': 'checkmark-circle',
  'XCircle': 'close-circle',
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    input: null,
    feature: null,
    output: null,
    force: false,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--input' || args[i] === '-i') {
      options.input = args[++i];
    } else if (args[i] === '--feature' || args[i] === '-f') {
      options.feature = args[++i];
    } else if (args[i] === '--output' || args[i] === '-o') {
      options.output = args[++i];
    } else if (args[i] === '--force') {
      options.force = true;
    }
  }

  return options;
}

function validateArgs(options) {
  if (!options.input) {
    console.error('❌ Error: --input is required');
    console.log('Usage: node scripts/convert-web-to-mobile.js --input src/pages/ShoppingList.tsx --feature meals');
    process.exit(1);
  }

  if (!options.feature) {
    console.error('❌ Error: --feature is required');
    console.log('Available features: budget, meals, health, family, missions, chat, etc.');
    process.exit(1);
  }

  if (!fs.existsSync(options.input)) {
    console.error(`❌ Error: Input file not found: ${options.input}`);
    process.exit(1);
  }
}

function getOutputPath(inputPath, feature, outputName) {
  const fileName = outputName || path.basename(inputPath).replace('.tsx', 'Screen.tsx');
  return path.join(__dirname, '..', 'src', 'features', feature, 'screens', fileName);
}

// ============================================================================
// CONVERSION FUNCTIONS
// ============================================================================

function convertImports(content) {
  let converted = content;

  // Remove shadcn/ui imports
  converted = converted.replace(/import\s+{[^}]+}\s+from\s+["']@\/components\/ui\/[^"']+["'];?\s*/g, '');

  // Remove lucide-react imports
  converted = converted.replace(/import\s+{[^}]+}\s+from\s+['"]lucide-react['"];?\s*/g, '');

  // Remove react-router-dom imports
  converted = converted.replace(/import\s+{[^}]+}\s+from\s+['"]react-router-dom['"];?\s*/g, '');

  // Remove AppHeader if exists
  converted = converted.replace(/import\s+{[^}]+}\s+from\s+['"]@\/components\/AppHeader['"];?\s*/g, '');

  // Remove ThemeContext
  converted = converted.replace(/import\s+{[^}]+}\s+from\s+['"]@\/contexts\/ThemeContext['"];?\s*/g, '');

  return converted;
}

function addMobileImports(content, hasForm = false) {
  const imports = [];

  // Add React imports
  if (!content.includes("import React")) {
    imports.push("import React, { useState, useEffect } from 'react';");
  }

  // Add React Native imports
  imports.push("import { ScrollView, KeyboardAvoidingView, Platform } from 'react-native';");

  // Add NativeBase imports
  const nativeBaseComponents = [
    'Box',
    'VStack',
    'HStack',
    'Heading',
    'Text',
    'Button',
    'Input',
    'Icon',
  ];

  if (hasForm) {
    nativeBaseComponents.push('FormControl');
  }

  imports.push(`import { ${nativeBaseComponents.join(', ')} } from 'native-base';`);

  // Add Ionicons
  imports.push("import { Ionicons } from '@expo/vector-icons';");

  // Add navigation
  imports.push("import { router } from '@/utils/navigation';");

  // Add i18n
  imports.push("import { useI18n } from '@/i18n/hooks';");

  return imports.join('\n') + '\n\n';
}

function convertComponents(content) {
  let converted = content;

  // Card → Box
  converted = converted.replace(/<Card\s+className="([^"]*)"/g, '<Box bg="white" rounded="lg" shadow="2"');
  converted = converted.replace(/<Card>/g, '<Box bg="white" rounded="lg" shadow="2">');
  converted = converted.replace(/<\/Card>/g, '</Box>');

  // CardHeader → Box
  converted = converted.replace(/<CardHeader>/g, '<Box p={4} borderBottomWidth={1} borderBottomColor="gray.200">');
  converted = converted.replace(/<\/CardHeader>/g, '</Box>');

  // CardTitle → Heading
  converted = converted.replace(/<CardTitle>/g, '<Heading size="md">');
  converted = converted.replace(/<\/CardTitle>/g, '</Heading>');

  // CardContent → VStack
  converted = converted.replace(/<CardContent\s+className="([^"]*)"/g, '<VStack space={4} p={4}');
  converted = converted.replace(/<CardContent>/g, '<VStack space={4} p={4}>');
  converted = converted.replace(/<\/CardContent>/g, '</VStack>');

  // div → Box/HStack/VStack
  converted = converted.replace(/<div className="flex items-center([^"]*)"/g, '<HStack alignItems="center"');
  converted = converted.replace(/<div className="flex flex-col([^"]*)"/g, '<VStack');
  converted = converted.replace(/<div className="space-y-(\d+)"/g, (match, num) => `<VStack space={${num}}`);
  converted = converted.replace(/<div className="space-x-(\d+)"/g, (match, num) => `<HStack space={${num}}`);
  converted = converted.replace(/<div className="grid([^"]*)"/g, '<VStack');
  converted = converted.replace(/<div>/g, '<Box>');
  converted = converted.replace(/<\/div>/g, '</Box>');

  // p, span → Text
  converted = converted.replace(/<p className="([^"]*)"/g, '<Text');
  converted = converted.replace(/<p>/g, '<Text>');
  converted = converted.replace(/<\/p>/g, '</Text>');
  converted = converted.replace(/<span>/g, '<Text>');
  converted = converted.replace(/<\/span>/g, '</Text>');

  // h1-h6 → Heading
  for (let i = 1; i <= 6; i++) {
    const size = i === 1 ? 'xl' : i === 2 ? 'lg' : 'md';
    converted = converted.replace(new RegExp(`<h${i}>`, 'g'), `<Heading size="${size}">`);
    converted = converted.replace(new RegExp(`</h${i}>`, 'g'), '</Heading>');
  }

  return converted;
}

function convertEventHandlers(content) {
  let converted = content;

  // onClick → onPress
  converted = converted.replace(/onClick=/g, 'onPress=');

  // onChange → onChangeText
  converted = converted.replace(/onChange=\{\(e\)\s*=>\s*set(\w+)\(e\.target\.value\)\}/g,
    'onChangeText={(text) => set$1(text)}');

  return converted;
}

function convertNavigation(content) {
  let converted = content;

  // navigate → router
  converted = converted.replace(/navigate\(['"]([^'"]+)['"]\)/g, "router.push('$1')");
  converted = converted.replace(/navigate\(-1\)/g, 'router.back()');
  converted = converted.replace(/window\.history\.back\(\)/g, 'router.back()');

  return converted;
}

function convertIcons(content) {
  let converted = content;

  Object.entries(ICON_MAPPINGS).forEach(([lucideIcon, ionicon]) => {
    const regex = new RegExp(`<${lucideIcon}\\s+className="[^"]*"\\s*/>`, 'g');
    converted = converted.replace(regex, `<Icon as={Ionicons} name="${ionicon}" size="md" />`);

    const simpleRegex = new RegExp(`<${lucideIcon}\\s*/>`, 'g');
    converted = converted.replace(simpleRegex, `<Icon as={Ionicons} name="${ionicon}" size="md" />`);
  });

  return converted;
}

function cleanupTailwindClasses(content) {
  // Remove className attributes
  return content.replace(/\s*className="[^"]*"/g, '');
}

function addFileHeader(content, inputPath, featureName) {
  const fileName = path.basename(inputPath);
  const screenName = fileName.replace('.tsx', 'Screen.tsx');

  const header = `/**
 * ${screenName}
 *
 * Migrated from: ${inputPath}
 * Feature: ${featureName}
 *
 * TODO:
 * - [ ] Add i18n translations for all hardcoded strings
 * - [ ] Verify all business logic is preserved
 * - [ ] Test on iOS and Android
 * - [ ] Add proper styling with NativeBase props
 * - [ ] Review and optimize performance
 */

`;

  return header + content;
}

// ============================================================================
// MAIN CONVERSION
// ============================================================================

function convertWebToMobile(inputPath, featureName) {
  console.log(`\n🔄 Converting ${inputPath} to React Native...\n`);

  let content = fs.readFileSync(inputPath, 'utf8');

  console.log('1️⃣  Removing web-specific imports...');
  content = convertImports(content);

  console.log('2️⃣  Adding React Native imports...');
  const hasForm = content.includes('Input') || content.includes('Label');
  const mobileImports = addMobileImports(content, hasForm);
  content = content.replace(/^import[\s\S]*?(?=(?:interface|type|const|function|export))/m, mobileImports);

  console.log('3️⃣  Converting UI components...');
  content = convertComponents(content);

  console.log('4️⃣  Converting event handlers...');
  content = convertEventHandlers(content);

  console.log('5️⃣  Converting navigation...');
  content = convertNavigation(content);

  console.log('6️⃣  Converting icons...');
  content = convertIcons(content);

  console.log('7️⃣  Removing Tailwind classes...');
  content = cleanupTailwindClasses(content);

  console.log('8️⃣  Adding file header...');
  content = addFileHeader(content, inputPath, featureName);

  return content;
}

// ============================================================================
// MAIN SCRIPT
// ============================================================================

function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║       Web to React Native Conversion Script               ║');
  console.log('║       Automates 80% of conversion work                    ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  const options = parseArgs();
  validateArgs(options);

  const outputPath = getOutputPath(options.input, options.feature, options.output);

  if (fs.existsSync(outputPath) && !options.force) {
    console.error(`\n❌ Output exists: ${outputPath}`);
    console.log('Use --force to overwrite\n');
    process.exit(1);
  }

  const outputDir = path.dirname(outputPath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const convertedContent = convertWebToMobile(options.input, options.feature);
  fs.writeFileSync(outputPath, convertedContent);

  console.log(`\n✅ Written to: ${outputPath}`);
  console.log('\n📝 Next steps:');
  console.log('  1. Review converted file');
  console.log('  2. Add i18n translations');
  console.log('  3. Add NativeBase styling');
  console.log('  4. Test on simulators');
  console.log('  5. Create route in app/\n');
}

if (require.main === module) {
  main();
}

module.exports = { convertWebToMobile };
