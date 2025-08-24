import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    Vibration,
    View,
} from 'react-native';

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
  day_name: string;
  workout_type: string;
  estimated_duration: number;
  exercises: Exercise[];
  warm_up: string[];
  cool_down: string[];
  notes?: string;
}

interface WorkoutSessionProps {
  workout: WorkoutDay;
  planId: string;
  onComplete: () => void;
  onExit: () => void;
}

type SessionPhase = 'warmup' | 'exercise' | 'rest' | 'cooldown' | 'complete';

const WorkoutSession: React.FC<WorkoutSessionProps> = ({ workout, planId, onComplete, onExit }) => {
  const [currentPhase, setCurrentPhase] = useState<SessionPhase>('warmup');
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [currentSet, setCurrentSet] = useState(1);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [warmupIndex, setWarmupIndex] = useState(0);
  const [cooldownIndex, setCooldownIndex] = useState(0);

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
        setCurrentPhase('exercise');
      } else {
        // Move to next exercise
        if (currentExerciseIndex < totalExercises - 1) {
          setCurrentExerciseIndex(prev => prev + 1);
          setCurrentSet(1);
          setCurrentPhase('exercise');
        } else {
          // All exercises complete, move to cooldown
          setCurrentPhase('cooldown');
          setCooldownIndex(0);
        }
      }
    }
  };

  const startRestTimer = () => {
    setCurrentPhase('rest');
    setTimer(currentExercise.rest_seconds);
    setIsTimerRunning(true);
  };

  const completeSet = () => {
    if (currentSet < currentExercise.sets) {
      startRestTimer();
    } else {
      // Exercise complete
      if (currentExerciseIndex < totalExercises - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setCurrentSet(1);
        setCurrentPhase('exercise');
      } else {
        setCurrentPhase('cooldown');
        setCooldownIndex(0);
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
        setCurrentPhase('exercise');
      } else {
        setCurrentPhase('cooldown');
        setCooldownIndex(0);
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
      setCurrentPhase('exercise');
      setCurrentExerciseIndex(0);
      setCurrentSet(1);
    }
  };

  const nextCooldown = () => {
    if (cooldownIndex < workout.cool_down.length - 1) {
      setCooldownIndex(prev => prev + 1);
    } else {
      setCurrentPhase('complete');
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

  const renderWarmup = () => (
    <View style={styles.phaseContainer}>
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

      <TouchableOpacity style={styles.primaryButton} onPress={() => {
        setCurrentPhase('exercise');
        setCurrentExerciseIndex(0);
        setCurrentSet(1);
      }}>
        <Text style={styles.primaryButtonText}>
          Start Workout →
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderExercise = () => (
    <View style={styles.phaseContainer}>
      <View style={styles.progressHeader}>
        <Text style={styles.phaseTitle}>{workout.day_name}</Text>
        <Text style={styles.phaseProgress}>
          Exercise {currentExerciseIndex + 1} of {totalExercises}
        </Text>
      </View>

      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${getProgressPercentage()}%` }]} />
      </View>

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
        
        <TouchableOpacity style={styles.primaryButton} onPress={completeSet}>
          <Text style={styles.primaryButtonText}>
            {currentSet < currentExercise.sets ? 'Complete Set ✓' : 
             currentExerciseIndex < totalExercises - 1 ? 'Next Exercise →' : 'Finish Workout ✓'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRest = () => (
    <View style={styles.phaseContainer}>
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

  const renderCooldown = () => (
    <View style={styles.phaseContainer}>
      <Text style={styles.phaseTitle}>❄️ Cool Down</Text>
      <Text style={styles.phaseProgress}>{cooldownIndex + 1} of {workout.cool_down.length}</Text>
      
      <View style={styles.exerciseCard}>
        <Text style={styles.exerciseName}>{workout.cool_down[cooldownIndex]}</Text>
        <Text style={styles.exerciseInstructions}>
          Take deep breaths and let your heart rate return to normal.
        </Text>
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={nextCooldown}>
        <Text style={styles.primaryButtonText}>
          {cooldownIndex < workout.cool_down.length - 1 ? 'Next' : 'Complete Workout'} →
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderComplete = () => (
    <View style={styles.phaseContainer}>
      <Text style={styles.phaseTitle}>🎉 Workout Complete!</Text>
      
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{totalExercises}</Text>
          <Text style={styles.statLabel}>Exercises</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{workout.exercises.reduce((sum, ex) => sum + ex.sets, 0)}</Text>
          <Text style={styles.statLabel}>Total Sets</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{workout.estimated_duration}min</Text>
          <Text style={styles.statLabel}>Duration</Text>
        </View>
      </View>

      <Text style={styles.congratsText}>
        Great job! You've completed your {workout.day_name} workout. 
        Keep up the momentum! 💪
      </Text>

      <TouchableOpacity style={styles.primaryButton} onPress={onComplete}>
        <Text style={styles.primaryButtonText}>Finish & Save Progress</Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    switch (currentPhase) {
      case 'warmup': return renderWarmup();
      case 'exercise': return renderExercise();
      case 'rest': return renderRest();
      case 'cooldown': return renderCooldown();
      case 'complete': return renderComplete();
      default: return renderWarmup();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onExit} style={styles.exitButton}>
          <Text style={styles.exitButtonText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {currentPhase === 'warmup' ? 'Warm-up' :
           currentPhase === 'exercise' ? 'Exercise' :
           currentPhase === 'rest' ? 'Rest' :
           currentPhase === 'cooldown' ? 'Cool-down' : 'Complete'}
        </Text>
        <View style={styles.placeholder} />
      </View>

      {/* Content */}
      {renderContent()}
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
    paddingTop: 50,
    paddingBottom: 20,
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
  headerTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  phaseContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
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
    padding: 24,
    marginVertical: 20,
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
