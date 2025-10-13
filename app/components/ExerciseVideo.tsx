import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
} from 'react-native';

const { width } = Dimensions.get('window');

interface ExerciseVideoProps {
  onProFeatureClick?: () => void;
}

const ExerciseVideo: React.FC<ExerciseVideoProps> = ({ 
  onProFeatureClick 
}) => {
  const handlePress = () => {
    if (onProFeatureClick) {
      onProFeatureClick();
    }
  };

  return (
    <View style={styles.container}>
      {/* Video placeholder with blur effect */}
      <View style={styles.videoContainer}>
        <View style={styles.videoPlaceholder}>
          <Text style={styles.videoPlaceholderText}>📹</Text>
        </View>
        
        {/* Blur overlay */}
        <View style={styles.blurOverlay}>
          <TouchableOpacity style={styles.unlockButton} onPress={handlePress}>
            <View style={styles.lockIcon}>
              <Text style={styles.lockText}>🔒</Text>
            </View>
            <Text style={styles.unlockTitle}>Premium Feature</Text>
            <Text style={styles.unlockSubtitle}>
              Unlock HD exercise videos with proper form demonstrations
            </Text>
            <View style={styles.proTag}>
              <Text style={styles.proTagText}>✨ Upgrade to Pro</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  videoContainer: {
    height: 230,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#333',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#444',
  },
  videoPlaceholderText: {
    fontSize: 48,
    opacity: 0.3,
  },
  blurOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(10px)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  unlockButton: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingVertical: 20,
  },
  lockIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  lockText: {
    fontSize: 24,
    color: 'white',
  },
  unlockTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  unlockSubtitle: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  proTag: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  proTagText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default ExerciseVideo;
