import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    View,
    ImageBackground,
} from 'react-native';
import SlideInView from '../components/SlideInView';
import { useTabTransition } from '../contexts/TabTransitionContext';
import { getTabIndex } from '../utils/tabOrder';
import { useAppSelector } from '../../store';

const { width } = Dimensions.get('window');

interface ProgressData {
  totalWorkouts: number;
  completedWorkouts: number;
  currentWeek: number;
  startDate: string;
  planDuration: number;
}

export default function ProgressTab() {
  const [progressData, setProgressData] = useState<ProgressData | null>(null);
  const [workoutPlan, setWorkoutPlan] = useState<any>(null);
  const { setCurrentIndex } = useTabTransition();
  const userNameRaw = useAppSelector((state) => state.userOnboarding.userName);
  const userName = (userNameRaw || '').trim();

  useEffect(() => {
    loadProgressData();
  }, []);

  // Refresh when tab regains focus
  useFocusEffect(
    React.useCallback(() => {
      loadProgressData();
      setCurrentIndex(getTabIndex('progress'));
    }, [])
  );

  const loadProgressData = async () => {
    try {
      const [storedProgress, storedPlan] = await Promise.all([
        AsyncStorage.getItem('workoutProgress'),
        AsyncStorage.getItem('currentWorkoutPlan')
      ]);

      if (storedProgress) {
        setProgressData(JSON.parse(storedProgress));
      }

      if (storedPlan) {
        setWorkoutPlan(JSON.parse(storedPlan));
      }
    } catch (error) {
      console.error('Failed to load progress data:', error);
    }
  };

  const getProgressPercentage = (): number => {
    if (!progressData) return 0;
    const derivedTotal = progressData.totalWorkouts || (workoutPlan?.weeks
      ? workoutPlan.weeks.reduce((total: number, week: any) =>
          total + (week.workout_days?.filter((d: any) => (d.exercises?.length || 0) > 0).length || 0)
        , 0)
      : 0);
    if (!derivedTotal || derivedTotal <= 0) return 0;
    const completed = progressData.completedWorkouts || 0;
    return (completed / derivedTotal) * 100;
  };

  const getDaysActive = (): number => {
    if (!progressData) return 0;
    const startDate = new Date(progressData.startDate);
    if (isNaN(startDate.getTime())) return 0;
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    // Inclusive of start day; clamp to at least 1 when progress exists
    return Math.max(1, diffDays + 1);
  };

  const getTotalWorkouts = (): number => {
    if (!progressData) return 0;
    return progressData.totalWorkouts || (workoutPlan?.weeks
      ? workoutPlan.weeks.reduce((total: number, week: any) =>
          total + (week.workout_days?.filter((d: any) => (d.exercises?.length || 0) > 0).length || 0)
        , 0)
      : 0);
  };

  if (!progressData || !workoutPlan) {
    return (
      <SlideInView>
        <View style={styles.container}>
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>📊 No Progress Data</Text>
            <Text style={styles.emptyText}>Complete your first workout to start tracking progress!</Text>
          </View>
        </View>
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
        <Text style={styles.headerTitle}>Your Progress</Text>
        <Text style={styles.headerSubtitle}>
          {userName ? `Keep crushing your goals, ${userName}! 🎯` : 'Keep crushing your goals! 🎯'}
        </Text>
      </ImageBackground>

      {/* Overall Progress */}
      <View style={styles.progressCard}>
        <Text style={styles.cardTitle}>Overall Progress</Text>
        <View style={styles.progressBarContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[styles.progressFill, { width: `${getProgressPercentage()}%` }]} 
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round(getProgressPercentage())}% Complete
          </Text>
        </View>
        <Text style={styles.progressDetail}>
          {progressData.completedWorkouts} of {getTotalWorkouts()} workouts completed
        </Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{progressData.completedWorkouts}</Text>
          <Text style={styles.statLabel}>Workouts Done</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{getDaysActive()}</Text>
          <Text style={styles.statLabel}>Days Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>Week {progressData.currentWeek}</Text>
          <Text style={styles.statLabel}>Current Week</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{progressData.planDuration}</Text>
          <Text style={styles.statLabel}>Week Plan</Text>
        </View>
      </View>

      {/* Goal Card */}
      <View style={styles.goalCard}>
        <Text style={styles.cardTitle}>Current Goal</Text>
        <Text style={styles.goalText}>{workoutPlan.user_goal}</Text>
        <Text style={styles.goalDescription}>
          Difficulty: {workoutPlan.difficulty_level}
        </Text>
      </View>

      {/* Expected Results */}
      <View style={styles.resultsCard}>
        <Text style={styles.cardTitle}>Expected Results</Text>
        <Text style={styles.resultsText}>{workoutPlan.estimated_results}</Text>
      </View>

      {/* Motivation */}
      <View style={styles.motivationCard}>
        <Text style={styles.motivationTitle}>💡 Keep Going!</Text>
        <Text style={styles.motivationText}>
          {progressData.completedWorkouts === 0 
            ? "Every expert was once a beginner. Start your first workout today!"
            : progressData.completedWorkouts < 5
            ? "Great start! The first few workouts are the hardest. You've got this!"
            : progressData.completedWorkouts < 15
            ? "You're building momentum! Consistency is the key to success."
            : "You're a fitness rockstar! Your dedication is paying off!"
          }
        </Text>
      </View>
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
  progressBarContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#e0e0e0',
    borderRadius: 6,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 6,
  },
  progressText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
  },
  progressDetail: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 20,
    gap: 12,
  },
  statCard: {
    width: (width - 52) / 2,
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
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  goalCard: {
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
  goalText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '600',
    textTransform: 'capitalize',
    marginBottom: 8,
  },
  goalDescription: {
    fontSize: 14,
    color: '#666',
    textTransform: 'capitalize',
  },
  resultsCard: {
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
  resultsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  motivationCard: {
    margin: 20,
    backgroundColor: '#e3f2fd',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#2196f3',
  },
  motivationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1976d2',
    marginBottom: 8,
  },
  motivationText: {
    fontSize: 14,
    color: '#1565c0',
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
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});
