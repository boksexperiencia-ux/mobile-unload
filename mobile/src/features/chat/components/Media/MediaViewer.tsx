import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, Alert, Share } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Paths, File } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { MessageAttachment } from '../../types/chat';
import { useI18n } from '../../../../i18n/hooks';

interface MediaViewerProps {
  attachment: MessageAttachment;
  onClose: () => void;
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const MediaViewer: React.FC<MediaViewerProps> = ({
  attachment,
  onClose,
}) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const [imageError, setImageError] = useState(false);
  
  const scale = useSharedValue(1);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);
  const savedScale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onStart(() => {
      savedScale.value = scale.value;
    })
    .onUpdate((event) => {
      scale.value = savedScale.value * event.scale;
      focalX.value = event.focalX;
      focalY.value = event.focalY;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withSpring(1);
      } else if (scale.value > 3) {
        scale.value = withSpring(3);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: focalX.value },
        { translateY: focalY.value },
        { translateX: -focalX.value },
        { translateY: -focalY.value },
        { scale: scale.value },
        { translateX: focalX.value },
        { translateY: focalY.value },
      ],
    };
  });

  const handleDoubleTap = () => {
    if (scale.value > 1) {
      scale.value = withSpring(1);
      focalX.value = withSpring(0);
      focalY.value = withSpring(0);
    } else {
      scale.value = withSpring(2);
    }
  };

  const handleDownload = async () => {
    try {
      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'We need permission to save images to your photo library.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Download the file using new API
      const file = new File(Paths.cache, attachment.name);
      const response = await fetch(attachment.url);
      const blob = await response.blob();

      // Write to file
      await file.create();
      const writer = file.writableStream().getWriter();
      const reader = blob.stream().getReader();

      let done = false;
      while (!done) {
        const { value, done: streamDone } = await reader.read();
        done = streamDone;
        if (value) {
          await writer.write(value);
        }
      }
      await writer.close();

      // Save to media library
      await MediaLibrary.saveToLibraryAsync(file.uri);
      Alert.alert(t('common:success', 'Success'), t('chat:mediaViewer.imageSaved', 'Image saved to your photo library!'));
    } catch (error) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:errors.uploadFailed', 'Failed to save image'));
      console.error('Download error:', error);
    }
  };

  const handleShare = async () => {
    try {
      const result = await Share.share({
        url: attachment.url,
        title: attachment.name,
      });
    } catch (error) {
      Alert.alert(t('chat:channels.errorTitle', 'Error'), t('chat:errors.uploadFailed', 'Failed to share file'));
      console.error('Share error:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const isImage = attachment.type.startsWith('image/');

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={[styles.closeButtonText, { color: colors.foreground }]}>✕</Text>
        </TouchableOpacity>
        
        <View style={styles.headerInfo}>
          <Text style={[styles.fileName, { color: colors.foreground }]} numberOfLines={1}>
            {attachment.name}
          </Text>
          <Text style={[styles.fileSize, { color: colors.mutedForeground }]}>
            {formatFileSize(attachment.size)}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
            <Text style={styles.actionIcon}>📤</Text>
          </TouchableOpacity>
          
          {isImage && (
            <TouchableOpacity onPress={handleDownload} style={styles.actionButton}>
              <Text style={styles.actionIcon}>💾</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {isImage ? (
          <GestureDetector gesture={pinchGesture}>
            <Animated.View style={[styles.imageContainer, animatedStyle]}>
              <TouchableOpacity
                onPress={handleDoubleTap}
                activeOpacity={1}
                style={styles.imageWrapper}
              >
                <Image
                  source={{ uri: attachment.url }}
                  style={styles.image}
                  resizeMode="contain"
                  onError={() => setImageError(true)}
                />
              </TouchableOpacity>
            </Animated.View>
          </GestureDetector>
        ) : (
          <View style={styles.filePreview}>
            <View style={[styles.fileIcon, { backgroundColor: colors.muted }]}>
              <Text style={styles.fileIconText}>📎</Text>
            </View>
            <Text style={[styles.filePreviewName, { color: colors.foreground }]}>
              {attachment.name}
            </Text>
            <Text style={[styles.filePreviewType, { color: colors.mutedForeground }]}>
              {attachment.type}
            </Text>
            <Text style={[styles.filePreviewSize, { color: colors.mutedForeground }]}>
              {formatFileSize(attachment.size)}
            </Text>
            
            <TouchableOpacity
              style={[styles.openButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                // This would typically open the file with the system's default app
                Alert.alert(
                  t('chat:mediaViewer.openFile', 'Open File'),
                  t('chat:mediaViewer.openFileMessage', 'This feature would open the file with your device\'s default app.'),
                  [{ text: t('common:buttons.ok', 'OK') }]
                );
              }}
            >
              <Text style={[styles.openButtonText, { color: colors.primaryForeground }]}>
                {t('chat:mediaViewer.openFile', 'Open File')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Instructions */}
      {isImage && (
        <View style={styles.instructions}>
          <Text style={[styles.instructionsText, { color: colors.mutedForeground }]}>
            {t('chat:mediaViewer.instructions', 'Double tap to zoom • Pinch to zoom • Drag to pan')}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  closeButton: {
    padding: 8,
    marginRight: 12,
  },
  closeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  fileSize: {
    fontSize: 12,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  actionIcon: {
    fontSize: 20,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: screenWidth,
    height: screenHeight - 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: screenWidth - 32,
    height: screenHeight - 250,
  },
  filePreview: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  fileIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  fileIconText: {
    fontSize: 32,
  },
  filePreviewName: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  filePreviewType: {
    fontSize: 14,
    marginBottom: 4,
  },
  filePreviewSize: {
    fontSize: 14,
    marginBottom: 24,
  },
  openButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  openButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  instructions: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  instructionsText: {
    fontSize: 12,
    textAlign: 'center',
  },
});