import React, { useState, useEffect } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAppDispatch, useAppSelector } from '../../../store';
import {
  setPrimaryObjective,
  setTrainingAge,
  setAvailableTrainingDays,
  setSessionDurationConstraints,
  setPreferredTimeOfDay,
  setPreferredTrainingStyle,
  setTrainingEnvironment,
  setBodyCompositionWeight,
} from '../../../store';

interface EditProfileModalProps {
  visible: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

export default function EditProfileModal({ visible, onClose, onSaved }: EditProfileModalProps) {
  const dispatch = useAppDispatch();
  const userPreferences = useAppSelector((state) => state.userOnboarding);
  
  // Local state for form values
  const [formData, setFormData] = useState({
    primaryObjective: '',
    trainingAge: '',
    availableTrainingDays: '',
    sessionDurationConstraints: '',
    preferredTimeOfDay: '',
    preferredTrainingStyle: '',
    trainingEnvironment: '',
    weight: '',
  });

  useEffect(() => {
    if (visible) {
      // Initialize form with current preferences
      setFormData({
        primaryObjective: userPreferences.primaryObjective,
        trainingAge: userPreferences.trainingAge,
        availableTrainingDays: userPreferences.availableTrainingDays,
        sessionDurationConstraints: userPreferences.sessionDurationConstraints,
        preferredTimeOfDay: userPreferences.preferredTimeOfDay,
        preferredTrainingStyle: userPreferences.preferredTrainingStyle,
        trainingEnvironment: userPreferences.trainingEnvironment,
        weight: userPreferences.bodyComposition.weight,
      });
    }
  }, [visible, userPreferences]);

  const handleSave = () => {
    // Validate required fields
    if (!formData.primaryObjective || !formData.trainingAge) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Update Redux state
    dispatch(setPrimaryObjective(formData.primaryObjective));
    dispatch(setTrainingAge(formData.trainingAge));
    dispatch(setAvailableTrainingDays(formData.availableTrainingDays));
    dispatch(setSessionDurationConstraints(formData.sessionDurationConstraints));
    dispatch(setPreferredTimeOfDay(formData.preferredTimeOfDay));
    dispatch(setPreferredTrainingStyle(formData.preferredTrainingStyle));
    dispatch(setTrainingEnvironment(formData.trainingEnvironment));
    dispatch(setBodyCompositionWeight(formData.weight));

    Alert.alert('Success', 'Profile updated successfully!');
    if (onSaved) onSaved();
    onClose();
  };

  const handleCancel = () => {
    Alert.alert(
      'Discard Changes',
      'Are you sure you want to discard your changes?',
      [
        { text: 'Keep Editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: onClose },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleCancel}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Edit Profile</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Primary Goal */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Primary Goal *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.primaryObjective}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, primaryObjective: value })}
              >
                <Picker.Item label="Select your primary goal..." value="" />
                <Picker.Item label="💪 Muscle Gain" value="muscle gain" />
                <Picker.Item label="🔥 Fat Loss" value="fat loss" />
                <Picker.Item label="🏃 Endurance" value="endurance" />
                <Picker.Item label="🌟 General Health" value="general health" />
                <Picker.Item label="💯 Strength" value="strength" />
                <Picker.Item label="🤸 Flexibility" value="flexibility" />
              </Picker>
            </View>
          </View>

          {/* Training Experience */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Training Experience *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.trainingAge}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, trainingAge: value })}
              >
                <Picker.Item label="Select your experience level..." value="" />
                <Picker.Item label="🆕 Beginner (0-1 years)" value="beginner" />
                <Picker.Item label="📈 Intermediate (1-3 years)" value="intermediate" />
                <Picker.Item label="🏆 Advanced (3+ years)" value="advanced" />
              </Picker>
            </View>
          </View>

          {/* Available Training Days */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Training Days Per Week</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.availableTrainingDays}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, availableTrainingDays: value })}
              >
                <Picker.Item label="Select training frequency..." value="" />
                <Picker.Item label="2-3 days" value="2-3 days" />
                <Picker.Item label="3-4 days" value="3-4 days" />
                <Picker.Item label="4-5 days" value="4-5 days" />
                <Picker.Item label="5-6 days" value="5-6 days" />
                <Picker.Item label="Daily" value="daily" />
              </Picker>
            </View>
          </View>

          {/* Session Duration */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferred Session Duration</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.sessionDurationConstraints}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, sessionDurationConstraints: value })}
              >
                <Picker.Item label="Select session length..." value="" />
                <Picker.Item label="⚡ 15-30 minutes" value="15-30 minutes" />
                <Picker.Item label="🏃 30-45 minutes" value="30-45 minutes" />
                <Picker.Item label="💪 45-60 minutes" value="45-60 minutes" />
                <Picker.Item label="🏋️ 60-90 minutes" value="60-90 minutes" />
                <Picker.Item label="🚀 90+ minutes" value="90+ minutes" />
              </Picker>
            </View>
          </View>

          {/* Preferred Time */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferred Workout Time</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.preferredTimeOfDay}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, preferredTimeOfDay: value })}
              >
                <Picker.Item label="Select preferred time..." value="" />
                <Picker.Item label="🌅 Early Morning (5-8 AM)" value="early morning" />
                <Picker.Item label="☀️ Morning (8-11 AM)" value="morning" />
                <Picker.Item label="🌤️ Midday (11 AM-2 PM)" value="midday" />
                <Picker.Item label="🌆 Afternoon (2-6 PM)" value="afternoon" />
                <Picker.Item label="🌙 Evening (6-9 PM)" value="evening" />
                <Picker.Item label="🌃 Night (9 PM+)" value="night" />
              </Picker>
            </View>
          </View>

          {/* Training Style */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferred Training Style</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.preferredTrainingStyle}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, preferredTrainingStyle: value })}
              >
                <Picker.Item label="Select training style..." value="" />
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

          {/* Training Environment */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Training Environment</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.trainingEnvironment}
                style={styles.picker}
                onValueChange={(value) => setFormData({ ...formData, trainingEnvironment: value })}
              >
                <Picker.Item label="Select training location..." value="" />
                <Picker.Item label="🏠 Home" value="home" />
                <Picker.Item label="🏋️ Gym" value="gym" />
                <Picker.Item label="🌳 Outdoors" value="outdoors" />
                <Picker.Item label="🔄 Hybrid (Mix)" value="hybrid" />
              </Picker>
            </View>
          </View>

          {/* Weight */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Current Weight (kg)</Text>
            <TextInput
              style={styles.textInput}
              value={formData.weight}
              onChangeText={(value) => setFormData({ ...formData, weight: value })}
              placeholder="Enter your current weight..."
              keyboardType="numeric"
            />
          </View>

          <View style={styles.bottomSpacing} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#4CAF50',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  cancelButton: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  pickerContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  bottomSpacing: {
    height: 40,
  },
});
