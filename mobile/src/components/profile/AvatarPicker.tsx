import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useI18n } from '@/i18n/hooks';
import { avatarService } from '@/services/avatarService';
import { PresetAvatar } from '@/types/avatar';

const { width } = Dimensions.get('window');
const AVATAR_SIZE = (width - 80) / 4; // 4 avatars per row with spacing

interface AvatarPickerProps {
  isVisible: boolean;
  currentAvatarUrl?: string;
  userId: string;
  userLevel?: number;
  onClose: () => void;
  onSelect: (avatarUrl: string, avatarType: 'upload' | 'preset' | 'ai') => void;
  mode?: 'pro' | 'play';
}

type Tab = 'photo' | 'presets' | 'ai';
type PresetCategory = 'all' | 'animals' | 'heroes' | 'space' | 'general';

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
  isVisible,
  currentAvatarUrl,
  userId,
  userLevel = 1,
  onClose,
  onSelect,
  mode = 'play',
}) => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>('photo');
  const [selectedCategory, setSelectedCategory] = useState<PresetCategory>('all');
  const [presetAvatars, setPresetAvatars] = useState<PresetAvatar[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentAvatarUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Colors based on mode
  const colors = {
    pro: {
      primary: '#3B82F6',
      background: '#FFFFFF',
      border: '#E5E7EB',
      text: '#1F2937',
      textSecondary: '#6B7280',
      tabActive: '#3B82F6',
      tabInactive: '#E5E7EB',
    },
    play: {
      primary: '#8B5CF6',
      background: '#FFFFFF',
      border: '#C7D2FE',
      text: '#1F2937',
      textSecondary: '#6B7280',
      tabActive: '#8B5CF6',
      tabInactive: '#E0E7FF',
    },
  };

  const theme = colors[mode];

  // Load preset avatars
  useEffect(() => {
    if (activeTab === 'presets') {
      loadPresetAvatars();
    }
  }, [activeTab, selectedCategory, userLevel]);

  const loadPresetAvatars = async () => {
    try {
      setIsLoading(true);
      const avatars = await avatarService.getPresetAvatars(userLevel);

      // Filter by category if not 'all'
      const filteredAvatars = selectedCategory === 'all'
        ? avatars
        : avatars.filter(a => a.category === selectedCategory);

      setPresetAvatars(filteredAvatars);
    } catch (error) {
      console.error('Error loading preset avatars:', error);
      Alert.alert('Error', 'Failed to load preset avatars');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickFromCamera = async () => {
    try {
      setIsLoading(true);
      setUploadProgress(0);
      const imageUri = await avatarService.pickFromCamera();

      if (imageUri) {
        setPreviewUrl(imageUri);
        // Auto-save on selection with progress tracking
        const result = await avatarService.uploadAvatar(userId, imageUri, (progress) => {
          setUploadProgress(progress);
        });
        onSelect(result.url, 'upload');
      }
    } catch (error: any) {
      console.error('Error picking from camera:', error);
      Alert.alert('Error', error.message || 'Failed to pick image from camera');
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  const handlePickFromGallery = async () => {
    try {
      setIsLoading(true);
      setUploadProgress(0);
      const imageUri = await avatarService.pickFromGallery();

      if (imageUri) {
        setPreviewUrl(imageUri);
        // Auto-save on selection with progress tracking
        const result = await avatarService.uploadAvatar(userId, imageUri, (progress) => {
          setUploadProgress(progress);
        });
        onSelect(result.url, 'upload');
      }
    } catch (error: any) {
      console.error('Error picking from gallery:', error);
      Alert.alert('Error', error.message || 'Failed to pick image from gallery');
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  const handleSelectPreset = async (presetId: string, presetUrl: string, isLocked: boolean) => {
    if (isLocked) {
      Alert.alert(
        t('profile:messages.avatarLocked', 'Avatar Locked'),
        t('profile:messages.avatarLockedDescription', 'Reach the required level to unlock this avatar.')
      );
      return;
    }

    try {
      setIsLoading(true);
      setPreviewUrl(presetUrl);
      const result = await avatarService.selectPresetAvatar(userId, presetId);
      onSelect(result.url, 'preset');
    } catch (error: any) {
      console.error('Error selecting preset:', error);
      Alert.alert('Error', error.message || 'Failed to select preset avatar');
    } finally {
      setIsLoading(false);
    }
  };

  const renderTabButton = (tab: Tab, icon: keyof typeof Ionicons.glyphMap, label: string) => {
    const isActive = activeTab === tab;

    return (
      <TouchableOpacity
        key={tab}
        style={[
          styles.tabButton,
          {
            backgroundColor: isActive ? theme.tabActive : theme.tabInactive,
            borderColor: isActive ? theme.tabActive : theme.border,
          },
        ]}
        onPress={() => setActiveTab(tab)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={icon}
          size={20}
          color={isActive ? '#FFFFFF' : theme.textSecondary}
        />
        <Text
          style={[
            styles.tabLabel,
            {
              color: isActive ? '#FFFFFF' : theme.textSecondary,
            },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderPhotoTab = () => (
    <View style={styles.tabContent}>
      {/* Preview */}
      <View style={styles.previewSection}>
        {previewUrl ? (
          <Image source={{ uri: previewUrl }} style={styles.previewImage} />
        ) : (
          <View style={[styles.previewPlaceholder, { borderColor: theme.border }]}>
            <Ionicons name="person" size={64} color={theme.textSecondary} />
          </View>
        )}
        <Text style={[styles.previewLabel, { color: theme.textSecondary }]}>
          {t('profile:actions.tapToChange', 'Tap to change avatar')}
        </Text>
      </View>

      {/* Upload Options */}
      <View style={styles.uploadOptions}>
        <TouchableOpacity
          style={[styles.uploadButton, { borderColor: theme.border }]}
          onPress={handlePickFromCamera}
          disabled={isLoading}
          activeOpacity={0.7}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('common:buttons.camera', 'Camera')}
          accessibilityHint={t('profile:avatarPicker.cameraHint', 'Double tap to take a photo with camera')}
          accessibilityState={{ disabled: isLoading }}
        >
          <Ionicons name="camera" size={32} color={theme.primary} />
          <Text style={[styles.uploadButtonText, { color: theme.text }]}>
            {t('common:buttons.camera', 'Camera')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.uploadButton, { borderColor: theme.border }]}
          onPress={handlePickFromGallery}
          disabled={isLoading}
          activeOpacity={0.7}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={t('common:buttons.gallery', 'Gallery')}
          accessibilityHint={t('profile:avatarPicker.galleryHint', 'Double tap to choose photo from gallery')}
          accessibilityState={{ disabled: isLoading }}
        >
          <Ionicons name="images" size={32} color={theme.primary} />
          <Text style={[styles.uploadButtonText, { color: theme.text }]}>
            {t('common:buttons.gallery', 'Gallery')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPresetsTab = () => (
    <View style={styles.tabContent}>
      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryScrollContent}
      >
        {(['all', 'animals', 'heroes', 'space', 'general'] as PresetCategory[]).map(category => {
          const isActive = selectedCategory === category;
          return (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                {
                  backgroundColor: isActive ? theme.tabActive : theme.background,
                  borderColor: isActive ? theme.tabActive : theme.border,
                },
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.categoryButtonText,
                  {
                    color: isActive ? '#FFFFFF' : theme.text,
                  },
                ]}
              >
                {t(`profile:avatarCategories.${category}`, category.charAt(0).toUpperCase() + category.slice(1))}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Avatar Grid */}
      {isLoading ? (
        <ActivityIndicator size="large" color={theme.primary} style={styles.loader} />
      ) : (
        <ScrollView style={styles.avatarGrid} contentContainerStyle={styles.avatarGridContent}>
          <View style={styles.avatarRow}>
            {presetAvatars.map(avatar => (
              <TouchableOpacity
                key={avatar.id}
                style={[
                  styles.avatarItem,
                  {
                    borderColor: previewUrl === avatar.url ? theme.primary : theme.border,
                    borderWidth: previewUrl === avatar.url ? 3 : 1,
                  },
                ]}
                onPress={() => handleSelectPreset(avatar.id, avatar.url, avatar.isLocked)}
                activeOpacity={0.7}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel={avatar.isLocked ? t('profile:avatarPicker.lockedAvatar', 'Locked avatar, requires level {{level}}', { level: avatar.unlockLevel }) : t('profile:avatarPicker.presetAvatar', 'Preset avatar {{rarity}}', { rarity: avatar.rarity || 'common' })}
                accessibilityHint={avatar.isLocked ? undefined : t('profile:avatarPicker.selectHint', 'Double tap to select this avatar')}
                accessibilityState={{ disabled: avatar.isLocked, selected: previewUrl === avatar.url }}
              >
                {avatar.isLocked ? (
                  <View style={[styles.lockedOverlay, { backgroundColor: theme.tabInactive }]}>
                    <Ionicons name="lock-closed" size={24} color={theme.textSecondary} />
                    <Text style={[styles.lockedText, { color: theme.textSecondary }]}>
                      Lvl {avatar.unlockLevel}
                    </Text>
                  </View>
                ) : (
                  <Image source={{ uri: avatar.thumbnailUrl }} style={styles.avatarImage} />
                )}
                {avatar.rarity && avatar.rarity !== 'common' && !avatar.isLocked && (
                  <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(avatar.rarity) }]}>
                    <Text style={styles.rarityBadgeText}>
                      {avatar.rarity.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );

  const renderAITab = () => (
    <View style={styles.tabContent}>
      <View style={styles.comingSoon}>
        <Ionicons name="sparkles" size={64} color={theme.textSecondary} />
        <Text style={[styles.comingSoonText, { color: theme.text }]}>
          {t('profile:aiAvatar.comingSoon', 'AI Avatar Generation')}
        </Text>
        <Text style={[styles.comingSoonSubtext, { color: theme.textSecondary }]}>
          {t('profile:aiAvatar.description', 'Create unique AI-generated avatars in the future!')}
        </Text>
      </View>
    </View>
  );

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'rare': return '#3B82F6';
      case 'epic': return '#8B5CF6';
      case 'legendary': return '#F59E0B';
      default: return '#9CA3AF';
    }
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
      accessible={true}
      accessibilityViewIsModal={true}
      accessibilityLabel={t('profile:actions.changeAvatar', 'Change Avatar')}
    >
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity 
            onPress={onClose} 
            style={styles.closeButton}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={t('common:buttons.close', 'Close')}
            accessibilityHint={t('profile:avatarPicker.closeHint', 'Double tap to close avatar picker')}
          >
            <Ionicons name="close" size={28} color={theme.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {t('profile:actions.changeAvatar', 'Change Avatar')}
          </Text>
          <View style={styles.closeButton} /> {/* Spacer */}
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {renderTabButton('photo', 'camera-outline', t('profile:avatarTabs.photo', 'Photo'))}
          {renderTabButton('presets', 'grid-outline', t('profile:avatarTabs.presets', 'Presets'))}
          {renderTabButton('ai', 'sparkles-outline', t('profile:avatarTabs.ai', 'AI'))}
        </View>

        {/* Tab Content */}
        {activeTab === 'photo' && renderPhotoTab()}
        {activeTab === 'presets' && renderPresetsTab()}
        {activeTab === 'ai' && renderAITab()}

        {/* Loading Overlay with Progress */}
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={theme.primary} />
            <Text style={[styles.loadingText, { color: '#FFFFFF' }]}>
              {uploadProgress > 0 
                ? t('profile:avatarPicker.uploading', 'Uploading... {{progress}}%', { progress: uploadProgress })
                : t('common:status.loading', 'Loading...')}
            </Text>
            {uploadProgress > 0 && (
              <View style={[styles.progressBar, { backgroundColor: 'rgba(255, 255, 255, 0.3)' }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${uploadProgress}%`,
                      backgroundColor: theme.primary 
                    }
                  ]} 
                />
              </View>
            )}
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  previewSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  previewImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  previewPlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewLabel: {
    fontSize: 14,
    marginTop: 12,
  },
  uploadOptions: {
    flexDirection: 'row',
    gap: 16,
  },
  uploadButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 24,
    borderRadius: 12,
    borderWidth: 2,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  categoryScroll: {
    marginBottom: 16,
  },
  categoryScrollContent: {
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  avatarGrid: {
    flex: 1,
  },
  avatarGridContent: {
    paddingBottom: 16,
  },
  avatarRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  avatarItem: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  lockedOverlay: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockedText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  rarityBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rarityBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  comingSoon: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  comingSoonSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  loader: {
    marginTop: 32,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    color: '#FFFFFF',
  },
  progressBar: {
    width: 200,
    height: 4,
    borderRadius: 2,
    marginTop: 16,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
