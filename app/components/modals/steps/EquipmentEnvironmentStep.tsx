import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import {
    setEquipmentList,
    setSpaceLimitations, setTrainingEnvironment, useAppDispatch, useAppSelector
} from '../../../../store';

const EquipmentEnvironmentStep: React.FC = () => {
  const dispatch = useAppDispatch();
  const {
    trainingEnvironment,
    equipmentList,
    spaceLimitations,
  } = useAppSelector((state) => state.userOnboarding);

  // Helper function to handle array inputs (comma separated)
  const handleEquipmentInput = (text: string) => {
    const items = text.split(',').map(item => item.trim()).filter(item => item !== '');
    dispatch(setEquipmentList(items));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Equipment & Environment</Text>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Where will you train?</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={trainingEnvironment}
                         onValueChange={(value: string) => dispatch(setTrainingEnvironment(value))}
            style={styles.picker}
          >
            <Picker.Item label="Select training environment" value="" />
            <Picker.Item label="Home" value="home" />
            <Picker.Item label="Commercial Gym" value="gym" />
            <Picker.Item label="Outdoors" value="outdoors" />
            <Picker.Item label="Hybrid (mix of locations)" value="hybrid" />
            <Picker.Item label="Office/Workplace" value="workplace" />
            <Picker.Item label="Hotel/Travel" value="travel" />
          </Picker>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Available Equipment (comma separated)</Text>
        <TextInput
          style={styles.input}
          value={equipmentList.join(', ')}
          onChangeText={handleEquipmentInput}
          placeholder="e.g. dumbbells, barbell, pull-up bar, bands"
          multiline
          numberOfLines={3}
        />
        <Text style={styles.helperText}>
          List all equipment you have access to for your workouts
        </Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Space Limitations</Text>
        <TextInput
          style={styles.input}
          value={spaceLimitations}
          onChangeText={(text) => dispatch(setSpaceLimitations(text))}
          placeholder="e.g. small apartment, low ceiling, limited floor space"
          multiline
          numberOfLines={2}
        />
        <Text style={styles.helperText}>
          Describe any space constraints that might limit your workout options
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Why this matters</Text>
        <Text style={styles.infoText}>
          Your available equipment and training environment will help us create workouts that are 
          realistic and achievable with what you have access to.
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

export default EquipmentEnvironmentStep;
