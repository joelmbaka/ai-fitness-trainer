import AppPicker from '../../AppPicker';
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import {
    setActivityDaysPerWeek, setBloodPressure, setBodyCompositionBodyFat,
    setBodyCompositionMuscleMass, setBodyCompositionWeight, setChronicConditions, setInjuries, setMovementLimitations, setRestingHR, setTrainingAge, setTypicalSessionLength, useAppDispatch, useAppSelector
} from '../../../../store';

const FitnessHealthStatusStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    trainingAge,
    experienceLevel,
    activityDaysPerWeek,
    typicalSessionLength,
    injuries,
    chronicConditions,
    movementLimitations,
    medicalClearances,
    restingHR,
    bloodPressure,
    bodyComposition,
  } = useAppSelector((state) => state.userOnboarding);

  // Local raw text so spaces remain visible while typing
  const [injuriesText, setInjuriesText] = useState<string>(injuries.join(', '));
  const [chronicText, setChronicText] = useState<string>(chronicConditions.join(', '));
  const [limitationsText, setLimitationsText] = useState<string>(movementLimitations.join(', '));

  // Note: We avoid syncing local text on each store update to prevent trimming typed spaces.

  // Parser for comma-separated items (sanitize for storage only)
  const parseCommaSeparated = (text: string): string[] =>
    text
      .split(',')
      .map((item) => item.replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0);

  return (
    <ScrollView className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Current Fitness & Health Status</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Training Experience</Text>
        <AppPicker
          items={[
            { label: '🆕 Beginner (0-1 years)', value: 'beginner' },
            { label: '🚀 Intermediate (1-3 years)', value: 'intermediate' },
            { label: '🏆 Advanced (3-5 years)', value: 'advanced' },
            { label: '🥇 Expert (5+ years)', value: 'expert' },
          ]}
          selectedValue={trainingAge}
          onValueChange={(value: string) => dispatch(setTrainingAge(value))}
          placeholder="🎓 Select your training experience"
          modalTitle="🎓 Training Experience"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Activity Level</Text>
        <AppPicker
          items={[
            { label: '🌱 1-2 days per week', value: '1-2' },
            { label: '🌿 3-4 days per week', value: '3-4' },
            { label: '🌳 5-6 days per week', value: '5-6' },
            { label: '🔥 7 days per week', value: '7' },
          ]}
          selectedValue={activityDaysPerWeek}
          onValueChange={(value: string) => dispatch(setActivityDaysPerWeek(value))}
          placeholder="📅 Select days per week"
          modalTitle="📅 Activity Level"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Typical Session Length</Text>
        <AppPicker
          items={[
            { label: '⏱️ < 30 minutes', value: '<30min' },
            { label: '🕒 30-45 minutes', value: '30-45min' },
            { label: '🕓 45-60 minutes', value: '45-60min' },
            { label: '🕔 60-90 minutes', value: '60-90min' },
            { label: '🕕 90+ minutes', value: '>90min' },
          ]}
          selectedValue={typicalSessionLength}
          onValueChange={(value: string) => dispatch(setTypicalSessionLength(value))}
          placeholder="⏰ Select session length"
          modalTitle="⏰ Typical Session Length"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Injuries (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={injuriesText}
          onChangeText={(text) => {
            setInjuriesText(text);
            dispatch(setInjuries(parseCommaSeparated(text)));
          }}
          placeholder="e.g. knee pain, shoulder injury"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Chronic Conditions (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={chronicText}
          onChangeText={(text) => {
            setChronicText(text);
            dispatch(setChronicConditions(parseCommaSeparated(text)));
          }}
          placeholder="e.g. asthma, diabetes"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Movement Limitations (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={limitationsText}
          onChangeText={(text) => {
            setLimitationsText(text);
            dispatch(setMovementLimitations(parseCommaSeparated(text)));
          }}
          placeholder="e.g. limited squat depth, can't raise arms overhead"
        />
      </View>

      <Text className="text-[16px] font-semibold mt-[15px] mb-[15px] text-[#333]">Optional Health Metrics</Text>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Resting Heart Rate (bpm)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={restingHR}
          onChangeText={(text) => dispatch(setRestingHR(text))}
          keyboardType="numeric"
          placeholder="e.g. 65"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Blood Pressure</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={bloodPressure}
          onChangeText={(text) => dispatch(setBloodPressure(text))}
          placeholder="e.g. 120/80"
        />
      </View>

      <Text className="text-[16px] font-semibold mt-[15px] mb-[15px] text-[#333]">Body Composition</Text>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Weight (kg/lbs)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={bodyComposition.weight}
          onChangeText={(text) => dispatch(setBodyCompositionWeight(text))}
          keyboardType="numeric"
          placeholder="e.g. 70kg or 154lbs"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Body Fat % (if known)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={bodyComposition.bodyFat}
          onChangeText={(text) => dispatch(setBodyCompositionBodyFat(text))}
          keyboardType="numeric"
          placeholder="e.g. 18"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Muscle Mass (if known)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={bodyComposition.muscleMass}
          onChangeText={(text) => dispatch(setBodyCompositionMuscleMass(text))}
          keyboardType="numeric"
          placeholder="e.g. 35kg"
        />
      </View>
    </ScrollView>
  );
};
export default FitnessHealthStatusStep;
