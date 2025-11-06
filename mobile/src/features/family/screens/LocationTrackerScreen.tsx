import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';

interface LocationTrackerScreenProps {
  familyId?: string;
  onNavigate?: (screen: string, params?: any) => void;
}

interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
    accuracy: number;
  } | null;
  sharingEnabled: boolean;
  batteryLevel?: number;
  isAtSafeLocation: boolean;
}

interface SafeLocation {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  isActive: boolean;
  createdBy: string;
}

interface FamilyMemberCardProps {
  member: FamilyMember;
  onToggleSharing: () => void;
  onViewLocation: () => void;
  onSendMessage: () => void;
}

const FamilyMemberCard: React.FC<FamilyMemberCardProps> = ({
  member,
  onToggleSharing,
  onViewLocation,
  onSendMessage,
}) => {
  const { t } = useI18n();
  const getLocationStatus = () => {
    if (!member.location) return { text: t('family:location.locationUnavailable'), color: '#999' };
    if (member.isAtSafeLocation) return { text: t('family:location.atSafeLocation'), color: '#4CAF50' };
    return { text: t('family:location.locationShared'), color: '#2196F3' };
  };

  const formatLastSeen = (lastSeen: string) => {
    const date = new Date(lastSeen);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffMinutes < 1) return t('family:location.justNow');
    if (diffMinutes < 60) return t('family:location.minutesAgo', { count: diffMinutes });
    if (diffMinutes < 1440) return t('family:location.hoursAgo', { count: Math.floor(diffMinutes / 60) });
    return date.toLocaleDateString();
  };

  const locationStatus = getLocationStatus();

  return (
    <View style={styles.memberCard}>
      <View style={styles.memberHeader}>
        <View style={styles.memberInfo}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: '#2196F3' }]}>
              <Text style={styles.avatarText}>
                {member.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={[
              styles.onlineIndicator,
              { backgroundColor: member.isOnline ? '#4CAF50' : '#999' }
            ]} />
          </View>
          
          <View style={styles.memberDetails}>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.lastSeen}>
              {member.isOnline ? t('family:location.online') : t('family:location.lastSeen', { time: formatLastSeen(member.lastSeen) })}
            </Text>
            <View style={styles.locationStatus}>
              <Ionicons 
                name="location" 
                size={12} 
                color={locationStatus.color} 
              />
              <Text style={[styles.locationText, { color: locationStatus.color }]}>
                {locationStatus.text}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.memberActions}>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={onViewLocation}
            disabled={!member.location}
          >
            <Ionicons 
              name="map" 
              size={20} 
              color={member.location ? '#2196F3' : '#ccc'} 
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={onSendMessage}>
            <Ionicons name="chatbubble" size={20} color="#4CAF50" />
          </TouchableOpacity>
        </View>
      </View>

      {member.location && (
        <View style={styles.locationDetails}>
          <Text style={styles.locationAddress} numberOfLines={2}>
            📍 {member.location.address}
          </Text>
          <View style={styles.locationMeta}>
            <Text style={styles.locationAccuracy}>
              {t('family:location.accuracy', { meters: member.location.accuracy })}
            </Text>
            {member.batteryLevel && (
              <Text style={styles.batteryLevel}>
                {t('family:location.battery', { level: member.batteryLevel })}
              </Text>
            )}
          </View>
        </View>
      )}

      <View style={styles.sharingControls}>
        <Text style={styles.sharingLabel}>{t('family:location.shareLocation')}</Text>
        <Switch
          value={member.sharingEnabled}
          onValueChange={onToggleSharing}
          trackColor={{ false: '#ccc', true: '#2196F3' }}
          thumbColor={member.sharingEnabled ? '#fff' : '#f4f3f4'}
        />
      </View>
    </View>
  );
};

