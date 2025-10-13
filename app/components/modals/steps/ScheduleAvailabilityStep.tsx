import AppPicker from '../../AppPicker';
import React from 'react';
import { Text, View } from 'react-native';
import { setAvailableTrainingDays, setPreferredTimeOfDay, setSessionDurationConstraints, useAppDispatch, useAppSelector } from '../../../../store';

const ScheduleAvailabilityStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    availableTrainingDays,
    sessionDurationConstraints,
    preferredTimeOfDay,
  } = useAppSelector((state) => state.userOnboarding);

  return (
    <View className="p-[10px]">
      <Text className="text-[18px] font-semibold mb-5 text-[#333]">Schedule & Availability</Text>
      
      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Days Available to Train</Text>
        <AppPicker
          items={[
            { label: '🌱 1-2 days per week', value: '1-2' },
            { label: '🌿 3-4 days per week', value: '3-4' },
            { label: '🌳 5-6 days per week', value: '5-6' },
            { label: '🔥 Every day', value: '7' },
            { label: '📅 Weekdays only', value: 'weekdays' },
            { label: '🎉 Weekends only', value: 'weekends' },
          ]}
          selectedValue={availableTrainingDays}
          onValueChange={(value: string) => dispatch(setAvailableTrainingDays(value))}
          placeholder="📆 Select days available"
          modalTitle="📆 Days Available to Train"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Session Duration Constraints</Text>
        <AppPicker
          items={[
            { label: '⏱️ < 30 minutes', value: '<30min' },
            { label: '🕒 30-45 minutes', value: '30-45min' },
            { label: '🕓 45-60 minutes', value: '45-60min' },
            { label: '🕔 60-90 minutes', value: '60-90min' },
            { label: '🕕 90+ minutes', value: '>90min' },
            { label: '🔀 Flexible/varies', value: 'flexible' },
          ]}
          selectedValue={sessionDurationConstraints}
          onValueChange={(value: string) => dispatch(setSessionDurationConstraints(value))}
          placeholder="⏰ Select time available per session"
          modalTitle="⏰ Session Duration Constraints"
        />
      </View>

      <View className="mb-5">
        <Text className="text-[16px] mb-2 font-medium text-[#444]">Preferred Time of Day</Text>
        <AppPicker
          items={[
            { label: '🌅 Early Morning (5-8am)', value: 'early_morning' },
            { label: '🌞 Morning (8-11am)', value: 'morning' },
            { label: '🏙️ Midday (11am-2pm)', value: 'midday' },
            { label: '🌤️ Afternoon (2-5pm)', value: 'afternoon' },
            { label: '🌇 Evening (5-8pm)', value: 'evening' },
            { label: '🌙 Night (8-11pm)', value: 'night' },
            { label: '🔄 Varies day to day', value: 'varies' },
          ]}
          selectedValue={preferredTimeOfDay}
          onValueChange={(value: string) => dispatch(setPreferredTimeOfDay(value))}
          placeholder="🕰️ Select preferred time"
          modalTitle="🕰️ Preferred Time of Day"
        />
      </View>
    </View>
  );
};
export default ScheduleAvailabilityStep;
