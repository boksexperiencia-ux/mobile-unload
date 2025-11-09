#!/usr/bin/env node

/**
 * Validation script to check i18n translation key consistency
 * Ensures all keys exist in all languages and reports missing/unused keys
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '../src/i18n/locales');
const LANGUAGES = ['en', 'es', 'fr'];

// Get all namespace files from English (reference language)
function getNamespaces() {
  const enDir = path.join(LOCALES_DIR, 'en');
  return fs.readdirSync(enDir)
    .filter(file => file.endsWith('.json'))
    .map(file => file.replace('.json', ''));
}

// Recursively get all keys from a translation object
function getAllKeys(obj, prefix = '') {
  let keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      keys = keys.concat(getAllKeys(value, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

// Load translation file
function loadTranslation(language, namespace) {
  const filePath = path.join(LOCALES_DIR, language, `${namespace}.json`);
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    return null;
  }
}

// Main validation function
function validateTranslations() {
  console.log('🔍 Validating i18n translations...\n');
  
  const namespaces = getNamespaces();
  console.log(`Found ${namespaces.length} namespaces: ${namespaces.join(', ')}\n`);
  
  let totalIssues = 0;
  const report = {
    missingFiles: [],
    missingKeys: [],
    extraKeys: [],
    emptyNamespaces: []
  };
  
  // Check each namespace
  for (const namespace of namespaces) {
    console.log(`Checking namespace: ${namespace}`);
    
    // Load English as reference
    const enTranslation = loadTranslation('en', namespace);
    if (!enTranslation) {
      console.log(`  ❌ Missing English file for ${namespace}`);
      report.missingFiles.push({ language: 'en', namespace });
      totalIssues++;
      continue;
    }
    
    const enKeys = getAllKeys(enTranslation);
    
    // Check if namespace is empty
    if (enKeys.length === 0) {
      console.log(`  ⚠️  Empty namespace (0 keys)`);
      report.emptyNamespaces.push(namespace);
    } else {
      console.log(`  ✓ English: ${enKeys.length} keys`);
    }
    
    // Check other languages
    for (const lang of LANGUAGES) {
      if (lang === 'en') continue;
      
      const translation = loadTranslation(lang, namespace);
      if (!translation) {
        console.log(`  ❌ Missing ${lang} file`);
        report.missingFiles.push({ language: lang, namespace });
        totalIssues++;
        continue;
      }
      
      const langKeys = getAllKeys(translation);
      console.log(`  ✓ ${lang}: ${langKeys.length} keys`);
      
      // Find missing keys
      const missingKeys = enKeys.filter(key => !langKeys.includes(key));
      if (missingKeys.length > 0) {
        console.log(`  ⚠️  ${lang} missing ${missingKeys.length} keys:`);
        missingKeys.forEach(key => {
          console.log(`     - ${key}`);
          report.missingKeys.push({ language: lang, namespace, key });
        });
        totalIssues += missingKeys.length;
      }
      
      // Find extra keys
      const extraKeys = langKeys.filter(key => !enKeys.includes(key));
      if (extraKeys.length > 0) {
        console.log(`  ⚠️  ${lang} has ${extraKeys.length} extra keys:`);
        extraKeys.forEach(key => {
          console.log(`     - ${key}`);
          report.extraKeys.push({ language: lang, namespace, key });
        });
        totalIssues += extraKeys.length;
      }
    }
    
    console.log('');
  }
  
  // Summary
  console.log('═'.repeat(60));
  console.log('VALIDATION SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Total namespaces: ${namespaces.length}`);
  console.log(`Languages: ${LANGUAGES.join(', ')}`);
  console.log(`Empty namespaces: ${report.emptyNamespaces.length}`);
  console.log(`Missing files: ${report.missingFiles.length}`);
  console.log(`Missing keys: ${report.missingKeys.length}`);
  console.log(`Extra keys: ${report.extraKeys.length}`);
  console.log(`Total issues: ${totalIssues}`);
  console.log('═'.repeat(60));
  
  if (report.emptyNamespaces.length > 0) {
    console.log('\n⚠️  Empty namespaces:');
    report.emptyNamespaces.forEach(ns => console.log(`  - ${ns}`));
  }
  
  if (totalIssues === 0) {
    console.log('\n✅ All translations are consistent!');
    return 0;
  } else {
    console.log(`\n❌ Found ${totalIssues} issues that need attention.`);
    return 1;
  }
}

// Run validation
const exitCode = validateTranslations();
process.exit(exitCode);
