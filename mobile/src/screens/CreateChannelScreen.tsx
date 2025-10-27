import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Switch,
  SectionList,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { Channel, ChannelType } from '@/types/chat';

interface CreateChannelScreenProps {
  navigation: any;
}

interface ChannelMember {
  id: string;
  name: string;
  avatar: string;
  selected: boolean;
}

export default function CreateChannelScreen({
  navigation,
}: CreateChannelScreenProps) {
  const [channelName, setChannelName] = useState('');
  const [description, setDescription] = useState('');
  const [channelType, setChannelType] = useState<ChannelType>('custom');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [allowReactions, setAllowReactions] = useState(true);
  const [allowMedia, setAllowMedia] = useState(true);
  const [allowVoice, setAllowVoice] = useState(true);
  const [requireModeration, setRequireModeration] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showMembersPicker, setShowMembersPicker] = useState(false);

  const mockMembers: ChannelMember[] = [
    { id: 'user_1', name: 'María', avatar: '👩', selected: true },
    { id: 'user_2', name: 'Juan', avatar: '👨', selected: false },
    { id: 'user_3', name: 'Sofia', avatar: '👧', selected: false },
    { id: 'user_4', name: 'Carlos', avatar: '👦', selected: false },
    { id: 'user_5', name: 'Ana', avatar: '👵', selected: false },
  ];

  const channelTypes: {
    type: ChannelType;
    label: string;
    icon: string;
    description: string;
  }[] = [
    {
      type: 'family',
      label: 'Familia',
      icon: '👨‍👩‍👧‍👦',
      description: 'Todos los miembros',
    },
    {
      type: 'parents',
      label: 'Padres',
      icon: '👨‍👩',
      description: 'Solo padres',
    },
    { type: 'help', label: 'Ayuda', icon: '🏠', description: 'Tareas y ayuda' },
    {
      type: 'health',
      label: 'Salud',
      icon: '🏥',
      description: 'Temas de salud',
    },
    {
      type: 'events',
      label: 'Eventos',
      icon: '🎉',
      description: 'Celebraciones',
    },
  ];

  const toggleMember = (memberId: string) => {
    if (selectedMembers.includes(memberId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== memberId));
    } else {
      setSelectedMembers([...selectedMembers, memberId]);
    }
  };

  const handleCreateChannel = async () => {
    if (!channelName.trim()) {
      Alert.alert('Error', 'Por favor, ingresa un nombre para el canal');
      return;
    }

    if (selectedMembers.length === 0) {
      Alert.alert('Error', 'Por favor, selecciona al menos un miembro');
      return;
    }

    try {
      setIsCreating(true);

      // Mock channel creation
      const newChannel: Channel = {
        id: `channel_${Date.now()}`,
        householdId: 'household_1',
        name: channelName,
        type: channelType,
        description: description.trim() || undefined,
        members: selectedMembers,
        roles: selectedMembers.reduce(
          (acc, memberId) => {
            acc[memberId] = memberId === 'user_1' ? 'admin' : 'member';
            return acc;
          },
          {} as Record<string, string>
        ),
        createdBy: 'user_1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isActive: true,
        messageCount: 0,
        unreadCount: selectedMembers.reduce(
          (acc, memberId) => {
            acc[memberId] = 0;
            return acc;
          },
          {} as Record<string, number>
        ),
        settings: {
          allowReactions,
          allowMedia,
          allowVoice,
          requireModeration,
          muteNotifications: selectedMembers.reduce(
            (acc, memberId) => {
              acc[memberId] = false;
              return acc;
            },
            {} as Record<string, boolean>
          ),
        },
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));

      Alert.alert('Éxito', 'Canal creado exitosamente', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'No se pudo crear el canal');
    } finally {
      setIsCreating(false);
    }
  };

  const renderMemberItem = ({ item }: { item: ChannelMember }) => (
    <TouchableOpacity
      onPress={() => toggleMember(item.id)}
      activeOpacity={0.7}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.05)',
      }}
    >
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}
      >
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(124, 58, 237, 0.3)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 20 }}>{item.avatar}</Text>
        </View>
        <Text style={{ color: '#fff', fontSize: 15, fontWeight: '500' }}>
          {item.name}
        </Text>
      </View>

      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: selectedMembers.includes(item.id)
            ? '#7c3aed'
            : 'rgba(255, 255, 255, 0.3)',
          backgroundColor: selectedMembers.includes(item.id)
            ? '#7c3aed'
            : 'transparent',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {selectedMembers.includes(item.id) && (
          <MaterialCommunityIcons name="check" size={14} color="#fff" />
        )}
      </View>
    </TouchableOpacity>
  );

  const memberSections = [
    {
      title: 'Miembros',
      data: mockMembers,
    },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1f2937' }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        {/* Header */}
        <LinearGradient
          colors={['#7c3aed', '#8b5cf6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ paddingHorizontal: 16, paddingVertical: 16 }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ fontSize: 24, fontWeight: '700', color: '#fff' }}>
              ➕ Nuevo canal
            </Text>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <MaterialCommunityIcons name="close" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Form Sections */}
        <View style={{ paddingHorizontal: 16, paddingTop: 20, gap: 24 }}>
          {/* Channel Name */}
          <View>
            <Text
              style={{
                color: '#fff',
                fontSize: 14,
                fontWeight: '600',
                marginBottom: 8,
              }}
            >
              Nombre del canal *
            </Text>
            <TextInput
              style={{
                paddingHorizontal: 12,
                paddingVertical: 10,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: channelName
                  ? 'rgba(124, 58, 237, 0.5)'
                  : 'rgba(255, 255, 255, 0.1)',
                color: '#fff',
                fontSize: 14,
              }}
              placeholder="Ej: Tareas del hogar"
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              value={channelName}
              onChangeText={setChannelName}
              editable={!isCreating}
            />
          </View>

          {/* Description */}
          <View>
            <Text
              style={{
                color: '#fff',
                fontSize: 14,
                fontWeight: '600',
                marginBottom: 8,
              }}
            >
              Descripción
            </Text>
            <TextInput
              style={{
                paddingHorizontal: 12,
                paddingVertical: 10,
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.1)',
                color: '#fff',
                fontSize: 14,
                minHeight: 80,
                textAlignVertical: 'top',
              }}
              placeholder="Opcional: describe el propósito del canal"
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              value={description}
              onChangeText={setDescription}
              multiline
              editable={!isCreating}
            />
          </View>

          {/* Channel Type */}
          <View>
            <Text
              style={{
                color: '#fff',
                fontSize: 14,
                fontWeight: '600',
                marginBottom: 12,
              }}
            >
              Tipo de canal
            </Text>
            <View style={{ gap: 8 }}>
              {channelTypes.map(type => (
                <TouchableOpacity
                  key={type.type}
                  onPress={() => setChannelType(type.type)}
                  activeOpacity={0.7}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    backgroundColor:
                      channelType === type.type
                        ? 'rgba(124, 58, 237, 0.3)'
                        : 'rgba(255, 255, 255, 0.05)',
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor:
                      channelType === type.type
                        ? 'rgba(124, 58, 237, 0.5)'
                        : 'rgba(255, 255, 255, 0.1)',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      flex: 1,
                    }}
                  >
                    <Text style={{ fontSize: 20 }}>{type.icon}</Text>
                    <View>
                      <Text
                        style={{
                          color: '#fff',
                          fontSize: 14,
                          fontWeight: '500',
                        }}
                      >
                        {type.label}
                      </Text>
                      <Text
                        style={{
                          color: 'rgba(255, 255, 255, 0.5)',
                          fontSize: 12,
                        }}
                      >
                        {type.description}
                      </Text>
                    </View>
                  </View>
                  {channelType === type.type && (
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={20}
                      color="#7c3aed"
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Permissions */}
          <View>
            <Text
              style={{
                color: '#fff',
                fontSize: 14,
                fontWeight: '600',
                marginBottom: 12,
              }}
            >
              Permisos del canal
            </Text>
            <View
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.1)',
                overflow: 'hidden',
              }}
            >
              {[
                {
                  label: 'Permitir reacciones',
                  value: allowReactions,
                  onChange: setAllowReactions,
                },
                {
                  label: 'Permitir media (imágenes, videos)',
                  value: allowMedia,
                  onChange: setAllowMedia,
                },
                {
                  label: 'Permitir mensajes de voz',
                  value: allowVoice,
                  onChange: setAllowVoice,
                },
                {
                  label: 'Requerir aprobación de moderador',
                  value: requireModeration,
                  onChange: setRequireModeration,
                },
              ].map((perm, idx) => (
                <View
                  key={idx}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottomWidth: idx < 3 ? 1 : 0,
                    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
                  }}
                >
                  <Text style={{ color: '#fff', fontSize: 14 }}>
                    {perm.label}
                  </Text>
                  <Switch
                    value={perm.value}
                    onValueChange={perm.onChange}
                    disabled={isCreating}
                  />
                </View>
              ))}
            </View>
          </View>

          {/* Members Selection */}
          <View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '600' }}>
                Miembros{' '}
                {selectedMembers.length > 0 && `(${selectedMembers.length})`}
              </Text>
              <TouchableOpacity
                onPress={() => setShowMembersPicker(!showMembersPicker)}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  backgroundColor: 'rgba(124, 58, 237, 0.3)',
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: 'rgba(124, 58, 237, 0.5)',
                }}
              >
                <Text
                  style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}
                >
                  {showMembersPicker ? 'Listo' : 'Seleccionar'}
                </Text>
              </TouchableOpacity>
            </View>

            {showMembersPicker ? (
              <View
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.1)',
                  maxHeight: 300,
                  overflow: 'hidden',
                }}
              >
                <SectionList
                  sections={memberSections}
                  keyExtractor={item => item.id}
                  renderItem={({ item }) => renderMemberItem({ item })}
                  scrollEnabled={false}
                  nestedScrollEnabled={false}
                />
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                {mockMembers
                  .filter(m => selectedMembers.includes(m.id))
                  .map(member => (
                    <View
                      key={member.id}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 10,
                        backgroundColor: 'rgba(124, 58, 237, 0.2)',
                        borderRadius: 8,
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderWidth: 1,
                        borderColor: 'rgba(124, 58, 237, 0.4)',
                      }}
                    >
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <Text style={{ fontSize: 18 }}>{member.avatar}</Text>
                        <Text
                          style={{
                            color: '#fff',
                            fontSize: 14,
                            fontWeight: '500',
                          }}
                        >
                          {member.name}
                        </Text>
                      </View>
                      {selectedMembers[0] !== member.id && (
                        <TouchableOpacity
                          onPress={() => toggleMember(member.id)}
                          style={{ padding: 4 }}
                        >
                          <MaterialCommunityIcons
                            name="close-circle"
                            size={20}
                            color="rgba(255, 255, 255, 0.4)"
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: 'rgba(255, 255, 255, 0.1)',
          paddingHorizontal: 16,
          paddingVertical: 12,
          gap: 8,
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
        }}
      >
        <TouchableOpacity
          onPress={handleCreateChannel}
          disabled={
            isCreating || !channelName.trim() || selectedMembers.length === 0
          }
          activeOpacity={0.7}
          style={{
            paddingVertical: 12,
            borderRadius: 8,
            backgroundColor:
              isCreating || !channelName.trim() || selectedMembers.length === 0
                ? 'rgba(124, 58, 237, 0.3)'
                : '#7c3aed',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              color: '#fff',
              fontSize: 16,
              fontWeight: '600',
            }}
          >
            {isCreating ? 'Creando...' : 'Crear canal'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          disabled={isCreating}
          activeOpacity={0.7}
          style={{
            paddingVertical: 12,
            borderRadius: 8,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderWidth: 1,
            borderColor: 'rgba(255, 255, 255, 0.2)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>
            Cancelar
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
