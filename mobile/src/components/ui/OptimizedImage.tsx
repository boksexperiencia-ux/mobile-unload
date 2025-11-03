import React from 'react';
import { Image, ImageProps, ImageStyle, ViewStyle, View, ActivityIndicator, ImageURISource, Dimensions, StyleProp } from 'react-native';
import { SaveFormat } from 'expo-image-manipulator';
import { getOptimizedImageUri } from '../../services/performance/imageOptimization';
import { memoryManager } from '../../services/performance/memoryManager';

export interface OptimizedImageProps extends Omit<ImageProps, 'source'> {
  source: ImageURISource | number;
  cacheKey?: string;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: SaveFormat;
  placeholder?: ImageURISource | number;
}

interface EnhancedOptimizedImageProps extends OptimizedImageProps {
  style?: StyleProp<ImageStyle>;
  loadingStyle?: StyleProp<ViewStyle>;
  errorStyle?: StyleProp<ViewStyle>;
  showLoadingIndicator?: boolean;
  loadingIndicatorColor?: string;
  loadingIndicatorSize?: 'small' | 'large';
  onLoadStart?: () => void;
  onLoadEnd?: () => void;
  onError?: (error: any) => void;
}

export const OptimizedImage: React.FC<EnhancedOptimizedImageProps> = ({
  source,
  cacheKey,
  maxWidth,
  maxHeight,
  quality,
  format,
  placeholder,
  style,
  loadingStyle,
  errorStyle,
  showLoadingIndicator = true,
  loadingIndicatorColor = '#8B5CF6',
  loadingIndicatorSize = 'small',
  onLoadStart,
  onLoadEnd,
  onError,
  ...props
}) => {
  const [optimizedUri, setOptimizedUri] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    const loadOptimizedImage = async () => {
      try {
        setIsLoading(true);
        setHasError(false);
        onLoadStart?.();
        
        if (typeof source === 'number') {
          // Local image, use as-is
          setOptimizedUri(source as any);
          setIsLoading(false);
          onLoadEnd?.();
          return;
        }
        
        const uri = (source as ImageURISource).uri;
        if (!uri) {
          setHasError(true);
          setIsLoading(false);
          onError?.(new Error('No URI provided'));
          return;
        }
        
        const optimized = await getOptimizedImageUri(uri, {
          cacheKey,
          maxWidth,
          maxHeight,
          quality,
          format,
        });
        
        setOptimizedUri(optimized);
        setIsLoading(false);
        onLoadEnd?.();
      } catch (err) {
        console.error('Error loading optimized image:', err);
        setHasError(true);
        setIsLoading(false);
        onError?.(err);
      }
    };

    loadOptimizedImage();
  }, [source, cacheKey, maxWidth, maxHeight, quality, format, onLoadStart, onLoadEnd, onError]);

  const containerStyle: ViewStyle = {
    position: 'relative',
    ...(typeof style === 'object' ? (style as ViewStyle) : {}),
  };

  const loadingContainerStyle: ViewStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 245, 245, 0.8)',
    ...(typeof loadingStyle === 'object' ? (loadingStyle as ViewStyle) : {}),
  };

  if (isLoading) {
    return (
      <View style={containerStyle}>
        {placeholder && <Image {...props} source={placeholder} style={style} />}
        {showLoadingIndicator && (
          <View style={loadingContainerStyle}>
            <ActivityIndicator 
              size={loadingIndicatorSize} 
              color={loadingIndicatorColor} 
            />
          </View>
        )}
      </View>
    );
  }

  if (hasError || !optimizedUri) {
    return placeholder ? <Image {...props} source={placeholder} style={style} /> : null;
  }

  return (
    <Image
      {...props}
      source={typeof optimizedUri === 'string' ? { uri: optimizedUri } : optimizedUri}
      style={style}
    />
  );
};

// Avatar component with optimized image loading
export const OptimizedAvatar: React.FC<{
  source: OptimizedImageProps['source'];
  size: number;
  style?: ImageStyle;
  borderRadius?: number;
}> = ({ source, size, style, borderRadius }) => {
  const avatarStyle: ImageStyle = {
    width: size,
    height: size,
    borderRadius: borderRadius ?? size / 2,
    ...style,
  };

  return (
    <OptimizedImage
      source={source}
      style={avatarStyle}
      maxWidth={size * 2} // 2x for retina displays
      maxHeight={size * 2}
      quality={0.9}
      showLoadingIndicator={true}
      loadingIndicatorSize="small"
    />
  );
};

