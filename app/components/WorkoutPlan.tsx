import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ImageBackground,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { spendCoins, useAppDispatch, useAppSelector } from '../../store';
import { generateDayName } from '../utils/dateUtils';
import EditProfileModal from './modals/EditProfileModal';

const { width } = Dimensions.get('window');

// Convert YYYY-MM-DD to consistent storage key (local toDateString)
const toLocalDateKey = (dateStr?: string): string | null => {
  if (!dateStr) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    const dt = new Date(y, mo - 1, d);
    return isNaN(dt.getTime()) ? null : dt.toDateString();
  }
  const dt = new Date(dateStr);
  return isNaN(dt.getTime()) ? null : dt.toDateString();
};

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  rest_seconds: number;
  instructions: string;
  equipment: string[];
  muscle_groups: string[];
  difficulty: string;
}

interface WorkoutDay {
  day_number: number;
  workout_type: string;
  estimated_duration: number;
  date?: string; // YYYY-MM-DD
  exercises: Exercise[];
  warm_up: string[];
  cool_down: string[];
  notes?: string;
}

interface WeekPlan {
  week_number: number;
  focus: string;
  workout_days: WorkoutDay[];
  weekly_notes?: string;
}

interface WorkoutPlan {
  plan_id: string;
  user_goal: string;
  plan_duration_weeks: number;
  start_date: string;
  difficulty_level: string;
  equipment_required: string[];
  weeks: WeekPlan[];
  progression_notes: string;
  nutrition_tips: string[];
  recovery_tips: string[];
  estimated_results: string;
}

interface WorkoutPlanProps {
  onStartWorkout?: (workout: WorkoutDay, planId: string, resumeFromPartial?: boolean) => void;
  onSavePlan?: () => void;
}

