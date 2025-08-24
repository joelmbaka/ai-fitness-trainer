import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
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

  // Helper function to handle array inputs (comma separated)
  const handleArrayInput = (text: string, setter: (value: string[]) => void) => {
    const items = text.split(',').map(item => item.trim()).filter(item => item !== '');
    setter(items);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Motivation & Behavioral Cues</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>What motivates you to exercise? (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={intrinsicMotivations.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setIntrinsicMotivations(items)))}
          placeholder="e.g. feeling strong, stress relief, better sleep, confidence"
          multiline
          numberOfLines={3}
        />
        <Text style={styles.helperText}>
          List your internal motivations - why fitness matters to you personally
        </Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Main obstacles to exercise (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={mainObstacles.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setMainObstacles(items)))}
          placeholder="e.g. time, energy, motivation, weather, work schedule"
          multiline
          numberOfLines={3}
        />
        <Text style={styles.helperText}>
          What typically prevents you from working out? We'll help you plan around these.
        </Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Reward mechanisms (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={rewardMechanisms.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setRewardMechanisms(items)))}
          placeholder="e.g. new workout clothes, massage, favorite meal, rest day"
          multiline
          numberOfLines={3}
        />
        <Text style={styles.helperText}>
          How do you like to reward yourself for achieving fitness goals?
        </Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Accountability Preference</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={accountabilityPreference}
                         onValueChange={(value: string) => dispatch(setAccountabilityPreference(value))}
            style={styles.picker}
          >
            <Picker.Item label="How do you stay accountable?" value="" />
            <Picker.Item label="Self-accountability" value="self" />
            <Picker.Item label="Workout partner" value="partner" />
            <Picker.Item label="Personal trainer" value="trainer" />
            <Picker.Item label="Online community" value="online_community" />
            <Picker.Item label="Family/friends check-ins" value="family_friends" />
            <Picker.Item label="App notifications/reminders" value="app_reminders" />
            <Picker.Item label="No specific preference" value="none" />
          </Picker>
        </View>
      </View>

      <View style={styles.successBox}>
        <Text style={styles.successTitle}>🎯 You're Almost Done!</Text>
        <Text style={styles.successText}>
          Thank you for taking the time to complete this comprehensive fitness profile. 
          This information will help us create a personalized workout plan that fits your lifestyle, 
          preferences, and goals.
        </Text>
      </View>

      <View style={styles.nextStepsBox}>
        <Text style={styles.nextStepsTitle}>What happens next?</Text>
        <Text style={styles.nextStepsText}>
          • We'll analyze your responses{'\n'}
          • Create a customized workout plan{'\n'}
          • Set up progress tracking{'\n'}
          • Send you your first workout within 24 hours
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
    textAlignVertical: 'top',
  },
  helperText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  successBox: {
    backgroundColor: '#d4edda',
    padding: 15,
    borderRadius: 5,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  successTitle: {
    fontWeight: '600',
    marginBottom: 5,
    color: '#155724',
    fontSize: 16,
  },
  successText: {
    color: '#155724',
    lineHeight: 20,
  },
  nextStepsBox: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 5,
    marginTop: 15,
  },
  nextStepsTitle: {
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  nextStepsText: {
    color: '#666',
    lineHeight: 22,
  },
});

export default MotivationStep;
