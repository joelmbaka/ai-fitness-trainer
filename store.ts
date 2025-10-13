import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import { persistReducer, persistStore } from 'redux-persist';

interface UserOnboardingState {
  // Onboarding status
  isOnboardingCompleted: boolean;
  // Basic identity
  userName: string;
  
  // Goal & Time Horizon
  primaryObjective: string; // muscle gain, fat loss, endurance, general health
  targetTimeFrame: string;
  eventDate: string;
  
  // Current Fitness & Health Status
  trainingAge: string; // beginner, intermediate, advanced
  experienceLevel: string;
  activityDaysPerWeek: string;
  typicalSessionLength: string;
  injuries: string[];
  chronicConditions: string[];
  movementLimitations: string[];
  medicalClearances: string[];
  restingHR: string;
  bloodPressure: string;
  bodyComposition: {
    weight: string;
    bodyFat: string;
    muscleMass: string;
  };
  
  // Schedule & Availability
  availableTrainingDays: string;
  sessionDurationConstraints: string;
  preferredTimeOfDay: string;
  
  // Equipment & Environment
  trainingEnvironment: string; // home, gym, outdoors, hybrid
  equipmentList: string[];
  spaceLimitations: string;
  
  // Exercise & Format Preferences
  likedMovements: string[];
  dislikedMovements: string[];
  preferredTrainingStyle: string; // HIIT, strength splits, circuits, yoga
  trainingPartnerPreference: string; // group, partner, solo
  
  // Recovery & Lifestyle Factors
  averageSleepHours: string;
  sleepQuality: string;
  workStressLevel: string;
  shiftWork: boolean;
  travelFrequency: string;
  nutritionApproach: string; // surplus, deficit, maintenance
  macroFocus: string;
  dietaryRestrictions: string[];
  
  // Progress & Feedback Mechanisms
  hasTrackingApp: boolean;
  hasWearableDevice: boolean;
  prefersManualLogging: boolean;
  progressCheckpointFrequency: string;
  
  // Motivation & Behavioral Cues
  intrinsicMotivations: string[];
  mainObstacles: string[];
  rewardMechanisms: string[];
  accountabilityPreference: string;
}

interface WorkoutState {
  currentDay: number;
  totalDays: number;
  currentWeek: number;
  workoutStartDate: string | null;
  completedWorkouts: string[]; // Array of workout IDs that have been completed
  currentWorkoutPlan: string | null;
}

const initialState: UserOnboardingState = {
  // Onboarding status
  isOnboardingCompleted: false,
  userName: "",
  
  // Goal & Time Horizon
  primaryObjective: "",
  targetTimeFrame: "",
  eventDate: "",
  
  // Current Fitness & Health Status
  trainingAge: "",
  experienceLevel: "",
  activityDaysPerWeek: "",
  typicalSessionLength: "",
  injuries: [],
  chronicConditions: [],
  movementLimitations: [],
  medicalClearances: [],
  restingHR: "",
  bloodPressure: "",
  bodyComposition: {
    weight: "",
    bodyFat: "",
    muscleMass: "",
  },
  
  // Schedule & Availability
  availableTrainingDays: "",
  sessionDurationConstraints: "",
  preferredTimeOfDay: "",
  
  // Equipment & Environment
  trainingEnvironment: "",
  equipmentList: [],
  spaceLimitations: "",
  
  // Exercise & Format Preferences
  likedMovements: [],
  dislikedMovements: [],
  preferredTrainingStyle: "",
  trainingPartnerPreference: "",
  
  // Recovery & Lifestyle Factors
  averageSleepHours: "",
  sleepQuality: "",
  workStressLevel: "",
  shiftWork: false,
  travelFrequency: "",
  nutritionApproach: "",
  macroFocus: "",
  dietaryRestrictions: [],
  
  // Progress & Feedback Mechanisms
  hasTrackingApp: false,
  hasWearableDevice: false,
  prefersManualLogging: false,
  progressCheckpointFrequency: "",
  
  // Motivation & Behavioral Cues
  intrinsicMotivations: [],
  mainObstacles: [],
  rewardMechanisms: [],
  accountabilityPreference: "",
};

const workoutInitialState: WorkoutState = {
  currentDay: 1,
  totalDays: 30,
  currentWeek: 1,
  workoutStartDate: null,
  completedWorkouts: [],
  currentWorkoutPlan: null,
};

