import AppPicker from '../../AppPicker';
import React, { useState } from 'react';
import { Switch, Text, TextInput, View } from 'react-native';
import {
    setAverageSleepHours,
    setDietaryRestrictions,
    setMacroFocus,
    setNutritionApproach,
    setShiftWork,
    setSleepQuality,
    setTravelFrequency,
    setWorkStressLevel,
    useAppDispatch,
    useAppSelector
} from '../../../../store';

const RecoveryLifestyleStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    averageSleepHours,
    sleepQuality,
    workStressLevel,
    shiftWork,
    travelFrequency,
    nutritionApproach,
    macroFocus,
    dietaryRestrictions,
  } = useAppSelector((state) => state.userOnboarding);

  // Local raw text for dietary restrictions so spaces remain visible while typing
  const [dietaryText, setDietaryText] = useState<string>(dietaryRestrictions.join(', '));

  // Note: Avoid syncing local text on store updates to preserve typed spaces.

  // Parser to sanitize for storage only
  const parseCommaSeparated = (text: string): string[] =>
    text
      .split(',')
      .map((item) => item.replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0);

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Recovery & Lifestyle Factors</Text>
      
      <Text className="text-[16px] font-semibold mt-[15px] mb-[15px] text-[#333]">Sleep</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Average Sleep Hours</Text>
        <AppPicker
          items={[
            { label: '😴 < 5 hours', value: '<5' },
            { label: '😌 5-6 hours', value: '5-6' },
            { label: '🙂 6-7 hours', value: '6-7' },
            { label: '😊 7-8 hours', value: '7-8' },
            { label: '🥱 8-9 hours', value: '8-9' },
            { label: '🛌 > 9 hours', value: '>9' },
          ]}
          selectedValue={averageSleepHours}
          onValueChange={(value: string) => dispatch(setAverageSleepHours(value))}
          placeholder="🛌 Select average sleep hours"
          modalTitle="🛌 Average Sleep Hours"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Sleep Quality</Text>
        <AppPicker
          items={[
            { label: '🌟 Excellent', value: 'excellent' },
            { label: '👍 Good', value: 'good' },
            { label: '😐 Fair', value: 'fair' },
            { label: '🙁 Poor', value: 'poor' },
            { label: '😴 Very Poor', value: 'very_poor' },
          ]}
          selectedValue={sleepQuality}
          onValueChange={(value: string) => dispatch(setSleepQuality(value))}
          placeholder="🛏️ Rate your sleep quality"
          modalTitle="🛏️ Sleep Quality"
        />
      </View>

      <Text className="text-[16px] font-semibold mt-[15px] mb-[15px] text-[#333]">Work & Stress</Text>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Work Stress Level</Text>
        <AppPicker
          items={[
            { label: '😌 Low', value: 'low' },
            { label: '😬 Moderate', value: 'moderate' },
            { label: '😣 High', value: 'high' },
            { label: '🔥 Very High', value: 'very_high' },
          ]}
          selectedValue={workStressLevel}
          onValueChange={(value: string) => dispatch(setWorkStressLevel(value))}
          placeholder="💼 Rate your work stress"
          modalTitle="💼 Work Stress Level"
        />
      </View>

      <View className="mb-5">
        <View className="flex-row justify-between items-center">
          <Text className="text-[16px] font-medium text-[#444]">Do you work shifts?</Text>
          <Switch
            value={shiftWork}
            onValueChange={(value: boolean) => { dispatch(setShiftWork(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={shiftWork ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Travel Frequency</Text>
        <AppPicker
          items={[
            { label: '🏠 Rarely', value: 'rarely' },
            { label: '🗓️ Monthly', value: 'monthly' },
            { label: '📆 Weekly', value: 'weekly' },
            { label: '✈️ Constantly', value: 'constantly' },
          ]}
          selectedValue={travelFrequency}
          onValueChange={(value: string) => dispatch(setTravelFrequency(value))}
          placeholder="✈️ How often do you travel?"
          modalTitle="✈️ Travel Frequency"
        />
      </View>

      <Text className="text-[16px] font-semibold mt-[15px] mb-[15px] text-[#333]">Nutrition</Text>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Nutrition Approach</Text>
        <AppPicker
          items={[
            { label: '🍽️ Caloric Surplus (gaining)', value: 'surplus' },
            { label: '🥗 Caloric Deficit (losing)', value: 'deficit' },
            { label: '⚖️ Maintenance', value: 'maintenance' },
            { label: '🆓 Not tracking', value: 'not_tracking' },
          ]}
          selectedValue={nutritionApproach}
          onValueChange={(value: string) => dispatch(setNutritionApproach(value))}
          placeholder="🍽️ Select your approach"
          modalTitle="🍽️ Nutrition Approach"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Macro Focus</Text>
        <AppPicker
          items={[
            { label: '🥩 High Protein', value: 'high_protein' },
            { label: '🥔 Low Carb', value: 'low_carb' },
            { label: '🍝 High Carb', value: 'high_carb' },
            { label: '🥗 Balanced', value: 'balanced' },
            { label: '🆓 Not tracking macros', value: 'not_tracking' },
          ]}
          selectedValue={macroFocus}
          onValueChange={(value: string) => dispatch(setMacroFocus(value))}
          placeholder="🍱 Any specific macro focus?"
          modalTitle="🍱 Macro Focus"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Dietary Restrictions (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={dietaryText}
          onChangeText={(text) => {
            setDietaryText(text);
            dispatch(setDietaryRestrictions(parseCommaSeparated(text)));
          }}
          placeholder="e.g. vegetarian, gluten-free, dairy-free"
          multiline
          numberOfLines={2}
        />
      </View>
    </View>
  );
};
export default RecoveryLifestyleStep;
