import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { MessageAttachment } from '../../types/chat';

interface ImagePickerProps {
  onImageSelected: (attachment: MessageAttachment) => void;
  onCancel: () => void;
}

export const ImagePickerComponent: React.FC<ImagePickerProps> = ({
  onImageSelected,
  onCancel,
}) => {
  const { colors } = useTheme();

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Sorry, we need camera roll permissions to select images.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const requestCameraPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Sorry, we need camera permissions to take photos.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const pickImageFromLibrary = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        allowsMultipleSelection: false,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const attachment: MessageAttachment = {
          id: `img_${Date.now()}`,
          name: asset.fileName || `image_${Date.now()}.jpg`,
          url: asset.uri,
          type: asset.type || 'image/jpeg',
          size: asset.fileSize || 0,
          thumbnailUrl: asset.uri,
        };

        onImageSelected(attachment);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image from library');
      console.error('Image picker error:', error);
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestCameraPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const attachment: MessageAttachment = {
          id: `img_${Date.now()}`,
          name: `photo_${Date.now()}.jpg`,
          url: asset.uri,
          type: 'image/jpeg',
          size: asset.fileSize || 0,
          thumbnailUrl: asset.uri,
        };

        onImageSelected(attachment);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
      console.error('Camera error:', error);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>Select Image</Text>
        <TouchableOpacity onPress={onCancel}>
          <Text style={[styles.cancelButton, { color: colors.mutedForeground }]}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.options}>
        <TouchableOpacity
          style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={takePhoto}
        >
          <View style={[styles.optionIcon, { backgroundColor: colors.primary }]}>
            <Text style={styles.optionIconText}>📷</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={[styles.optionTitle, { color: colors.foreground }]}>Take Photo</Text>
            <Text style={[styles.optionDescription, { color: colors.mutedForeground }]}>
              Use your camera to take a new photo
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.option, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={pickImageFromLibrary}
        >
          <View style={[styles.optionIcon, { backgroundColor: colors.secondary }]}>
            <Text style={styles.optionIconText}>🖼️</Text>
          </View>
          <View style={styles.optionContent}>
            <Text style={[styles.optionTitle, { color: colors.foreground }]}>Choose from Library</Text>
            <Text style={[styles.optionDescription, { color: colors.mutedForeground }]}>
              Select an image from your photo library
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  cancelButton: {
    fontSize: 20,
    fontWeight: 'bold',
    padding: 4,
  },
  options: {
    padding: 20,
    gap: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionIconText: {
    fontSize: 20,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
});