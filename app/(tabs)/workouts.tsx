import React, { useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import WorkoutPlan from '../components/WorkoutPlan';
import WorkoutSession from '../components/WorkoutSession';
import SlideInView from '../components/SlideInView';
import { useTabTransition } from '../contexts/TabTransitionContext';
import { getTabIndex } from '../utils/tabOrder';

interface WorkoutDay {
  day_number: number;
  workout_type: string;
  estimated_duration: number;
  date?: string;
  exercises: any[];
  warm_up: string[];
  cool_down: string[];
  notes?: string;
}

export default function WorkoutsTab() {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutDay | null>(null);
  const [currentPlanId, setCurrentPlanId] = useState<string>('');
  const [showWorkoutSession, setShowWorkoutSession] = useState(false);
  const [resumeFromPartial, setResumeFromPartial] = useState(false);
  const { setCurrentIndex } = useTabTransition();

  useFocusEffect(
    React.useCallback(() => {
      setCurrentIndex(getTabIndex('workouts'));
    }, [])
  );

  const handleStartWorkout = (workout: WorkoutDay, planId: string, resumeFromPartial: boolean = false) => {
    setCurrentWorkout(workout);
    setCurrentPlanId(planId);
    setResumeFromPartial(resumeFromPartial);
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
      <SlideInView>
        <WorkoutSession
          workout={currentWorkout}
          planId={currentPlanId}
          onComplete={handleCompleteWorkout}
          onExit={handleExitWorkout}
          resumeFromPartial={resumeFromPartial}
        />
      </SlideInView>
    );
  }

  return (
    <SlideInView>
      <View style={{ flex: 1 }}>
        <WorkoutPlan 
          onStartWorkout={handleStartWorkout} 
          onSavePlan={handleSavePlan} 
        />
      </View>
    </SlideInView>
  );
}
