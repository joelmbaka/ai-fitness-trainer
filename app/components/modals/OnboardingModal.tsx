import React, { useState } from 'react';
import { Modal, ScrollView, Text, TouchableOpacity, View, ImageBackground, ActivityIndicator, Alert } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { setOnboardingCompleted, setWorkoutStartDate, useAppDispatch, useAppSelector } from '../../../store';
import OnboardingSlideInView from '../OnboardingSlideInView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';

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
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);
  const dispatch = useAppDispatch();
  const userOnboarding = useAppSelector((state) => state.userOnboarding);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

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

  // Helpers to clear and persist plan data
  const clearStoredPlanData = async () => {
    try {
      await Promise.all([
        AsyncStorage.removeItem('currentWorkoutPlan'),
        AsyncStorage.removeItem('planMetadata'),
        AsyncStorage.removeItem('workoutProgress'),
        AsyncStorage.removeItem('completedWorkouts'),
        AsyncStorage.removeItem('partialWorkouts'),
      ]);
    } catch (e) {
      console.error('Failed to clear existing plan:', e);
    }
  };

  const generateFirstWorkoutPlan = async () => {
    try {
      setIsGenerating(true);
      setGenerationError(null);

      // Prepare the API request payload (mirror WorkoutPlan.tsx)
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const localDateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; // YYYY-MM-DD

      const requestPayload = {
        user_preferences: {
          primary_objective: userOnboarding.primaryObjective || 'general_health',
          target_time_frame: userOnboarding.targetTimeFrame || '3-6_months',
          training_age: userOnboarding.trainingAge || 'beginner',
          available_training_days: userOnboarding.availableTrainingDays || '3-4',
          session_duration_constraints: userOnboarding.sessionDurationConstraints || '30-45min',
          preferred_time_of_day: userOnboarding.preferredTimeOfDay || 'evening',
          training_environment: userOnboarding.trainingEnvironment || 'home',
          equipment_list: userOnboarding.equipmentList || [],
          liked_movements: userOnboarding.likedMovements || [],
          disliked_movements: userOnboarding.dislikedMovements || [],
          preferred_training_style: userOnboarding.preferredTrainingStyle || 'circuits',
          injuries: userOnboarding.injuries || [],
          chronic_conditions: userOnboarding.chronicConditions || [],
          movement_limitations: userOnboarding.movementLimitations || [],
        },
        start_date: localDateStr,
        client_timezone: tz,
        client_local_date: localDateStr,
      };

      const baseUrl = 'http://192.168.100.11:8081';
      const response = await fetch(`${baseUrl}/generate-workout-plan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      if (!data?.success || !data?.workout_plan) {
        throw new Error('Invalid response from server');
      }

      // Persist plan and metadata
      await clearStoredPlanData();
      await AsyncStorage.setItem('currentWorkoutPlan', JSON.stringify(data.workout_plan));

      const plan = data.workout_plan;
      const planMetadata = {
        planId: plan.plan_id,
        startDate: new Date().toISOString(),
        currentWeek: 1,
        currentDay: 1,
        completedWorkouts: [],
        planSource: 'ai',
        lastUpdated: new Date().toISOString(),
      };
      await AsyncStorage.setItem('planMetadata', JSON.stringify(planMetadata));

      const progressData = {
        totalWorkouts: (plan.weeks || []).reduce(
          (total: number, week: any) => total + (week.workout_days?.filter((d: any) => (d.exercises?.length || 0) > 0).length || 0),
          0
        ),
        completedWorkouts: 0,
        currentWeek: 1,
        startDate: new Date().toISOString(),
        planDuration: plan.plan_duration_weeks,
      };
      await AsyncStorage.setItem('workoutProgress', JSON.stringify(progressData));

      // Only now mark onboarding complete and navigate
      dispatch(setWorkoutStartDate(new Date().toISOString()));
      dispatch(setOnboardingCompleted(true));
      setModalVisible(false);
      try {
        router.push('/(tabs)');
      } catch (_) {}
    } catch (err: any) {
      console.error('Failed to generate plan during onboarding:', err);
      setGenerationError('Failed to generate your plan. Please try again.');
      Alert.alert('Plan generation failed', 'Please check your connection and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const isFirstStep = currentStep === 0;
  const isStep0Incomplete = !userOnboarding.userName?.trim() || !userOnboarding.primaryObjective || !userOnboarding.targetTimeFrame;
  const isNextDisabled = isFirstStep && isStep0Incomplete;

  const handleNextButton = async () => {
    if (isGenerating) return;
    if (isNextDisabled) return;
    if (currentStep < steps.length - 1) {
      setSlideDir(1);
      setCurrentStep(currentStep + 1);
    } else {
      // Final step: generate the first workout plan and wait here
      await generateFirstWorkoutPlan();
    }
  };

  const handleBackButton = () => {
    if (currentStep > 0) {
      setSlideDir(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  // Swipe-driven navigation: do not set slideDir to avoid entry animation
  const handleSwipeNext = () => {
    if (currentStep < steps.length - 1 && !(isFirstStep && isStep0Incomplete)) {
      setSlideDir(0);
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSwipeBack = () => {
    if (currentStep > 0) {
      setSlideDir(0);
      setCurrentStep(currentStep - 1);
    }
  };

  const CurrentStepComponent = steps[currentStep].component;
  const PrevStepComponent = currentStep > 0 ? steps[currentStep - 1].component : null;
  const NextStepComponent = currentStep < steps.length - 1 ? steps[currentStep + 1].component : null;
  const isLastStep = currentStep === steps.length - 1;
  const nextButtonClasses = `py-3 px-[25px] rounded-[5px] flex-1 ml-[10px] items-center justify-center flex-row ${isLastStep ? 'bg-[#28a745]' : 'bg-[#4a90e2]'} ${(isNextDisabled || isGenerating) ? 'opacity-50' : ''}`;
  const nextButtonTextClasses = `text-white ${isLastStep ? 'text-[17px] font-bold' : 'text-[16px] font-semibold'}`;

  return (
    <Modal
      visible={modalVisible}
      animationType="slide"
      transparent={false}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
      <View className="flex-1 bg-[#f8f9fa]">
        <ImageBackground
          source={require('../../../assets/images/header-bg.png')}
          resizeMode="cover"
          className="p-5 items-center"
        >
          <View className="absolute inset-0 bg-black/35" />
          <Text className="text-[22px] font-bold text-white mb-[5px]">Fitness Profile Setup</Text>
          <Text className="text-[14px] text-white opacity-80">Step {currentStep + 1} of {steps.length}</Text>
          <Text className="text-[18px] font-semibold text-white mt-[5px]">{steps[currentStep].title}</Text>
        </ImageBackground>

        <OnboardingSlideInView
          direction={slideDir}
          triggerKey={currentStep}
          onSwipeLeft={handleSwipeNext}
          onSwipeRight={handleSwipeBack}
          canSwipeLeft={!isGenerating && !isLastStep && !(isFirstStep && isStep0Incomplete)}
          canSwipeRight={!isGenerating && currentStep > 0}
          leftContent={
            PrevStepComponent ? (
              <ScrollView
                className="flex-1 p-5"
                pointerEvents="none"
                scrollEnabled={false}
                overScrollMode="never"
                bounces={false}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={false}
                contentContainerStyle={{ backgroundColor: '#fff' }}
              >
                <PrevStepComponent />
              </ScrollView>
            ) : undefined
          }
          rightContent={
            NextStepComponent ? (
              <ScrollView
                className="flex-1 p-5"
                pointerEvents="none"
                scrollEnabled={false}
                overScrollMode="never"
                bounces={false}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={false}
                contentContainerStyle={{ backgroundColor: '#fff' }}
              >
                <NextStepComponent />
              </ScrollView>
            ) : undefined
          }
        >
          <ScrollView
            className="flex-1 p-5"
            overScrollMode="never"
            bounces={false}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={false}
            contentContainerStyle={{ backgroundColor: '#fff' }}
          >
            <CurrentStepComponent />
          </ScrollView>
        </OnboardingSlideInView>

        <View className="flex-row justify-between p-5 border-t border-[#e1e4e8] bg-white">
          {currentStep > 0 && (
            <TouchableOpacity
              className={`py-3 px-5 border border-[#4a90e2] rounded-[5px] ${isGenerating ? 'opacity-50' : ''}`}
              onPress={handleBackButton}
              disabled={isGenerating}
            >
              <Text className="text-[#4a90e2] text-[16px] font-semibold">Back</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            className={nextButtonClasses}
            onPress={handleNextButton}
            disabled={isNextDisabled || isGenerating}
          >
            {isGenerating && <ActivityIndicator size="small" color="#fff" style={{ marginRight: 8 }} />}
            <Text className={nextButtonTextClasses}>
              {isGenerating ? 'Generating…' : (isLastStep ? '🎯 Get My Plan' : 'Next')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Full-screen overlay while generating */}
        {isGenerating && (
          <View className="absolute inset-0 bg-black/40 items-center justify-center">
            <View className="bg-white w-11/12 rounded-2xl p-6 items-center">
              <ActivityIndicator size="large" color="#4a90e2" />
              <Text className="mt-4 text-lg font-semibold">Generating your plan…</Text>
              <Text className="mt-1 text-gray-500 text-center">This may take a minute. Please keep the app open.</Text>
            </View>
          </View>
        )}
      </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

export default OnboardingModal;
