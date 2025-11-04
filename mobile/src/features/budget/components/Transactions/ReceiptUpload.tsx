import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../../../../app/contexts/ThemeContext';
import { Button } from '../../../../components/ui/Button';
import { Card } from '../../../../components/ui/Card';

export interface ReceiptUploadProps {
  existingReceipt?: string;
  onUpload: (file: File) => void;
  onRemove?: () => void;
  disabled?: boolean;
}

export function ReceiptUpload({
  existingReceipt,
  onUpload,
  onRemove,
  disabled = false,
}: ReceiptUploadProps) {
  const { colors } = useTheme();
  const [isUploading, setIsUploading] = useState(false);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant camera roll permissions to upload receipts.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const handleImagePicker = async () => {
    if (disabled) return;

    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      // Convert to File object for upload
      const file = {
        uri: asset.uri,
        type: 'image/jpeg',
        name: 'receipt.jpg',
      } as any;
      
      setIsUploading(true);
      try {
        await onUpload(file);
      } catch (error) {
        Alert.alert('Upload Failed', 'Failed to upload receipt. Please try again.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleCameraPicker = async () => {
    if (disabled) return;

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Please grant camera permissions to take receipt photos.',
        [{ text: 'OK' }]
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const file = {
        uri: asset.uri,
        type: 'image/jpeg',
        name: 'receipt.jpg',
      } as any;
      
      setIsUploading(true);
      try {
        await onUpload(file);
      } catch (error) {
        Alert.alert('Upload Failed', 'Failed to upload receipt. Please try again.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleDocumentPicker = async () => {
    if (disabled) return;

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const file = {
          uri: asset.uri,
          type: asset.mimeType,
          name: asset.name,
        } as any;
        
        setIsUploading(true);
        try {
          await onUpload(file);
        } catch (error) {
          Alert.alert('Upload Failed', 'Failed to upload document. Please try again.');
        } finally {
          setIsUploading(false);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const showUploadOptions = () => {
    Alert.alert(
      'Upload Receipt',
      'Choose how you want to add your receipt',
      [
        { text: 'Take Photo', onPress: handleCameraPicker },
        { text: 'Choose from Library', onPress: handleImagePicker },
        { text: 'Browse Files', onPress: handleDocumentPicker },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleRemove = () => {
    if (!onRemove) return;

    Alert.alert(
      'Remove Receipt',
      'Are you sure you want to remove this receipt?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: onRemove },
      ]
    );
  };

  if (existingReceipt) {
    return (
      <Card style={styles.container}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Receipt
        </Text>
        <View style={styles.receiptContainer}>
          <Image
            source={{ uri: existingReceipt }}
            style={styles.receiptImage}
            resizeMode="cover"
          />
          <View style={styles.receiptActions}>
            <TouchableOpacity
              onPress={() => {/* Open full screen view */}}
              style={[styles.receiptButton, { backgroundColor: colors.muted }]}
            >
              <Ionicons name="eye" size={20} color={colors.foreground} />
            </TouchableOpacity>
            {onRemove && (
              <TouchableOpacity
                onPress={handleRemove}
                style={[styles.receiptButton, { backgroundColor: colors.destructive + '20' }]}
              >
                <Ionicons name="trash" size={20} color={colors.destructive} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card style={styles.container}>
      <Text style={[styles.title, { color: colors.foreground }]}>
        Receipt (Optional)
      </Text>
      <TouchableOpacity
        onPress={showUploadOptions}
        style={[
          styles.uploadArea,
          { 
            borderColor: colors.border,
            backgroundColor: colors.muted + '50',
          },
          disabled && { opacity: 0.6 }
        ]}
        disabled={disabled || isUploading}
      >
        <Ionicons
          name="cloud-upload-outline"
          size={32}
          color={colors.mutedForeground}
        />
        <Text style={[styles.uploadText, { color: colors.mutedForeground }]}>
          {isUploading ? 'Uploading...' : 'Tap to add receipt'}
        </Text>
        <Text style={[styles.uploadSubtext, { color: colors.mutedForeground }]}>
          Photo, PDF, or other document
        </Text>
      </TouchableOpacity>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    // Card styles handled by Card component
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  uploadArea: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8,
  },
  uploadSubtext: {
    fontSize: 12,
    marginTop: 4,
  },
  receiptContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  receiptActions: {
    flexDirection: 'row',
    gap: 8,
  },
  receiptButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});