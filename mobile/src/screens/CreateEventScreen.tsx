import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { CalendarEvent, EventType } from '../features/calendar/types/calendar';
import { DEFAULT_EVENT_COLORS } from '../features/calendar/types/calendar';
import {
  createEvent,
  updateEvent,
  deleteEvent,
} from '../features/calendar/services/calendarService';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  section: {
    marginVertical: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#1a1a1a',
    marginBottom: 8,
  },
  inputLarge: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTimeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  dateTimeText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  typeSelector: {
    marginVertical: 10,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  typeButton: {
    width: '48%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
    alignItems: 'center',
    gap: 4,
  },
  typeButtonActive: {
    backgroundColor: '#ede9fe',
    borderColor: '#7c3aed',
  },
  typeIcon: {
    fontSize: 20,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  typeLabelActive: {
    color: '#7c3aed',
  },
  recurrenceOptions: {
    marginVertical: 10,
  },
  recurrenceButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  recurrenceButtonActive: {
    backgroundColor: '#ede9fe',
    borderColor: '#7c3aed',
  },
  recurrenceButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  recurrenceButtonTextActive: {
    color: '#7c3aed',
  },
  notificationSection: {
    marginVertical: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  notificationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  notificationLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  switchContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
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
  },
  primaryButton: {
    backgroundColor: '#7c3aed',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
  },
  dangerButton: {
    backgroundColor: '#ef4444',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButtonText: {
    color: '#333',
  },
  pickerContainer: {
    marginVertical: 10,
  },
  pickerItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#333',
  },
  selectedOption: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
});

interface CreateEventScreenProps {
  visible: boolean;
  event?: CalendarEvent | null;
  onClose: () => void;
  onEventCreated?: (event: CalendarEvent) => void;
  onEventUpdated?: (event: CalendarEvent) => void;
  onEventDeleted?: (eventId: string) => void;
}

const EVENT_TYPES: EventType[] = [
  'medical',
  'medication',
  'activity',
  'school',
  'birthday',
  'appointment',
  'family',
  'work',
  'other',
];

const EVENT_TYPE_ICONS: Record<EventType, string> = {
  event: '📅',
  task: '✓',
  reminder: '⏰',
  birthday: '🎂',
  appointment: '📋',
  meeting: '👥',
  medical: '⚕️',
  medication: '💊',
  activity: '⚽',
  school: '🎓',
  family: '👨‍👩‍👧‍👦',
  work: '💼',
  other: '📌',
};

const RECURRENCE_OPTIONS = [
  { label: 'Una sola vez', value: 'once' },
  { label: 'Diariamente', value: 'daily' },
  { label: 'Semanalmente', value: 'weekly' },
  { label: 'Mensualmente', value: 'monthly' },
  { label: 'Anualmente', value: 'yearly' },
];

const NOTIFICATION_TIMES = [
  { label: '5 minutos', value: 5 },
  { label: '15 minutos', value: 15 },
  { label: '30 minutos', value: 30 },
  { label: '1 hora', value: 60 },
  { label: '1 día', value: 1440 },
];

