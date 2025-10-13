import AppPicker from '../../AppPicker';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import {
    setEquipmentList,
    setSpaceLimitations, setTrainingEnvironment, useAppDispatch, useAppSelector
} from '../../../../store';

const EquipmentEnvironmentStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    trainingEnvironment,
    equipmentList,
    spaceLimitations,
  } = useAppSelector((state) => state.userOnboarding);

  // Local state to keep raw text so spaces remain visible while typing
  const [equipmentText, setEquipmentText] = useState<string>(equipmentList.join(', '));

  // Note: we intentionally avoid syncing local text from store on each change
  // to ensure user-typed spaces remain visible while editing.

  // Parse comma-separated text to an array (sanitize items for storage)
  const parseCommaSeparated = (text: string): string[] =>
    text
      .split(',')
      .map((item) => item.replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0);

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Equipment & Environment</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Where will you train?</Text>
        <AppPicker
          items={[
            { label: '🏠 Home', value: 'home' },
            { label: '🏋️ Commercial Gym', value: 'gym' },
            { label: '🌳 Outdoors', value: 'outdoors' },
            { label: '🔀 Hybrid (mix of locations)', value: 'hybrid' },
            { label: '🏢 Office/Workplace', value: 'workplace' },
            { label: '🧳 Hotel/Travel', value: 'travel' },
          ]}
          selectedValue={trainingEnvironment}
          onValueChange={(value: string) => dispatch(setTrainingEnvironment(value))}
          placeholder="📍 Select training environment"
          modalTitle="📍 Training Environment"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Available Equipment (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={equipmentText}
          onChangeText={(text) => {
            setEquipmentText(text);
            dispatch(setEquipmentList(parseCommaSeparated(text)));
          }}
          placeholder="e.g. dumbbells, barbell, pull-up bar, bands"
          multiline
          numberOfLines={3}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          List all equipment you have access to for your workouts
        </Text>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Space Limitations</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={spaceLimitations}
          onChangeText={(text) => dispatch(setSpaceLimitations(text))}
          placeholder="e.g. small apartment, low ceiling, limited floor space"
          multiline
          numberOfLines={2}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          Describe any space constraints that might limit your workout options
        </Text>
      </View>

      <View className="bg-[#e8f4fd] p-[15px] rounded-[5px] mt-5">
        <Text className="font-semibold mb-[5px] text-[#0066cc]">Why this matters</Text>
        <Text className="text-[#444] leading-5">
          Your available equipment and training environment will help us create workouts that are 
          realistic and achievable with what you have access to.
        </Text>
      </View>
    </View>
  );
};
export default EquipmentEnvironmentStep;