const userOnboardingSlice = createSlice({
  name: "userOnboarding",
  initialState,
  reducers: {
    // Onboarding status
    setOnboardingCompleted: (state, action: PayloadAction<boolean>) => {
      state.isOnboardingCompleted = action.payload;
    },
    setUserName: (state, action: PayloadAction<string>) => {
      state.userName = action.payload;
    },
    
    // Goal & Time Horizon
    setPrimaryObjective: (state, action: PayloadAction<string>) => {
      state.primaryObjective = action.payload;
    },
    setTargetTimeFrame: (state, action: PayloadAction<string>) => {
      state.targetTimeFrame = action.payload;
    },
    setEventDate: (state, action: PayloadAction<string>) => {
      state.eventDate = action.payload;
    },

    // Current Fitness & Health Status
    setTrainingAge: (state, action: PayloadAction<string>) => {
      state.trainingAge = action.payload;
    },
    setExperienceLevel: (state, action: PayloadAction<string>) => {
      state.experienceLevel = action.payload;
    },
    setActivityDaysPerWeek: (state, action: PayloadAction<string>) => {
      state.activityDaysPerWeek = action.payload;
    },
    setTypicalSessionLength: (state, action: PayloadAction<string>) => {
      state.typicalSessionLength = action.payload;
    },
    setInjuries: (state, action: PayloadAction<string[]>) => {
      state.injuries = action.payload;
    },
    setChronicConditions: (state, action: PayloadAction<string[]>) => {
      state.chronicConditions = action.payload;
    },
    setMovementLimitations: (state, action: PayloadAction<string[]>) => {
      state.movementLimitations = action.payload;
    },
    setMedicalClearances: (state, action: PayloadAction<string[]>) => {
      state.medicalClearances = action.payload;
    },
    setRestingHR: (state, action: PayloadAction<string>) => {
      state.restingHR = action.payload;
    },
    setBloodPressure: (state, action: PayloadAction<string>) => {
      state.bloodPressure = action.payload;
    },
    setBodyCompositionWeight: (state, action: PayloadAction<string>) => {
      state.bodyComposition.weight = action.payload;
    },
    setBodyCompositionBodyFat: (state, action: PayloadAction<string>) => {
      state.bodyComposition.bodyFat = action.payload;
    },
    setBodyCompositionMuscleMass: (state, action: PayloadAction<string>) => {
      state.bodyComposition.muscleMass = action.payload;
    },

    // Schedule & Availability
    setAvailableTrainingDays: (state, action: PayloadAction<string>) => {
      state.availableTrainingDays = action.payload;
    },
    setSessionDurationConstraints: (state, action: PayloadAction<string>) => {
      state.sessionDurationConstraints = action.payload;
    },
    setPreferredTimeOfDay: (state, action: PayloadAction<string>) => {
      state.preferredTimeOfDay = action.payload;
    },

    // Equipment & Environment
    setTrainingEnvironment: (state, action: PayloadAction<string>) => {
      state.trainingEnvironment = action.payload;
    },
    setEquipmentList: (state, action: PayloadAction<string[]>) => {
      state.equipmentList = action.payload;
    },
    setSpaceLimitations: (state, action: PayloadAction<string>) => {
      state.spaceLimitations = action.payload;
    },

    // Exercise & Format Preferences
    setLikedMovements: (state, action: PayloadAction<string[]>) => {
      state.likedMovements = action.payload;
    },
    setDislikedMovements: (state, action: PayloadAction<string[]>) => {
      state.dislikedMovements = action.payload;
    },
    setPreferredTrainingStyle: (state, action: PayloadAction<string>) => {
      state.preferredTrainingStyle = action.payload;
    },
    setTrainingPartnerPreference: (state, action: PayloadAction<string>) => {
      state.trainingPartnerPreference = action.payload;
    },

    // Recovery & Lifestyle Factors
    setAverageSleepHours: (state, action: PayloadAction<string>) => {
      state.averageSleepHours = action.payload;
    },
    setSleepQuality: (state, action: PayloadAction<string>) => {
      state.sleepQuality = action.payload;
    },
    setWorkStressLevel: (state, action: PayloadAction<string>) => {
      state.workStressLevel = action.payload;
    },
    setShiftWork: (state, action: PayloadAction<boolean>) => {
      state.shiftWork = action.payload;
    },
    setTravelFrequency: (state, action: PayloadAction<string>) => {
      state.travelFrequency = action.payload;
    },
    setNutritionApproach: (state, action: PayloadAction<string>) => {
      state.nutritionApproach = action.payload;
    },
    setMacroFocus: (state, action: PayloadAction<string>) => {
      state.macroFocus = action.payload;
    },
    setDietaryRestrictions: (state, action: PayloadAction<string[]>) => {
      state.dietaryRestrictions = action.payload;
    },

    // Progress & Feedback Mechanisms
    setHasTrackingApp: (state, action: PayloadAction<boolean>) => {
      state.hasTrackingApp = action.payload;
    },
    setHasWearableDevice: (state, action: PayloadAction<boolean>) => {
      state.hasWearableDevice = action.payload;
    },
    setPrefersManualLogging: (state, action: PayloadAction<boolean>) => {
      state.prefersManualLogging = action.payload;
    },
    setProgressCheckpointFrequency: (state, action: PayloadAction<string>) => {
      state.progressCheckpointFrequency = action.payload;
    },

    // Motivation & Behavioral Cues
    setIntrinsicMotivations: (state, action: PayloadAction<string[]>) => {
      state.intrinsicMotivations = action.payload;
    },
    setMainObstacles: (state, action: PayloadAction<string[]>) => {
      state.mainObstacles = action.payload;
    },
    setRewardMechanisms: (state, action: PayloadAction<string[]>) => {
      state.rewardMechanisms = action.payload;
    },
    setAccountabilityPreference: (state, action: PayloadAction<string>) => {
      state.accountabilityPreference = action.payload;
    },
    
    // Reset onboarding to initial state
    resetOnboarding: (state) => {
      return initialState;
    },
  },
});

