import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import store, { persistor, useAppSelector } from '../store';
import { OnboardingModal } from './components/modals';

const AppContent: React.FC = () => {
  const [hasWorkoutPlan, setHasWorkoutPlan] = useState<boolean | null>(null);
  const isOnboardingCompleted = useAppSelector(
    (state) => state.userOnboarding.isOnboardingCompleted
  );

  useEffect(() => {
    checkWorkoutPlan();
  }, [isOnboardingCompleted]);

  const checkWorkoutPlan = async () => {
    try {
      const storedPlan = await AsyncStorage.getItem('currentWorkoutPlan');
      setHasWorkoutPlan(!!storedPlan);
    } catch (error) {
      console.error('Failed to check workout plan:', error);
      setHasWorkoutPlan(false);
    }
  };

  // Show loading while checking
  if (hasWorkoutPlan === null) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading your fitness journey...</Text>
      </View>
    );
  }

  // If not onboarded, show onboarding
  if (!isOnboardingCompleted) {
    return <OnboardingModal />;
  }

  // If onboarded and has workout plan, redirect to tabs
  if (hasWorkoutPlan) {
    return <Redirect href="/(tabs)" />;
  }

  // If onboarded but no workout plan, redirect to workouts tab to create one
  return <Redirect href="/(tabs)/workouts" />;
};

// Loading component displayed while state is being restored
const LoadingScreen: React.FC = () => {
  return (
    <View style={styles.loadingContainer}>
      <Text style={styles.loadingText}>Loading your fitness journey...</Text>
    </View>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <AppContent />
      </PersistGate>
    </Provider>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#4a90e2',
  },
  loadingText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default App;
