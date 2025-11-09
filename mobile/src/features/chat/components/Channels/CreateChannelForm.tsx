import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { useAppSelector } from '../../../../store/hooks';
import { CreateChannelRequest } from '../../types/chat';
import { useI18n } from '../../../../i18n/hooks';

interface CreateChannelFormProps {
  onCreateChannel: (channelData: CreateChannelRequest) => void;
  onCancel: () => void;
}

export const CreateChannelForm: React.FC<CreateChannelFormProps> = ({
  onCreateChannel,
  onCancel,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { members } = useAppSelector(state => state.family);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'public' as 'public' | 'private',
    members: [] as string[],
  });

  const handleSubmit = () => {
    const trimmedName = formData.name.trim();
    
    if (!trimmedName) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:channels.errorNoName', 'Please enter a channel name'));
      return;
    }

    if (trimmedName.length < 2) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:channels.errorMinLength', 'Channel name must be at least 2 characters long'));
      return;
    }

    if (trimmedName.length > 50) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:channels.errorMaxLength', 'Channel name must be less than 50 characters'));
      return;
    }

    const channelData: CreateChannelRequest = {
      name: trimmedName,
      description: formData.description.trim() || undefined,
      type: formData.type,
      members: formData.members,
    };

    onCreateChannel(channelData);
  };

  const toggleMember = (memberId: string) => {
    setFormData(prev => ({
      ...prev,
      members: prev.members.includes(memberId)
        ? prev.members.filter(id => id !== memberId)
        : [...prev.members, memberId],
    }));
  };

  const selectAllMembers = () => {
    setFormData(prev => ({
      ...prev,
      members: prev.members.length === members.length ? [] : members.map(m => m.id),
    }));
  };

  const isFormValid = formData.name.trim().length >= 2;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onCancel}>
          <Text style={[styles.cancelButton, { color: colors.mutedForeground }]}>
            {t('chat:channels.cancel', 'Cancel')}
          </Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {t('chat:channels.newChannel', 'New Channel')}
        </Text>
        <TouchableOpacity onPress={handleSubmit} disabled={!isFormValid}>
          <Text
            style={[
              styles.createButton,
              { color: isFormValid ? colors.primary : colors.mutedForeground },
            ]}
          >
            {t('chat:channels.createChannelButton', 'Create')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        {/* Channel Name */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('chat:channels.channelNameRequired', 'Channel Name *')}
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                color: colors.foreground,
                borderColor: colors.border,
                backgroundColor: colors.card,
              },
            ]}
            value={formData.name}
            onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
            placeholder={t('chat:channels.channelNamePlaceholder', 'Enter channel name')}
            placeholderTextColor={colors.mutedForeground}
            maxLength={50}
          />
          <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
            {t('chat:channels.charactersCount', '{{count}}/50 characters', { count: formData.name.length })}
          </Text>
        </View>

        {/* Channel Description */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('chat:channels.descriptionOptional', 'Description')}
          </Text>
          <TextInput
            style={[
              styles.textArea,
              {
                color: colors.foreground,
                borderColor: colors.border,
                backgroundColor: colors.card,
              },
            ]}
            value={formData.description}
            onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
            placeholder={t('chat:channels.descriptionPlaceholder', "What's this channel about?")}
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
            maxLength={200}
          />
          <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
            {t('chat:channels.charactersCountLong', '{{count}}/200 characters', { count: formData.description.length })}
          </Text>
        </View>

        {/* Channel Type */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>
            {t('chat:channels.channelTypeLabel', 'Channel Type')}
          </Text>
          
          <View style={styles.typeOptions}>
            <TouchableOpacity
              style={[
                styles.typeOption,
                {
                  backgroundColor: formData.type === 'public' ? colors.primary : colors.muted,
                  borderColor: formData.type === 'public' ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFormData(prev => ({ ...prev, type: 'public' }))}
            >
              <Text style={styles.typeIcon}>🌐</Text>
              <View style={styles.typeInfo}>
                <Text
                  style={[
                    styles.typeTitle,
                    {
                      color: formData.type === 'public' ? colors.primaryForeground : colors.foreground,
                    },
                  ]}
                >
                  {t('chat:channels.publicType', 'Public')}
                </Text>
                <Text
                  style={[
                    styles.typeDescription,
                    {
                      color: formData.type === 'public' ? colors.primaryForeground : colors.mutedForeground,
                    },
                  ]}
                >
                  {t('chat:channels.publicTypeDescription', 'Anyone in the family can join')}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.typeOption,
                {
                  backgroundColor: formData.type === 'private' ? colors.primary : colors.muted,
                  borderColor: formData.type === 'private' ? colors.primary : colors.border,
                },
              ]}
              onPress={() => setFormData(prev => ({ ...prev, type: 'private' }))}
            >
              <Text style={styles.typeIcon}>🔒</Text>
              <View style={styles.typeInfo}>
                <Text
                  style={[
                    styles.typeTitle,
                    {
                      color: formData.type === 'private' ? colors.primaryForeground : colors.foreground,
                    },
                  ]}
                >
                  {t('chat:channels.private', 'Private')}
                </Text>
                <Text
                  style={[
                    styles.typeDescription,
                    {
                      color: formData.type === 'private' ? colors.primaryForeground : colors.mutedForeground,
                    },
                  ]}
                >
                  {t('chat:channels.privateTypeDescription', 'Only invited members can join')}
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Members Selection */}
        <View style={styles.field}>
          <View style={styles.membersHeader}>
            <Text style={[styles.label, { color: colors.foreground }]}>
              {t('chat:channels.members', 'Members')} ({formData.members.length}/{members.length})
            </Text>
            <TouchableOpacity onPress={selectAllMembers}>
              <Text style={[styles.selectAllButton, { color: colors.primary }]}>
                {formData.members.length === members.length 
                  ? t('chat:channels.deselectAll', 'Deselect All')
                  : t('chat:channels.selectAll', 'Select All')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.membersList}>
            {members.map(member => (
              <TouchableOpacity
                key={member.id}
                style={[
                  styles.memberItem,
                  {
                    backgroundColor: formData.members.includes(member.id) ? colors.primary : colors.card,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => toggleMember(member.id)}
              >
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberInitial}>
                    {member.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.memberName,
                    {
                      color: formData.members.includes(member.id)
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {member.name}
                </Text>
                {formData.members.includes(member.id) && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    fontSize: 16,
  },
  createButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  form: {
    flex: 1,
    paddingHorizontal: 16,
  },
  field: {
    marginVertical: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  typeOptions: {
    gap: 12,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  typeIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  typeInfo: {
    flex: 1,
  },
  typeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  typeDescription: {
    fontSize: 14,
  },
  membersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selectAllButton: {
    fontSize: 14,
    fontWeight: '500',
  },
  membersList: {
    gap: 8,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  memberAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6B7280',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  memberInitial: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  memberName: {
    fontSize: 16,
    flex: 1,
  },
  checkmark: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
});
export default CreateChannelForm;
