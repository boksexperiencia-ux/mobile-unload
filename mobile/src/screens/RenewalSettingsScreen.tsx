import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  ChevronLeft,
  Upload,
  Wifi,
  WifiOff,
  HardDrive,
  Trash2,
  FileJson,
  FileSpreadsheet,
  Settings,
  CheckCircle,
  RotateCw,
} from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@/utils/navigation';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { fetchRenewals } from '../services/renewalService';
import {
  enableStandaloneMode,
  disableStandaloneMode,
  isStandaloneModeEnabled,
  saveRenewalsLocally,
  exportRenewalsAsJSON,
  exportRenewalsAsCSV,
  importRenewalsFromJSON,
  importRenewalsFromCSV,
  getStorageStats,
  clearLocalRenewalsCache,
} from '../services/renewalStandaloneModeService';
import type { Renewal } from '../types/renewal';

const colors = {
  background: '#0f172a',
  card: '#1e293b',
  primary: '#7c3aed',
  secondary: '#ec4899',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  text: '#ffffff',
  textSecondary: '#94a3b8',
};

export default function RenewalSettingsScreen(): React.ReactElement {
  const navigation = useNavigation();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [storageStats, setStorageStats] = useState<any>(null);
  const [renewals, setRenewals] = useState<Renewal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [_showExportModal, _setShowExportModal] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);

      const enabledResult = await isStandaloneModeEnabled();
      if (enabledResult.success && enabledResult.data !== undefined) {
        setIsEnabled(enabledResult.data);
      }

      setIsOnline(true); // In real app, check navigator.onLine

      const statsResult = await getStorageStats();
      if (statsResult.success && statsResult.data) {
        setStorageStats(statsResult.data);
      }

      const result = await fetchRenewals();
      if (result.success && result.data) {
        setRenewals(result.data);
      }
    } catch {
      console.error('Error loading data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleStandaloneMode = async () => {
    if (isEnabled) {
      await disableStandaloneMode();
      setIsEnabled(false);
      Alert.alert(
        'Modo Independiente Deshabilitado',
        'Las renovaciones se sincronizarán normalmente con la nube'
      );
    } else {
      await enableStandaloneMode(true);
      setIsEnabled(true);
      await saveRenewalsLocally(renewals);
      setStorageStats(getStorageStats());
      Alert.alert(
        'Modo Independiente Habilitado',
        'Las renovaciones funcionarán sin conexión'
      );
    }
  };

  const handleExportJSON = async () => {
    try {
      // Use new Paths API for Expo SDK 54+
      const result = await exportRenewalsAsJSON();
      if (!result.success || !result.data) {
        Alert.alert('Error', result.error || 'Failed to export renewals');
        return;
      }
      const fileName = `renovations_${new Date().toISOString().split('T')[0]}.json`;
      const file = new FileSystem.File(FileSystem.Paths.document, fileName);

      file.write(result.data);
      Alert.alert('Éxito', `Renovaciones exportadas como ${fileName}`);
    } catch {
      Alert.alert('Error', 'Failed to export renewals');
    }
  };

  const handleExportCSV = async () => {
    try {
      // Use new Paths API for Expo SDK 54+
      const result = await exportRenewalsAsCSV();
      if (!result.success || !result.data) {
        Alert.alert('Error', result.error || 'Failed to export renewals');
        return;
      }
      const fileName = `renovations_${new Date().toISOString().split('T')[0]}.csv`;
      const file = new FileSystem.File(FileSystem.Paths.document, fileName);

      file.write(result.data);
      Alert.alert('Éxito', `Renovaciones exportadas como ${fileName}`);
    } catch {
      Alert.alert('Error', 'Failed to export renewals');
    }
  };

  const handleImportJSON = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
      });

      if (!result.canceled && result.assets[0]) {
        const content = await FileSystem.readAsStringAsync(
          result.assets[0].uri
        );
        const importResult = await importRenewalsFromJSON(content);

        if (importResult.success && importResult.data) {
          const renewalsArray = Array(importResult.data).fill(null);
          await saveRenewalsLocally(renewalsArray);
          setRenewals(renewalsArray as any);
          Alert.alert(
            'Éxito',
            `${importResult.data} renovaciones importadas`
          );
        } else {
          Alert.alert('Error', importResult.error || 'Failed to import');
        }
      }
    } catch {
      Alert.alert('Error', 'Failed to import renewals');
    }
  };

  const handleImportCSV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
      });

      if (!result.canceled && result.assets[0]) {
        const content = await FileSystem.readAsStringAsync(
          result.assets[0].uri
        );
        const importResult = await importRenewalsFromCSV(content);

        if (importResult.success && importResult.data) {
          const renewalsArray = Array(importResult.data).fill(null);
          await saveRenewalsLocally(renewalsArray);
          setRenewals(renewalsArray as any);
          Alert.alert(
            'Éxito',
            `${importResult.data} renovaciones importadas`
          );
        } else {
          Alert.alert('Error', importResult.error || 'Failed to import');
        }
      }
    } catch {
      Alert.alert('Error', 'Failed to import renewals');
    }
  };

  const handleClearCache = () => {
    Alert.alert(
      'Limpiar caché',
      '¿Estás seguro? Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          onPress: async () => {
            await clearLocalRenewalsCache();
            const statsResult = await getStorageStats();
            if (statsResult.success && statsResult.data) {
              setStorageStats(statsResult.data);
            }
            Alert.alert('Éxito', 'Caché local limpiado');
          },
          style: 'destructive',
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#7c3aed', '#ec4899']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Configuración</Text>
            <Text style={styles.headerSubtitle}>
              Privacidad y almacenamiento
            </Text>
          </View>
          <Settings size={24} color="white" />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Connection Status */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.headerIconContainer}>
              {isOnline ? (
                <Wifi size={20} color={colors.success} />
              ) : (
                <WifiOff size={20} color={colors.danger} />
              )}
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.sectionTitle}>Estado de Conexión</Text>
              <Text style={styles.sectionSubtitle}>
                {isOnline ? 'Conectado a Internet' : 'Sin conexión'}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: isOnline ? colors.success : colors.danger },
              ]}
            >
              <Text style={styles.statusText}>
                {isOnline ? 'En línea' : 'Fuera'}
              </Text>
            </View>
          </View>
        </View>

        {/* Standalone Mode */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.headerIconContainer}>
              <RotateCw size={20} color={colors.primary} />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.sectionTitle}>Modo Independiente</Text>
              <Text style={styles.sectionSubtitle}>
                Accede sin conexión a Internet
              </Text>
            </View>
            <Switch
              value={isEnabled}
              onValueChange={handleToggleStandaloneMode}
              trackColor={{ false: colors.card, true: colors.primary }}
            />
          </View>

          {isEnabled && (
            <View style={styles.enabledNote}>
              <CheckCircle size={16} color={colors.success} />
              <Text style={styles.enabledText}>
                El modo independiente está activo. Los cambios se sincronizarán
                automáticamente.
              </Text>
            </View>
          )}
        </View>

        {/* Storage Information */}
        {storageStats && (
          <View style={styles.section}>
            <View style={styles.storageHeader}>
              <HardDrive size={20} color={colors.secondary} />
              <Text style={styles.sectionTitle}>Almacenamiento Local</Text>
            </View>

            <View style={styles.storageInfo}>
              <View style={styles.storageRow}>
                <Text style={styles.storageLabel}>Usado</Text>
                <Text style={styles.storageValue}>
                  {(storageStats.used / 1024 / 1024).toFixed(2)} MB
                </Text>
              </View>

              <View style={styles.storageBar}>
                <View
                  style={[
                    styles.storageBarFill,
                    {
                      width: `${Math.min(storageStats.percentUsed, 100)}%`,
                      backgroundColor:
                        storageStats.percentUsed > 80
                          ? colors.danger
                          : colors.success,
                    },
                  ]}
                />
              </View>

              <View style={styles.storageRow}>
                <Text style={styles.storageLabel}>
                  {storageStats.percentUsed.toFixed(0)}% de{' '}
                  {(storageStats.quota / 1024 / 1024).toFixed(2)} MB
                </Text>
                <Text style={styles.storageValue}>
                  {(storageStats.available / 1024 / 1024).toFixed(2)} MB
                  disponible
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Import/Export */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Importar/Exportar</Text>

          <View style={styles.buttonGrid}>
            <TouchableOpacity
              style={styles.gridButton}
              onPress={handleExportJSON}
            >
              <FileJson size={24} color={colors.primary} />
              <Text style={styles.gridButtonText}>Exportar JSON</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridButton}
              onPress={handleExportCSV}
            >
              <FileSpreadsheet size={24} color={colors.primary} />
              <Text style={styles.gridButtonText}>Exportar CSV</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridButton}
              onPress={handleImportJSON}
            >
              <Upload size={24} color={colors.secondary} />
              <Text style={styles.gridButtonText}>Importar JSON</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.gridButton}
              onPress={handleImportCSV}
            >
              <Upload size={24} color={colors.secondary} />
              <Text style={styles.gridButtonText}>Importar CSV</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.exportNote}>
            Exporta tus renovaciones para hacer copia de seguridad o usarlas en
            otras aplicaciones. Importa archivos para restaurar o combinar
            datos.
          </Text>
        </View>

        {/* Clear Cache */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestión de Caché</Text>
          <Text style={styles.cacheDescription}>
            Limpia el caché local para liberar almacenamiento. No afectará tus
            datos en la nube.
          </Text>

          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearCache}
          >
            <Trash2 size={20} color={colors.text} />
            <Text style={styles.clearButtonText}>Limpiar Caché Local</Text>
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={[styles.section, styles.aboutSection]}>
          <Text style={styles.aboutTitle}>Acerca de</Text>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Total de renovaciones</Text>
            <Text style={styles.aboutValue}>{renewals.length}</Text>
          </View>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Última sincronización</Text>
            <Text style={styles.aboutValue}>Ahora</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '600',
  },
  enabledNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  enabledText: {
    fontSize: 12,
    color: colors.success,
    flex: 1,
  },
  storageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  storageInfo: {
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
  },
  storageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  storageLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  storageValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  storageBar: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
    marginVertical: 8,
  },
  storageBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  buttonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  gridButton: {
    width: '48%',
    aspectRatio: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  gridButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  exportNote: {
    fontSize: 11,
    color: colors.textSecondary,
    lineHeight: 16,
    marginTop: 8,
  },
  cacheDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 12,
    lineHeight: 16,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.danger,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  clearButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
  aboutSection: {
    marginBottom: 24,
  },
  aboutTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  aboutLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  aboutValue: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
});
