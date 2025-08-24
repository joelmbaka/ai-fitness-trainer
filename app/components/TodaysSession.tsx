import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppSelector } from '../../store';
import DebugMenu from './DebugMenu';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight?: string;
  duration?: string;
  rest: string;
  notes?: string;
}

// Mock data for today's workout - this would come from your workout generation logic
const mockTodaysWorkout: Exercise[] = [
  {
    id: '1',
    name: 'Push-ups',
    sets: 3,
    reps: '8-12',
    rest: '60s',
    notes: 'Keep core tight, full range of motion'
  },
  {
    id: '2',
    name: 'Bodyweight Squats',
    sets: 3,
    reps: '12-15',
    rest: '60s',
    notes: 'Go down until thighs parallel to floor'
  },
  {
    id: '3',
    name: 'Plank',
    sets: 3,
    reps: '1',
    duration: '30-45s',
    rest: '45s',
    notes: 'Keep straight line from head to heels'
  },
  {
    id: '4',
    name: 'Mountain Climbers',
    sets: 3,
    reps: '20',
    rest: '60s',
    notes: 'Alternate legs quickly, keep hips level'
  },
  {
    id: '5',
    name: 'Glute Bridges',
    sets: 3,
    reps: '12-15',
    rest: '45s',
    notes: 'Squeeze glutes at the top'
  }
];

const TodaysSession: React.FC = () => {
  const { primaryObjective, trainingAge } = useAppSelector(
    (state) => state.userOnboarding
  );
  const { currentDay, totalDays, currentWeek } = useAppSelector(
    (state) => state.workout
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome to your fitness journey!</Text>
        <Text style={styles.dayCounter}>Day {currentDay} of {totalDays}</Text>
        <Text style={styles.goalText}>Goal: {primaryObjective || 'General Health'}</Text>
      </View>

      <View style={styles.sessionCard}>
        <Text style={styles.sessionTitle}>Today's Workout</Text>
        <Text style={styles.sessionSubtitle}>
          {trainingAge === 'beginner' ? 'Beginner' : 
           trainingAge === 'intermediate' ? 'Intermediate' : 
           trainingAge === 'advanced' ? 'Advanced' : 'Customized'} Workout
        </Text>
        
        <View style={styles.workoutInfo}>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Exercises</Text>
            <Text style={styles.infoValue}>{mockTodaysWorkout.length}</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Est. Time</Text>
            <Text style={styles.infoValue}>25-30 min</Text>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoLabel}>Focus</Text>
            <Text style={styles.infoValue}>Full Body</Text>
          </View>
        </View>
      </View>

      <View style={styles.exercisesList}>
        <Text style={styles.exercisesTitle}>Exercises</Text>
        {mockTodaysWorkout.map((exercise, index) => (
          <ExerciseCard key={exercise.id} exercise={exercise} index={index} />
        ))}
      </View>

      <TouchableOpacity style={styles.startButton}>
        <Text style={styles.startButtonText}>Start Workout</Text>
      </TouchableOpacity>

      {/* Debug menu for development - remove in production */}
      <DebugMenu />
    </ScrollView>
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
          <View style={styles.exerciseDetails}>
            <Text style={styles.detailText}>
              {exercise.sets} sets × {exercise.reps} reps
              {exercise.duration && ` (${exercise.duration})`}
            </Text>
            <Text style={styles.restText}>Rest: {exercise.rest}</Text>
          </View>
        </View>
      </View>
      {exercise.notes && (
        <View style={styles.exerciseNotes}>
          <Text style={styles.notesText}>{exercise.notes}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#4a90e2',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  dayCounter: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    marginBottom: 5,
  },
  goalText: {
    fontSize: 14,
    color: 'white',
    opacity: 0.8,
  },
  sessionCard: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  sessionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  workoutInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4a90e2',
  },
  exercisesList: {
    paddingHorizontal: 20,
  },
  exercisesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  exerciseCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#4a90e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  exerciseNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  exerciseDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  restText: {
    fontSize: 12,
    color: '#999',
  },
  exerciseNotes: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  notesText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  startButton: {
    margin: 20,
    backgroundColor: '#28a745',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default TodaysSession;
