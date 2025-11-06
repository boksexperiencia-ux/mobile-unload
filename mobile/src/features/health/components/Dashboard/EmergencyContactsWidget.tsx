import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { useI18n } from '@/i18n/hooks';
import { RootState, AppDispatch } from '../../../../store';
import { fetchEmergencyContacts } from '../../store/healthSlice';
import { EmergencyContact } from '../../types/health';

interface EmergencyContactsWidgetProps {
  familyId: string;
  onViewAll: () => void;
  onCall: (contactId: string) => void;
}

interface ContactItemProps {
  contact: EmergencyContact;
  onCall: (contactId: string) => void;
}

const ContactItem: React.FC<ContactItemProps> = ({ contact, onCall }) => {
  const handleCall = () => {
    Linking.openURL(`tel:${contact.phoneNumber}`);
    onCall(contact.id);
  };

  return (
    <View style={[styles.contactItem, contact.isPrimary && styles.primaryContact]}>
      <View style={styles.contactInfo}>
        <Text style={styles.contactName}>{contact.name}</Text>
        <Text style={styles.contactRelationship}>{contact.relationship}</Text>
        <Text style={styles.contactPhone}>{contact.phoneNumber}</Text>
      </View>
      
      <TouchableOpacity
        style={[styles.callButton, contact.isPrimary && styles.primaryCallButton]}
        onPress={handleCall}
      >
        <Ionicons
          name="call"
          size={20}
          color={contact.isPrimary ? '#fff' : '#4CAF50'}
        />
      </TouchableOpacity>
    </View>
  );
};

export const EmergencyContactsWidget: React.FC<EmergencyContactsWidgetProps> = ({
  familyId,
  onViewAll,
  onCall,
}) => {
  const { t } = useI18n();
  const dispatch = useDispatch<AppDispatch>();
  const { emergencyContacts, loading } = useSelector((state: RootState) => state.health);

  useEffect(() => {
    dispatch(fetchEmergencyContacts(familyId));
  }, [dispatch, familyId]);

  const primaryContacts = emergencyContacts
    .filter((contact: any) => contact.isPrimary)
    .slice(0, 2);

  const displayContacts = primaryContacts.length > 0
    ? primaryContacts
    : emergencyContacts.slice(0, 2);

  if (loading.emergencyContacts) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('health:widgets.emergencyContacts.title', 'Emergency Contacts')}</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>{t('health:widgets.emergencyContacts.loadingContacts', 'Loading contacts...')}</Text>
        </View>
      </View>
    );
  }

  if (emergencyContacts.length === 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('health:widgets.emergencyContacts.title', 'Emergency Contacts')}</Text>
          <TouchableOpacity onPress={onViewAll}>
            <Text style={styles.viewAllText}>{t('health:widgets.emergencyContacts.addContacts', 'Add Contacts')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.emptyState}>
          <Ionicons name="call" size={48} color="#E0E0E0" />
          <Text style={styles.emptyText}>{t('health:widgets.emergencyContacts.noContacts', 'No emergency contacts')}</Text>
          <Text style={styles.emptySubtext}>
            {t('health:widgets.emergencyContacts.noContactsDescription', 'Add contacts for quick access in emergencies')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{t('health:widgets.emergencyContacts.title', 'Emergency Contacts')}</Text>
          <View style={styles.emergencyBadge}>
            <Ionicons name="warning" size={12} color="#fff" />
          </View>
        </View>
        <TouchableOpacity onPress={onViewAll}>
          <Text style={styles.viewAllText}>{t('health:widgets.emergencyContacts.viewAll', 'View All')}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={displayContacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ContactItem contact={item} onCall={onCall} />
        )}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <TouchableOpacity style={styles.emergencyButton}>
          <Ionicons name="medical" size={16} color="#fff" />
          <Text style={styles.emergencyButtonText}>{t('health:widgets.emergencyContacts.emergencyServices', 'Emergency Services')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 12,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  emergencyBadge: {
    backgroundColor: '#F44336',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  viewAllText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: '500',
  },
  loadingContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  primaryContact: {
    backgroundColor: '#fff3e0',
    marginHorizontal: -16,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderBottomWidth: 0,
    marginBottom: 8,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  contactRelationship: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryCallButton: {
    backgroundColor: '#4CAF50',
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F44336',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  emergencyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
    textAlign: 'center',
  },
});