export function CreateEventScreen({
  visible,
  event,
  onClose,
  onEventCreated,
  onEventUpdated,
  onEventDeleted,
}: CreateEventScreenProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState<EventType>('other');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 60 * 60 * 1000));
  const [location, setLocation] = useState('');
  const [recurrence, setRecurrence] = useState('once');
  const [notifications, setNotifications] = useState<number[]>([15]);
  const [allDay, setAllDay] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showRecurrencePicker, setShowRecurrencePicker] = useState(false);

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description || '');
      setEventType(event.type || 'other');
      setStartDate(new Date(event.startDateTime || event.startDate));
      setEndDate(new Date(event.endDateTime || event.endDate));
      setLocation(event.location || '');
      setRecurrence(event.recurrence?.frequency || 'once');
      setNotifications(event.notifications || []);
      setAllDay(event.allDay || event.isAllDay || false);
    } else {
      resetForm();
    }
  }, [event, visible]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setEventType('other');
    setStartDate(new Date());
    setEndDate(new Date(Date.now() + 60 * 60 * 1000));
    setLocation('');
    setRecurrence('once');
    setNotifications([15]);
    setAllDay(false);
  };

  const handleStartDateChange = (selectedDate?: Date) => {
    setShowStartDatePicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
      // Adjust end date if it's before start date
      if (selectedDate > endDate) {
        setEndDate(new Date(selectedDate.getTime() + 60 * 60 * 1000));
      }
    }
  };

  const handleEndDateChange = (selectedDate?: Date) => {
    setShowEndDatePicker(false);
    if (selectedDate && selectedDate > startDate) {
      setEndDate(selectedDate);
    }
  };

  const toggleNotification = (time: number) => {
    if (notifications.includes(time)) {
      setNotifications(notifications.filter(t => t !== time));
    } else {
      setNotifications([...notifications, time].sort((a, b) => a - b));
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'El título del evento es requerido');
      return;
    }

    try {
      setIsSaving(true);

      const eventData = {
        title,
        description,
        type: eventType,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        startDateTime: startDate.toISOString(),
        endDateTime: endDate.toISOString(),
        allDay,
        isAllDay: allDay,
        location,
        category: eventType,
        familyId: 'household_1',
        createdBy: 'user_1',
        attendees: [],
        reminders: [],
        isRecurring: recurrence !== 'once',
        recurrence: recurrence !== 'once' ? {
          frequency: recurrence as 'daily' | 'weekly' | 'monthly' | 'yearly',
          interval: 1
        } : undefined,
        recurrenceRule: recurrence !== 'once' ? {
          frequency: recurrence as 'daily' | 'weekly' | 'monthly' | 'yearly',
          interval: 1
        } : undefined,
        notifications,
      };

      if (event) {
        const result = await updateEvent(event.id, eventData);
        if (result.success && result.data) {
          onEventUpdated?.(result.data as any);
          Alert.alert('Éxito', 'Evento actualizado');
        }
      } else {
        const result = await createEvent(eventData, 'household_1', 'user_1');
        if (result.success && result.data) {
          onEventCreated?.(result.data as any);
          Alert.alert('Éxito', 'Evento creado');
        }
      }

      onClose();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el evento');
      console.error('Error saving event:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!event) return;

    Alert.alert(
      'Eliminar evento',
      '¿Estás seguro de que quieres eliminar este evento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteEvent(event.id);
              if (result.success) {
                onEventDeleted?.(event.id);
                Alert.alert('Éxito', 'Evento eliminado');
                onClose();
              }
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el evento');
            }
          },
        },
      ]
    );
  };

  if (!visible) return null;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {event ? 'Editar evento' : 'Nuevo evento'}
        </Text>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Ionicons name="close" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>
        {/* Title */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Título *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nombre del evento"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#999"
          />
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Descripción</Text>
          <TextInput
            style={[styles.input, styles.inputLarge]}
            placeholder="Detalles del evento"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholderTextColor="#999"
          />
        </View>

        {/* Type */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Tipo de evento</Text>
          <View style={styles.typeGrid}>
            {EVENT_TYPES.map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.typeButton,
                  eventType === type && styles.typeButtonActive,
                ]}
                onPress={() => setEventType(type)}
              >
                <Text style={styles.typeIcon}>
                  {EVENT_TYPE_ICONS[type]}
                </Text>
                <Text
                  style={[
                    styles.typeLabel,
                    eventType === type && styles.typeLabelActive,
                  ]}
                >
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* All Day Toggle */}
        <View style={styles.section}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Text style={styles.sectionLabel}>Todo el día</Text>
            <Switch
              value={allDay}
              onValueChange={setAllDay}
              trackColor={{ false: '#ddd', true: '#7c3aed' }}
              thumbColor={allDay ? '#fff' : '#f0f0f0'}
            />
          </View>
        </View>

        {/* Date & Time */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Fecha y hora</Text>
          <TouchableOpacity
            style={styles.dateTimeInput}
            onPress={() => setShowStartDatePicker(true)}
          >
            <Text style={styles.dateTimeText}>
              Inicio: {startDate.toLocaleDateString('es-ES')}
              {!allDay &&
                ` ${startDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`}
            </Text>
          </TouchableOpacity>

          {showStartDatePicker && (
            <DateTimePicker
              value={startDate}
              mode={allDay ? 'date' : 'datetime'}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) =>
                handleStartDateChange(selectedDate)
              }
            />
          )}

          <TouchableOpacity
            style={[styles.dateTimeInput, { marginTop: 8 }]}
            onPress={() => setShowEndDatePicker(true)}
          >
            <Text style={styles.dateTimeText}>
              Fin: {endDate.toLocaleDateString('es-ES')}
              {!allDay &&
                ` ${endDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`}
            </Text>
          </TouchableOpacity>

          {showEndDatePicker && (
            <DateTimePicker
              value={endDate}
              mode={allDay ? 'date' : 'datetime'}
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={(event, selectedDate) =>
                handleEndDateChange(selectedDate)
              }
            />
          )}
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Ubicación</Text>
          <TextInput
            style={styles.input}
            placeholder="Dirección o enlace de videoconferencia"
            value={location}
            onChangeText={setLocation}
            placeholderTextColor="#999"
          />
        </View>

        {/* Recurrence */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Recurrencia</Text>
          <TouchableOpacity
            style={[
              styles.recurrenceButton,
              showRecurrencePicker && styles.recurrenceButtonActive,
            ]}
            onPress={() => setShowRecurrencePicker(!showRecurrencePicker)}
          >
            <Text
              style={[
                styles.recurrenceButtonText,
                showRecurrencePicker && styles.recurrenceButtonTextActive,
              ]}
            >
              {RECURRENCE_OPTIONS.find(o => o.value === recurrence)?.label ||
                'Una sola vez'}
            </Text>
            <Ionicons
              name={showRecurrencePicker ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#7c3aed"
            />
          </TouchableOpacity>

          {showRecurrencePicker && (
            <View style={styles.pickerContainer}>
              {RECURRENCE_OPTIONS.map(option => (
                <TouchableOpacity
                  key={option.value}
                  style={styles.pickerItem}
                  onPress={() => {
                    setRecurrence(option.value);
                    setShowRecurrencePicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Notifications */}
        <View style={styles.notificationSection}>
          <Text style={styles.sectionLabel}>Recordatorios</Text>
          {NOTIFICATION_TIMES.map(time => (
            <View key={time.value} style={styles.notificationItem}>
              <Text style={styles.notificationLabel}>{time.label}</Text>
              <Switch
                value={notifications.includes(time.value)}
                onValueChange={() => toggleNotification(time.value)}
                trackColor={{ false: '#ddd', true: '#7c3aed' }}
                thumbColor={
                  notifications.includes(time.value) ? '#fff' : '#f0f0f0'
                }
              />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        {event && (
          <TouchableOpacity
            style={[styles.button, styles.dangerButton]}
            onPress={handleDelete}
          >
            <Text style={styles.buttonText}>Eliminar</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={onClose}
          disabled={isSaving}
        >
          <Text style={styles.secondaryButtonText}>Cancelar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text style={styles.buttonText}>
            {isSaving ? 'Guardando...' : 'Guardar'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

export default CreateEventScreen;
