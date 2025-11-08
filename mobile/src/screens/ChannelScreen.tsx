import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  SectionList,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { Channel } from '../types/chat';
import { fetchChannels } from '../features/chat/services/chatService';
import { useI18n } from '@/i18n/hooks';

interface ChannelScreenProps {
  navigation: any;
}

export default function ChannelScreen({ navigation }: ChannelScreenProps) {
  const { t } = useI18n();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannelId, setSelectedChannelId] =
    useState<string>('channel_family');
  const [mutedChannels, setMutedChannels] = useState<string[]>([]);

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      setIsLoading(true);
      const result = await fetchChannels();
      if (result.success && result.data) {
        setChannels(result.data);
        if (result.data.length > 0) {
          setSelectedChannelId(result.data[0].id);
        }
      }
    } catch (error) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:channels.failedToLoad', 'Failed to load channels'));
    } finally {
      setIsLoading(false);
    }
  };

  const filteredChannels = channels.filter(channel =>
    channel.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const groupedChannels = [
    {
      title: 'Canales favoritos',
      data: filteredChannels.filter(c => c.type === 'family'),
    },
    {
      title: 'Otros canales',
      data: filteredChannels.filter(c => c.type !== 'family'),
    },
  ].filter(group => group.data.length > 0);

  const getChannelIcon = (type: Channel['type']): string => {
    switch (type) {
      case 'family':
        return '👨‍👩‍👧‍👦';
      case 'parents':
        return '👨‍👩';
      case 'help':
        return '🏠';
      case 'health':
        return '🏥';
      case 'events':
        return '🎉';
      default:
        return '📌';
    }
  };

  const toggleMute = (channelId: string) => {
    if (mutedChannels.includes(channelId)) {
      setMutedChannels(mutedChannels.filter(id => id !== channelId));
    } else {
      setMutedChannels([...mutedChannels, channelId]);
    }
  };

  const handleSelectChannel = (channelId: string) => {
    setSelectedChannelId(channelId);
    navigation.goBack();
  };

  const renderChannelItem = ({ item }: { item: Channel }) => {
    const isMuted = mutedChannels.includes(item.id);
    const isSelected = item.id === selectedChannelId;

    return (
      <TouchableOpacity
        onPress={() => handleSelectChannel(item.id)}
        activeOpacity={0.7}
        style={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          marginVertical: 4,
          marginHorizontal: 12,
          borderRadius: 12,
          backgroundColor: isSelected
            ? 'rgba(124, 58, 237, 0.3)'
            : 'rgba(255, 255, 255, 0.05)',
          borderWidth: 1,
          borderColor: isSelected
            ? 'rgba(167, 139, 250, 0.5)'
            : 'rgba(255, 255, 255, 0.1)',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Left side - Icon and info */}
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <Text style={{ fontSize: 24 }}>{getChannelIcon(item.type)}</Text>

          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                marginBottom: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '600',
                  color: '#fff',
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {item.name}
              </Text>

              {item.type !== 'family' && (
                <MaterialCommunityIcons
                  name="lock"
                  size={12}
                  color="rgba(255, 255, 255, 0.4)"
                />
              )}

              {isMuted && (
                <MaterialCommunityIcons
                  name="bell-off"
                  size={12}
                  color="rgba(255, 255, 255, 0.4)"
                />
              )}
            </View>

            {/* Last message time */}
            {item.lastMessageAt && (
              <Text style={{ fontSize: 12, color: 'rgba(255, 255, 255, 0.5)' }}>
                {new Date(item.lastMessageAt).toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            )}
          </View>
        </View>

        {/* Right side - Unread badge and actions */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            marginLeft: 8,
          }}
        >
          {((typeof item.unreadCount === 'object' ? item.unreadCount['user_1'] : item.unreadCount) || 0) > 0 && (
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 2,
                borderRadius: 12,
                backgroundColor: '#ef4444',
                minWidth: 24,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
                {Math.min(typeof item.unreadCount === 'object' ? item.unreadCount['user_1'] || 0 : item.unreadCount, 99)}
              </Text>
            </View>
          )}

          <TouchableOpacity
            onPress={() => toggleMute(item.id)}
            style={{
              padding: 6,
            }}
          >
            <MaterialCommunityIcons
              name={isMuted ? 'bell-off' : 'bell'}
              size={18}
              color={
                isMuted
                  ? 'rgba(255, 255, 255, 0.4)'
                  : 'rgba(255, 255, 255, 0.6)'
              }
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: '#1f2937',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color="#7c3aed" />
        <Text style={{ color: '#fff', marginTop: 12 }}>
          {t('chat:channels.loadingChannels', 'Loading channels...')}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1f2937' }}>
      {/* Header */}
      <LinearGradient
        colors={['#7c3aed', '#8b5cf6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 16, paddingVertical: 12 }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#fff' }}>
            💬 {t('chat:channels.title', 'Channels')}
          </Text>

          <TouchableOpacity
            onPress={() => navigation.navigate('CreateChannelScreen')}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <MaterialCommunityIcons name="plus" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: 20,
            paddingHorizontal: 12,
            height: 40,
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
          }}
        >
          <MaterialCommunityIcons
            name="magnify"
            size={18}
            color="rgba(255, 255, 255, 0.4)"
          />
          <TextInput
            style={{
              flex: 1,
              marginLeft: 8,
              color: '#fff',
              fontSize: 14,
            }}
            placeholder={t('chat:channels.searchPlaceholder', 'Search channels...')}
            placeholderTextColor="rgba(255, 255, 255, 0.4)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </LinearGradient>

      {/* Channels List */}
      {filteredChannels.length === 0 ? (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <Text style={{ fontSize: 28, marginBottom: 12 }}>🔍</Text>
          <Text style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: 14 }}>
            {t('chat:channels.noChannelsFound', 'No channels found')}
          </Text>
        </View>
      ) : (
        <SectionList
          sections={groupedChannels}
          keyExtractor={item => item.id}
          renderItem={({ item }) => renderChannelItem({ item })}
          renderSectionHeader={({ section: { title } }) => (
            <View
              style={{
                paddingHorizontal: 16,
                paddingTop: 16,
                paddingBottom: 8,
                backgroundColor: '#1f2937',
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: 'rgba(255, 255, 255, 0.5)',
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {title}
              </Text>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* Footer Info */}
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.1)',
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Text style={{ color: 'rgba(255, 255, 255, 0.6)', fontSize: 12 }}>
            {filteredChannels.length} canal
            {filteredChannels.length !== 1 ? 'es' : ''}
          </Text>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={{
              paddingHorizontal: 12,
              paddingVertical: 6,
              backgroundColor: 'rgba(124, 58, 237, 0.3)',
              borderRadius: 6,
              borderWidth: 1,
              borderColor: 'rgba(167, 139, 250, 0.5)',
            }}
          >
            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
              Volver a chat
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
