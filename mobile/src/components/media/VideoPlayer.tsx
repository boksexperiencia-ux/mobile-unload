import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTheme } from '../../../app/contexts/ThemeContext';
import { useI18n } from '@/i18n/hooks';

interface VideoPlayerProps {
  videoUri?: string;
  title?: string;
  thumbnail?: string;
  onPlay?: () => void;
  onPause?: () => void;
  onFullScreen?: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ 
  videoUri = 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
  title = 'Sample Video',
  thumbnail,
  onPlay,
  onPause,
  onFullScreen
}) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(120); // Mock duration in seconds

  const handlePlayPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      onPause?.();
    } else {
      setIsPlaying(true);
      onPlay?.();
    }
  };

  const handleFullScreen = () => {
    Alert.alert(t('common:buttons.share', 'Full Screen'), t('common:media.video.fullScreenFunctionality', 'Full screen video player coming soon'));
    onFullScreen?.();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      
      <View style={styles.videoContainer}>
        {/* Video Placeholder */}
        <View style={[styles.videoPlaceholder, { backgroundColor: colors.background }]}>
          <TouchableOpacity 
            style={styles.playButton}
            onPress={handlePlayPause}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? '⏸️' : '▶️'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.fullScreenButton}
            onPress={handleFullScreen}
          >
            <Text style={styles.fullScreenButtonText}>⛶</Text>
          </TouchableOpacity>
        </View>
        
        {/* Video Controls */}
        <View style={styles.controls}>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progress, 
                  { width: `${(currentTime / duration) * 100}%` }
                ]} 
              />
            </View>
          </View>
          
          <View style={styles.timeContainer}>
            <Text style={[styles.timeText, { color: colors.text }]}>
              {formatTime(currentTime)} / {formatTime(duration)}
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.videoInfo}>
        <Text style={[styles.videoDescription, { color: colors.text }]}>
          {t('common:media.video.description', 'Video player component - Ready for integration with video libraries like react-native-video')}
        </Text>
      </View>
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
  videoContainer: {
    marginBottom: 12,
  },
  videoPlaceholder: {
    aspectRatio: 16 / 9,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(139, 92, 246, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    fontSize: 24,
    color: 'white',
  },
  fullScreenButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenButtonText: {
    fontSize: 16,
    color: 'white',
  },
  controls: {
    paddingHorizontal: 8,
  },
  progressContainer: {
    marginBottom: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 2,
  },
  timeContainer: {
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    opacity: 0.7,
  },
  videoInfo: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  videoDescription: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 16,
  },
});

export default VideoPlayer;