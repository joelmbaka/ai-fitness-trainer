import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { setEventDate, setPrimaryObjective, setTargetTimeFrame, useAppDispatch, useAppSelector } from '../../../../store';

const GoalTimeHorizonStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const { primaryObjective, targetTimeFrame, eventDate } = useAppSelector(
    (state) => state.userOnboarding
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>What are your fitness goals?</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Primary Objective</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={primaryObjective}
            onValueChange={(value) => dispatch(setPrimaryObjective(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select your primary goal" value="" />
            <Picker.Item label="Muscle Gain" value="muscle_gain" />
            <Picker.Item label="Fat Loss" value="fat_loss" />
            <Picker.Item label="Endurance" value="endurance" />
            <Picker.Item label="General Health" value="general_health" />
            <Picker.Item label="Strength" value="strength" />
            <Picker.Item label="Flexibility" value="flexibility" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Target Time Frame</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={targetTimeFrame}
            onValueChange={(value) => dispatch(setTargetTimeFrame(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select your time frame" value="" />
            <Picker.Item label="1-3 months" value="1-3_months" />
            <Picker.Item label="3-6 months" value="3-6_months" />
            <Picker.Item label="6-12 months" value="6-12_months" />
            <Picker.Item label="Over 1 year" value="over_1_year" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Event Date (if applicable)</Text>
        <TextInput
          style={styles.input}
          value={eventDate}
          onChangeText={(text) => dispatch(setEventDate(text))}
          placeholder="MM/DD/YYYY"
        />
        <Text style={styles.helperText}>
          If you're training for a specific event, enter the date here
        </Text>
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
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 5,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
});

export default GoalTimeHorizonStep;
