import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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

  // Helper function to handle array inputs (comma separated)
  const handleArrayInput = (text: string, setter: (value: string[]) => void) => {
    const items = text.split(',').map(item => item.trim()).filter(item => item !== '');
    setter(items);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>Current Fitness & Health Status</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Training Experience</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={trainingAge}
            onValueChange={(value) => dispatch(setTrainingAge(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select your training experience" value="" />
            <Picker.Item label="Beginner (0-1 years)" value="beginner" />
            <Picker.Item label="Intermediate (1-3 years)" value="intermediate" />
            <Picker.Item label="Advanced (3-5 years)" value="advanced" />
            <Picker.Item label="Expert (5+ years)" value="expert" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Activity Level</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={activityDaysPerWeek}
            onValueChange={(value) => dispatch(setActivityDaysPerWeek(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select days per week" value="" />
            <Picker.Item label="1-2 days per week" value="1-2" />
            <Picker.Item label="3-4 days per week" value="3-4" />
            <Picker.Item label="5-6 days per week" value="5-6" />
            <Picker.Item label="7 days per week" value="7" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Typical Session Length</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={typicalSessionLength}
            onValueChange={(value) => dispatch(setTypicalSessionLength(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select session length" value="" />
            <Picker.Item label="Less than 30 minutes" value="<30min" />
            <Picker.Item label="30-45 minutes" value="30-45min" />
            <Picker.Item label="45-60 minutes" value="45-60min" />
            <Picker.Item label="60-90 minutes" value="60-90min" />
            <Picker.Item label="90+ minutes" value=">90min" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Injuries (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={injuries.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setInjuries(items)))}
          placeholder="e.g. knee pain, shoulder injury"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Chronic Conditions (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={chronicConditions.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setChronicConditions(items)))}
          placeholder="e.g. asthma, diabetes"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Movement Limitations (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={movementLimitations.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setMovementLimitations(items)))}
          placeholder="e.g. limited squat depth, can't raise arms overhead"
        />
      </View>

      <Text style={styles.subSectionTitle}>Optional Health Metrics</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Resting Heart Rate (bpm)</Text>
        <TextInput
          style={styles.input}
          value={restingHR}
          onChangeText={(text) => dispatch(setRestingHR(text))}
          keyboardType="numeric"
          placeholder="e.g. 65"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Blood Pressure</Text>
        <TextInput
          style={styles.input}
          value={bloodPressure}
          onChangeText={(text) => dispatch(setBloodPressure(text))}
          placeholder="e.g. 120/80"
        />
      </View>

      <Text style={styles.subSectionTitle}>Body Composition</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Weight (kg/lbs)</Text>
        <TextInput
          style={styles.input}
          value={bodyComposition.weight}
          onChangeText={(text) => dispatch(setBodyCompositionWeight(text))}
          keyboardType="numeric"
          placeholder="e.g. 70kg or 154lbs"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Body Fat % (if known)</Text>
        <TextInput
          style={styles.input}
          value={bodyComposition.bodyFat}
          onChangeText={(text) => dispatch(setBodyCompositionBodyFat(text))}
          keyboardType="numeric"
          placeholder="e.g. 18"
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Muscle Mass (if known)</Text>
        <TextInput
          style={styles.input}
          value={bodyComposition.muscleMass}
          onChangeText={(text) => dispatch(setBodyCompositionMuscleMass(text))}
          keyboardType="numeric"
          placeholder="e.g. 35kg"
        />
      </View>
    </ScrollView>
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
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 15,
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
});

export default FitnessHealthStatusStep;
