import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { setOnboardingCompleted, setWorkoutStartDate, useAppDispatch } from '../../../store';

// Step components
import EquipmentEnvironmentStep from './steps/EquipmentEnvironmentStep';
import ExercisePreferencesStep from './steps/ExercisePreferencesStep';
import FitnessHealthStatusStep from './steps/FitnessHealthStatusStep';
import GoalTimeHorizonStep from './steps/GoalTimeHorizonStep';
import MotivationStep from './steps/MotivationStep';
import ProgressFeedbackStep from './steps/ProgressFeedbackStep';
import RecoveryLifestyleStep from './steps/RecoveryLifestyleStep';
import ScheduleAvailabilityStep from './steps/ScheduleAvailabilityStep';

interface OnboardingModalProps {
  visible?: boolean;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({ visible = true }) => {
  const [modalVisible, setModalVisible] = useState(visible);
  const [currentStep, setCurrentStep] = useState(0);
  const dispatch = useAppDispatch();

  // Define steps for the onboarding process
  const steps = [
    { title: 'Goal & Time Horizon', component: GoalTimeHorizonStep },
    { title: 'Fitness & Health Status', component: FitnessHealthStatusStep },
    { title: 'Schedule & Availability', component: ScheduleAvailabilityStep },
    { title: 'Equipment & Environment', component: EquipmentEnvironmentStep },
    { title: 'Exercise Preferences', component: ExercisePreferencesStep },
    { title: 'Recovery & Lifestyle', component: RecoveryLifestyleStep },
    { title: 'Progress & Feedback', component: ProgressFeedbackStep },
    { title: 'Motivation', component: MotivationStep },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Complete onboarding
      dispatch(setOnboardingCompleted(true));
      dispatch(setWorkoutStartDate(new Date().toISOString()));
      setModalVisible(false);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <Modal
      visible={modalVisible}
      animationType="slide"
      transparent={false}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Fitness Profile Setup</Text>
          <Text style={styles.stepIndicator}>Step {currentStep + 1} of {steps.length}</Text>
          <Text style={styles.stepTitle}>{steps[currentStep].title}</Text>
        </View>

        <ScrollView style={styles.content}>
          <CurrentStepComponent />
        </ScrollView>

        <View style={styles.footer}>
          {currentStep > 0 && (
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.nextButton, currentStep === steps.length - 1 && styles.completeButton]} onPress={handleNext}>
            <Text style={[styles.nextButtonText, currentStep === steps.length - 1 && styles.completeButtonText]}>
              {currentStep === steps.length - 1 ? '🎯 Get My Plan' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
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
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  stepIndicator: {
    fontSize: 14,
    color: 'white',
    opacity: 0.8,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#e1e4e8',
    backgroundColor: 'white',
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#4a90e2',
    borderRadius: 5,
  },
  backButtonText: {
    color: '#4a90e2',
    fontSize: 16,
    fontWeight: '600',
  },
  nextButton: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    backgroundColor: '#4a90e2',
    borderRadius: 5,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  completeButton: {
    backgroundColor: '#28a745',
  },
  completeButtonText: {
    fontSize: 17,
    fontWeight: 'bold',
  },
});

export default OnboardingModal;