export const {
  // Onboarding status
  setOnboardingCompleted,
  setUserName,
  
  // Goal & Time Horizon
  setPrimaryObjective,
  setTargetTimeFrame,
  setEventDate,
  
  // Current Fitness & Health Status
  setTrainingAge,
  setExperienceLevel,
  setActivityDaysPerWeek,
  setTypicalSessionLength,
  setInjuries,
  setChronicConditions,
  setMovementLimitations,
  setMedicalClearances,
  setRestingHR,
  setBloodPressure,
  setBodyCompositionWeight,
  setBodyCompositionBodyFat,
  setBodyCompositionMuscleMass,
  
  // Schedule & Availability
  setAvailableTrainingDays,
  setSessionDurationConstraints,
  setPreferredTimeOfDay,
  
  // Equipment & Environment
  setTrainingEnvironment,
  setEquipmentList,
  setSpaceLimitations,
  
  // Exercise & Format Preferences
  setLikedMovements,
  setDislikedMovements,
  setPreferredTrainingStyle,
  setTrainingPartnerPreference,
  
  // Recovery & Lifestyle Factors
  setAverageSleepHours,
  setSleepQuality,
  setWorkStressLevel,
  setShiftWork,
  setTravelFrequency,
  setNutritionApproach,
  setMacroFocus,
  setDietaryRestrictions,
  
  // Progress & Feedback Mechanisms
  setHasTrackingApp,
  setHasWearableDevice,
  setPrefersManualLogging,
  setProgressCheckpointFrequency,
  
  // Motivation & Behavioral Cues
  setIntrinsicMotivations,
  setMainObstacles,
  setRewardMechanisms,
  setAccountabilityPreference,
  resetOnboarding,
} = userOnboardingSlice.actions;

const workoutSlice = createSlice({
  name: "workout",
  initialState: workoutInitialState,
  reducers: {
    setCurrentDay: (state, action: PayloadAction<number>) => {
      state.currentDay = action.payload;
    },
    setWorkoutStartDate: (state, action: PayloadAction<string>) => {
      state.workoutStartDate = action.payload;
    },
    addCompletedWorkout: (state, action: PayloadAction<string>) => {
      if (!state.completedWorkouts.includes(action.payload)) {
        state.completedWorkouts.push(action.payload);
      }
    },
    setCurrentWorkoutPlan: (state, action: PayloadAction<string>) => {
      state.currentWorkoutPlan = action.payload;
    },
    incrementDay: (state) => {
      state.currentDay += 1;
      state.currentWeek = Math.ceil(state.currentDay / 7);
    },
  },
});

export const {
  setCurrentDay,
  setWorkoutStartDate,
  addCompletedWorkout,
  setCurrentWorkoutPlan,
  incrementDay,
} = workoutSlice.actions;

// Coins / Gamification slice
interface CoinsState {
  balance: number;
  totalEarned: number;
}

const coinsInitialState: CoinsState = {
  balance: 0,
  totalEarned: 0,
};

const coinsSlice = createSlice({
  name: 'coins',
  initialState: coinsInitialState,
  reducers: {
    addCoins: (state, action: PayloadAction<number>) => {
      const amt = Math.max(0, action.payload || 0);
      state.balance += amt;
      state.totalEarned += amt;
    },
    spendCoins: (state, action: PayloadAction<number>) => {
      const amt = Math.max(0, action.payload || 0);
      state.balance = Math.max(0, state.balance - amt);
    },
    resetCoins: () => coinsInitialState,
  },
});

export const { addCoins, spendCoins, resetCoins } = coinsSlice.actions;

// Persist configuration
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['userOnboarding', 'workout', 'coins'], // Only persist these reducers
};

// Combine reducers
const rootReducer = combineReducers({
  userOnboarding: userOnboardingSlice.reducer,
  workout: workoutSlice.reducer,
  coins: coinsSlice.reducer,
});

// Create persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;
