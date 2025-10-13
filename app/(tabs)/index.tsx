import { useFocusEffect } from '@react-navigation/native';
import React, { useState } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Dashboard from '../components/Dashboard';
import WorkoutSession from '../components/WorkoutSession';
import { generateDayName } from '../utils/dateUtils';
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

export default function DashboardTab() {
  const [currentWorkout, setCurrentWorkout] = useState<WorkoutDay | null>(null);
  const [currentPlanId, setCurrentPlanId] = useState<string>('');
  const [showWorkoutSession, setShowWorkoutSession] = useState(false);
  const [resumeFromPartial, setResumeFromPartial] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const { setCurrentIndex, setNextIndex } = useTabTransition();

  // Refresh dashboard when tab is focused (e.g., after creating/updating plan)
  useFocusEffect(
    React.useCallback(() => {
      setRefreshKey(prev => prev + 1);
      setCurrentIndex(getTabIndex('index'));
    }, [])
  );

  const handleStartWorkout = (workout: WorkoutDay, planId: string, resumeFromPartial: boolean = false) => {
    setCurrentWorkout(workout);
    setCurrentPlanId(planId);
    setResumeFromPartial(resumeFromPartial);
    setShowWorkoutSession(true);
  };

  const handleCompleteWorkout = async () => {
    console.log('🎉 Workout completed!');
    await saveWorkoutCompletion();
    setShowWorkoutSession(false);
    setCurrentWorkout(null);
    setRefreshKey(prev => prev + 1); // Refresh dashboard to show completion
  };

  const saveWorkoutCompletion = async () => {
    try {
      // Load existing progress
      const storedProgress = await AsyncStorage.getItem('workoutProgress');
      const storedPlan = await AsyncStorage.getItem('currentWorkoutPlan');
      const plan = storedPlan ? JSON.parse(storedPlan) : null;
      const progress = storedProgress ? JSON.parse(storedProgress) : {
        totalWorkouts: 0,
        completedWorkouts: 0,
        currentWeek: 1,
        startDate: new Date().toISOString(),
        planDuration: 0
      };

      // Backfill totals from plan if missing
      if ((!progress.totalWorkouts || progress.totalWorkouts <= 0) && plan?.weeks) {
        progress.totalWorkouts = plan.weeks.reduce((total: number, week: any) =>
          total + (week.workout_days?.filter((d: any) => (d.exercises?.length || 0) > 0).length || 0)
        , 0);
      }
      if ((!progress.planDuration || progress.planDuration <= 0) && plan?.plan_duration_weeks) {
        progress.planDuration = plan.plan_duration_weeks;
      }
      if (!progress.startDate) {
        progress.startDate = plan?.start_date || new Date().toISOString();
      }

      // Update completion count
      progress.completedWorkouts += 1;
      progress.lastCompletedDate = new Date().toISOString();
      
      // Update current week based on progress
      const safePlanDuration = progress.planDuration || plan?.plan_duration_weeks || 1;
      const workoutsPerWeek = (progress.totalWorkouts > 0 && safePlanDuration > 0)
        ? Math.ceil(progress.totalWorkouts / safePlanDuration)
        : 3; // sensible default
      progress.currentWeek = Math.max(1, Math.ceil(progress.completedWorkouts / Math.max(1, workoutsPerWeek)));

      // Save today's workout as completed
      const today = new Date().toDateString();
      const completedWorkouts = await AsyncStorage.getItem('completedWorkouts') || '{}';
      const completed = JSON.parse(completedWorkouts);
      completed[today] = {
        workoutName: generateDayName(currentWorkout?.date, currentWorkout?.workout_type, currentWorkout?.day_number),
        completedAt: new Date().toISOString(),
        exercisesCompleted: currentWorkout?.exercises.length || 0
      };
      
      await Promise.all([
        AsyncStorage.setItem('workoutProgress', JSON.stringify(progress)),
        AsyncStorage.setItem('completedWorkouts', JSON.stringify(completed))
      ]);
      
      console.log('✅ Workout completion saved!');
    } catch (error) {
      console.error('Failed to save workout completion:', error);
    }
  };

  const handleExitWorkout = async (sessionProgress?: any) => {
    console.log('🚪 Exiting workout session');
    
    // Save partial progress if provided
    if (sessionProgress) {
      await savePartialProgress(sessionProgress);
    }
    
    setShowWorkoutSession(false);
    setCurrentWorkout(null);
    setRefreshKey(prev => prev + 1); // Refresh dashboard to show partial progress
  };

  const savePartialProgress = async (sessionProgress: any) => {
    try {
      const today = new Date().toDateString();
      const partialProgress = await AsyncStorage.getItem('partialWorkouts') || '{}';
      const partial = JSON.parse(partialProgress);
      
      partial[today] = {
        workoutName: generateDayName(currentWorkout?.date, currentWorkout?.workout_type, currentWorkout?.day_number),
        totalExercises: currentWorkout?.exercises.length || 0,
        currentExercise: sessionProgress.currentExerciseIndex + 1,
        currentSet: sessionProgress.currentSet,
        progressPercentage: sessionProgress.progressPercentage,
        lastUpdated: new Date().toISOString()
      };
      
      await AsyncStorage.setItem('partialWorkouts', JSON.stringify(partial));
      console.log('💾 Partial progress saved!');
    } catch (error) {
      console.error('Failed to save partial progress:', error);
    }
  };

  const handleViewFullPlan = () => {
    // Set direction then navigate to workouts tab using Expo Router
    setNextIndex(getTabIndex('workouts'));
    require('expo-router').router.push('/(tabs)/workouts');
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
        <Dashboard 
          key={refreshKey}
          onStartWorkout={handleStartWorkout} 
          onViewFullPlan={handleViewFullPlan} 
        />
      </View>
    </SlideInView>
  );
}
