import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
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

  // Helper function to handle array inputs (comma separated)
  const handleArrayInput = (text: string, setter: (value: string[]) => void) => {
    const items = text.split(',').map(item => item.trim()).filter(item => item !== '');
    setter(items);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Exercise & Format Preferences</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Preferred Training Style</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={preferredTrainingStyle}
                         onValueChange={(value: string) => dispatch(setPreferredTrainingStyle(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select training style" value="" />
            <Picker.Item label="🔥 HIIT (High Intensity Interval)" value="hiit" />
            <Picker.Item label="💪 Strength Training" value="strength" />
            <Picker.Item label="⚡ Circuit Training" value="circuit" />
            <Picker.Item label="🧘 Yoga/Pilates" value="yoga" />
            <Picker.Item label="❤️ Cardio Focus" value="cardio" />
            <Picker.Item label="🏃 Functional Training" value="functional" />
            <Picker.Item label="🏋️ Bodybuilding" value="bodybuilding" />
            <Picker.Item label="🎯 CrossFit" value="crossfit" />
            <Picker.Item label="🌟 Mixed/Variety" value="mixed" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Training Partner Preference</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={trainingPartnerPreference}
                         onValueChange={(value: string) => dispatch(setTrainingPartnerPreference(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select preference" value="" />
            <Picker.Item label="Solo Training" value="solo" />
            <Picker.Item label="With a Partner" value="partner" />
            <Picker.Item label="Group Classes" value="group" />
            <Picker.Item label="Flexible/Any" value="flexible" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Liked Movements/Sports (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={likedMovements.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setLikedMovements(items)))}
          placeholder="e.g. squats, kettlebells, swimming, running"
          multiline
          numberOfLines={3}
        />
        <Text style={styles.helperText}>
          List exercises, movements, or sports you enjoy
        </Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Disliked Movements/Sports (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={dislikedMovements.join(', ')}
          onChangeText={(text) => handleArrayInput(text, (items) => dispatch(setDislikedMovements(items)))}
          placeholder="e.g. burpees, running, overhead press"
          multiline
          numberOfLines={3}
        />
        <Text style={styles.helperText}>
          List exercises or movements you want to avoid
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Personalization</Text>
        <Text style={styles.infoText}>
          Your preferences help us create workout plans that you'll actually enjoy and stick to. 
          We'll incorporate your liked movements and find alternatives for what you dislike.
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
  infoBox: {
    backgroundColor: '#e8f4fd',
    padding: 15,
    borderRadius: 5,
    marginTop: 20,
  },
  infoTitle: {
    fontWeight: '600',
    marginBottom: 5,
    color: '#0066cc',
  },
  infoText: {
    color: '#444',
    lineHeight: 20,
  },
});

export default ExercisePreferencesStep;
