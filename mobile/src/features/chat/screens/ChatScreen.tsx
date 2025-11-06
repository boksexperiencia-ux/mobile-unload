import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Modal } from 'react-native';
import { useTheme } from '../../../../app/contexts/ThemeContext';
import { useChat } from '../hooks/useChat';
import { MessageList } from '../components/ChatRoom/MessageList';
import { MessageInput } from '../components/ChatRoom/MessageInput';
import { ImagePickerComponent } from '../components/Media/ImagePicker';
import { FilePickerComponent } from '../components/Media/FilePicker';
import { MediaViewer } from '../components/Media/MediaViewer';
import { SendMessageRequest, Message, MessageAttachment } from '../types/chat';
import { useI18n } from '@/i18n/hooks';

interface ChatScreenProps {
  channelId: string;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ channelId }) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const {
    getChannelMessages,
    getTypingUsers,
    loadMessages,
    sendMessage,
    sendTypingIndicator,
    addReaction,
    uploadFile,
    setActiveChannelId,
    isLoading,
    error,
  } = useChat();

  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showFilePicker, setShowFilePicker] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MessageAttachment | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const messages = getChannelMessages(channelId);
  const typingUsers = getTypingUsers(channelId);

  useEffect(() => {
    // Set as active channel
    setActiveChannelId(channelId);
    
    // Load messages if not already loaded
    if (messages.length === 0) {
      loadMessages(channelId);
    }

    return () => {
      // Clear active channel when leaving
      setActiveChannelId(null);
    };
  }, [channelId, messages.length, loadMessages, setActiveChannelId]);

  const handleSendMessage = async (messageData: SendMessageRequest) => {
    try {
      await sendMessage(channelId, messageData);
    } catch (error) {
      Alert.alert(t('common:error'), t('chat:errors.sendFailed'));
    }
  };

  const handleTyping = (isTyping: boolean) => {
    sendTypingIndicator(channelId, isTyping);
  };

  const handleAttachmentPress = () => {
    Alert.alert(
      t('chat:attachments.addAttachment'),
      undefined,
      [
        { text: t('chat:attachments.photo'), onPress: () => setShowImagePicker(true) },
        { text: t('chat:attachments.file'), onPress: () => setShowFilePicker(true) },
        { text: t('common:buttons.cancel'), style: 'cancel' },
      ]
    );
  };

  const handleImageSelected = async (attachment: MessageAttachment) => {
    setShowImagePicker(false);
    
    try {
      // Upload the image
      const uploadResult = await uploadFile({
        uri: attachment.url,
        name: attachment.name,
        type: attachment.type,
      });

      // Send message with uploaded image
      const messageData: SendMessageRequest = {
        content: '',
        type: 'image',
        attachments: [{
          id: attachment.id,
          type: attachment.type,
          url: uploadResult.url,
          name: attachment.name,
          size: attachment.size,
        }],
      };

      await handleSendMessage(messageData);
    } catch (error) {
      Alert.alert(t('common:error'), t('chat:attachments.uploadError'));
    }
  };

  const handleFileSelected = async (attachment: MessageAttachment) => {
    setShowFilePicker(false);

    try {
      // Upload the file
      const uploadResult = await uploadFile({
        uri: attachment.url,
        name: attachment.name,
        type: attachment.type,
      });

      // Send message with uploaded file
      const messageData: SendMessageRequest = {
        content: attachment.name,
        type: 'file',
        attachments: [{
          ...attachment,
          url: uploadResult.url,
        }],
      };

      await handleSendMessage(messageData);
    } catch (error) {
      Alert.alert(t('common:error'), t('chat:attachments.uploadError'));
    }
  };

  const handleMessagePress = (message: Message) => {
    // Handle message press (e.g., show media viewer for images)
    if (message.type === 'image' && message.attachments.length > 0) {
      setSelectedMedia(message.attachments[0]);
    }
  };

  const handleMessageLongPress = (message: Message) => {
    // Show message options
    const options = [
      { key: 'copy', text: t('chat:messageOptions.copy') },
      { key: 'react', text: t('chat:messageOptions.react') },
      { key: 'reply', text: t('chat:messageOptions.reply') },
    ];
    if (message.senderId === 'current_user_id') { // Would get from auth state
      options.push(
        { key: 'edit', text: t('chat:messageOptions.edit') },
        { key: 'delete', text: t('chat:messageOptions.delete') }
      );
    }
    options.push({ key: 'cancel', text: t('chat:messageOptions.cancel') });

    Alert.alert(
      t('chat:messageOptions.messageOptions'),
      undefined,
      options.map(option => ({
        text: option.text,
        onPress: () => handleMessageOption(message, option.key),
        style: option.key === 'cancel' ? 'cancel' : 'default',
      }))
    );
  };

  const handleMessageOption = (message: Message, option: string) => {
    switch (option) {
      case 'react':
        // Show reaction picker
        const reactions = ['👍', '❤️', '😂', '😮', '😢', '😡'];
        const reactionButtons = reactions.map(emoji => ({
          text: emoji,
          onPress: () => addReaction(message.id, emoji),
        }));
        const allButtons = [...reactionButtons, { text: t('common:buttons.cancel'), style: 'cancel' as const, onPress: () => {} }];
        Alert.alert(
          t('chat:reactions.addReaction'),
          undefined,
          allButtons as any
        );
        break;
      // Add other options as needed
    }
  };

  const handleReactionPress = (messageId: string, emoji: string) => {
    addReaction(messageId, emoji);
  };

  const handleLoadMore = () => {
    // Load more messages (pagination)
    if (messages.length > 0) {
      const oldestMessage = messages[0];
      loadMessages(channelId, 50); // Load more with before parameter
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadMessages(channelId);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <MessageList
        messages={messages}
        currentUserId="current_user_id" // Would get from auth state
        onLoadMore={handleLoadMore}
        onRefresh={handleRefresh}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        onMessagePress={handleMessagePress}
        onMessageLongPress={handleMessageLongPress}
        onReactionPress={handleReactionPress}
        typingUsers={typingUsers}
      />
      
      <MessageInput
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        onAttachmentPress={handleAttachmentPress}
        disabled={isLoading}
      />

      {/* Image Picker Modal */}
      <Modal
        visible={showImagePicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ImagePickerComponent
          onImageSelected={handleImageSelected}
          onCancel={() => setShowImagePicker(false)}
        />
      </Modal>

      {/* File Picker Modal */}
      <Modal
        visible={showFilePicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <FilePickerComponent
          onFileSelected={handleFileSelected}
          onCancel={() => setShowFilePicker(false)}
        />
      </Modal>

      {/* Media Viewer Modal */}
      <Modal
        visible={!!selectedMedia}
        animationType="fade"
        presentationStyle="fullScreen"
      >
        {selectedMedia && (
          <MediaViewer
            attachment={selectedMedia}
            onClose={() => setSelectedMedia(null)}
          />
        )}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
export default ChatScreen;
