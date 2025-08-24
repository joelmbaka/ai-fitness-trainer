import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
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

  // Helper function to handle array inputs (comma separated)
  const handleArrayInput = (text: string, setter: (value: string[]) => void) => {
    const items = text.split(',').map(item => item.trim()).filter(item => item !== '');
    setter(items);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Recovery & Lifestyle Factors</Text>
      
      <Text style={styles.subSectionTitle}>Sleep</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Average Sleep Hours</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={averageSleepHours}
                         onValueChange={(value: string) => dispatch(setAverageSleepHours(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select average sleep hours" value="" />
            <Picker.Item label="Less than 5 hours" value="<5" />
            <Picker.Item label="5-6 hours" value="5-6" />
            <Picker.Item label="6-7 hours" value="6-7" />
            <Picker.Item label="7-8 hours" value="7-8" />
            <Picker.Item label="8-9 hours" value="8-9" />
            <Picker.Item label="More than 9 hours" value=">9" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Sleep Quality</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={sleepQuality}
                         onValueChange={(value: string) => dispatch(setSleepQuality(value))}
            style={styles.picker}
          >
            <Picker.Item label="Rate your sleep quality" value="" />
            <Picker.Item label="Excellent" value="excellent" />
            <Picker.Item label="Good" value="good" />
            <Picker.Item label="Fair" value="fair" />
            <Picker.Item label="Poor" value="poor" />
            <Picker.Item label="Very Poor" value="very_poor" />
          </Picker>
        </View>
      </View>

      <Text style={styles.subSectionTitle}>Work & Stress</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Work Stress Level</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={workStressLevel}
                         onValueChange={(value: string) => dispatch(setWorkStressLevel(value))}
            style={styles.picker}
          >
            <Picker.Item label="Rate your work stress" value="" />
            <Picker.Item label="Low" value="low" />
            <Picker.Item label="Moderate" value="moderate" />
            <Picker.Item label="High" value="high" />
            <Picker.Item label="Very High" value="very_high" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Do you work shifts?</Text>
          <Switch
            value={shiftWork}
            onValueChange={(value: boolean) => { dispatch(setShiftWork(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={shiftWork ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Travel Frequency</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={travelFrequency}
                         onValueChange={(value: string) => dispatch(setTravelFrequency(value))}
            style={styles.picker}
          >
            <Picker.Item label="How often do you travel?" value="" />
            <Picker.Item label="Rarely" value="rarely" />
            <Picker.Item label="Monthly" value="monthly" />
            <Picker.Item label="Weekly" value="weekly" />
            <Picker.Item label="Constantly" value="constantly" />
          </Picker>
        </View>
      </View>

      <Text style={styles.subSectionTitle}>Nutrition</Text>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Nutrition Approach</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={nutritionApproach}
                         onValueChange={(value: string) => dispatch(setNutritionApproach(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select your approach" value="" />
            <Picker.Item label="Caloric Surplus (gaining)" value="surplus" />
            <Picker.Item label="Caloric Deficit (losing)" value="deficit" />
            <Picker.Item label="Maintenance" value="maintenance" />
            <Picker.Item label="Not tracking" value="not_tracking" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Macro Focus</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={macroFocus}
                         onValueChange={(value: string) => dispatch(setMacroFocus(value))}
            style={styles.picker}
          >
            <Picker.Item label="Any specific macro focus?" value="" />
            <Picker.Item label="High Protein" value="high_protein" />
            <Picker.Item label="Low Carb" value="low_carb" />
            <Picker.Item label="High Carb" value="high_carb" />
            <Picker.Item label="Balanced" value="balanced" />
            <Picker.Item label="Not tracking macros" value="not_tracking" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Dietary Restrictions (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={dietaryRestrictions.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setDietaryRestrictions(items)))}
          placeholder="e.g. vegetarian, gluten-free, dairy-free"
          multiline
          numberOfLines={2}
        />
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
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default RecoveryLifestyleStep;
