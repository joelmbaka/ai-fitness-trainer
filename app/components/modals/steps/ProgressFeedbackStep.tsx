import { Picker } from '@react-native-picker/picker';
import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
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
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Progress & Feedback Mechanisms</Text>
      
      <View style={styles.formGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Do you use a fitness tracking app?</Text>
          <Switch
            value={hasTrackingApp}
            onValueChange={(value: boolean) => { dispatch(setHasTrackingApp(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={hasTrackingApp ? '#fff' : '#f4f3f4'}
          />
        </View>
        <Text style={styles.helperText}>
          Apps like MyFitnessPal, Strava, or fitness tracking features in your phone
        </Text>
      </View>

      <View style={styles.formGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Do you have a wearable device?</Text>
          <Switch
            value={hasWearableDevice}
            onValueChange={(value: boolean) => { dispatch(setHasWearableDevice(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={hasWearableDevice ? '#fff' : '#f4f3f4'}
          />
        </View>
        <Text style={styles.helperText}>
          Apple Watch, Fitbit, Garmin, or similar fitness tracking devices
        </Text>
      </View>

      <View style={styles.formGroup}>
        <View style={styles.switchRow}>
          <Text style={styles.label}>Prefer manual logging?</Text>
          <Switch
            value={prefersManualLogging}
            onValueChange={(value: boolean) => { dispatch(setPrefersManualLogging(value)); }}
            trackColor={{ false: '#ccc', true: '#4a90e2' }}
            thumbColor={prefersManualLogging ? '#fff' : '#f4f3f4'}
          />
        </View>
        <Text style={styles.helperText}>
          Do you prefer writing down workouts by hand or in notes?
        </Text>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Progress Checkpoint Frequency</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={progressCheckpointFrequency}
                         onValueChange={(value: string) => dispatch(setProgressCheckpointFrequency(value))}
            style={styles.picker}
          >
            <Picker.Item label="How often would you like progress updates?" value="" />
            <Picker.Item label="Weekly" value="weekly" />
            <Picker.Item label="Bi-weekly" value="bi_weekly" />
            <Picker.Item label="Monthly" value="monthly" />
            <Picker.Item label="Quarterly" value="quarterly" />
            <Picker.Item label="When I ask for them" value="on_demand" />
          </Picker>
        </View>
        <Text style={styles.helperText}>
          How often would you like to review your progress and potentially adjust your plan?
        </Text>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Tracking Benefits</Text>
        <Text style={styles.infoText}>
          Progress tracking helps maintain motivation and ensures your workouts are effective. 
          We'll adapt recommendations based on your preferred tracking methods.
        </Text>
      </View>

      <View style={styles.tipBox}>
        <Text style={styles.tipTitle}>💡 Pro Tip</Text>
        <Text style={styles.tipText}>
          Even simple tracking like checking off completed workouts can significantly improve adherence to your fitness routine.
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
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
  tipBox: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 5,
    marginTop: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  tipTitle: {
    fontWeight: '600',
    marginBottom: 5,
    color: '#856404',
  },
  tipText: {
    color: '#856404',
    lineHeight: 20,
  },
});

export default ProgressFeedbackStep;
