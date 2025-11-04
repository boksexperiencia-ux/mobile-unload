import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

interface ImageItem {
  id: string;
  uri: string;
  title?: string;
  description?: string;
}

interface ImageGalleryProps {
  images?: ImageItem[];
  title?: string;
  onImagePress?: (image: ImageItem) => void;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({ 
  images = [
    { id: '1', uri: 'https://via.placeholder.com/300x200/8B5CF6/FFFFFF?text=Image+1', title: 'Sample Image 1' },
    { id: '2', uri: 'https://via.placeholder.com/300x200/10B981/FFFFFF?text=Image+2', title: 'Sample Image 2' },
    { id: '3', uri: 'https://via.placeholder.com/300x200/F59E0B/FFFFFF?text=Image+3', title: 'Sample Image 3' },
    { id: '4', uri: 'https://via.placeholder.com/300x200/EF4444/FFFFFF?text=Image+4', title: 'Sample Image 4' },
  ],
  title = 'Photo Gallery',
  onImagePress
}) => {
  const { colors } = useTheme();
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleImagePress = (image: ImageItem) => {
    if (onImagePress) {
      onImagePress(image);
    } else {
      setSelectedImage(image);
      setModalVisible(true);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  const renderImageItem = (image: ImageItem) => {
    return (
      <TouchableOpacity
        key={image.id}
        style={styles.imageContainer}
        onPress={() => handleImagePress(image)}
        activeOpacity={0.8}
      >
        <Image source={{ uri: image.uri }} style={styles.image} resizeMode="cover" />
        {image.title && (
          <View style={styles.imageOverlay}>
            <Text style={styles.imageTitle} numberOfLines={1}>
              {image.title}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      
      <ScrollView 
        style={styles.galleryContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {images.map(renderImageItem)}
        </View>
      </ScrollView>

      {/* Full Screen Image Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity style={styles.modalBackdrop} onPress={closeModal}>
            <View style={styles.modalContent}>
              {selectedImage && (
                <>
                  <Image 
                    source={{ uri: selectedImage.uri }} 
                    style={styles.fullScreenImage} 
                    resizeMode="contain"
                  />
                  {selectedImage.title && (
                    <View style={styles.modalInfo}>
                      <Text style={styles.modalTitle}>{selectedImage.title}</Text>
                      {selectedImage.description && (
                        <Text style={styles.modalDescription}>{selectedImage.description}</Text>
                      )}
                    </View>
                  )}
                </>
              )}
            </View>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  galleryContainer: {
    maxHeight: 300,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  imageContainer: {
    width: '48%',
    aspectRatio: 1,
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
  },
  imageTitle: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.9,
    height: height * 0.8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '100%',
    height: '80%',
  },
  modalInfo: {
    padding: 16,
    alignItems: 'center',
  },
  modalTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDescription: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.8,
  },
});

export default ImageGallery;