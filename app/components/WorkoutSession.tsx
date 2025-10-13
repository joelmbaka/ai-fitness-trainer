import React, { useEffect, useLayoutEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ExerciseVideo from './ExerciseVideo';
import ProFeatureNotification from './ProFeatureNotification';
import { generateDayName } from '../utils/dateUtils';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useAppDispatch, addCoins } from '../../store';
import { useCoinAnimation } from '../contexts/CoinAnimationContext';

const { width, height } = Dimensions.get('window');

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
  date?: string;
  exercises: Exercise[];
  warm_up: string[];
  cool_down: string[];
  notes?: string;
}

interface WorkoutSessionProps {
  workout: WorkoutDay;
  planId: string;
  onComplete: () => void;
  onExit: (sessionProgress?: any) => void;
  resumeFromPartial?: boolean;
}

type SessionPhase = 'warmup' | 'exercise' | 'rest' | 'complete';

const WorkoutSession: React.FC<WorkoutSessionProps> = ({ workout, planId, onComplete, onExit, resumeFromPartial = false }) => {
  const [currentPhase, setCurrentPhase] = useState<SessionPhase>('warmup');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [warmupIndex, setWarmupIndex] = useState(0);
  // Removed cooldown page – we now go straight to complete
  const [showProNotification, setShowProNotification] = useState(false);
  // Capture session start time once on mount for simple duration stat
  const [sessionStartTime] = useState<number>(Date.now());

  // Coins & animation
  const dispatch = useAppDispatch();
  const { flyCoin } = useCoinAnimation();
  const primaryButtonRef = React.useRef<View>(null);
  const finishButtonRef = React.useRef<View>(null);

  // Slide-in animation state
  const [slideKey, setSlideKey] = useState(0);
  const [slideDirection, setSlideDirection] = useState<-1 | 0 | 1>(0);
  const slideX = useSharedValue(0);
  useLayoutEffect(() => {
    // Position new screen off-screen based on direction, then slide in
    slideX.value = slideDirection === 0 ? 0 : slideDirection * width;
    slideX.value = withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) });
  }, [slideKey, slideDirection]);
  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slideX.value }],
  }));

  // Load partial progress if resuming
  useEffect(() => {
    const loadPartialProgress = async () => {
      if (resumeFromPartial) {
        try {
          const today = new Date().toDateString();
          const partialProgress = await AsyncStorage.getItem('partialWorkouts');
          if (partialProgress) {
            const partial = JSON.parse(partialProgress);
            const todayPartial = partial[today];
            
            if (todayPartial) {
              // Resume from saved position
              setCurrentExerciseIndex(todayPartial.currentExercise - 1); // Convert to 0-based index
              setCurrentSet(todayPartial.currentSet);
              setCurrentPhase('exercise'); // Skip warmup when resuming
              console.log(`🔄 Resuming workout: Exercise ${todayPartial.currentExercise}, Set ${todayPartial.currentSet}`);
            }
          }
        } catch (error) {
          console.error('Failed to load partial progress:', error);
        }
      }
    };

    loadPartialProgress();
  }, [resumeFromPartial]);

  const currentExercise = workout.exercises[currentExerciseIndex];
  const totalExercises = workout.exercises.length;

  // Timer logic
  useEffect(() => {
    let interval: number;
    if (isTimerRunning && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            Vibration.vibrate([0, 500, 200, 500]); // Double vibration
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer]);

  const handleTimerComplete = () => {
    if (currentPhase === 'rest') {
      // Rest complete, move to next set or exercise
      if (currentSet < currentExercise.sets) {
        setCurrentSet(prev => prev + 1);
        setSlideDirection(1);
        setSlideKey(prev => prev + 1);
        setCurrentPhase('exercise');
      } else {
        // Move to next exercise
        if (currentExerciseIndex < totalExercises - 1) {
          setCurrentExerciseIndex(prev => prev + 1);
          setCurrentSet(1);
          setSlideDirection(1);
          setSlideKey(prev => prev + 1);
          setCurrentPhase('exercise');
        } else {
          // All exercises complete -> complete
          setSlideDirection(1);
          setSlideKey(prev => prev + 1);
          setCurrentPhase('complete');
        }
      }
    }
  };

  const startRestTimer = () => {
    setSlideDirection(1);
    setSlideKey(prev => prev + 1);
    setCurrentPhase('rest');
    setTimer(currentExercise.rest_seconds);
    setIsTimerRunning(true);
  };

  const completeSet = () => {
    if (currentSet < currentExercise.sets) {
      startRestTimer();
    } else {
      // Exercise complete — award coins and animate from primary button
      primaryButtonRef.current?.measureInWindow((x, y, w, h) => {
        flyCoin({ x: x + w / 2, y: y + h / 2 });
      });
      dispatch(addCoins(5));
      if (currentExerciseIndex < totalExercises - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSet(1);
        setSlideDirection(1);
        setSlideKey(prev => prev + 1);
        setCurrentPhase('exercise');
      } else {
        setSlideDirection(1);
        setSlideKey(prev => prev + 1);
        setCurrentPhase('complete');
      }
    }
  };

  const skipExercise = () => {
    if (currentSet < currentExercise.sets) {
      // Skip current set, move to next set or exercise
      if (currentSet < currentExercise.sets) {
        setCurrentSet(prev => prev + 1);
      }
    } else {
      // Skip entire exercise
      if (currentExerciseIndex < totalExercises - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSet(1);
        setSlideDirection(1);
        setSlideKey(prev => prev + 1);
        setCurrentPhase('exercise');
      } else {
        setSlideDirection(1);
        setSlideKey(prev => prev + 1);
        setCurrentPhase('complete');
      }
    }
  };

  const skipRest = () => {
    setIsTimerRunning(false);
    setTimer(0);
    handleTimerComplete();
  };

  const nextWarmup = () => {
    if (warmupIndex < workout.warm_up.length - 1) {
      setWarmupIndex(prev => prev + 1);
    } else {
      setSlideDirection(1);
      setSlideKey(prev => prev + 1);
      setCurrentPhase('exercise');
      setCurrentExerciseIndex(0);
      setCurrentSet(1);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = (): number => {
    const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets, 0);
    const completedSets = workout.exercises.slice(0, currentExerciseIndex).reduce((sum, ex) => sum + ex.sets, 0) + (currentSet - 1);
    return (completedSets / totalSets) * 100;
  };

  const handleExit = () => {
    // Pass current session progress when exiting
    const sessionProgress = {
      currentExerciseIndex,
      currentSet,
      progressPercentage: getProgressPercentage(),
      phase: currentPhase,
      totalExercises: workout.exercises.length
    };
    onExit(sessionProgress);
  };

  const clearPartialProgress = async () => {
    try {
      const today = new Date().toDateString();
      const partialProgress = await AsyncStorage.getItem('partialWorkouts') || '{}';
      const partial = JSON.parse(partialProgress);
      delete partial[today]; // Remove today's partial progress
      await AsyncStorage.setItem('partialWorkouts', JSON.stringify(partial));
    } catch (error) {
      console.error('Failed to clear partial progress:', error);
    }
  };

  const handleProFeatureClick = () => {
    setShowProNotification(true);
  };

  const renderWarmup = () => (
    <View style={styles.phaseContainer}>
      <View style={styles.warmupContent}>
        <Text style={styles.phaseTitle}>🔥 Warm-up</Text>
        <Text style={styles.phaseProgress}>Prepare your body</Text>
        
        <View style={styles.exerciseCard}>
          <Text style={styles.exerciseName}>
            {workout.warm_up.length > 0 ? workout.warm_up.join(' • ') : 'Light cardio and stretching'}
          </Text>
          <Text style={styles.exerciseInstructions}>
            Take 5-10 minutes to prepare your body for the workout ahead. Focus on mobility and activation.
          </Text>
        </View>
      </View>

      <View style={styles.warmupButtonContainer}>
        <TouchableOpacity style={styles.warmupButton} onPress={() => {
          setCurrentPhase('exercise');
          setCurrentExerciseIndex(0);
          setCurrentSet(1);
        }}>
          <Text style={styles.primaryButtonText}>
            Start Workout →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderExercise = () => (
    <View style={styles.phaseContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${getProgressPercentage()}%` }]} />
      </View>

      {/* Exercise Video Component */}
      <ExerciseVideo 
        onProFeatureClick={handleProFeatureClick}
      />

      <View style={styles.exerciseCard}>
        <Text style={styles.exerciseName}>{currentExercise.name}</Text>
        <Text style={styles.setInfo}>
          Set {currentSet} of {currentExercise.sets} • {currentExercise.reps} reps
        </Text>
        <Text style={styles.muscleGroups}>
          🎯 {currentExercise.muscle_groups.join(', ')}
        </Text>
        <Text style={styles.exerciseInstructions}>
          {currentExercise.instructions}
        </Text>
      </View>

      <View style={styles.exerciseButtons}>
        <TouchableOpacity style={styles.secondaryButton} onPress={skipExercise}>
          <Text style={styles.secondaryButtonText}>
            {currentSet < currentExercise.sets ? 'Skip Set' : 'Skip Exercise'}
          </Text>
        </TouchableOpacity>
        
        <View ref={primaryButtonRef} style={{ flex: 2 }}>
          <TouchableOpacity style={[styles.primaryButton, { flex: 1 }]} onPress={completeSet}>
            <Text style={styles.primaryButtonText}>
              {currentSet < currentExercise.sets ? 'Complete Set ✓' : 
               currentExerciseIndex < totalExercises - 1 ? 'Next Exercise →' : 'Finish Workout ✓'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderRest = () => (
    <View style={styles.phaseContainer}>
      <View style={styles.restContent}>
        <Text style={styles.phaseTitle}>😴 Rest Time</Text>
        <Text style={styles.restInfo}>
          Set {currentSet - 1} complete • Next: Set {currentSet}
        </Text>

        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{formatTime(timer)}</Text>
          <View style={styles.timerProgress}>
            <View 
              style={[
                styles.timerProgressFill, 
                { width: `${(timer / currentExercise.rest_seconds) * 100}%` }
              ]} 
            />
          </View>
        </View>

        <Text style={styles.nextExercise}>
          Next: {currentExercise.name} • {currentExercise.reps} reps
        </Text>
      </View>

      <View style={styles.restButtons}>
        <TouchableOpacity style={styles.secondaryButton} onPress={skipRest}>
          <Text style={styles.secondaryButtonText}>Skip Rest</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={() => setIsTimerRunning(!isTimerRunning)}
        >
          <Text style={styles.primaryButtonText}>
            {isTimerRunning ? 'Pause' : 'Resume'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderComplete = () => (
    <View style={styles.phaseContainer}>
      <View style={styles.completeContent}>
        <Text style={styles.phaseTitle}>🎉 Workout Complete!</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{totalExercises}</Text>
            <Text style={styles.statLabel}>Exercises</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{Math.round((Date.now() - sessionStartTime) / 60000)}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </View>
        </View>

        <Text style={styles.congratsText}>
          Great job! You've completed your {generateDayName(workout.date, workout.workout_type, workout.day_number)} workout. 
          Keep up the momentum! 💪
        </Text>
      </View>

      <View style={styles.completeButtonContainer}>
        <View ref={finishButtonRef}>
          <TouchableOpacity style={styles.completeButton} onPress={() => {
            // Final workout bonus
            finishButtonRef.current?.measureInWindow((x, y, w, h) => {
              flyCoin({ x: x + w / 2, y: y + h / 2 });
            });
            dispatch(addCoins(20));
            // Clear any partial progress when completing
            clearPartialProgress();
            onComplete();
          }}>
            <Text style={styles.primaryButtonText}>Finish Workout ✓</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderContent = () => {
    switch (currentPhase) {
      case 'warmup': return renderWarmup();
      case 'exercise': return renderExercise();
      case 'rest': return renderRest();
      case 'complete': return renderComplete();
      default: return renderWarmup();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />
      
      {/* Header */}
      <SafeAreaView edges={['top']} style={styles.header}>
        <TouchableOpacity onPress={() => handleExit()} style={styles.exitButton}>
          <Text style={styles.exitButtonText}>✕</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {currentPhase === 'warmup' ? 'Warm-up' :
             currentPhase === 'exercise' ? generateDayName(workout.date, workout.workout_type, workout.day_number) :
             currentPhase === 'rest' ? 'Rest' : 'Complete'}
          </Text>
          {currentPhase === 'exercise' && (
            <Text style={styles.headerSubtitle}>
              Exercise {currentExerciseIndex + 1} of {totalExercises}
            </Text>
          )}
        </View>
        <View style={styles.placeholder} />
      </SafeAreaView>

      {/* Content with slide-in effect */}
      <Animated.View style={[{ flex: 1 }, slideStyle]}>
        {renderContent()}
      </Animated.View>

      {/* Pro Feature Notification */}
      <ProFeatureNotification
        visible={showProNotification}
        onHide={() => setShowProNotification(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 15,
    backgroundColor: '#2a2a2a',
  },
  exitButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  exitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSubtitle: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  phaseContainer: {
    flex: 1,
    padding: 20,
    paddingTop: 10,
    justifyContent: 'flex-start',
  },
  warmupContent: {
    flex: 1,
    justifyContent: 'center',
  },
  restContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  warmupButtonContainer: {
    paddingBottom: 40,
  },
  warmupButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  completeContent: {
    flex: 1,
    justifyContent: 'center',
  },
  completeButtonContainer: {
    paddingBottom: 40,
  },
  completeButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  progressHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  phaseTitle: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  phaseProgress: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    marginBottom: 30,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  exerciseCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: 16,
    padding: 32,
    marginVertical: 20,
    minHeight: 220,
  },
  exerciseName: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  setInfo: {
    color: '#888',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 8,
  },
  muscleGroups: {
    color: '#4CAF50',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  exerciseInstructions: {
    color: '#ccc',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  timerContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  timerText: {
    color: 'white',
    fontSize: 72,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  timerProgress: {
    width: 200,
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  timerProgressFill: {
    height: '100%',
    backgroundColor: '#FF6B6B',
    borderRadius: 4,
  },
  restInfo: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  nextExercise: {
    color: '#ccc',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 30,
  },
  exerciseButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  restButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  primaryButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 2,
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    backgroundColor: '#666',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    flex: 1,
  },
  secondaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 30,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
  },
  statLabel: {
    color: '#888',
    fontSize: 14,
    marginTop: 4,
  },
  congratsText: {
    color: '#ccc',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 30,
  },
});

export default WorkoutSession;
