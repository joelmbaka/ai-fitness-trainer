import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { setOnboardingCompleted, useAppDispatch, useAppSelector } from '../../store';
import StorageManager from '../utils/storage';

interface DebugMenuProps {
  visible?: boolean;
}

const DebugMenu: React.FC<DebugMenuProps> = ({ visible = false }) => {
  const [showMenu, setShowMenu] = useState(visible);
  const dispatch = useAppDispatch();
  const { isOnboardingCompleted } = useAppSelector(state => state.userOnboarding);
  const { currentDay } = useAppSelector(state => state.workout);

  if (!showMenu) {
    return (
      <TouchableOpacity 
        style={styles.debugButton}
        onPress={() => setShowMenu(true)}
      >
        <Text style={styles.debugButtonText}>🔧</Text>
      </TouchableOpacity>
    );
  }

  const handleResetOnboarding = async () => {
    Alert.alert(
      'Reset Onboarding',
      'This will clear all data and restart the onboarding process. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await StorageManager.resetOnboarding();
            // Optionally reload the app or dispatch reset actions
            dispatch(setOnboardingCompleted(false));
            setShowMenu(false);
          },
        },
      ]
    );
  };

  const handleShowStorageInfo = async () => {
    await StorageManager.getStorageInfo();
    Alert.alert('Storage Info', 'Check console for detailed storage information');
  };

  return (
    <View style={styles.container}>
      <View style={styles.menu}>
        <Text style={styles.title}>Debug Menu</Text>
        
        <View style={styles.statusSection}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text style={styles.statusValue}>
            Onboarding: {isOnboardingCompleted ? 'Completed' : 'Not Completed'}
          </Text>
          <Text style={styles.statusValue}>Current Day: {currentDay}</Text>
        </View>

        <TouchableOpacity style={styles.menuButton} onPress={handleResetOnboarding}>
          <Text style={styles.menuButtonText}>Reset Onboarding</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.menuButton} onPress={handleShowStorageInfo}>
          <Text style={styles.menuButtonText}>Show Storage Info</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.menuButton, styles.closeButton]} 
          onPress={() => setShowMenu(false)}
        >
          <Text style={[styles.menuButtonText, styles.closeButtonText]}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  debugButton: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ff6b6b',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  debugButtonText: {
    fontSize: 20,
  },
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  menu: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    margin: 20,
    maxWidth: 300,
    width: '90%',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  statusSection: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderRadius: 5,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 5,
  },
  statusValue: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  menuButton: {
    backgroundColor: '#4a90e2',
    padding: 12,
    borderRadius: 5,
    marginBottom: 10,
    alignItems: 'center',
  },
  menuButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: '#666',
  },
  closeButtonText: {
    color: 'white',
  },
});

export default DebugMenu;
