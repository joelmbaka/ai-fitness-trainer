import AppPicker from '../../AppPicker';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import {
    setDislikedMovements,
    setLikedMovements,
    setPreferredTrainingStyle,
    setTrainingPartnerPreference,
    useAppDispatch,
    useAppSelector
} from '../../../../store';

const ExercisePreferencesStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    likedMovements,
    dislikedMovements,
    preferredTrainingStyle,
    trainingPartnerPreference,
  } = useAppSelector((state) => state.userOnboarding);

  // Local raw text so spaces remain visible
  const [likedText, setLikedText] = useState<string>(likedMovements.join(', '));
  const [dislikedText, setDislikedText] = useState<string>(dislikedMovements.join(', '));

  // Parse comma-separated text to an array (sanitize items for storage)
  const parseCommaSeparated = (text: string): string[] =>
    text
      .split(',')
      .map((item) => item.replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0);

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Exercise & Format Preferences</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Preferred Training Style</Text>
        <AppPicker
          items={[
            { label: '🔥 HIIT (High Intensity Interval)', value: 'hiit' },
            { label: '💪 Strength Training', value: 'strength' },
            { label: '⚡ Circuit Training', value: 'circuit' },
            { label: '🧘 Yoga/Pilates', value: 'yoga' },
            { label: '❤️ Cardio Focus', value: 'cardio' },
            { label: '🏃 Functional Training', value: 'functional' },
            { label: '🏋️ Bodybuilding', value: 'bodybuilding' },
            { label: '🎯 CrossFit', value: 'crossfit' },
            { label: '🌟 Mixed/Variety', value: 'mixed' },
          ]}
          selectedValue={preferredTrainingStyle}
          onValueChange={(value: string) => dispatch(setPreferredTrainingStyle(value))}
          placeholder="🎽 Select training style"
          modalTitle="🎽 Preferred Training Style"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Training Partner Preference</Text>
        <AppPicker
          items={[
            { label: '🧍‍♂️ Solo Training', value: 'solo' },
            { label: '👫 With a Partner', value: 'partner' },
            { label: '👥 Group Classes', value: 'group' },
            { label: '🔀 Flexible/Any', value: 'flexible' },
          ]}
          selectedValue={trainingPartnerPreference}
          onValueChange={(value: string) => dispatch(setTrainingPartnerPreference(value))}
          placeholder="🤝 Select preference"
          modalTitle="🤝 Training Partner Preference"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Liked Movements/Sports (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={likedText}
          onChangeText={(text) => {
            setLikedText(text);
            dispatch(setLikedMovements(parseCommaSeparated(text)));
          }}
          placeholder="e.g. squats, kettlebells, swimming, running"
          multiline
          numberOfLines={3}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          List exercises, movements, or sports you enjoy
        </Text>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Disliked Movements/Sports (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={dislikedText}
          onChangeText={(text) => {
            setDislikedText(text);
            dispatch(setDislikedMovements(parseCommaSeparated(text)));
          }}
          placeholder="e.g. burpees, running, overhead press"
          multiline
          numberOfLines={3}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          List exercises or movements you want to avoid
        </Text>
      </View>

      <View className="bg-[#e8f4fd] p-[15px] rounded-[5px] mt-5">
        <Text className="font-semibold mb-[5px] text-[#0066cc]">Personalization</Text>
        <Text className="text-[#444] leading-5">
          Your preferences help us create workout plans that you'll actually enjoy and stick to. 
          We'll incorporate your liked movements and find alternatives for what you dislike.
        </Text>
      </View>
    </View>
  );
};
export default ExercisePreferencesStep;
