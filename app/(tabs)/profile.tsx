import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ImageBackground,
} from 'react-native';
import { resetOnboarding, useAppDispatch, useAppSelector } from '../../store';
import EditProfileModal from '../components/modals/EditProfileModal';
import AuthModal from '../components/auth/AuthModal';
import { useAuth } from '../contexts/AuthContext';
import { useFocusEffect } from '@react-navigation/native';
import SlideInView from '../components/SlideInView';
import { useTabTransition } from '../contexts/TabTransitionContext';
import { getTabIndex } from '../utils/tabOrder';

export default function ProfileTab() {
  const dispatch = useAppDispatch();
  const userPreferences = useAppSelector((state) => state.userOnboarding);
  const [workoutPlan, setWorkoutPlan] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const { user, loading, isPro, signOut } = useAuth();
  const { setCurrentIndex } = useTabTransition();

  const handleEditModalClose = () => {
    setShowEditModal(false);
    // Reload workout plan in case preferences changed
    loadWorkoutPlan();
  };

  useEffect(() => {
    loadWorkoutPlan();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      setCurrentIndex(getTabIndex('profile'));
    }, [])
  );

  const loadWorkoutPlan = async () => {
    try {
      const storedPlan = await AsyncStorage.getItem('currentWorkoutPlan');
      if (storedPlan) {
        setWorkoutPlan(JSON.parse(storedPlan));
      }
    } catch (error) {
      console.error('Failed to load workout plan:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      Alert.alert('Success', 'Signed out successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleResetApp = () => {
    Alert.alert(
      'Reset App',
      'This will delete all your progress and workout data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              dispatch(resetOnboarding());
              
              // Force navigation back to root to trigger onboarding
              router.replace('/');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset app data');
            }
          },
        },
      ]
    );
  };

  const handleClearWorkoutPlan = () => {
    Alert.alert(
      'Clear Workout Plan',
      'This will delete your current workout plan but keep your preferences. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await Promise.all([
                AsyncStorage.removeItem('currentWorkoutPlan'),
                AsyncStorage.removeItem('workoutProgress'),
                AsyncStorage.removeItem('planMetadata'),
              ]);
              setWorkoutPlan(null);
              Alert.alert('Success', 'Workout plan cleared!');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear workout plan');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <SlideInView>
        <View style={styles.container}>
          <ImageBackground
            source={require('../../assets/images/header-bg.png')}
            resizeMode="cover"
            style={styles.header}
          >
            <View style={styles.headerOverlay} />
            <Text style={styles.headerTitle}>Profile</Text>
            <Text style={styles.headerSubtitle}>Loading...</Text>
          </ImageBackground>
        </View>
      </SlideInView>
    );
  }

  if (!user) {
    return (
      <SlideInView>
        <ScrollView style={styles.container}>
          {/* Header */}
          <ImageBackground
            source={require('../../assets/images/header-bg.png')}
            resizeMode="cover"
            style={styles.header}
          >
            <View style={styles.headerOverlay} />
            <Text style={styles.headerTitle}>Profile</Text>
            <Text style={styles.headerSubtitle}>Sign in to unlock features</Text>
          </ImageBackground>

          {/* Sign In Prompt */}
          <View style={styles.section}>
            <View style={styles.authPromptCard}>
              <Text style={styles.authPromptTitle}>🔐 Account Required</Text>
              <Text style={styles.authPromptText}>
                Sign in to access premium features like exercise videos, personalized coaching, and progress sync across devices.
              </Text>
              <TouchableOpacity 
                style={styles.authButton} 
                onPress={() => setShowAuthModal(true)}
              >
                <Text style={styles.authButtonText}>Sign In / Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Limited Features */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Without Account</Text>
            
            <View style={styles.preferenceCard}>
              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Basic Workouts:</Text>
                <Text style={styles.preferenceValue}>✅ Available</Text>
              </View>
              
              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Exercise Videos:</Text>
                <Text style={styles.preferenceValue}>🔒 Pro Only</Text>
              </View>
              
              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>Progress Sync:</Text>
                <Text style={styles.preferenceValue}>🔒 Pro Only</Text>
              </View>
              
              <View style={styles.preferenceRow}>
                <Text style={styles.preferenceLabel}>AI Coaching:</Text>
                <Text style={styles.preferenceValue}>🔒 Pro Only</Text>
              </View>
            </View>
          </View>

          <AuthModal 
            visible={showAuthModal} 
            onClose={() => setShowAuthModal(false)} 
          />
        </ScrollView>
      </SlideInView>
    );
  }

  return (
    <SlideInView>
      <ScrollView style={styles.container}>
      {/* Header */}
      <ImageBackground
        source={require('../../assets/images/header-bg.png')}
        resizeMode="cover"
        style={styles.header}
      >
        <View style={styles.headerOverlay} />
        <Text style={styles.headerTitle}>Profile</Text>
        <Text style={styles.headerSubtitle}>
          {user.displayName ? `Welcome, ${user.displayName}!` : 'Manage your fitness journey'}
        </Text>
      </ImageBackground>

      {/* Account Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <View style={styles.accountCard}>
          <View style={styles.accountRow}>
            <Text style={styles.accountLabel}>Email:</Text>
            <Text style={styles.accountValue}>{user.email}</Text>
          </View>
          
          <View style={styles.accountRow}>
            <Text style={styles.accountLabel}>Status:</Text>
            <Text style={[styles.accountValue, isPro ? styles.proText : styles.freeText]}>
              {isPro ? '✨ Pro Member' : '🆓 Free User'}
            </Text>
          </View>
          
          <View style={styles.accountRow}>
            <Text style={styles.accountLabel}>Verified:</Text>
            <Text style={styles.accountValue}>
              {user.emailVerified ? '✅ Verified' : '❌ Unverified'}
            </Text>
          </View>
        </View>
        
        {!isPro && (
          <TouchableOpacity style={styles.upgradeButton}>
            <Text style={styles.upgradeButtonText}>⭐ Upgrade to Pro</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
          <Text style={styles.signOutButtonText}>🚪 Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* User Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Preferences</Text>
        
        <View style={styles.preferenceCard}>
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Primary Goal:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.primaryObjective}</Text>
          </View>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Training Age:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.trainingAge}</Text>
          </View>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Training Days:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.availableTrainingDays}</Text>
          </View>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Session Duration:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.sessionDurationConstraints}</Text>
          </View>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Preferred Time:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.preferredTimeOfDay}</Text>
          </View>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Training Style:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.preferredTrainingStyle}</Text>
          </View>
          
          <View style={styles.preferenceRow}>
            <Text style={styles.preferenceLabel}>Environment:</Text>
            <Text style={styles.preferenceValue}>{userPreferences.trainingEnvironment}</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.editButton} onPress={() => setShowEditModal(true)}>
          <Text style={styles.editButtonText}>✏️ Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Current Plan Info */}
      {workoutPlan && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Plan</Text>
          
          <View style={styles.planCard}>
            <Text style={styles.planTitle}>{workoutPlan.user_goal} Plan</Text>
            <Text style={styles.planDetail}>Duration: {workoutPlan.plan_duration_weeks} weeks</Text>
            <Text style={styles.planDetail}>Difficulty: {workoutPlan.difficulty_level}</Text>
            <Text style={styles.planDetail}>Started: {new Date(workoutPlan.start_date).toLocaleDateString()}</Text>
          </View>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Actions</Text>
        
        {workoutPlan && (
          <TouchableOpacity style={styles.actionButton} onPress={handleClearWorkoutPlan}>
            <Text style={styles.actionButtonText}>🗑️ Clear Workout Plan</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={handleResetApp}>
          <Text style={[styles.actionButtonText, styles.dangerButtonText]}>⚠️ Reset App</Text>
        </TouchableOpacity>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>AI Fitness Trainer</Text>
          <Text style={styles.infoSubtext}>Personalized workouts powered by AI</Text>
          <Text style={styles.infoSubtext}>Version 1.0.0</Text>
        </View>
      </View>

      <EditProfileModal 
        visible={showEditModal} 
        onClose={handleEditModalClose} 
      />
      
      <AuthModal 
        visible={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
      </ScrollView>
    </SlideInView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  section: {
    margin: 20,
    marginBottom: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  preferenceCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  preferenceLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  preferenceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    textTransform: 'capitalize',
    flex: 1,
    textAlign: 'right',
  },
  planCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 20,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  planDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  actionButton: {
    backgroundColor: '#f1f3f4',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  dangerButton: {
    backgroundColor: '#ffebee',
    borderColor: '#ffcdd2',
  },
  dangerButtonText: {
    color: '#d32f2f',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 40,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  infoSubtext: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  editButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 16,
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  authPromptCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    alignItems: 'center',
    marginBottom: 20,
  },
  authPromptTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  authPromptText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  authButton: {
    backgroundColor: '#4a90e2',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  authButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  accountCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 16,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  accountLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  accountValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  proText: {
    color: '#ff9800',
  },
  freeText: {
    color: '#666',
  },
  upgradeButton: {
    backgroundColor: '#ff9800',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  signOutButton: {
    backgroundColor: '#f1f3f4',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
});