const SafeLocationCard: React.FC<{
  location: SafeLocation;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}> = ({ location, onEdit, onDelete, onToggle }) => {
  const { t } = useI18n();
  const handleDelete = () => {
    Alert.alert(
      t('family:location.deleteSafeLocation'),
      t('family:location.deleteSafeLocationConfirm', { name: location.name }),
      [
        { text: t('common:buttons.cancel'), style: 'cancel' },
        { text: t('common:buttons.delete'), style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <View style={styles.safeLocationCard}>
      <View style={styles.safeLocationHeader}>
        <View style={styles.safeLocationInfo}>
          <Text style={styles.safeLocationName}>{location.name}</Text>
          <Text style={styles.safeLocationAddress} numberOfLines={2}>
            {location.address}
          </Text>
          <Text style={styles.safeLocationRadius}>
            {t('family:location.radius', { meters: location.radius })}
          </Text>
        </View>

        <View style={styles.safeLocationActions}>
          <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
            <Ionicons name="pencil" size={16} color="#2196F3" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={16} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.safeLocationControls}>
        <Text style={styles.safeLocationLabel}>{t('family:location.active')}</Text>
        <Switch
          value={location.isActive}
          onValueChange={onToggle}
          trackColor={{ false: '#ccc', true: '#4CAF50' }}
          thumbColor={location.isActive ? '#fff' : '#f4f3f4'}
        />
      </View>
    </View>
  );
};

export const LocationTrackerScreen: React.FC<LocationTrackerScreenProps> = ({
  familyId = 'default',
  onNavigate,
}) => {
  const { t } = useI18n();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'members' | 'locations'>('members');
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([
    {
      id: '1',
      name: 'Mom',
      avatar: '',
      isOnline: true,
      lastSeen: new Date().toISOString(),
      location: {
        latitude: 37.7749,
        longitude: -122.4194,
        address: '123 Main St, San Francisco, CA 94102',
        accuracy: 5,
      },
      sharingEnabled: true,
      batteryLevel: 85,
      isAtSafeLocation: true,
    },
    {
      id: '2',
      name: 'Dad',
      avatar: '',
      isOnline: false,
      lastSeen: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      location: {
        latitude: 37.7849,
        longitude: -122.4094,
        address: '456 Work Plaza, San Francisco, CA 94103',
        accuracy: 10,
      },
      sharingEnabled: true,
      batteryLevel: 42,
      isAtSafeLocation: false,
    },
    {
      id: '3',
      name: 'Sarah',
      avatar: '',
      isOnline: true,
      lastSeen: new Date().toISOString(),
      location: null,
      sharingEnabled: false,
      isAtSafeLocation: false,
    },
  ]);

  const [safeLocations, setSafeLocations] = useState<SafeLocation[]>([
    {
      id: '1',
      name: 'Home',
      address: '123 Main St, San Francisco, CA 94102',
      latitude: 37.7749,
      longitude: -122.4194,
      radius: 100,
      isActive: true,
      createdBy: 'Mom',
    },
    {
      id: '2',
      name: 'School',
      address: '789 Education Ave, San Francisco, CA 94104',
      latitude: 37.7649,
      longitude: -122.4294,
      radius: 200,
      isActive: true,
      createdBy: 'Dad',
    },
    {
      id: '3',
      name: 'Grandma\'s House',
      address: '321 Family Rd, San Francisco, CA 94105',
      latitude: 37.7549,
      longitude: -122.4394,
      radius: 150,
      isActive: false,
      createdBy: 'Mom',
    },
  ]);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleToggleSharing = (memberId: string) => {
    setFamilyMembers(members =>
      members.map(member =>
        member.id === memberId
          ? { ...member, sharingEnabled: !member.sharingEnabled }
          : member
      )
    );
  };

  const handleViewLocation = (member: FamilyMember) => {
    if (member.location) {
      console.log('View location on map:', member.location);
    }
  };

  const handleSendMessage = (member: FamilyMember) => {
    console.log('Send message to:', member.name);
  };

  const handleToggleSafeLocation = (locationId: string) => {
    setSafeLocations(locations =>
      locations.map(location =>
        location.id === locationId
          ? { ...location, isActive: !location.isActive }
          : location
      )
    );
  };

  const handleEditSafeLocation = (location: SafeLocation) => {
    console.log('Edit safe location:', location);
  };

  const handleDeleteSafeLocation = (locationId: string) => {
    setSafeLocations(locations =>
      locations.filter(location => location.id !== locationId)
    );
  };

  const handleAddSafeLocation = () => {
    console.log('Add new safe location');
  };

  const handleViewMap = () => {
    console.log('View family map');
  };

  return (
    <View style={styles.container}>
      {/* Header with Tabs */}
      <View style={styles.header}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'members' && styles.activeTab]}
            onPress={() => setActiveTab('members')}
          >
            <Text style={[styles.tabText, activeTab === 'members' && styles.activeTabText]}>
              {t('family:location.familyMembers')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'locations' && styles.activeTab]}
            onPress={() => setActiveTab('locations')}
          >
            <Text style={[styles.tabText, activeTab === 'locations' && styles.activeTabText]}>
              {t('family:location.safeLocations')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickActionButton} onPress={handleViewMap}>
          <Ionicons name="map" size={20} color="#2196F3" />
          <Text style={styles.quickActionText}>{t('family:location.viewMap')}</Text>
        </TouchableOpacity>

        {activeTab === 'locations' && (
          <TouchableOpacity style={styles.quickActionButton} onPress={handleAddSafeLocation}>
            <Ionicons name="add-circle" size={20} color="#4CAF50" />
            <Text style={styles.quickActionText}>{t('family:location.addLocation')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {activeTab === 'members' ? (
          <>
            {familyMembers.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="people" size={64} color="#E0E0E0" />
                <Text style={styles.emptyText}>{t('family:location.noMembers')}</Text>
                <Text style={styles.emptySubtext}>
                  {t('family:location.noMembersDescription')}
                </Text>
              </View>
            ) : (
              familyMembers.map((member) => (
                <FamilyMemberCard
                  key={member.id}
                  member={member}
                  onToggleSharing={() => handleToggleSharing(member.id)}
                  onViewLocation={() => handleViewLocation(member)}
                  onSendMessage={() => handleSendMessage(member)}
                />
              ))
            )}
          </>
        ) : (
          <>
            {safeLocations.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="shield-checkmark" size={64} color="#E0E0E0" />
                <Text style={styles.emptyText}>{t('family:location.noSafeLocations')}</Text>
                <Text style={styles.emptySubtext}>
                  {t('family:location.noSafeLocationsDescription')}
                </Text>
                <TouchableOpacity style={styles.addButton} onPress={handleAddSafeLocation}>
                  <Text style={styles.addButtonText}>{t('family:location.addSafeLocation')}</Text>
                </TouchableOpacity>
              </View>
            ) : (
              safeLocations.map((location) => (
                <SafeLocationCard
                  key={location.id}
                  location={location}
                  onEdit={() => handleEditSafeLocation(location)}
                  onDelete={() => handleDeleteSafeLocation(location.id)}
                  onToggle={() => handleToggleSafeLocation(location.id)}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#2196F3',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#2196F3',
  },
  quickActions: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  memberCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  memberInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  memberDetails: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  lastSeen: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  locationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    marginLeft: 4,
  },
  memberActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  locationDetails: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  locationAddress: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },
  locationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  locationAccuracy: {
    fontSize: 12,
    color: '#666',
  },
  batteryLevel: {
    fontSize: 12,
    color: '#666',
  },
  sharingControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  sharingLabel: {
    fontSize: 14,
    color: '#333',
  },
  safeLocationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  safeLocationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  safeLocationInfo: {
    flex: 1,
  },
  safeLocationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  safeLocationAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  safeLocationRadius: {
    fontSize: 12,
    color: '#999',
  },
  safeLocationActions: {
    flexDirection: 'row',
    gap: 8,
  },
  safeLocationControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  safeLocationLabel: {
    fontSize: 14,
    color: '#333',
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
});

export default LocationTrackerScreen;