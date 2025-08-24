import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');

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

interface WorkoutPlan {
  plan_id: string;
  user_goal: string;
  plan_duration_weeks: number;
  start_date: string;
  difficulty_level: string;
  equipment_required: string[];
  weeks: any[];
  progression_notes: string;
  nutrition_tips: string[];
  recovery_tips: string[];
  estimated_results: string;
}

interface DashboardProps {
  onStartWorkout: (workout: WorkoutDay, planId: string) => void;
  onViewFullPlan: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onStartWorkout, onViewFullPlan }) => {
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [todaysWorkout, setTodaysWorkout] = useState<WorkoutDay | null>(null);
  const [completedWorkouts, setCompletedWorkouts] = useState<number>(0);
  const [currentWeek, setCurrentWeek] = useState<number>(1);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [storedPlan, progressData] = await Promise.all([
        AsyncStorage.getItem('currentWorkoutPlan'),
        AsyncStorage.getItem('workoutProgress')
      ]);

      if (storedPlan) {
        const plan = JSON.parse(storedPlan);
        setWorkoutPlan(plan);
        
        // Get today's workout (first available workout)
        const firstWeek = plan.weeks[0];
        const firstWorkout = firstWeek?.workout_days?.find((day: WorkoutDay) => day.exercises.length > 0);
        setTodaysWorkout(firstWorkout || null);
      }

      if (progressData) {
        const progress = JSON.parse(progressData);
        setCompletedWorkouts(progress.completedWorkouts || 0);
        setCurrentWeek(progress.currentWeek || 1);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    }
  };

  const handleStartTodaysWorkout = () => {
    if (todaysWorkout && workoutPlan) {
      onStartWorkout(todaysWorkout, workoutPlan.plan_id);
    }
  };

  const getDaysUntilNextWorkout = (): string => {
    const startDate = new Date(workoutPlan?.start_date || new Date());
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === 0) return "Today";
    if (daysDiff === 1) return "Yesterday";
    return `${daysDiff} days ago`;
  };

  if (!workoutPlan) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Workout Plan</Text>
          <Text style={styles.emptyText}>Get your AI-generated workout plan to start your fitness journey!</Text>
          <TouchableOpacity style={styles.primaryButton} onPress={onViewFullPlan}>
            <Text style={styles.primaryButtonText}>🎯 Get My Plan</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Ready to crush it? 💪</Text>
        <Text style={styles.subtitle}>Your fitness journey continues</Text>
      </View>

      {/* Progress Overview */}
      <View style={styles.progressCard}>
        <Text style={styles.cardTitle}>Progress Overview</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{completedWorkouts}</Text>
            <Text style={styles.statLabel}>Workouts Done</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>Week {currentWeek}</Text>
            <Text style={styles.statLabel}>Current Week</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{workoutPlan.plan_duration_weeks}</Text>
            <Text style={styles.statLabel}>Total Weeks</Text>
          </View>
        </View>
      </View>

      {/* Today's Workout */}
      <View style={styles.workoutCard}>
        <Text style={styles.cardTitle}>Today's Session</Text>
        {todaysWorkout ? (
          <>
            <View style={styles.workoutInfo}>
              <Text style={styles.workoutName}>{todaysWorkout.day_name}</Text>
              <Text style={styles.workoutType}>{todaysWorkout.workout_type}</Text>
              <Text style={styles.workoutDuration}>⏱️ {todaysWorkout.estimated_duration} minutes</Text>
              <Text style={styles.exerciseCount}>🏋️ {todaysWorkout.exercises.length} exercises</Text>
            </View>
            
            <TouchableOpacity style={styles.startButton} onPress={handleStartTodaysWorkout}>
              <Text style={styles.startButtonText}>🚀 Start Workout</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.noWorkout}>
            <Text style={styles.noWorkoutText}>No workout scheduled for today</Text>
            <Text style={styles.restDayText}>Perfect time for recovery! 😌</Text>
          </View>
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.quickStats}>
        <View style={styles.statCard}>
          <Text style={styles.statCardValue}>{workoutPlan.difficulty_level}</Text>
          <Text style={styles.statCardLabel}>Difficulty</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statCardValue}>{workoutPlan.user_goal}</Text>
          <Text style={styles.statCardLabel}>Goal</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.secondaryButton} onPress={onViewFullPlan}>
          <Text style={styles.secondaryButtonText}>📋 View Full Plan</Text>
        </TouchableOpacity>
      </View>

      {/* Motivation */}
      <View style={styles.motivationCard}>
        <Text style={styles.motivationTitle}>💡 Today's Tip</Text>
        <Text style={styles.motivationText}>
          {workoutPlan.recovery_tips[0] || "Stay consistent and trust the process!"}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#4CAF50',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  progressCard: {
    margin: 20,
    marginBottom: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  workoutCard: {
    margin: 20,
    marginTop: 0,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  workoutInfo: {
    marginBottom: 20,
  },
  workoutName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  workoutType: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    marginBottom: 8,
  },
  workoutDuration: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  exerciseCount: {
    fontSize: 14,
    color: '#666',
  },
  startButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  noWorkout: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  noWorkoutText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  restDayText: {
    fontSize: 14,
    color: '#4CAF50',
    fontStyle: 'italic',
  },
  quickStats: {
    flexDirection: 'row',
    marginHorizontal: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  statCardLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  actionButtons: {
    margin: 20,
  },
  secondaryButton: {
    backgroundColor: '#f1f3f4',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  motivationCard: {
    margin: 20,
    marginTop: 0,
    backgroundColor: '#fff3e0',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  motivationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f57c00',
    marginBottom: 8,
  },
  motivationText: {
    fontSize: 14,
    color: '#e65100',
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default Dashboard;
