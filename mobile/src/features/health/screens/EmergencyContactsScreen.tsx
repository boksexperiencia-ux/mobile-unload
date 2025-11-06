import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../../store';
import {
  fetchEmergencyContacts,
  deleteEmergencyContact,
} from '../store/healthSlice';
import { EmergencyContact } from '../types/health';
import { useI18n } from '@/i18n/hooks';

interface EmergencyContactsScreenProps {
  familyId: string;
  onNavigate: (screen: string, params?: any) => void;
}

interface ContactItemProps {
  contact: EmergencyContact;
  onPress: () => void;
  onCall: () => void;
  onDelete: () => void;
}

const ContactItem: React.FC<ContactItemProps> = ({
  contact,
  onPress,
  onCall,
  onDelete,
}) => {
  const { t } = useI18n();

  const handleDelete = () => {
    Alert.alert(
      t('health:emergencyContacts.deleteContact'),
      t('health:emergencyContacts.deleteConfirm', { name: contact.name }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity
      style={[styles.contactItem, contact.isPrimary && styles.primaryContact]}
      onPress={onPress}
    >
      <View style={styles.contactHeader}>
        <View style={styles.contactInfo}>
          <View style={styles.nameContainer}>
            <Text style={styles.contactName}>{contact.name}</Text>
            {contact.isPrimary && (
              <View style={styles.primaryBadge}>
                <Text style={styles.primaryBadgeText}>{t('health:emergencyContacts.primary')}</Text>
              </View>
            )}
          </View>
          <Text style={styles.contactRelationship}>{contact.relationship}</Text>
          <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
          {contact.email && (
            <Text style={styles.contactEmail}>{contact.email}</Text>
          )}
        </View>
        
        <View style={styles.contactActions}>
          <TouchableOpacity
            style={[styles.callButton, contact.isPrimary && styles.primaryCallButton]}
            onPress={onCall}
          >
            <Ionicons
              name="call"
              size={20}
              color={contact.isPrimary ? '#fff' : '#4CAF50'}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      {contact.address && (
        <View style={styles.addressContainer}>
          <Ionicons name="location" size={14} color="#666" />
          <Text style={styles.addressText}>{contact.address}</Text>
        </View>
      )}

      {contact.medicalInfo && (
        <View style={styles.medicalInfoContainer}>
          <Ionicons name="medical" size={14} color="#F44336" />
          <Text style={styles.medicalInfoText} numberOfLines={2}>
            {contact.medicalInfo}
          </Text>
        </View>
      )}

      {contact.notes && (
        <View style={styles.notesContainer}>
          <Ionicons name="document-text" size={14} color="#666" />
          <Text style={styles.notesText} numberOfLines={2}>
            {contact.notes}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export const EmergencyContactsScreen: React.FC<EmergencyContactsScreenProps> = ({
  familyId,
  onNavigate,
}) => {
  const { t } = useI18n();
  const dispatch = useDispatch<AppDispatch>();
  const [refreshing, setRefreshing] = useState(false);

  const { emergencyContacts, loading } = useSelector((state: RootState) => state.health);

  // Sort contacts with primary contacts first
  const sortedContacts = [...emergencyContacts].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return a.name.localeCompare(b.name);
  });

  useEffect(() => {
    loadEmergencyContacts();
  }, [familyId]);

  const loadEmergencyContacts = async () => {
    try {
      await dispatch(fetchEmergencyContacts(familyId));
    } catch (error) {
      console.error('Error loading emergency contacts:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadEmergencyContacts();
    setRefreshing(false);
  };

  const handleCall = (contact: EmergencyContact) => {
    Alert.alert(
      t('health:emergencyContacts.callContact'),
      t('health:emergencyContacts.callConfirm', { name: contact.name, phone: contact.phoneNumber }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        {
          text: t('health:emergencyContacts.call'),
          onPress: () => Linking.openURL(`tel:${contact.phoneNumber}`),
        },
      ]
    );
  };

  const handleDeleteContact = async (contactId: string) => {
    try {
      await dispatch(deleteEmergencyContact(contactId));
    } catch (error) {
      console.error('Error deleting emergency contact:', error);
      Alert.alert(t('health:errors.error'), t('health:errors.deleteContactFailed'));
    }
  };

  const handleContactPress = (contact: EmergencyContact) => {
    onNavigate('EmergencyContactDetail', { contactId: contact.id });
  };

  const handleEmergencyCall = () => {
    Alert.alert(
      t('health:emergencyContacts.emergencyServices'),
      t('health:emergencyContacts.call911Confirm'),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        {
          text: t('health:emergencyContacts.call911'),
          style: 'destructive',
          onPress: () => Linking.openURL('tel:911'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Emergency Services Button */}
      <View style={styles.emergencySection}>
        <TouchableOpacity
          style={styles.emergencyButton}
          onPress={handleEmergencyCall}
        >
          <Ionicons name="warning" size={24} color="#fff" />
          <Text style={styles.emergencyButtonText}>{t('health:emergencyContacts.call911')}</Text>
        </TouchableOpacity>
      </View>

      {/* Contacts List */}
      <FlatList
        data={sortedContacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ContactItem
            contact={item}
            onPress={() => handleContactPress(item)}
            onCall={() => handleCall(item)}
            onDelete={() => handleDeleteContact(item.id)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="call" size={64} color="#E0E0E0" />
            <Text style={styles.emptyText}>{t('health:emergencyContacts.noContacts')}</Text>
            <Text style={styles.emptySubtext}>
              {t('health:emergencyContacts.noContactsDescription')}
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => onNavigate('AddEmergencyContact')}
            >
              <Text style={styles.addButtonText}>{t('health:emergencyContacts.addContact')}</Text>
            </TouchableOpacity>
          </View>
        }
        ListHeaderComponent={
          sortedContacts.length > 0 ? (
            <View style={styles.headerContainer}>
              <Text style={styles.headerText}>
                {t('health:emergencyContacts.instructionsText')}
              </Text>
            </View>
          ) : null
        }
      />

      {/* Floating Action Button */}
      {sortedContacts.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => onNavigate('AddEmergencyContact')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  emergencySection: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F44336',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  headerContainer: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    marginBottom: 16,
    borderRadius: 8,
  },
  headerText: {
    fontSize: 14,
    color: '#1976d2',
    textAlign: 'center',
  },
  listContainer: {
    padding: 16,
  },
  contactItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  primaryContact: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  contactInfo: {
    flex: 1,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  primaryBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  primaryBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  contactRelationship: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  contactPhone: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '500',
    marginBottom: 2,
  },
  contactEmail: {
    fontSize: 14,
    color: '#666',
  },
  contactActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryCallButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    padding: 4,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  medicalInfoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    backgroundColor: '#ffebee',
    padding: 8,
    borderRadius: 6,
  },
  medicalInfoText: {
    fontSize: 14,
    color: '#c62828',
    marginLeft: 8,
    flex: 1,
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8f9fa',
    padding: 8,
    borderRadius: 6,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    marginTop: 24,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
export default EmergencyContactsScreen;
