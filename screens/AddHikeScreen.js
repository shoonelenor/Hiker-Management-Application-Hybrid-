import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  ToastAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { addHike } from '../database/db';
import { scheduleHikeNotification } from '../utils/notifications';

export default function AddHikeScreen({ navigation, route }) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [parking, setParking] = useState('Yes');
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [description, setDescription] = useState('');
  const [equipment, setEquipment] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');
  const [weatherCondition, setWeatherCondition] = useState('Sunny');
  const [showConfirmation, setShowConfirmation] = useState(false);

  // Update header when confirmation state changes
  useEffect(() => {
    navigation.setOptions({
      headerLeft: showConfirmation ? null : undefined,
    });
  }, [showConfirmation, navigation]);

  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  // 🆕 Handle length input - only allow numbers and decimal point
  const handleLengthChange = (text) => {
    // Remove all non-numeric characters except decimal point
    const numericText = text.replace(/[^0-9.]/g, '');
    
    // Prevent multiple decimal points
    const parts = numericText.split('.');
    if (parts.length > 2) {
      // If more than one decimal point, keep only the first one
      setLength(parts[0] + '.' + parts.slice(1).join(''));
    } else {
      setLength(numericText);
    }
  };

  const showReminderToast = () => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(
        '🔔 Reminders scheduled for this hike',
        ToastAndroid.SHORT
      );
    } else {
      Alert.alert('', '🔔 Reminders scheduled for this hike');
    }
  };

  const handlePreview = () => {
    if (!name.trim() || !location.trim() || !length.trim() || !equipment.trim() || !estimatedDuration.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (isNaN(parseFloat(length)) || parseFloat(length) <= 0) {
      Alert.alert('Error', 'Please enter a valid length (positive number)');
      return;
    }

    setShowConfirmation(true);
  };

  const handleSave = async () => {
    const hikeData = {
      name: name.trim(),
      location: location.trim(),
      date: formatDate(date),
      parking,
      length: parseFloat(length),
      difficulty,
      description: description.trim(),
      equipment: equipment.trim(),
      estimatedDuration: estimatedDuration.trim(),
      weatherCondition
    };

    console.log('🔵 About to schedule notifications for:', hikeData.name);
    console.log('📅 Hike date:', hikeData.date);

    const notificationIds = await scheduleHikeNotification(hikeData);
    
    console.log('🔵 Notification IDs returned:', notificationIds);
    
    if (notificationIds) {
      console.log('✅ Notifications scheduled successfully!');
      hikeData.notificationId = notificationIds;
    } else {
      console.log('❌ WARNING: No notifications were scheduled!');
    }

    const result = addHike(hikeData);
    
    if (result) {
      showReminderToast();
      
      // Reset all form fields
      setName('');
      setLocation('');
      setDate(new Date());
      setParking('Yes');
      setLength('');
      setDifficulty('Easy');
      setDescription('');
      setEquipment('');
      setEstimatedDuration('');
      setWeatherCondition('Sunny');
      setShowConfirmation(false);
      
      Alert.alert('Success', 'Hike saved successfully!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset navigation to clear history and prevent back button
            navigation.reset({
              index: 0,
              routes: [{ name: 'Home' }],
            });
          }
        }
      ]);
    } else {
      Alert.alert('Error', 'Failed to save hike. Please try again.');
    }
  };

  const handleViewMap = () => {
    if (!location.trim()) {
      Alert.alert('Error', 'Please enter a location first');
      return;
    }
    navigation.navigate('Map', { location: location.trim() });
  };

  if (showConfirmation) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView style={styles.container}>
          <View style={styles.confirmationContainer}>
            <Text style={styles.confirmationTitle}>Preview & Confirm</Text>
            <Text style={styles.confirmationSubtitle}>Please review your hike details</Text>

            <View style={styles.previewCard}>
              <PreviewRow label="Name" value={name} />
              <PreviewRow label="Location" value={location} />
              <PreviewRow label="Date" value={formatDate(date)} />
              <PreviewRow label="Parking" value={parking} />
              <PreviewRow label="Length" value={`${length} km`} />
              <PreviewRow label="Difficulty" value={difficulty} />
              <PreviewRow label="Equipment" value={equipment} />
              <PreviewRow label="Duration" value={estimatedDuration} />
              <PreviewRow label="Weather" value={weatherCondition} />
              {description && <PreviewRow label="Description" value={description} />}
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={styles.backButton} 
                onPress={() => setShowConfirmation(false)}
              >
                <Text style={styles.buttonText}>← Back to Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.buttonText}>💾 Save Hike</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView style={styles.container}>
        {/* Header with required fields note */}
        <View style={styles.header}>
          <Text style={styles.subtitle}>* Required fields</Text>
        </View>

        {/* Name */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Hike Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Snowdon Summit Trail"
            value={name}
            onChangeText={setName}
            placeholderTextColor="#999"
          />
        </View>

        {/* Location */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Snowdonia National Park, Wales"
            value={location}
            onChangeText={setLocation}
            placeholderTextColor="#999"
          />
          <TouchableOpacity style={styles.mapButton} onPress={handleViewMap}>
            <Text style={styles.mapButtonText}>📍 View on Map</Text>
          </TouchableOpacity>
        </View>

        {/* Date */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Date of Hike *</Text>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>📅 {formatDate(date)}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
        </View>

        {/* Parking */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Parking Available *</Text>
          <View style={styles.radioGroup}>
            <TouchableOpacity
              style={styles.radioButton}
              onPress={() => setParking('Yes')}
            >
              <View style={[styles.radioCircle, parking === 'Yes' && styles.radioCircleSelected]}>
                {parking === 'Yes' && <View style={styles.radioInner} />}
              </View>
              <Text style={styles.radioLabel}>Yes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.radioButton}
              onPress={() => setParking('No')}
            >
              <View style={[styles.radioCircle, parking === 'No' && styles.radioCircleSelected]}>
                {parking === 'No' && <View style={styles.radioInner} />}
              </View>
              <Text style={styles.radioLabel}>No</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Length - NUMBER-ONLY VALIDATION */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Length of Hike (km) *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 12.5"
            value={length}
            onChangeText={handleLengthChange}
            keyboardType="decimal-pad"
            placeholderTextColor="#999"
          />
          <Text style={styles.hint}>Numbers only (decimal allowed)</Text>
        </View>

        {/* Difficulty */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Level of Difficulty *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={difficulty}
              onValueChange={setDifficulty}
              style={styles.picker}
            >
              <Picker.Item label="Easy" value="Easy" />
              <Picker.Item label="Moderate" value="Moderate" />
              <Picker.Item label="Hard" value="Hard" />
            </Picker>
          </View>
        </View>

        {/* Equipment */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Equipment Required *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Hiking boots, water, map"
            value={equipment}
            onChangeText={setEquipment}
            placeholderTextColor="#999"
          />
        </View>

        {/* Duration */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Estimated Duration *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 4 hours, 2.5 hours"
            value={estimatedDuration}
            onChangeText={setEstimatedDuration}
            placeholderTextColor="#999"
          />
        </View>

        {/* Weather */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Weather Condition *</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={weatherCondition}
              onValueChange={setWeatherCondition}
              style={styles.picker}
            >
              <Picker.Item label="☀️ Sunny" value="Sunny" />
              <Picker.Item label="⛅ Partly Cloudy" value="Partly Cloudy" />
              <Picker.Item label="☁️ Cloudy" value="Cloudy" />
              <Picker.Item label="🌧️ Rainy" value="Rainy" />
              <Picker.Item label="❄️ Snowy" value="Snowy" />
              <Picker.Item label="💨 Windy" value="Windy" />
            </Picker>
          </View>
        </View>

        {/* Description */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Description (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add any additional notes or details..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            placeholderTextColor="#999"
          />
        </View>

        {/* Preview Button */}
        <TouchableOpacity style={styles.previewButton} onPress={handlePreview}>
          <Text style={styles.previewButtonText}>👁️ Preview & Confirm</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const PreviewRow = ({ label, value }) => (
  <View style={styles.previewRow}>
    <Text style={styles.previewLabel}>{label}:</Text>
    <Text style={styles.previewValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#999',
  },
  inputGroup: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
  },
  dateInput: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateText: {
    fontSize: 16,
    color: '#333',
  },
  radioGroup: {
    flexDirection: 'row',
    gap: 20,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#2e7d32',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  radioCircleSelected: {
    borderColor: '#2e7d32',
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2e7d32',
  },
  radioLabel: {
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  mapButton: {
    backgroundColor: '#03a9f4',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  mapButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  previewButton: {
    backgroundColor: '#2e7d32',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 20,
    marginBottom: 40,
  },
  previewButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  confirmationContainer: {
    padding: 20,
  },
  confirmationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 8,
  },
  confirmationSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  previewRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  previewLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    width: 120,
  },
  previewValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,
  },
  backButton: {
    flex: 1,
    backgroundColor: '#757575',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#2e7d32',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
