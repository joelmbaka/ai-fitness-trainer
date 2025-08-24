import React, { useState } from 'react';
import { View } from 'react-native';
import WorkoutPlan from '../components/WorkoutPlan';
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

export default function WorkoutsTab() {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutDay | null>(null);
  const [currentPlanId, setCurrentPlanId] = useState<string>('');
  const [showWorkoutSession, setShowWorkoutSession] = useState(false);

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

  const handleSavePlan = () => {
    // Stay on workouts tab after saving
    console.log('💾 Plan saved');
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
      <WorkoutPlan 
        onStartWorkout={handleStartWorkout} 
        onSavePlan={handleSavePlan} 
      />
    </View>
  );
}
