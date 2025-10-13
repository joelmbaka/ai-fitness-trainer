import AppPicker from '../../AppPicker';
import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { setEventDate, setPrimaryObjective, setTargetTimeFrame, setUserName, useAppDispatch, useAppSelector } from '../../../../store';

const GoalTimeHorizonStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const { userName, primaryObjective, targetTimeFrame, eventDate } = useAppSelector(
    (state) => state.userOnboarding
  );
  const objectiveItems = [
    { label: '💪 Muscle Gain', value: 'muscle_gain' },
    { label: '🔥 Fat Loss', value: 'fat_loss' },
    { label: '🏃 Endurance', value: 'endurance' },
    { label: '🩺 General Health', value: 'general_health' },
    { label: '🏋️ Strength', value: 'strength' },
    { label: '🤸 Flexibility', value: 'flexibility' },
  ];

  const timeframeItems = [
    { label: '⏳ 1-3 months', value: '1-3_months' },
    { label: '📆 3-6 months', value: '3-6_months' },
    { label: '🗓️ 6-12 months', value: '6-12_months' },
    { label: '🌟 Over 1 year', value: 'over_1_year' },
  ];

  const primaryObjectiveLabel = objectiveItems.find((i) => i.value === primaryObjective)?.label ?? '';
  const targetTimeFrameLabel = timeframeItems.find((i) => i.value === targetTimeFrame)?.label ?? '';

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Let's personalize your journey</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Your Name</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={userName}
          onChangeText={(text) => dispatch(setUserName(text))}
          placeholder="Enter your name"
          placeholderTextColor="#9CA3AF"
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Primary Objective</Text>
        <AppPicker
          items={objectiveItems}
          selectedValue={primaryObjective}
          onValueChange={(value: string) => dispatch(setPrimaryObjective(value))}
          placeholder="🎯 Select your primary goal"
          modalTitle="🎯 Primary Objective"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Target Time Frame</Text>
        <AppPicker
          items={timeframeItems}
          selectedValue={targetTimeFrame}
          onValueChange={(value: string) => dispatch(setTargetTimeFrame(value))}
          placeholder="⏰ Select your time frame"
          modalTitle="⏰ Target Time Frame"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Event Date (if applicable)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={eventDate}
          onChangeText={(text) => dispatch(setEventDate(text))}
          placeholder="MM/DD/YYYY"
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          If you're training for a specific event, enter the date here
        </Text>
      </View>

      <View className="mt-2 rounded-[12px] border border-[#d6e9ff] bg-[rgba(74,144,226,0.06)] p-4">
        <Text className="text-[14px] font-semibold text-[#4a90e2] mb-1">🛣️ Your journey</Text>
        <Text className="text-[16px] text-[#333]">
          {`Your name is ${userName || '__'} and your primary objective is ${primaryObjectiveLabel || '__'} within ${targetTimeFrameLabel || '__'}.`}
        </Text>
        <Text className="text-[13px] text-[#555] mt-1">Let’s hit the road together 🚀</Text>
      </View>
    </View>
  );
};
export default GoalTimeHorizonStep;
