import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { setOnboardingCompleted, useAppDispatch, useAppSelector } from '../../store';
import StorageManager from '../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface DebugMenuProps {
  visible?: boolean;
}

const DebugMenu: React.FC<DebugMenuProps> = ({ visible = false }) => {
  const [showMenu, setShowMenu] = useState(visible);
  const [showProgressDebug, setShowProgressDebug] = useState(false);
  const [progressData, setProgressData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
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

  const loadProgressData = async () => {
    setLoading(true);
    try {
      const today = new Date().toDateString();
      const [
        workoutProgress,
        completedWorkouts,
        partialWorkouts,
        currentWorkoutPlan,
        planMetadata
      ] = await Promise.all([
        AsyncStorage.getItem('workoutProgress'),
        AsyncStorage.getItem('completedWorkouts'),
        AsyncStorage.getItem('partialWorkouts'),
        AsyncStorage.getItem('currentWorkoutPlan'),
        AsyncStorage.getItem('planMetadata')
      ]);

      const data = {
        workoutProgress: workoutProgress ? JSON.parse(workoutProgress) : null,
        completedWorkouts: completedWorkouts ? JSON.parse(completedWorkouts) : null,
        partialWorkouts: partialWorkouts ? JSON.parse(partialWorkouts) : null,
        currentWorkoutPlan: currentWorkoutPlan ? JSON.parse(currentWorkoutPlan) : null,
        planMetadata: planMetadata ? JSON.parse(planMetadata) : null,
        todayKey: today,
        todayCompleted: null,
        todayPartial: null,
        calculatedMetrics: {
          totalSets: 0,
          progressPercentage: 0,
          daysActive: 0
        }
      };

      // Extract today's data
      if (data.completedWorkouts && data.completedWorkouts[today]) {
        data.todayCompleted = data.completedWorkouts[today];
      }
      if (data.partialWorkouts && data.partialWorkouts[today]) {
        data.todayPartial = data.partialWorkouts[today];
      }

      // Calculate metrics
      if (data.workoutProgress) {
        data.calculatedMetrics.progressPercentage = 
          (data.workoutProgress.completedWorkouts / data.workoutProgress.totalWorkouts) * 100;
        
        if (data.workoutProgress.startDate) {
          const startDate = new Date(data.workoutProgress.startDate);
          const today = new Date();
          data.calculatedMetrics.daysActive = 
            Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        }
      }

      if (data.currentWorkoutPlan) {
        data.calculatedMetrics.totalSets = data.currentWorkoutPlan.weeks
          ?.reduce((total: number, week: any) => 
            total + week.workout_days?.reduce((weekTotal: number, day: any) =>
              weekTotal + day.exercises?.reduce((dayTotal: number, exercise: any) =>
                dayTotal + exercise.sets, 0) || 0, 0) || 0, 0) || 0;
      }

      setProgressData(data);
    } catch (error) {
      console.error('Failed to load progress data:', error);
      Alert.alert('Error', 'Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  const handleShowProgressDebug = async () => {
    setShowProgressDebug(true);
    await loadProgressData();
  };

  // Progress Debug Screen
  if (showProgressDebug) {
    return (
      <View style={styles.container}>
        <ScrollView style={styles.debugScrollView} contentContainerStyle={styles.debugContent}>
          <Text style={styles.debugTitle}>📊 Progress Debug</Text>
          
          {loading && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading progress data...</Text>
            </View>
          )}
          
          {progressData && (
            <>
              {/* Key Info */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>🔑 Today's Key</Text>
                <Text style={styles.debugText}>Date Key: {progressData.todayKey}</Text>
              </View>

              {/* Calculated Metrics */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>📈 Calculated Metrics</Text>
                <Text style={styles.debugText}>Progress: {progressData.calculatedMetrics.progressPercentage.toFixed(1)}%</Text>
                <Text style={styles.debugText}>Days Active: {progressData.calculatedMetrics.daysActive}</Text>
                <Text style={styles.debugText}>Total Sets in Plan: {progressData.calculatedMetrics.totalSets}</Text>
              </View>

              {/* Workout Progress */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>🎯 Workout Progress</Text>
                {progressData.workoutProgress ? (
                  <>
                    <Text style={styles.debugText}>Total Workouts: {progressData.workoutProgress.totalWorkouts}</Text>
                    <Text style={styles.debugText}>Completed: {progressData.workoutProgress.completedWorkouts}</Text>
                    <Text style={styles.debugText}>Current Week: {progressData.workoutProgress.currentWeek}</Text>
                    <Text style={styles.debugText}>Start Date: {progressData.workoutProgress.startDate}</Text>
                    <Text style={styles.debugText}>Plan Duration: {progressData.workoutProgress.planDuration} weeks</Text>
                    {progressData.workoutProgress.lastCompletedDate && (
                      <Text style={styles.debugText}>Last Completed: {progressData.workoutProgress.lastCompletedDate}</Text>
                    )}
                  </>
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No workout progress data</Text>
                )}
              </View>

              {/* Today's Completed */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>✅ Today's Completed</Text>
                {progressData.todayCompleted ? (
                  <>
                    <Text style={styles.debugText}>Workout: {progressData.todayCompleted.workoutName}</Text>
                    <Text style={styles.debugText}>Completed At: {progressData.todayCompleted.completedAt}</Text>
                    <Text style={styles.debugText}>Exercises: {progressData.todayCompleted.exercisesCompleted}</Text>
                  </>
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No completion data for today</Text>
                )}
              </View>

              {/* Today's Partial */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>⏸️ Today's Partial</Text>
                {progressData.todayPartial ? (
                  <>
                    <Text style={styles.debugText}>Workout: {progressData.todayPartial.workoutName}</Text>
                    <Text style={styles.debugText}>Progress: {progressData.todayPartial.progressPercentage.toFixed(1)}%</Text>
                    <Text style={styles.debugText}>Exercise: {progressData.todayPartial.currentExercise} of {progressData.todayPartial.totalExercises}</Text>
                    <Text style={styles.debugText}>Set: {progressData.todayPartial.currentSet}</Text>
                    <Text style={styles.debugText}>Last Updated: {progressData.todayPartial.lastUpdated}</Text>
                  </>
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No partial progress for today</Text>
                )}
              </View>

              {/* Plan Info */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>📋 Current Plan</Text>
                {progressData.currentWorkoutPlan ? (
                  <>
                    <Text style={styles.debugText}>Plan ID: {progressData.currentWorkoutPlan.plan_id}</Text>
                    <Text style={styles.debugText}>Goal: {progressData.currentWorkoutPlan.user_goal}</Text>
                    <Text style={styles.debugText}>Duration: {progressData.currentWorkoutPlan.plan_duration_weeks} weeks</Text>
                    <Text style={styles.debugText}>Difficulty: {progressData.currentWorkoutPlan.difficulty_level}</Text>
                    <Text style={styles.debugText}>Weeks: {progressData.currentWorkoutPlan.weeks?.length || 0}</Text>
                  </>
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No workout plan found</Text>
                )}
              </View>

              {/* Plan Metadata */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>🗂️ Plan Metadata</Text>
                {progressData.planMetadata ? (
                  <>
                    <Text style={styles.debugText}>Plan ID: {progressData.planMetadata.planId}</Text>
                    <Text style={styles.debugText}>Current Week: {progressData.planMetadata.currentWeek}</Text>
                    <Text style={styles.debugText}>Current Day: {progressData.planMetadata.currentDay}</Text>
                    <Text style={styles.debugText}>Source: {progressData.planMetadata.planSource}</Text>
                    <Text style={styles.debugText}>Last Updated: {progressData.planMetadata.lastUpdated}</Text>
                  </>
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No plan metadata</Text>
                )}
              </View>

              {/* All Completed Workouts */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>📅 All Completed Workouts</Text>
                {progressData.completedWorkouts && Object.keys(progressData.completedWorkouts).length > 0 ? (
                  Object.entries(progressData.completedWorkouts).map(([date, completion]: [string, any]) => (
                    <View key={date} style={styles.debugSubSection}>
                      <Text style={styles.debugText}>📅 {date}</Text>
                      <Text style={styles.debugTextIndent}>  Workout: {completion.workoutName}</Text>
                      <Text style={styles.debugTextIndent}>  Completed: {new Date(completion.completedAt).toLocaleTimeString()}</Text>
                      <Text style={styles.debugTextIndent}>  Exercises: {completion.exercisesCompleted}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No completed workouts</Text>
                )}
              </View>

              {/* All Partial Workouts */}
              <View style={styles.debugSection}>
                <Text style={styles.debugSectionTitle}>⏯️ All Partial Workouts</Text>
                {progressData.partialWorkouts && Object.keys(progressData.partialWorkouts).length > 0 ? (
                  Object.entries(progressData.partialWorkouts).map(([date, partial]: [string, any]) => (
                    <View key={date} style={styles.debugSubSection}>
                      <Text style={styles.debugText}>📅 {date}</Text>
                      <Text style={styles.debugTextIndent}>  Workout: {partial.workoutName}</Text>
                      <Text style={styles.debugTextIndent}>  Progress: {partial.progressPercentage.toFixed(1)}%</Text>
                      <Text style={styles.debugTextIndent}>  Exercise: {partial.currentExercise}/{partial.totalExercises}</Text>
                      <Text style={styles.debugTextIndent}>  Set: {partial.currentSet}</Text>
                      <Text style={styles.debugTextIndent}>  Updated: {new Date(partial.lastUpdated).toLocaleTimeString()}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.debugTextEmpty}>❌ No partial workouts</Text>
                )}
              </View>
            </>
          )}

          <View style={styles.debugButtons}>
            <TouchableOpacity style={styles.menuButton} onPress={loadProgressData}>
              <Text style={styles.menuButtonText}>🔄 Refresh Data</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.menuButton, styles.closeButton]} 
              onPress={() => {
                setShowProgressDebug(false);
                setProgressData(null);
              }}
            >
              <Text style={[styles.menuButtonText, styles.closeButtonText]}>← Back to Menu</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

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

        <TouchableOpacity style={styles.menuButton} onPress={handleShowProgressDebug}>
          <Text style={styles.menuButtonText}>Progress Debug</Text>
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
  // Progress Debug Screen Styles
  debugScrollView: {
    flex: 1,
    backgroundColor: 'white',
  },
  debugContent: {
    padding: 20,
    paddingBottom: 100,
  },
  debugTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  debugSection: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 3,
    borderLeftColor: '#4a90e2',
  },
  debugSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4a90e2',
    marginBottom: 10,
  },
  debugText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 3,
    lineHeight: 18,
  },
  debugTextEmpty: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 3,
  },
  debugSubSection: {
    marginBottom: 10,
    paddingLeft: 10,
    borderLeftWidth: 2,
    borderLeftColor: '#e0e0e0',
  },
  debugTextIndent: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
    lineHeight: 16,
  },
  debugButtons: {
    marginTop: 20,
    gap: 10,
  },
});

export default DebugMenu;
