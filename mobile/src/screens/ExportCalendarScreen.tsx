import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { CalendarEvent } from '../features/calendar/types/calendar';
import {
  exportCalendarMobile,
  type ExportFormat,
} from '../features/calendar/services/mobileCalendarExportService';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 12,
  },
  formatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  formatCard: {
    width: '48%',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
    borderWidth: 2,
    borderColor: '#e0e0e0',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  formatCardActive: {
    backgroundColor: '#ede9fe',
    borderColor: '#7c3aed',
  },
  formatIcon: {
    fontSize: 28,
  },
  formatTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  formatTitleActive: {
    color: '#7c3aed',
  },
  formatDescription: {
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    marginTop: 4,
  },
  dateSection: {
    marginVertical: 12,
  },
  dateButton: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 10,
  },
  dateButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  infoCard: {
    backgroundColor: '#ede9fe',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#7c3aed',
    padding: 12,
    marginVertical: 12,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7c3aed',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 19,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingVertical: 12,
    gap: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  primaryButton: {
    backgroundColor: '#7c3aed',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButtonText: {
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
  },
});

interface ExportCalendarScreenProps {
  visible: boolean;
  events: CalendarEvent[];
  currentDate: Date;
  onClose: () => void;
}

const EXPORT_FORMATS = [
  {
    id: 'pdf' as ExportFormat,
    title: 'PDF',
    icon: '📄',
    description: 'Documento imprimible',
  },
  {
    id: 'icalendar' as ExportFormat,
    title: 'iCalendar',
    icon: '📅',
    description: 'Google Calendar, Outlook',
  },
  {
    id: 'csv' as ExportFormat,
    title: 'Excel/CSV',
    icon: '📊',
    description: 'Hojas de cálculo',
  },
  {
    id: 'whatsapp' as ExportFormat,
    title: 'WhatsApp',
    icon: '💬',
    description: 'Compartir por WhatsApp',
  },
  {
    id: 'files' as ExportFormat,
    title: 'Guardar',
    icon: '💾',
    description: 'Guardar en archivos',
  },
  {
    id: 'share' as ExportFormat,
    title: 'Compartir',
    icon: '📤',
    description: 'Email, Messages, etc.',
  },
];

export function ExportCalendarScreen({
  visible,
  events,
  currentDate,
  onClose,
}: ExportCalendarScreenProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');
  const [startDate, setStartDate] = useState(
    new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  );
  const [endDate, setEndDate] = useState(
    new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  );
  const [isExporting, setIsExporting] = useState(false);

  const filteredEventCount = events.filter(event => {
    const eventDate = new Date(event.startDateTime);
    return eventDate >= startDate && eventDate <= endDate;
  }).length;

  const handleExport = async () => {
    try {
      setIsExporting(true);

      await exportCalendarMobile({
        events,
        format: selectedFormat,
        startDate,
        endDate,
      });

      Alert.alert('Éxito', 'Calendario exportado correctamente');
      onClose();
    } catch (error) {
      console.error('Export error:', error);
      Alert.alert('Error', 'No se pudo exportar el calendario');
    } finally {
      setIsExporting(false);
    }
  };

  if (!visible) return null;

  if (isExporting) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Exportando...</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7c3aed" />
          <Text style={styles.loadingText}>Preparando tu calendario</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Exportar</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {/* Format Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Formato de exportación</Text>
          <View style={styles.formatGrid}>
            {EXPORT_FORMATS.map(format => (
              <TouchableOpacity
                key={format.id}
                style={[
                  styles.formatCard,
                  selectedFormat === format.id && styles.formatCardActive,
                ]}
                onPress={() => setSelectedFormat(format.id)}
              >
                <Text style={styles.formatIcon}>{format.icon}</Text>
                <Text
                  style={[
                    styles.formatTitle,
                    selectedFormat === format.id && styles.formatTitleActive,
                  ]}
                >
                  {format.title}
                </Text>
                <Text style={styles.formatDescription}>
                  {format.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Range */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rango de fechas</Text>
          <TouchableOpacity style={styles.dateButton} disabled>
            <Text style={styles.dateButtonText}>
              📅 Desde: {startDate.toLocaleDateString('es-ES')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dateButton} disabled>
            <Text style={styles.dateButtonText}>
              📅 Hasta: {endDate.toLocaleDateString('es-ES')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>📊 Resumen</Text>
          <Text style={styles.infoText}>
            {`Total de eventos a incluir: ${filteredEventCount}\n`}
            {`Período: ${startDate.toLocaleDateString('es-ES')} - ${endDate.toLocaleDateString('es-ES')}\n`}
            {`Formato: ${EXPORT_FORMATS.find(f => f.id === selectedFormat)?.title}`}
          </Text>
        </View>

        {/* Format Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>ℹ️ Información</Text>
          <Text style={styles.infoText}>
            {selectedFormat === 'pdf' &&
              'Se abrirá una vista previa para guardar como PDF o imprimir.'}
            {selectedFormat === 'icalendar' &&
              'Compatible con Google Calendar, Outlook, Apple Calendar y otros.'}
            {selectedFormat === 'csv' &&
              'Archivo compatible con Excel, Google Sheets y otras aplicaciones.'}
            {selectedFormat === 'whatsapp' &&
              'Comparte un resumen formateado directamente en WhatsApp. Requiere WhatsApp instalado.'}
            {selectedFormat === 'files' &&
              'Guarda el archivo en la aplicación Archivos del dispositivo.'}
            {selectedFormat === 'share' &&
              'Comparte el calendario por Email, Messages, Telegram y más.'}
          </Text>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onClose}
          disabled={isExporting}
        >
          <Ionicons name="close" size={18} color="#333" />
          <Text style={styles.secondaryButtonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={handleExport}
          disabled={isExporting}
        >
          <MaterialCommunityIcons name="download" size={18} color="#fff" />
          <Text style={styles.buttonText}>Exportar</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default ExportCalendarScreen;
