import AppPicker from '../../AppPicker';
import React from 'react';
import { Switch, Text, View } from 'react-native';
import {
    setHasTrackingApp,
    setHasWearableDevice,
    setPrefersManualLogging,
    setProgressCheckpointFrequency,
    useAppDispatch,
    useAppSelector
} from '../../../../store';

const ProgressFeedbackStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    hasTrackingApp,
    hasWearableDevice,
    prefersManualLogging,
    progressCheckpointFrequency,
  } = useAppSelector((state) => state.userOnboarding);

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Progress & Feedback Mechanisms</Text>
      
      <View className="mb-5">
        <View className="flex-row justify-between items-center mb-[5px]">
          <Text className="text-[16px] font-medium text-[#444]">Do you use a fitness tracking app?</Text>
          <Switch
            value={hasTrackingApp}
            onValueChange={(value: boolean) => { dispatch(setHasTrackingApp(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={hasTrackingApp ? '#fff' : '#f4f3f4'}
          />
        </View>
        <Text className="text-[12px] text-[#666] mt-[5px]">
          Apps like MyFitnessPal, Strava, or fitness tracking features in your phone
        </Text>
      </View>

      <View className="mb-5">
        <View className="flex-row justify-between items-center mb-[5px]">
          <Text className="text-[16px] font-medium text-[#444]">Do you have a wearable device?</Text>
          <Switch
            value={hasWearableDevice}
            onValueChange={(value: boolean) => { dispatch(setHasWearableDevice(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={hasWearableDevice ? '#fff' : '#f4f3f4'}
          />
        </View>
        <Text className="text-[12px] text-[#666] mt-[5px]">
          Apple Watch, Fitbit, Garmin, or similar fitness tracking devices
        </Text>
      </View>

      <View className="mb-5">
        <View className="flex-row justify-between items-center mb-[5px]">
          <Text className="text-[16px] font-medium text-[#444]">Prefer manual logging?</Text>
          <Switch
            value={prefersManualLogging}
            onValueChange={(value: boolean) => { dispatch(setPrefersManualLogging(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={prefersManualLogging ? '#fff' : '#f4f3f4'}
          />
        </View>
        <Text className="text-[12px] text-[#666] mt-[5px]">
          Do you prefer writing down workouts by hand or in notes?
        </Text>
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Progress Checkpoint Frequency</Text>
        <AppPicker
          items={[
            { label: '📆 Weekly', value: 'weekly' },
            { label: '🗓️ Bi-weekly', value: 'bi_weekly' },
            { label: '📅 Monthly', value: 'monthly' },
            { label: '📈 Quarterly', value: 'quarterly' },
            { label: '🙋 On demand (when I ask)', value: 'on_demand' },
          ]}
          selectedValue={progressCheckpointFrequency}
          onValueChange={(value: string) => dispatch(setProgressCheckpointFrequency(value))}
          placeholder="⏱️ How often would you like progress updates?"
          modalTitle="⏱️ Progress Checkpoint Frequency"
        />
        <Text className="text-[12px] text-[#666] mt-[5px]">
          How often would you like to review your progress and potentially adjust your plan?
        </Text>
      </View>

      <View className="bg-[#e8f4fd] p-[15px] rounded-[5px] mt-5">
        <Text className="font-semibold mb-[5px] text-[#0066cc]">Tracking Benefits</Text>
        <Text className="text-[#444] leading-5">
          Progress tracking helps maintain motivation and ensures your workouts are effective. 
          We'll adapt recommendations based on your preferred tracking methods.
        </Text>
      </View>

      <View className="bg-[#fff3cd] p-[15px] rounded-[5px] mt-[15px] border-l-4 border-[#ffc107]">
        <Text className="font-semibold mb-[5px] text-[#856404]">💡 Pro Tip</Text>
        <Text className="text-[#856404] leading-5">
          Even simple tracking like checking off completed workouts can significantly improve adherence to your fitness routine.
        </Text>
      </View>
    </View>
  );
};
export default ProgressFeedbackStep;
