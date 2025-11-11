import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n/hooks';
import { useAppDispatch } from '@/store';
import { forceReinitialize } from '@/features/dashboard/store/appGridSlice';
import { AppGridSimple } from '@/features/dashboard/components/AppGrid/AppGridSimple';

export default function DashboardSimple() {
  const { t } = useI18n();
  const dispatch = useAppDispatch();

  // Handle app launch
  const handleAppLaunch = useCallback((appId: string) => {
    console.log(`Launching app: ${appId}`);
    // Navigation is handled by AppGridSimple component
  }, []);

  // Handle edit mode change
  const handleEditModeChange = useCallback((isEditMode: boolean) => {
    console.log(`Edit mode: ${isEditMode ? 'enabled' : 'disabled'}`);
  }, []);

  // Debug: Force reinitialize app grid
  const handleReinitialize = useCallback(() => {
    console.log('🔄 [Dashboard] Force reinitializing app grid...');
    dispatch(forceReinitialize());
  }, [dispatch]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('navigation:screens.home', 'Home')}</Text>
        <Text style={styles.subtitle}>
          {t('dashboard:subtitle', "Your family's adventure awaits!")}
        </Text>
        {__DEV__ && (
          <View style={styles.debugButton}>
            <Button
              title="🔄 Reset App Grid"
              onPress={handleReinitialize}
              color="#ff6b6b"
            />
          </View>
        )}
      </View>

      <AppGridSimple
        testID="dashboard-app-grid-simple"
        onAppLaunch={handleAppLaunch}
        onEditModeChange={handleEditModeChange}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  debugButton: {
    marginTop: 12,
    width: '100%',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  cardText: {
    fontSize: 16,
    color: '#6b7280',
    lineHeight: 24,
  },
});
