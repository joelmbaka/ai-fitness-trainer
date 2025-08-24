import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useAppSelector } from '../../store';

const { width } = Dimensions.get('window');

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
  day_name: string;
  workout_type: string;
  estimated_duration: number;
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
  onStartWorkout?: (workout: WorkoutDay, planId: string) => void;
  onSavePlan?: () => void;
}

const WorkoutPlan: React.FC<WorkoutPlanProps> = ({ onStartWorkout, onSavePlan }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const userPreferences = useAppSelector((state) => state.userOnboarding);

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
      
      // Only generate new plan if none exists in storage
      if (!workoutPlan && !isGenerating) {
        generateWorkoutPlan();
      }
    };
    
    loadExistingPlan();
  }, []);

  const generateWorkoutPlan = async () => {
    if (isGenerating) {
      console.log('🚫 Already generating workout plan, skipping...');
      return;
    }

    try {
      setIsGenerating(true);
      setIsLoading(true);
      setError(null);

      // Prepare the API request payload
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
        start_date: new Date().toISOString().split('T')[0]
      };

      console.log('🚀 Calling AI to generate workout plan...', requestPayload);

      try {
        // Call the backend API with automatic URL fallback
        const apiUrls = [
          'http://192.168.100.11:8000',   // Working IP
        ];

        let response;
        let lastError;

        // Try each URL until one works
        for (const baseUrl of apiUrls) {
          try {
            console.log(`🔄 Trying API URL: ${baseUrl}`);
            
            // First, test basic connectivity with a simple GET
            try {
              console.log(`🔍 Testing basic connectivity to: ${baseUrl}`);
              const testResponse = await fetch(`${baseUrl}/`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' },
              });
              console.log(`🔍 Basic connectivity test: ${testResponse.status} ${testResponse.statusText}`);
            } catch (testError) {
              console.log(`🔍 Basic connectivity failed:`, testError);
            }
            
            // Create fetch with timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => {
              console.log(`⏰ Request timeout after 3 minutes for: ${baseUrl}`);
              controller.abort();
            }, 180000); // 3 minutes = 180 seconds
            
            console.log(`📤 Sending workout plan request to: ${baseUrl}`);
            response = await fetch(`${baseUrl}/generate-workout-plan`, {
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

            if (response.ok) {
              console.log(`✅ Successfully connected to: ${baseUrl}`);
              break; // Success! Use this URL
            } else {
              console.log(`❌ HTTP error ${response.status} from: ${baseUrl}`);
              const errorText = await response.text();
              console.log(`❌ Error response body:`, errorText);
              lastError = new Error(`HTTP ${response.status} from ${baseUrl}: ${errorText}`);
            }
          } catch (urlError) {
            const error = urlError instanceof Error ? urlError : new Error(String(urlError));
            console.log(`❌ Network error with ${baseUrl}:`, error.message);
            console.log(`❌ Full error:`, error);
            lastError = error;
            continue; // Try next URL
          }
        }

        if (!response || !response.ok) {
          throw lastError || new Error('All API URLs failed');
        }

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

        // Use the AI-generated plan
        console.log('🎯 Setting workout plan from AI...');
        setWorkoutPlan(data.workout_plan);
        setError(null); // Clear any previous errors
        console.log('✅ AI-generated plan loaded successfully!');

      } catch (apiError) {
        console.warn('⚠️ API call failed, using fallback data:', apiError);
        
        // Fallback to mock data if API fails
        const mockPlan: WorkoutPlan = {
          plan_id: "plan_001",
          user_goal: userPreferences.primaryObjective || "General Health",
          plan_duration_weeks: 4,
          start_date: new Date().toISOString().split('T')[0],
          difficulty_level: userPreferences.trainingAge || "beginner",
          equipment_required: userPreferences.equipmentList.length > 0 ? userPreferences.equipmentList : ["none"],
          weeks: [
            {
              week_number: 1,
              focus: "Foundation Building",
              workout_days: [
                {
                  day_number: 1,
                  day_name: "Full Body Strength",
                  workout_type: "strength",
                  estimated_duration: 35,
                  exercises: [
                    {
                      name: "Push-ups",
                      sets: 3,
                      reps: "8-12",
                      rest_seconds: 60,
                      instructions: "Keep core tight, maintain straight line from head to heels",
                      equipment: ["none"],
                      muscle_groups: ["chest", "shoulders", "triceps"],
                      difficulty: userPreferences.trainingAge || "beginner"
                    },
                    {
                      name: "Bodyweight Squats",
                      sets: 3,
                      reps: "12-15",
                      rest_seconds: 60,
                      instructions: "Descend until thighs are parallel to floor, keep chest up",
                      equipment: ["none"],
                      muscle_groups: ["quadriceps", "glutes", "hamstrings"],
                      difficulty: userPreferences.trainingAge || "beginner"
                    },
                    {
                      name: "Plank",
                      sets: 3,
                      reps: "30-45s",
                      rest_seconds: 45,
                      instructions: "Maintain straight line from head to heels, engage core",
                      equipment: ["none"],
                      muscle_groups: ["core", "shoulders"],
                      difficulty: userPreferences.trainingAge || "beginner"
                    }
                  ],
                  warm_up: ["5 minutes light cardio", "Dynamic stretching", "Arm circles"],
                  cool_down: ["5 minutes static stretching", "Deep breathing exercises"],
                  notes: `Tailored for ${userPreferences.primaryObjective || "general fitness"}`
                },
                {
                  day_number: 2,
                  day_name: "Active Recovery",
                  workout_type: "recovery",
                  estimated_duration: 20,
                  exercises: [],
                  warm_up: ["Light walking"],
                  cool_down: ["Full body stretching"],
                  notes: "Focus on mobility and light movement"
                }
              ],
              weekly_notes: "Focus on learning proper form and establishing routine"
            }
          ],
          progression_notes: "Increase repetitions by 2-3 each week, add new exercises in week 3",
          nutrition_tips: [
            "Stay hydrated throughout the day",
            "Eat protein within 30 minutes post-workout",
            "Include vegetables with every meal"
          ],
          recovery_tips: [
            "Aim for 7-9 hours of sleep nightly",
            "Listen to your body and rest when needed",
            "Consider light stretching on rest days"
          ],
          estimated_results: "Improved strength, endurance, and confidence within 4 weeks"
        };

        setWorkoutPlan(mockPlan);
        setError('Using offline workout plan. Connect to internet for AI-generated plans.');
      }

    } catch (err) {
      setError('Failed to generate workout plan. Please try again.');
      console.error('Error generating workout plan:', err);
    } finally {
      setIsLoading(false);
      setIsGenerating(false);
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

  const handleStartWorkout = async () => {
    const success = await savePlanToStorage();
    if (success) {
      // Get today's workout (Week 1, Day 1)
      const todaysWorkout = workoutPlan?.weeks[0]?.workout_days?.find(day => day.exercises.length > 0);
      if (todaysWorkout && workoutPlan) {
        console.log('🚀 Starting workout session:', todaysWorkout.day_name);
        if (onStartWorkout) {
          onStartWorkout(todaysWorkout, workoutPlan.plan_id);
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

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4a90e2" />
        <Text style={styles.loadingText}>🤖 AI is creating your personalized workout plan...</Text>
        <Text style={styles.loadingSubtext}>Analyzing your preferences, goals, and constraints</Text>
      </View>
    );
  }

  if (error && !workoutPlan) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
        <Text style={styles.errorText}>{error || 'Unable to load workout plan'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={generateWorkoutPlan}>
          <Text style={styles.retryButtonText}>🔄 Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!workoutPlan) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>No workout plan available</Text>
        <Text style={styles.errorText}>Please complete the onboarding process first</Text>
        <TouchableOpacity style={styles.retryButton} onPress={generateWorkoutPlan}>
          <Text style={styles.retryButtonText}>🎯 Generate Plan</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const currentWeek = workoutPlan.weeks.find(week => week.week_number === selectedWeek);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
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
            <Text style={styles.infoValue}>{new Date(workoutPlan.start_date).toLocaleDateString()}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Source</Text>
            <Text style={styles.infoValue}>{error ? '📱 Offline' : '🤖 AI'}</Text>
          </View>
        </View>
      </View>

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
          {currentWeek.workout_days.map((day) => (
            <WorkoutDayCard key={day.day_number} day={day} />
          ))}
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
        <TouchableOpacity style={styles.savePlanButton} onPress={handleSavePlan}>
          <Text style={styles.savePlanButtonText}>💾 Save Plan</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.startWorkoutButton} onPress={handleStartWorkout}>
          <Text style={styles.startWorkoutButtonText}>🚀 Start Workout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

interface WorkoutDayCardProps {
  day: WorkoutDay;
}

const WorkoutDayCard: React.FC<WorkoutDayCardProps> = ({ day }) => {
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
            <Text style={styles.dayName}>{day.day_name}</Text>
            <Text style={styles.dayDetails}>
              {day.workout_type} • {day.estimated_duration} min • {day.exercises.length} exercises
            </Text>
          </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 20,
    textAlign: 'center',
  },
  loadingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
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
    backgroundColor: '#4a90e2',
    padding: 20,
    paddingTop: 40,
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
    flexDirection: 'row',
    margin: 20,
    gap: 12,
  },
  savePlanButton: {
    flex: 1,
    backgroundColor: '#6c757d',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  savePlanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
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
});

export default WorkoutPlan;
