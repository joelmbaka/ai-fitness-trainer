import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import Dashboard from '../components/Dashboard';
import WorkoutSession from '../components/WorkoutSession';

interface WorkoutDay {
  day_number: number;
  day_name: string;
  workout_type: string;
  estimated_duration: number;
  exercises: any[];
  warm_up: string[];
  cool_down: string[];
  notes?: string;
}

export default function DashboardTab() {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutDay | null>(null);
  const [currentPlanId, setCurrentPlanId] = useState<string>('');
  const [showWorkoutSession, setShowWorkoutSession] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Refresh dashboard when tab is focused (e.g., after creating/updating plan)
  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey(prev => prev + 1);
    }, [])
  );

  const handleStartWorkout = (workout: WorkoutDay, planId: string) => {
    setCurrentWorkout(workout);
    setCurrentPlanId(planId);
    setShowWorkoutSession(true);
  };

  const handleCompleteWorkout = () => {
    console.log('🎉 Workout completed!');
    // TODO: Save workout completion to storage
    setShowWorkoutSession(false);
    setCurrentWorkout(null);
  };

  const handleExitWorkout = () => {
    console.log('🚪 Exiting workout session');
    setShowWorkoutSession(false);
    setCurrentWorkout(null);
  };

  const handleViewFullPlan = () => {
    // Navigate to workouts tab using Expo Router
    require('expo-router').router.push('/(tabs)/workouts');
  };

  if (showWorkoutSession && currentWorkout) {
    return (
      <WorkoutSession
        workout={currentWorkout}
        planId={currentPlanId}
        onComplete={handleCompleteWorkout}
        onExit={handleExitWorkout}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Dashboard 
        key={refreshKey}
        onStartWorkout={handleStartWorkout} 
        onViewFullPlan={handleViewFullPlan} 
      />
    </View>
  );
}