// Thumbnail component for lists
export const OptimizedThumbnail: React.FC<{
  source: OptimizedImageProps['source'];
  width: number;
  height: number;
  style?: ImageStyle;
}> = ({ source, width, height, style }) => {
  const thumbnailStyle: ImageStyle = {
    width,
    height,
    ...style,
  };

  return (
    <OptimizedImage
      source={source}
      style={thumbnailStyle}
      maxWidth={width * 2}
      maxHeight={height * 2}
      quality={0.7} // Lower quality for thumbnails
      showLoadingIndicator={true}
      loadingIndicatorSize="small"
    />
  );
};

// Hero image component for full-width images
export const OptimizedHeroImage: React.FC<{
  source: OptimizedImageProps['source'];
  aspectRatio?: number;
  style?: ImageStyle;
}> = ({ source, aspectRatio = 16/9, style }) => {
  const { width: screenWidth } = Dimensions.get('window');
  
  const heroStyle: ImageStyle = {
    width: '100%',
    aspectRatio,
    ...style,
  };

  return (
    <OptimizedImage
      source={source}
      style={heroStyle}
      maxWidth={Math.min(screenWidth * 2, 800)} // Responsive max width
      maxHeight={Math.min(screenWidth * 2 / aspectRatio, 450)}
      quality={0.85}
      showLoadingIndicator={true}
      loadingIndicatorSize="large"
    />
  );
};

// Progressive image loading component
export const ProgressiveImage: React.FC<{
  source: OptimizedImageProps['source'];
  lowQualitySource?: OptimizedImageProps['source'];
  style?: ImageStyle;
  onLoadComplete?: () => void;
}> = ({ source, lowQualitySource, style, onLoadComplete }) => {
  const [isHighQualityLoaded, setIsHighQualityLoaded] = React.useState(false);
  const [isLowQualityLoaded, setIsLowQualityLoaded] = React.useState(false);

  React.useEffect(() => {
    // Register cleanup task for memory management
    const unregister = memoryManager.registerCleanupTask(() => {
      setIsHighQualityLoaded(false);
      setIsLowQualityLoaded(false);
    });

    return unregister;
  }, []);

  return (
    <View style={style}>
      {/* Low quality image (loads first) */}
      {lowQualitySource && !isHighQualityLoaded && (
        <OptimizedImage
          source={lowQualitySource}
          style={[style, { position: 'absolute' }]}
          quality={0.3}
          onLoadEnd={() => setIsLowQualityLoaded(true)}
        />
      )}
      
      {/* High quality image */}
      <OptimizedImage
        source={source}
        style={[style, { opacity: isHighQualityLoaded ? 1 : 0 }]}
        quality={0.9}
        onLoadEnd={() => {
          setIsHighQualityLoaded(true);
          onLoadComplete?.();
        }}
      />
      
      {/* Loading indicator */}
      {!isLowQualityLoaded && !isHighQualityLoaded && (
        <View style={[
          style,
          {
            position: 'absolute',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#f5f5f5',
          }
        ]}>
          <ActivityIndicator size="small" color="#8B5CF6" />
        </View>
      )}
    </View>
  );
};

// Image gallery with lazy loading
export const OptimizedImageGallery: React.FC<{
  images: Array<{ uri: string; thumbnail?: string }>;
  itemWidth: number;
  itemHeight: number;
  onImagePress?: (index: number) => void;
}> = ({ images, itemWidth, itemHeight, onImagePress }) => {
  const [visibleRange, setVisibleRange] = React.useState({ start: 0, end: 5 });

  const renderImage = React.useCallback((item: { uri: string; thumbnail?: string }, index: number) => {
    const isVisible = index >= visibleRange.start && index <= visibleRange.end;
    
    if (!isVisible) {
      return (
        <View
          key={index}
          style={{
            width: itemWidth,
            height: itemHeight,
            backgroundColor: '#f5f5f5',
            margin: 4,
          }}
        />
      );
    }

    return (
      <ProgressiveImage
        key={index}
        source={{ uri: item.uri }}
        lowQualitySource={item.thumbnail ? { uri: item.thumbnail } : undefined}
        style={{
          width: itemWidth,
          height: itemHeight,
          margin: 4,
        }}
      />
    );
  }, [visibleRange, itemWidth, itemHeight]);

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {images.map(renderImage)}
    </View>
  );
};