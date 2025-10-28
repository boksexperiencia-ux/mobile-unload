import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
  Switch,
  ActivityIndicator,
} from 'react-native';
import {
  ChevronLeft,
  Edit,
  Save,
  Calendar,
  DollarSign,
  RotateCw,
  Bell,
  Delete,
} from 'lucide-react-native';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  fetchRenewalById,
  updateRenewal,
  deleteRenewal,
  markAsPaid,
} from '../services/renewalService';
import { updateCalendarEvent } from '../services/renewalCalendarService';
import type { Renewal, UpdateRenewalInput } from '../types/renewal';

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

export default function RenewalDetailScreen(): React.ReactElement {
  const navigation = useNavigation();
  const route = useRoute();
  const { renewalId } = route.params as { renewalId: string };

  const [renewal, setRenewal] = useState<Renewal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedRenewal, setEditedRenewal] = useState<UpdateRenewalInput | null>(
    null
  );

  useFocusEffect(
    React.useCallback(() => {
      loadRenewal();
    }, [renewalId])
  );

  const loadRenewal = async () => {
    try {
      setIsLoading(true);
      const result = await fetchRenewalById(renewalId);
      if (result.success && result.data) {
        setRenewal(result.data);
        setEditedRenewal({
          title: result.data.title,
          provider: result.data.provider,
          amount: result.data.amount,
          dueDate: result.data.dueDate,
          autoRenew: result.data.autoRenew,
          recurrence: result.data.recurrence,
          alertDaysBefore: result.data.alertDaysBefore,
          description: result.data.description,
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load renewal');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editedRenewal || !renewal) return;

    try {
      const result = await updateRenewal(renewal.id, editedRenewal);
      if (result.success && result.data) {
        setRenewal(result.data);
        await updateCalendarEvent(result.data.id, result.data);
        setIsEditing(false);
        Alert.alert('Success', 'Renewal updated');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update renewal');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Renewal',
      'Are you sure you want to delete this renewal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          onPress: async () => {
            const result = await deleteRenewal(renewalId);
            if (result.success) {
              navigation.goBack();
            }
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleMarkPaid = async () => {
    const result = await markAsPaid(renewalId);
    if (result.success && result.data) {
      setRenewal(result.data);
      Alert.alert('Success', 'Marked as paid');
    }
  };

  if (isLoading || !renewal) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const daysUntilDue = Math.ceil(
    (new Date(renewal.dueDate).getTime() - new Date().getTime()) /
    (1000 * 60 * 60 * 24)
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#7c3aed', '#ec4899']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{renewal.title}</Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
            <Edit size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Status Badge */}
        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  renewal.status === 'expired'
                    ? colors.danger
                    : renewal.status === 'upcoming'
                      ? colors.warning
                      : colors.success,
              },
            ]}
          >
            <Text style={styles.statusText}>
              {renewal.status.toUpperCase()}
            </Text>
          </View>
          {daysUntilDue > 0 && renewal.status !== 'expired' && (
            <Text style={styles.daysText}>
              Vence en {daysUntilDue} día{daysUntilDue > 1 ? 's' : ''}
            </Text>
          )}
        </View>

        {/* Basic Info */}
        {isEditing ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Información Básica</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Título</Text>
              <TextInput
                style={styles.input}
                value={editedRenewal?.title}
                onChangeText={text =>
                  setEditedRenewal(prev => ({ ...prev, title: text }))
                }
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Proveedor</Text>
              <TextInput
                style={styles.input}
                value={editedRenewal?.provider}
                onChangeText={text =>
                  setEditedRenewal(prev => ({ ...prev, provider: text }))
                }
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Cantidad</Text>
              <TextInput
                style={styles.input}
                value={editedRenewal?.amount?.toString()}
                onChangeText={text =>
                  setEditedRenewal(prev => ({
                    ...prev,
                    amount: parseFloat(text),
                  }))
                }
                keyboardType="decimal-pad"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descripción</Text>
              <TextInput
                style={[styles.input, { minHeight: 80 }]}
                value={editedRenewal?.description}
                onChangeText={text =>
                  setEditedRenewal(prev => ({ ...prev, description: text }))
                }
                multiline
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <View style={styles.saveButton}>
              <TouchableOpacity
                style={styles.saveButtonContent}
                onPress={handleSave}
              >
                <Save size={20} color="white" />
                <Text style={styles.saveButtonText}>Guardar Cambios</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Proveedor</Text>
              <Text style={styles.infoValue}>{renewal.provider}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Descripción</Text>
              <Text style={styles.infoValue}>
                {renewal.description || 'N/A'}
              </Text>
            </View>
          </View>
        )}

        {/* Amount & Date */}
        <View style={styles.section}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <DollarSign size={20} color={colors.primary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Cantidad</Text>
                <Text style={styles.infoValue}>
                  {renewal.currency} {renewal.amount.toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Calendar size={20} color={colors.warning} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Vence</Text>
                <Text style={styles.infoValue}>
                  {new Date(renewal.dueDate).toLocaleDateString('es-ES')}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <RotateCw size={20} color={colors.secondary} />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Recurrencia</Text>
                <Text style={styles.infoValue}>{renewal.recurrence}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alertas</Text>
          <View style={styles.alertsList}>
            {renewal.alertDaysBefore.map(days => (
              <View key={days} style={styles.alertItem}>
                <Bell size={16} color={colors.primary} />
                <Text style={styles.alertText}>
                  {days} día{days > 1 ? 's' : ''} antes
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Auto-Renew */}
        <View style={styles.section}>
          <View style={styles.autoRenewRow}>
            <View>
              <Text style={styles.sectionTitle}>Renovación Automática</Text>
              <Text style={styles.autoRenewDesc}>
                {renewal.autoRenew ? 'Habilitado' : 'Deshabilitado'}
              </Text>
            </View>
            <Switch
              value={renewal.autoRenew}
              onValueChange={value =>
                setEditedRenewal(prev => ({ ...prev, autoRenew: value }))
              }
              trackColor={{ false: colors.card, true: colors.primary }}
            />
          </View>
        </View>

        {/* Actions */}
        {!renewal.isPaid && renewal.status !== 'expired' && (
          <TouchableOpacity
            style={styles.markPaidButton}
            onPress={handleMarkPaid}
          >
            <Text style={styles.markPaidText}>Marcar como Pagado</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Delete size={20} color="white" />
          <Text style={styles.deleteButtonText}>Eliminar Renovación</Text>
        </TouchableOpacity>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 16,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 12,
  },
  daysText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  section: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
  },
  alertsList: {
    gap: 8,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  alertText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  autoRenewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  autoRenewDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  saveButton: {
    marginTop: 16,
  },
  saveButtonContent: {
    flexDirection: 'row',
    backgroundColor: colors.success,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
  },
  markPaidButton: {
    backgroundColor: colors.success,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  markPaidText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButton: {
    backgroundColor: colors.danger,
    flexDirection: 'row',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  deleteButtonText: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 16,
  },
});
