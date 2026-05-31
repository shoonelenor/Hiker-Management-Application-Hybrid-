import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  ToastAndroid,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { getHikeById, updateHike, deleteHike } from '../database/db';
import { scheduleHikeNotification, cancelNotification } from '../utils/notifications';


export default function HikeDetailScreen({ route, navigation }) {
  const { hikeId } = route.params;
  const [hike, setHike] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Editable fields
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [parking, setParking] = useState('Yes');
  const [length, setLength] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [description, setDescription] = useState('');
  const [equipment, setEquipment] = useState('');
  const [estimatedDuration, setEstimatedDuration] = useState('');
  const [weatherCondition, setWeatherCondition] = useState('Sunny');

  useEffect(() => {
    loadHike();
  }, []);

  const loadHike = () => {
    const hikeData = getHikeById(hikeId);
    if (hikeData) {
      setHike(hikeData);
      setName(hikeData.name);
      setLocation(hikeData.location);
      setDate(hikeData.date);
      setParking(hikeData.parking);
      setLength(hikeData.length.toString());
      setDifficulty(hikeData.difficulty);
      setDescription(hikeData.description || '');
      setEquipment(hikeData.equipment);
      setEstimatedDuration(hikeData.estimatedDuration);
      setWeatherCondition(hikeData.weatherCondition);
    }
  };

  // NEW: Function to show Toast message for reminders
  const showReminderToast = () => {
    if (Platform.OS === 'android') {
      ToastAndroid.show(
        '🔔 Reminders rescheduled for this hike',
        ToastAndroid.SHORT
      );
    } else {
      Alert.alert('', '🔔 Reminders rescheduled for this hike');
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Hike',
      'Are you sure you want to delete this hike?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            // Cancel notifications if exists
            if (hike.notificationId) {
              await cancelNotification(hike.notificationId);
            }
            deleteHike(hikeId);
            Alert.alert('Success', 'Hike and reminders deleted successfully');
            navigation.goBack();
          }
        }
      ]
    );
  };

  const handleSaveEdit = async () => {
    if (!name.trim() || !location.trim() || !date.trim() || !length.trim() || !equipment.trim() || !estimatedDuration.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const updatedHike = {
      name: name.trim(),
      location: location.trim(),
      date: date.trim(),
      parking,
      length: parseFloat(length),
      difficulty,
      description: description.trim(),
      equipment: equipment.trim(),
      estimatedDuration: estimatedDuration.trim(),
      weatherCondition
    };

    // Cancel old notifications if exists
    if (hike.notificationId) {
      await cancelNotification(hike.notificationId);
    }

    // Schedule new notifications
    const notificationIds = await scheduleHikeNotification(updatedHike);
    updatedHike.notificationId = notificationIds;

    const success = updateHike(hikeId, updatedHike);
    if (success) {
      // Show toast instead of including in Alert
      showReminderToast();
      
      Alert.alert('Success', 'Hike updated successfully!');
      setIsEditing(false);
      loadHike();
    } else {
      Alert.alert('Error', 'Failed to update hike');
    }
  };

  const handleViewWeather = () => {
    navigation.navigate('Weather', { hike: hike });
  };

  if (!hike) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Easy': return '#4caf50';
      case 'Moderate': return '#ff9800';
      case 'Hard': return '#f44336';
      default: return '#757575';
    }
  };

  if (isEditing) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView style={styles.container}>
          <View style={styles.editContainer}>
            <Text style={styles.editTitle}>✏️ Edit Hike</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name *</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location *</Text>
              <TextInput style={styles.input} value={location} onChangeText={setLocation} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Date *</Text>
              <TextInput style={styles.input} value={date} onChangeText={setDate} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Parking *</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={parking} onValueChange={setParking}>
                  <Picker.Item label="Yes" value="Yes" />
                  <Picker.Item label="No" value="No" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Length (km) *</Text>
              <TextInput
                style={styles.input}
                value={length}
                onChangeText={setLength}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Difficulty *</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={difficulty} onValueChange={setDifficulty}>
                  <Picker.Item label="Easy" value="Easy" />
                  <Picker.Item label="Moderate" value="Moderate" />
                  <Picker.Item label="Hard" value="Hard" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Equipment *</Text>
              <TextInput style={styles.input} value={equipment} onChangeText={setEquipment} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Duration *</Text>
              <TextInput style={styles.input} value={estimatedDuration} onChangeText={setEstimatedDuration} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Weather *</Text>
              <View style={styles.pickerContainer}>
                <Picker selectedValue={weatherCondition} onValueChange={setWeatherCondition}>
                  <Picker.Item label="☀️ Sunny" value="Sunny" />
                  <Picker.Item label="⛅ Partly Cloudy" value="Partly Cloudy" />
                  <Picker.Item label="☁️ Cloudy" value="Cloudy" />
                  <Picker.Item label="🌧️ Rainy" value="Rainy" />
                  <Picker.Item label="❄️ Snowy" value="Snowy" />
                  <Picker.Item label="💨 Windy" value="Windy" />
                </Picker>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Description (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setIsEditing(false)}>
                <Text style={styles.buttonText}>❌ Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveEditButton} onPress={handleSaveEdit}>
                <Text style={styles.buttonText}>💾 Save</Text>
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
        <View style={styles.detailContainer}>
          {/* Header */}
          <View style={styles.detailHeader}>
            <Text style={styles.detailTitle}>{hike.name}</Text>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(hike.difficulty) }]}>
              <Text style={styles.difficultyText}>{hike.difficulty}</Text>
            </View>
          </View>

          {/* Details Card */}
          <View style={styles.detailCard}>
            <DetailRow icon="📅" label="Date" value={hike.date} />
            <DetailRow icon="🚗" label="Parking" value={hike.parking} />
            <DetailRow icon="🥾" label="Length" value={`${hike.length} km`} />
            <DetailRow icon="⚡" label="Difficulty" value={hike.difficulty} />
            <DetailRow icon="🎒" label="Equipment" value={hike.equipment} />
            <DetailRow icon="⏱️" label="Duration" value={hike.estimatedDuration} />
            <DetailRow icon="🌤️" label="Weather" value={hike.weatherCondition} />
            {hike.description && (
              <View style={styles.descriptionSection}>
                <Text style={styles.descriptionLabel}>📝 Description</Text>
                <Text style={styles.descriptionText}>{hike.description}</Text>
              </View>
            )}
          </View>

          {/* REMOVED: The green notification banner that was covering buttons */}
          {/* Toast will show automatically when you save edits instead! */}

          {/* Weather Forecast Button - Now visible! */}
          <TouchableOpacity style={styles.weatherButton} onPress={handleViewWeather}>
            <Text style={styles.weatherButtonText}>🌤️ Check Weather Forecast</Text>
          </TouchableOpacity>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editActionButton} onPress={() => setIsEditing(true)}>
              <Text style={styles.buttonText}>✏️ Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteActionButton} onPress={handleDelete}>
              <Text style={styles.buttonText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const DetailRow = ({ icon, label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailIcon}>{icon}</Text>
    <View style={styles.detailRowContent}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#999',
  },
  detailContainer: {
    padding: 20,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  detailTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2e7d32',
    flex: 1,
    marginRight: 12,
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  detailRowContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  descriptionSection: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  descriptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
  // REMOVED: notificationBanner, notificationBannerText, notificationSubtext styles
  // The green box is gone!
  weatherButton: {
    backgroundColor: '#03a9f4',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  weatherButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 40,  // Added bottom margin for scrolling space
  },
  editActionButton: {
    flex: 1,
    backgroundColor: '#ff9800',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  deleteActionButton: {
    flex: 1,
    backgroundColor: '#d32f2f',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // Edit mode styles
  editContainer: {
    padding: 20,
  },
  editTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 40,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#757575',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveEditButton: {
    flex: 1,
    backgroundColor: '#2e7d32',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
});
