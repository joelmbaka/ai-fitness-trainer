import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { setAvailableTrainingDays, setPreferredTimeOfDay, setSessionDurationConstraints, useAppDispatch, useAppSelector } from '../../../../store';

const ScheduleAvailabilityStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    availableTrainingDays,
    sessionDurationConstraints,
    preferredTimeOfDay,
  } = useAppSelector((state) => state.userOnboarding);

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Schedule & Availability</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Days Available to Train</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={availableTrainingDays}
                         onValueChange={(value: string) => dispatch(setAvailableTrainingDays(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select days available" value="" />
            <Picker.Item label="1-2 days per week" value="1-2" />
            <Picker.Item label="3-4 days per week" value="3-4" />
            <Picker.Item label="5-6 days per week" value="5-6" />
            <Picker.Item label="Every day" value="7" />
            <Picker.Item label="Weekdays only" value="weekdays" />
            <Picker.Item label="Weekends only" value="weekends" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Session Duration Constraints</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={sessionDurationConstraints}
                         onValueChange={(value: string) => dispatch(setSessionDurationConstraints(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select time available per session" value="" />
            <Picker.Item label="Less than 30 minutes" value="<30min" />
            <Picker.Item label="30-45 minutes" value="30-45min" />
            <Picker.Item label="45-60 minutes" value="45-60min" />
            <Picker.Item label="60-90 minutes" value="60-90min" />
            <Picker.Item label="90+ minutes" value=">90min" />
            <Picker.Item label="Flexible/varies" value="flexible" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Preferred Time of Day</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={preferredTimeOfDay}
                         onValueChange={(value: string) => dispatch(setPreferredTimeOfDay(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select preferred time" value="" />
            <Picker.Item label="Early Morning (5-8am)" value="early_morning" />
            <Picker.Item label="Morning (8-11am)" value="morning" />
            <Picker.Item label="Midday (11am-2pm)" value="midday" />
            <Picker.Item label="Afternoon (2-5pm)" value="afternoon" />
            <Picker.Item label="Evening (5-8pm)" value="evening" />
            <Picker.Item label="Night (8-11pm)" value="night" />
            <Picker.Item label="Varies day to day" value="varies" />
          </Picker>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 20,
    color: '#333',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
    color: '#444',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: 'white',
  },
  picker: {
    height: 50,
  },
});

export default ScheduleAvailabilityStep;