const WorkoutPlan: React.FC<WorkoutPlanProps> = ({ onStartWorkout, onSavePlan }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [todayCompleted, setTodayCompleted] = useState<boolean>(false);
  const [partialProgress, setPartialProgress] = useState<any>(null);
  const [completedDates, setCompletedDates] = useState<Set<string>>(new Set());
  const [checkedItems, setCheckedItems] = useState<boolean[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const generationIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const userPreferences = useAppSelector((state) => state.userOnboarding);
  const coinBalance = useAppSelector((state) => state.coins.balance);
  const dispatch = useAppDispatch();
  const PLAN_COST = 50;

  // AI Generation checklist items
  const generationSteps = [
    "🧠 Analyzing your fitness goals and preferences",
    "🏋️ Selecting optimal exercises for your equipment",
    "📅 Structuring your personalized training schedule",
    "💡 Adding form cues and recovery recommendations",
    "✨ Finalizing your personalized workout plan"
  ];

  // Progress checklist timer effect
  React.useEffect(() => {
    // When generation stops, ensure interval cleared
    if (!isGenerating) {
      if (generationIntervalRef.current) {
        clearInterval(generationIntervalRef.current);
        generationIntervalRef.current = null;
      }
      return;
    }

    // Start/restart checklist
    setCheckedItems(new Array(generationSteps.length).fill(false));
    setCurrentStep(0);

    if (generationIntervalRef.current) {
      clearInterval(generationIntervalRef.current);
    }

    const id = setInterval(() => {
      setCurrentStep((prev) => {
        const nextStep = prev + 1;
        if (nextStep < generationSteps.length - 1) { // Don't check the last item yet
          setCheckedItems(current => {
            const newChecked = [...current];
            newChecked[prev] = true;
            return newChecked;
          });
          return nextStep;
        } else {
          // Check second-to-last item and move to final item
          if (prev < generationSteps.length - 1) {
            setCheckedItems(current => {
              const newChecked = [...current];
              newChecked[prev] = true;
              return newChecked;
            });
          }
          if (generationIntervalRef.current) {
            clearInterval(generationIntervalRef.current);
            generationIntervalRef.current = null;
          }
          // Set current step to last item (will show spinner until AI completes)
          return generationSteps.length - 1;
        }
      });
    }, 5000); // 5 seconds per step

    generationIntervalRef.current = id;

    return () => {
      if (generationIntervalRef.current) {
        clearInterval(generationIntervalRef.current);
        generationIntervalRef.current = null;
      }
    };
  }, [isGenerating]);

  // Load workout completion status when tab is focused
  useFocusEffect(
    React.useCallback(() => {
      loadWorkoutStatus();
    }, [])
  );

  useEffect(() => {
    const loadExistingPlan = async () => {
      try {
        const storedPlan = await AsyncStorage.getItem('currentWorkoutPlan');
        if (storedPlan) {
          console.log('📦 Loading existing workout plan from storage...');
          setWorkoutPlan(JSON.parse(storedPlan));
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.log('❌ Failed to load stored plan:', error);
      }
      // Do NOT auto-generate to respect coin gating. Show empty state with CTA.
      setIsLoading(false);
    };
    
    loadExistingPlan();
  }, []);

  const loadWorkoutStatus = async () => {
    try {
      const today = new Date().toDateString();
      const [completedToday, partialToday] = await Promise.all([
        AsyncStorage.getItem('completedWorkouts'),
        AsyncStorage.getItem('partialWorkouts')
      ]);

      // Check if today's workout is completed
      if (completedToday) {
        const completed = JSON.parse(completedToday);
        setTodayCompleted(!!completed[today]);
        // Build a lookup set for all completed dates
        try {
          const keys = Object.keys(completed || {});
          setCompletedDates(new Set(keys));
        } catch (_) {
          setCompletedDates(new Set());
        }
      }

      // Check for partial progress
      if (partialToday) {
        const partial = JSON.parse(partialToday);
        setPartialProgress(partial[today] || null);
      }
    } catch (error) {
      console.error('Failed to load workout status:', error);
    }
  };

  const generateWorkoutPlan = async (chargeCoinsOnSuccess: boolean = false) => {
    if (isGenerating) {
      console.log('🚫 Already generating workout plan, skipping...');
      return;
    }

    try {
      setIsGenerating(true);
      setIsLoading(true);
      setError(null);
      // Reset checklist so the effect restarts cleanly
      setCheckedItems([]);
      setCurrentStep(0);

      // Prepare the API request payload
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const localDateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; // YYYY-MM-DD in local time
      const requestPayload = {
        user_preferences: {
          primary_objective: userPreferences.primaryObjective || 'general_health',
          target_time_frame: userPreferences.targetTimeFrame || '3-6_months',
          training_age: userPreferences.trainingAge || 'beginner',
          available_training_days: userPreferences.availableTrainingDays || '3-4',
          session_duration_constraints: userPreferences.sessionDurationConstraints || '30-45min',
          preferred_time_of_day: userPreferences.preferredTimeOfDay || 'evening',
          training_environment: userPreferences.trainingEnvironment || 'home',
          equipment_list: userPreferences.equipmentList || [],
          liked_movements: userPreferences.likedMovements || [],
          disliked_movements: userPreferences.dislikedMovements || [],
          preferred_training_style: userPreferences.preferredTrainingStyle || 'circuits',
          injuries: userPreferences.injuries || [],
          chronic_conditions: userPreferences.chronicConditions || [],
          movement_limitations: userPreferences.movementLimitations || [],
        },
        start_date: localDateStr,
        client_timezone: tz,
        client_local_date: localDateStr,
      };

      console.log('🚀 Calling AI to generate workout plan...', requestPayload);

      try {
        // Call the backend API using env-configured base URL with fallback
        const baseUrl = 'http://192.168.100.11:8081';

        // Create fetch with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.log(`⏰ Request timeout after 3 minutes for: ${baseUrl}`);
          controller.abort();
        }, 180000); // 3 minutes = 180 seconds
        
        console.log(`📤 Sending workout plan request to: ${baseUrl}`);
        const response = await fetch(`${baseUrl}/generate-workout-plan`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify(requestPayload),
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        console.log(`📥 Received response: ${response.status} ${response.statusText}`);

        if (!response.ok) {
          console.log(`❌ HTTP error ${response.status} from: ${baseUrl}`);
          const errorText = await response.text();
          console.log(`❌ Error response body:`, errorText);
          throw new Error(`HTTP ${response.status} from ${baseUrl}: ${errorText}`);
        }

        console.log(`✅ Successfully connected to: ${baseUrl}`);

        console.log('📦 Parsing response JSON...');
        const data = await response.json();
        console.log('✅ Received AI response:', JSON.stringify(data, null, 2));

        if (!data.success) {
          console.log('❌ API returned success: false');
          throw new Error(data.error_message || 'API returned success: false');
        }

        if (!data.workout_plan) {
          console.log('❌ No workout_plan in response');
          throw new Error('No workout_plan in API response');
        }

        // If required, deduct coins only now (after success) BEFORE applying plan
        if (chargeCoinsOnSuccess) {
          if (coinBalance < PLAN_COST) {
            console.log('❌ Insufficient coins at success step');
            setError('INSUFFICIENT_COINS');
            Alert.alert(
              'Insufficient Coins',
              'You do not have enough coins to complete this purchase.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Refill coins', onPress: () => Linking.openURL('#') },
              ]
            );
            return; // bail; do not set plan or persist
          }
          dispatch(spendCoins(PLAN_COST));
        }

        // Use the AI-generated plan (after successful coin deduction if required)
        console.log('🎯 Setting workout plan from AI...');
        setWorkoutPlan(data.workout_plan);
        setError(null); // Clear any previous errors
        console.log('✅ AI-generated plan loaded successfully!');
        
        // Mark final checklist item as completed
        setCheckedItems((current) => {
          const arr = current && current.length ? [...current] : new Array(generationSteps.length).fill(false);
          arr[generationSteps.length - 1] = true;
          return arr;
        });
        // Stop checklist timer now that we've completed
        if (generationIntervalRef.current) {
          clearInterval(generationIntervalRef.current);
          generationIntervalRef.current = null;
        }

        // Clear existing stored plan/progress, then save new plan
        await clearStoredPlanData();
        console.log('💾 Auto-saving plan to storage for Dashboard sync...');
        await AsyncStorage.setItem('currentWorkoutPlan', JSON.stringify(data.workout_plan));
        
        // Redirect to Dashboard to show the new plan
        console.log('🏠 Redirecting to Dashboard...');
        setTimeout(() => {
          router.push('/(tabs)');
        }, 1000); // Brief delay to let user see completion

      } catch (apiError) {
        console.error('❌ API call failed:', apiError);
        setError('Failed to generate AI workout plan. Please check your connection and try again.');
      }

    } catch (err) {
      setError('Failed to generate workout plan. Please try again.');
      console.error('Error generating workout plan:', err);
    } finally {
      // Stop any running checklist interval
      if (generationIntervalRef.current) {
        clearInterval(generationIntervalRef.current);
        generationIntervalRef.current = null;
      }
      setIsLoading(false);
      setIsGenerating(false);
      // Ensure checklist can restart next time
      setCurrentStep(0);
      setCheckedItems([]);
    }
  };

  const savePlanToStorage = async () => {
    if (!workoutPlan) return false;
    
    try {
      console.log('💾 Saving workout plan to storage...');
      
      // Save the complete workout plan
      await AsyncStorage.setItem('currentWorkoutPlan', JSON.stringify(workoutPlan));
      
      // Save plan metadata
      const planMetadata = {
        planId: workoutPlan.plan_id,
        startDate: new Date().toISOString(),
        currentWeek: 1,
        currentDay: 1,
        completedWorkouts: [],
        planSource: error ? 'offline' : 'ai',
        lastUpdated: new Date().toISOString()
      };
      await AsyncStorage.setItem('planMetadata', JSON.stringify(planMetadata));
      
      // Save user progress tracking
      const progressData = {
        totalWorkouts: workoutPlan.weeks.reduce((total, week) => 
          total + week.workout_days.filter(day => day.exercises.length > 0).length, 0),
        completedWorkouts: 0,
        currentWeek: 1,
        startDate: new Date().toISOString(),
        planDuration: workoutPlan.plan_duration_weeks
      };
      await AsyncStorage.setItem('workoutProgress', JSON.stringify(progressData));
      
      console.log('✅ Workout plan saved successfully!');
      return true;
      
    } catch (error) {
      console.error('❌ Failed to save workout plan:', error);
      return false;
    }
  };

  const handleSavePlan = async () => {
    const success = await savePlanToStorage();
    if (success) {
      if (onSavePlan) {
        onSavePlan(); // Navigate to dashboard
      } else {
        alert('💾 Plan Saved!\n\nYour workout plan is saved and ready when you are. Start your first workout whenever you\'re ready!');
      }
    } else {
      alert('❌ Save Failed!\n\nCouldn\'t save your plan. Please try again.');
    }
  };

  const handleStartWorkout = async (resumeFromPartial: boolean = false) => {
    const success = await savePlanToStorage();
    if (success) {
      // Get today's workout (Week 1, Day 1)
      const todaysWorkout = workoutPlan?.weeks[0]?.workout_days?.find(day => day.exercises.length > 0);
      if (todaysWorkout && workoutPlan) {
        const dayName = generateDayName(todaysWorkout.date, todaysWorkout.workout_type, todaysWorkout.day_number);
        console.log('🚀 Starting workout session:', dayName);
        if (onStartWorkout) {
          onStartWorkout(todaysWorkout, workoutPlan.plan_id, resumeFromPartial);
        } else {
          alert('🚀 Starting Workout!\n\nWorkout session will begin now...');
        }
      } else {
        alert('❌ No workout found for today. Please check your plan.');
      }
    } else {
      alert('❌ Couldn\'t start workout. Please save your plan first.');
    }
  };

  const formatRestTime = (seconds: number): string => {
    if (seconds >= 60) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
    }
    return `${seconds}s`;
  };

  // New flow: clear plan, edit preferences, spend coins, generate new plan
  const clearStoredPlanData = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem('currentWorkoutPlan'),
        AsyncStorage.removeItem('planMetadata'),
        AsyncStorage.removeItem('workoutProgress'),
        AsyncStorage.removeItem('completedWorkouts'),
        AsyncStorage.removeItem('partialWorkouts'),
      ]);
      // Note: Do not reset in-memory state here; we only clear persisted data.
    } catch (e) {
      console.error('Failed to clear existing plan:', e);
    }
  };

  const handleGenerateNewPlanPress = () => {
    // If no plan exists yet, skip the replace confirmation and go straight to edit -> free generation
    if (!workoutPlan) {
      setShowEditModal(true);
      return;
    }
    Alert.alert(
      'Generate New Plan',
      'Are you sure you want to replace your current plan?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => {
            setShowEditModal(true);
          },
        },
      ]
    );
  };

  const handleEditModalClose = () => {
    // Closed without saving; do nothing further.
    setShowEditModal(false);
  };

  const confirmSpendAndGenerate = () => {
    Alert.alert(
      'Spend Coins',
      `Generate a new plan for ${PLAN_COST} coins? You have ${coinBalance} coins.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            if (coinBalance < PLAN_COST) {
              setError('INSUFFICIENT_COINS');
              Alert.alert(
                'Insufficient Coins',
                'You do not have enough coins to generate a new plan.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Refill coins', onPress: () => Linking.openURL('#') },
                ]
              );
              return;
            }
            generateWorkoutPlan(true); // Deduct coins only on success
          },
        },
      ]
    );
  };

  const handleEditModalSaved = () => {
    setShowEditModal(false);
    if (workoutPlan) {
      // Replacing an existing plan -> coin-gated: check coins immediately
      if (coinBalance < PLAN_COST) {
        setError('INSUFFICIENT_COINS');
        Alert.alert(
          'Insufficient Coins',
          'You do not have enough coins to generate a new plan.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Refill now', onPress: () => Linking.openURL('#') },
          ]
        );
        return;
      }
      // Enough coins -> start generation and charge on success
      generateWorkoutPlan(true);
    } else {
      // First plan is free -> generate without charging coins
      generateWorkoutPlan(false);
    }
  };

  if (isLoading) {
    return (
      <ScrollView style={styles.loadingContainer} contentContainerStyle={styles.loadingContent}>
        <View style={styles.loadingHeader}>
          <Text style={styles.loadingTitle}>🤖 AI Fitness Crew at Work</Text>
          <Text style={styles.loadingSubtext}>Our expert is crafting your perfect workout plan</Text>
        </View>
        
        <View style={styles.checklistContainer}>
          {generationSteps.map((step, index) => (
            <View key={index} style={styles.checklistItem}>
              <View style={[
                styles.checkbox,
                checkedItems[index] && styles.checkboxChecked,
                index === currentStep && !checkedItems[index] && styles.checkboxActive
              ]}>
                {checkedItems[index] && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
                {index === currentStep && !checkedItems[index] && (
                  <ActivityIndicator size="small" color="#4a90e2" />
                )}
              </View>
              <Text style={[
                styles.checklistText,
                checkedItems[index] && styles.checklistTextCompleted,
                index === currentStep && styles.checklistTextActive
              ]}>
                {step}
              </Text>
            </View>
          ))}
        </View>
        
        <View style={styles.loadingFooter}>
          <Text style={styles.footerText}>This might take a minute</Text>
          <Text style={styles.footerSubtext}>Please keep the app open while we work</Text>
        </View>
      </ScrollView>
    );
  }

  if (error && !workoutPlan) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
        <Text style={styles.errorText}>
          {error === 'INSUFFICIENT_COINS' ? 'You do not have enough coins to generate a new plan.' : (error || 'Unable to load workout plan')}
        </Text>
        {error === 'INSUFFICIENT_COINS' ? (
          <>
            <TouchableOpacity style={styles.retryButton} onPress={() => Linking.openURL('#')}>
              <Text style={styles.retryButtonText}>💰 Refill Coins</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.retryButton} onPress={confirmSpendAndGenerate}>
              <Text style={styles.retryButtonText}>🔄 Try Again</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.retryButton} onPress={confirmSpendAndGenerate}>
            <Text style={styles.retryButtonText}>🔄 Try Again</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (!workoutPlan) {
    return (
      <>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>No workout plan available</Text>
          <Text style={styles.errorText}>Please complete the onboarding process first</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleGenerateNewPlanPress}>
            <Text style={styles.retryButtonText}>🎯 Generate New Plan</Text>
          </TouchableOpacity>
        </View>
        {/* Edit modal should be available even when no plan exists */}
        <EditProfileModal visible={showEditModal} onClose={handleEditModalClose} onSaved={handleEditModalSaved} />
      </>
    );
  }

  const currentWeek = workoutPlan.weeks.find(week => week.week_number === selectedWeek);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <ImageBackground
        source={require('../../assets/images/header-bg.png')}
        resizeMode="cover"
        style={styles.header}
      >
        <View style={styles.headerOverlay} />
        <Text style={styles.headerTitle}>Your Fitness Plan</Text>
        <Text style={styles.headerSubtitle}>{workoutPlan.user_goal} • {workoutPlan.difficulty_level}</Text>
        
        {/* Show warning if using fallback data */}
        {error && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>⚠️ {error}</Text>
          </View>
        )}
        
        <View style={styles.planInfo}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Duration</Text>
            <Text style={styles.infoValue}>{workoutPlan.plan_duration_weeks} weeks</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Start Date</Text>
            <Text style={styles.infoValue}>{workoutPlan.start_date}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Source</Text>
            <Text style={styles.infoValue}>{error ? '📱 Offline' : '🤖 AI'}</Text>
          </View>
        </View>
      </ImageBackground>

      {/* Week Selector */}
      <View style={styles.weekSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekTabs}>
          {workoutPlan.weeks.map((week) => (
            <TouchableOpacity
              key={week.week_number}
              style={[
                styles.weekTab,
                selectedWeek === week.week_number && styles.weekTabActive
              ]}
              onPress={() => setSelectedWeek(week.week_number)}
            >
              <Text style={[
                styles.weekTabText,
                selectedWeek === week.week_number && styles.weekTabTextActive
              ]}>
                Week {week.week_number}
              </Text>
              <Text style={[
                styles.weekTabFocus,
                selectedWeek === week.week_number && styles.weekTabFocusActive
              ]}>
                {week.focus}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Current Week Content */}
      {currentWeek && (
        <View style={styles.weekContent}>
          <Text style={styles.weekTitle}>Week {currentWeek.week_number}: {currentWeek.focus}</Text>
          {currentWeek.weekly_notes && (
            <Text style={styles.weekNotes}>{currentWeek.weekly_notes}</Text>
          )}

          {/* Workout Days */}
          {currentWeek.workout_days.map((day) => {
            const key = toLocalDateKey(day.date);
            const isCompleted = key ? completedDates.has(key) : false;
            return (
              <WorkoutDayCard key={day.day_number} day={day} isCompleted={isCompleted} />
            );
          })}
        </View>
      )}

      {/* Additional Info */}
      <View style={styles.additionalInfo}>
        <InfoSection title="Progression Notes" content={[workoutPlan.progression_notes]} />
        <InfoSection title="Nutrition Tips" content={workoutPlan.nutrition_tips} />
        <InfoSection title="Recovery Tips" content={workoutPlan.recovery_tips} />
        
        <View style={styles.resultsSection}>
          <Text style={styles.resultsSectionTitle}>Expected Results</Text>
          <Text style={styles.resultsText}>{workoutPlan.estimated_results}</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.savePlanButtonFullWidth} onPress={handleGenerateNewPlanPress}>
          <Text style={styles.savePlanButtonText}>✨ Generate New Plan</Text>
        </TouchableOpacity>
        
        {!todayCompleted && (
          partialProgress ? (
            <TouchableOpacity style={[styles.startWorkoutButton, styles.continueButton]} onPress={() => handleStartWorkout(true)}>
              <Text style={styles.startWorkoutButtonText}>▶️ Continue Workout</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.startWorkoutButton} onPress={() => handleStartWorkout(false)}>
              <Text style={styles.startWorkoutButtonText}>🚀 Start Workout</Text>
            </TouchableOpacity>
          )
        )}
      </View>
      {/* Edit preferences modal used before generating a new plan */}
      <EditProfileModal visible={showEditModal} onClose={handleEditModalClose} onSaved={handleEditModalSaved} />
    </ScrollView>
  );
};

interface WorkoutDayCardProps {
  day: WorkoutDay;
  isCompleted?: boolean;
}

const WorkoutDayCard: React.FC<WorkoutDayCardProps> = ({ day, isCompleted }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.dayCard}>
      <TouchableOpacity
        style={styles.dayHeader}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.dayHeaderContent}>
          <View style={styles.dayNumberContainer}>
            <Text style={styles.dayNumber}>Day {day.day_number}</Text>
          </View>
          <View style={styles.dayInfo}>
            <Text style={styles.dayName}>{generateDayName(day.date, day.workout_type, day.day_number)}</Text>
            <Text style={styles.dayDetails}>
              {day.workout_type} • {day.estimated_duration} min • {day.exercises.length} exercises
              {day.date ? ` • ${day.date}` : ''}
            </Text>
          </View>
          {isCompleted && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedBadgeText}>✅ Completed</Text>
            </View>
          )}
          <Text style={[styles.expandIcon, isExpanded && styles.expandIconRotated]}>▼</Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.dayContent}>
          {/* Warm-up */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Warm-up</Text>
            {day.warm_up.map((item, index) => (
              <Text key={index} style={styles.sectionItem}>• {item}</Text>
            ))}
          </View>

          {/* Exercises */}
          {day.exercises.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Exercises</Text>
              {day.exercises.map((exercise, index) => (
                <ExerciseCard key={index} exercise={exercise} index={index} />
              ))}
            </View>
          )}

          {/* Cool-down */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cool-down</Text>
            {day.cool_down.map((item, index) => (
              <Text key={index} style={styles.sectionItem}>• {item}</Text>
            ))}
          </View>

          {day.notes && (
            <View style={styles.notesSection}>
              <Text style={styles.notesText}>💡 {day.notes}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, index }) => {
  return (
    <View style={styles.exerciseCard}>
      <View style={styles.exerciseHeader}>
        <View style={styles.exerciseNumber}>
          <Text style={styles.exerciseNumberText}>{index + 1}</Text>
        </View>
        <View style={styles.exerciseInfo}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={styles.exerciseDetails}>
            {exercise.sets} sets × {exercise.reps} • Rest: {Math.floor(exercise.rest_seconds / 60)}m {exercise.rest_seconds % 60}s
          </Text>
          <Text style={styles.muscleGroups}>
            🎯 {exercise.muscle_groups.join(', ')}
          </Text>
        </View>
      </View>
      <Text style={styles.exerciseInstructions}>{exercise.instructions}</Text>
    </View>
  );
};

interface InfoSectionProps {
  title: string;
  content: string[];
}

const InfoSection: React.FC<InfoSectionProps> = ({ title, content }) => {
  return (
    <View style={styles.infoSection}>
      <Text style={styles.infoSectionTitle}>{title}</Text>
      {content.map((item, index) => (
        <Text key={index} style={styles.infoSectionItem}>• {item}</Text>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    flexGrow: 1,
    justifyContent: 'center',
  },
  loadingHeader: {
    alignItems: 'center',
    marginBottom: 8,
  },
  loadingSpinner: {
    marginBottom: 20,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  checklistContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  checklistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingVertical: 4,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e1e4e8',
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  checkboxChecked: {
    backgroundColor: '#28a745',
    borderColor: '#28a745',
  },
  checkboxActive: {
    borderColor: '#4a90e2',
    backgroundColor: '#f0f8ff',
  },
  checkmark: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  checklistText: {
    flex: 1,
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  checklistTextCompleted: {
    color: '#28a745',
    fontWeight: '500',
  },
  checklistTextActive: {
    color: '#4a90e2',
    fontWeight: '600',
  },
  loadingFooter: {
    alignItems: 'center',
    marginTop: 8,
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4a90e2',
    marginBottom: 4,
    textAlign: 'center',
  },
  footerSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  retryButton: {
    backgroundColor: '#4a90e2',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 20,
    paddingTop: 40,
  },
  headerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    marginBottom: 15,
  },
  warningBanner: {
    backgroundColor: 'rgba(255, 193, 7, 0.2)',
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.5)',
  },
  warningText: {
    color: '#fff3cd',
    fontSize: 12,
    textAlign: 'center',
  },
  planInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  weekSelector: {
    backgroundColor: 'white',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e4e8',
  },
  weekTabs: {
    paddingHorizontal: 20,
  },
  weekTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 15,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    minWidth: 120,
    alignItems: 'center',
  },
  weekTabActive: {
    backgroundColor: '#4a90e2',
  },
  weekTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  weekTabTextActive: {
    color: 'white',
  },
  weekTabFocus: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  weekTabFocusActive: {
    color: 'white',
    opacity: 0.8,
  },
  weekContent: {
    padding: 20,
  },
  weekTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  weekNotes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginBottom: 20,
  },
  dayCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dayHeader: {
    padding: 15,
  },
  dayHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayNumberContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4a90e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  dayNumber: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  dayInfo: {
    flex: 1,
  },
  dayName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  dayDetails: {
    fontSize: 14,
    color: '#666',
  },
  completedBadge: {
    backgroundColor: '#e6f4ea',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8,
  },
  completedBadgeText: {
    color: '#28a745',
    fontSize: 12,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: 16,
    color: '#666',
    transform: [{ rotate: '0deg' }],
  },
  expandIconRotated: {
    transform: [{ rotate: '180deg' }],
  },
  dayContent: {
    paddingHorizontal: 15,
    paddingBottom: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  sectionItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    lineHeight: 20,
  },
  exerciseCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  exerciseNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#4a90e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  exerciseNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  exerciseDetails: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  muscleGroups: {
    fontSize: 12,
    color: '#4a90e2',
  },
  exerciseInstructions: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  notesSection: {
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
  },
  notesText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
  additionalInfo: {
    padding: 20,
  },
  infoSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  infoSectionItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    lineHeight: 20,
  },
  resultsSection: {
    backgroundColor: '#d4edda',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  resultsSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#155724',
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 14,
    color: '#155724',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'column',
    marginTop: 20,
    marginBottom: 20,
    marginHorizontal: 0,
    gap: 12,
  },
  savePlanButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  savePlanButtonFullWidth: {
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    width: '100%',
    alignSelf: 'stretch',
  },
  savePlanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  startWorkoutButton: {
    flex: 2,
    backgroundColor: '#28a745',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  startWorkoutButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  completedButton: {
    backgroundColor: '#28a745',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    opacity: 0.7,
  },
  completedButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  continueButton: {
    backgroundColor: '#ff9800',
  },
});

export default WorkoutPlan;
