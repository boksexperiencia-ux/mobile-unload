import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ScreenErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAppDispatch } from '@/store/hooks';
import { Ionicons } from '@expo/vector-icons';
import { logger } from '@/utils/logger';
import { importRecipeFromUrl } from '@/features/meals/store/mealsSlice';

export default function ImportRecipeRoute() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [url, setUrl] = useState('');
  const [importing, setImporting] = useState(false);

  const handleCancel = () => {
    router.back();
  };

  const isValidUrl = (urlString: string): boolean => {
    try {
      new URL(urlString);
      return true;
    } catch {
      return false;
    }
  };

  const handleImport = async () => {
    if (!url.trim()) {
      Alert.alert('Error', 'Please enter a recipe URL');
      return;
    }

    if (!isValidUrl(url)) {
      Alert.alert('Error', 'Please enter a valid URL (must start with http:// or https://)');
      return;
    }

    try {
      setImporting(true);
      logger.info('Importing recipe from URL:', { url });

      const result = await dispatch(importRecipeFromUrl(url)).unwrap();

      logger.info('Recipe imported successfully:', { recipeId: result.id });

      Alert.alert(
        'Recipe Imported!',
        `"${result.title}" has been added to your recipes. You can now edit it to add more details.`,
        [
          {
            text: 'View Recipe',
            onPress: () => {
              router.replace({
                pathname: '/recipe-detail' as any,
                params: { recipeId: result.id },
              } as any);
            },
          },
          {
            text: 'Edit Recipe',
            onPress: () => {
              router.replace({
                pathname: '/edit-recipe' as any,
                params: { recipeId: result.id },
              } as any);
            },
          },
          {
            text: 'Back to Recipes',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      logger.error('Error importing recipe:', error);
      Alert.alert(
        'Import Failed',
        'Could not import the recipe from this URL. Please check the URL and try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setImporting(false);
    }
  };

  const handlePasteFromClipboard = async () => {
    // In a real app, you would use Clipboard API here
    Alert.alert('Info', 'Paste functionality would use the device clipboard in production');
  };

  const handleTryExample = (exampleUrl: string) => {
    setUrl(exampleUrl);
  };

  const exampleUrls = [
    { site: 'AllRecipes', url: 'https://www.allrecipes.com/recipe/12345/chicken-rice' },
    { site: 'Food Network', url: 'https://www.foodnetwork.com/recipes/pasta-primavera' },
    { site: 'Tasty', url: 'https://tasty.co/recipe/chicken-fajitas' },
    { site: 'Pinterest', url: 'https://www.pinterest.com/pin/baked-feta-pasta' },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Import Recipe',
          headerShown: true,
          headerLeft: () => (
            <TouchableOpacity onPress={handleCancel} style={{ marginLeft: 16 }}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          ),
        }}
      />
      <ScreenErrorBoundary>
        <SafeAreaView style={styles.container}>
          <ScrollView style={styles.scrollView}>
            <View style={styles.form}>
              {/* Info Banner */}
              <View style={styles.infoBox}>
                <Ionicons name="link" size={24} color="#2196F3" />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoTitle}>Import from URL</Text>
                  <Text style={styles.infoText}>
                    Paste a link to a recipe from popular cooking websites and we'll automatically import it for you!
                  </Text>
                </View>
              </View>

              {/* URL Input */}
              <View style={styles.formGroup}>
                <Text style={styles.label}>Recipe URL *</Text>
                <View style={styles.urlInputContainer}>
                  <Ionicons name="globe-outline" size={20} color="#666" />
                  <TextInput
                    style={styles.urlInput}
                    placeholder="https://www.example.com/recipe..."
                    value={url}
                    onChangeText={setUrl}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="url"
                    returnKeyType="done"
                    onSubmitEditing={handleImport}
                  />
                  {url.length > 0 && (
                    <TouchableOpacity onPress={() => setUrl('')} style={styles.clearButton}>
                      <Ionicons name="close-circle" size={20} color="#999" />
                    </TouchableOpacity>
                  )}
                </View>
                <TouchableOpacity
                  style={styles.pasteButton}
                  onPress={handlePasteFromClipboard}
                >
                  <Ionicons name="clipboard-outline" size={16} color="#2196F3" />
                  <Text style={styles.pasteButtonText}>Paste from Clipboard</Text>
                </TouchableOpacity>
              </View>

              {/* Supported Sites */}
              <View style={styles.supportedBox}>
                <Text style={styles.supportedTitle}>Supported Sites</Text>
                <View style={styles.sitesList}>
                  <View style={styles.siteItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.siteText}>AllRecipes</Text>
                  </View>
                  <View style={styles.siteItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.siteText}>Food Network</Text>
                  </View>
                  <View style={styles.siteItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.siteText}>Tasty</Text>
                  </View>
                  <View style={styles.siteItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.siteText}>Pinterest</Text>
                  </View>
                  <View style={styles.siteItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.siteText}>YouTube</Text>
                  </View>
                  <View style={styles.siteItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.siteText}>And many more!</Text>
                  </View>
                </View>
              </View>

              {/* Example URLs */}
              <View style={styles.examplesBox}>
                <Text style={styles.examplesTitle}>Try an Example</Text>
                <Text style={styles.examplesSubtext}>
                  Click any example below to test the import feature
                </Text>
                {exampleUrls.map((example) => (
                  <TouchableOpacity
                    key={example.site}
                    style={styles.exampleItem}
                    onPress={() => handleTryExample(example.url)}
                  >
                    <Ionicons name="planet-outline" size={18} color="#666" />
                    <View style={styles.exampleTextContainer}>
                      <Text style={styles.exampleSite}>{example.site}</Text>
                      <Text style={styles.exampleUrl} numberOfLines={1}>
                        {example.url}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#999" />
                  </TouchableOpacity>
                ))}
              </View>

              {/* How It Works */}
              <View style={styles.howItWorksBox}>
                <Text style={styles.howItWorksTitle}>How It Works</Text>
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>1</Text>
                  </View>
                  <Text style={styles.stepText}>Copy the URL of your favorite recipe</Text>
                </View>
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>2</Text>
                  </View>
                  <Text style={styles.stepText}>Paste it in the field above</Text>
                </View>
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>3</Text>
                  </View>
                  <Text style={styles.stepText}>We'll automatically extract the recipe details</Text>
                </View>
                <View style={styles.stepItem}>
                  <View style={styles.stepNumber}>
                    <Text style={styles.stepNumberText}>4</Text>
                  </View>
                  <Text style={styles.stepText}>Edit and save to your personal collection</Text>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={importing}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.importButton, importing && styles.importButtonDisabled]}
              onPress={handleImport}
              disabled={importing || !url.trim()}
            >
              {importing ? (
                <>
                  <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.importButtonText}>Importing...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="download-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.importButtonText}>Import Recipe</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </ScreenErrorBoundary>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#e3f2fd',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#90caf9',
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1565c0',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#1976d2',
    lineHeight: 20,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  urlInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingLeft: 12,
  },
  urlInput: {
    flex: 1,
    padding: 12,
    fontSize: 14,
    color: '#333',
  },
  clearButton: {
    padding: 12,
  },
  pasteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#f0f7ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbdefb',
  },
  pasteButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2196F3',
    marginLeft: 6,
  },
  supportedBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  supportedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  sitesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  siteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
  },
  siteText: {
    fontSize: 13,
    color: '#388e3c',
    marginLeft: 6,
  },
  examplesBox: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  examplesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  examplesSubtext: {
    fontSize: 13,
    color: '#666',
    marginBottom: 12,
  },
  exampleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
  },
  exampleTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  exampleSite: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  exampleUrl: {
    fontSize: 12,
    color: '#666',
  },
  howItWorksBox: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  howItWorksTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2196F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  importButton: {
    flex: 2,
    flexDirection: 'row',
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: '#2196F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  importButtonDisabled: {
    backgroundColor: '#64B5F6',
  },
  importButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
