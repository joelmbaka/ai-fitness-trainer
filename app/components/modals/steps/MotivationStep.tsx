import AppPicker from '../../AppPicker';
import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import {
    setAccountabilityPreference,
    setIntrinsicMotivations,
    setMainObstacles,
    setRewardMechanisms,
    useAppDispatch,
    useAppSelector
} from '../../../../store';

const MotivationStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    intrinsicMotivations,
    mainObstacles,
    rewardMechanisms,
    accountabilityPreference,
  } = useAppSelector((state) => state.userOnboarding);

  // Local raw text state so spaces remain visible while typing
  const [intrinsicText, setIntrinsicText] = useState<string>(intrinsicMotivations.join(', '));
  const [obstaclesText, setObstaclesText] = useState<string>(mainObstacles.join(', '));
  const [rewardsText, setRewardsText] = useState<string>(rewardMechanisms.join(', '));

  // Note: Avoid syncing local text on store updates to preserve typed spaces during editing.

  // Parser to sanitize for storage only
  const parseCommaSeparated = (text: string): string[] =>
    text
      .split(',')
      .map((item) => item.replace(/\s+/g, ' ').trim())
      .filter((item) => item.length > 0);

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Motivation & Behavioral Cues</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">What motivates you to exercise? (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={intrinsicText}
          onChangeText={(text) => {
            setIntrinsicText(text);
            dispatch(setIntrinsicMotivations(parseCommaSeparated(text)));
          }}
          placeholder="e.g. feeling strong, stress relief, better sleep, confidence"
          multiline
          numberOfLines={3}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          List your internal motivations - why fitness matters to you personally
        </Text>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Main obstacles to exercise (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={obstaclesText}
          onChangeText={(text) => {
            setObstaclesText(text);
            dispatch(setMainObstacles(parseCommaSeparated(text)));
          }}
          placeholder="e.g. time, energy, motivation, weather, work schedule"
          multiline
          numberOfLines={3}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          What typically prevents you from working out? We'll help you plan around these.
        </Text>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Reward mechanisms (comma separated)</Text>
        <TextInput
          className="border border-[#ccc] rounded-[5px] p-3 text-[16px] bg-white"
          value={rewardsText}
          onChangeText={(text) => {
            setRewardsText(text);
            dispatch(setRewardMechanisms(parseCommaSeparated(text)));
          }}
          placeholder="e.g. new workout clothes, massage, favorite meal, rest day"
          multiline
          numberOfLines={3}
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          How do you like to reward yourself for achieving fitness goals?
        </Text>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Accountability Preference</Text>
        <AppPicker
          items={[
            { label: '🧭 Self-accountability', value: 'self' },
            { label: '👫 Workout partner', value: 'partner' },
            { label: '🧑‍🏫 Personal trainer', value: 'trainer' },
            { label: '🌐 Online community', value: 'online_community' },
            { label: '👪 Family/friends check-ins', value: 'family_friends' },
            { label: '🔔 App notifications/reminders', value: 'app_reminders' },
            { label: '🙌 No specific preference', value: 'none' },
          ]}
          selectedValue={accountabilityPreference}
          onValueChange={(value: string) => dispatch(setAccountabilityPreference(value))}
          placeholder="🧩 How do you stay accountable?"
          modalTitle="🧩 Accountability Preference"
        />
      </View>

      <View className="bg-[#d4edda] p-[15px] rounded-[5px] mt-5 border-l-4 border-[#28a745]">
        <Text className="font-semibold mb-[5px] text-[#155724] text-[16px]">🎯 You're Almost Done!</Text>
        <Text className="text-[#155724] leading-5">
          Thank you for taking the time to complete this comprehensive fitness profile. 
          This information will help us create a personalized workout plan that fits your lifestyle, 
          preferences, and goals.
        </Text>
      </View>

      <View className="bg-[#f8f9fa] p-[15px] rounded-[5px] mt-[15px]">
        <Text className="font-semibold mb-[10px] text-[#333]">What happens next?</Text>
        <Text className="text-[#666] leading-[22px]">
          • We'll analyze your responses{'\n'}
          • Create a customized workout plan{'\n'}
          • Set up progress tracking{'\n'}
          • Send you your first workout within 24 hours
        </Text>
      </View>
    </View>
  );
};
export default MotivationStep;
