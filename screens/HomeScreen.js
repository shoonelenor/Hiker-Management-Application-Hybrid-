import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getAllHikes, deleteAllHikes, searchHikes } from '../database/db';
import { cancelAllNotifications } from '../utils/notifications';

export default function HomeScreen({ navigation }) {
  const [hikes, setHikes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadHikes();
    }, [])
  );

  const loadHikes = () => {
    const allHikes = getAllHikes();
    setHikes(allHikes);
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      loadHikes();
    } else {
      const results = searchHikes(text);
      setHikes(results);
    }
  };

  const handleDeleteAll = () => {
    Alert.alert(
      'Delete All Hikes',
      'Are you sure you want to delete all hikes? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            // Cancel all notifications first
            await cancelAllNotifications();
            deleteAllHikes();
            loadHikes();
            Alert.alert('Success', 'All hikes and reminders have been deleted.');
          }
        }
      ]
    );
  };

  // Show upcoming hikes (today or future)
  const handleViewReminders = () => {
    // Get today's date at midnight for comparison
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Filter hikes that are today or in the future
    const upcomingHikes = hikes.filter(hike => {
      const hikeDate = parseHikeDate(hike.date);
      if (!hikeDate) return false;
      
      // Set hike date to midnight for fair comparison
      hikeDate.setHours(0, 0, 0, 0);
      
      return hikeDate >= today;
    });
    
    // Sort by date (earliest first)
    upcomingHikes.sort((a, b) => {
      const dateA = parseHikeDate(a.date);
      const dateB = parseHikeDate(b.date);
      return dateA - dateB;
    });
    
    if (upcomingHikes.length === 0) {
      Alert.alert(
        'No Upcoming Hikes',
        'You have no hikes scheduled for today or in the future.\n\nAdd a new hike to see reminders!'
      );
      return;
    }
    
    // Build detailed message
    let message = `You have ${upcomingHikes.length} upcoming hike${upcomingHikes.length > 1 ? 's' : ''}:\n\n`;
    
    upcomingHikes.forEach((hike, index) => {
      const hikeDate = parseHikeDate(hike.date);
      const daysUntil = getDaysUntilHike(hikeDate);
      
      let dateInfo = '';
      if (daysUntil === 0) {
        dateInfo = '📍 TODAY';
      } else if (daysUntil === 1) {
        dateInfo = '📅 Tomorrow';
      } else if (daysUntil <= 7) {
        dateInfo = `📅 In ${daysUntil} days`;
      } else {
        dateInfo = `📅 ${hike.date}`;
      }
      
      message += `${index + 1}. ${hike.name}\n`;
      message += `   ${dateInfo}\n`;
      message += `   📍 ${hike.location}\n`;
      message += `   🥾 ${hike.length} km • ${hike.difficulty}\n`;
      
      if (hike.notificationId) {
        message += `   🔔 Reminders active\n`;
      }
      
      message += '\n';
    });
    
    Alert.alert('Upcoming Hikes', message.trim(), [
      { text: 'OK' }
    ]);
  };

  // Helper: Parse date string to Date object
  const parseHikeDate = (dateString) => {
    try {
      if (dateString.includes('-')) {
        // Format: YYYY-MM-DD
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
      } else if (dateString.includes('/')) {
        // Format: DD/MM/YYYY
        const [day, month, year] = dateString.split('/').map(Number);
        return new Date(year, month - 1, day);
      }
      return null;
    } catch (error) {
      return null;
    }
  };

  // Helper: Calculate days until hike
  const getDaysUntilHike = (hikeDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const hikeDateMidnight = new Date(hikeDate);
    hikeDateMidnight.setHours(0, 0, 0, 0);
    
    const diffTime = hikeDateMidnight - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return '#4caf50';
      case 'Moderate': return '#ff9800';
      case 'Hard': return '#f44336';
      default: return '#757575';
    }
  };

  const renderHikeItem = ({ item }) => (
    <TouchableOpacity
      style={styles.hikeCard}
      onPress={() => navigation.navigate('HikeDetail', { hikeId: item.id })}
    >
      <View style={styles.hikeHeader}>
        <Text style={styles.hikeName} numberOfLines={1}>{item.name}</Text>
        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(item.difficulty) }]}>
          <Text style={styles.difficultyText}>{item.difficulty}</Text>
        </View>
      </View>
      
      <Text style={styles.hikeInfo}>📍 {item.location}</Text>
      <Text style={styles.hikeInfo}>📅 {item.date}</Text>
      <Text style={styles.hikeInfo}>🥾 {item.length} km</Text>
      <Text style={styles.hikeInfo}>🚗 Parking: {item.parking}</Text>
      <Text style={styles.hikeInfo}>⏱️ Duration: {item.estimatedDuration}</Text>
      <Text style={styles.hikeInfo}>🌤️ Weather: {item.weatherCondition}</Text>
      
      {item.notificationId && (
        <View style={styles.notificationIndicator}>
          <Text style={styles.notificationText}>🔔 Reminders active</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Info Bar */}
      <View style={styles.infoBar}>
        <Text style={styles.infoText}>📊 {hikes.length} hike{hikes.length !== 1 ? 's' : ''} recorded</Text>
      </View>

      {/* Search Bar */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search by name or location..."
        value={searchQuery}
        onChangeText={handleSearch}
        placeholderTextColor="#999"
      />

      {/* Hikes List */}
      <FlatList
        data={hikes}
        renderItem={renderHikeItem}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🗺️</Text>
            <Text style={styles.emptyText}>No hikes recorded yet</Text>
            <Text style={styles.emptySubtext}>Tap "➕ Add" button to get started</Text>
          </View>
        }
        contentContainerStyle={hikes.length === 0 ? styles.emptyList : styles.listContent}
      />

      {/* Compact Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.addButton]}
          onPress={() => navigation.navigate('AddHike')}
        >
          <Text style={styles.buttonText}>➕ Add</Text>
        </TouchableOpacity>

        {hikes.length > 0 && (
          <>
            <TouchableOpacity
              style={[styles.button, styles.notificationButton]}
              onPress={handleViewReminders}
            >
              <Text style={styles.buttonText}>🔔 Alerts</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.button, styles.deleteButton]}
              onPress={handleDeleteAll}
            >
              <Text style={styles.buttonText}>🗑️ Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  infoBar: {
    backgroundColor: '#e8f5e9',
    padding: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#c8e6c9',
  },
  infoText: {
    fontSize: 14,
    color: '#2e7d32',
    fontWeight: '600',
  },
  searchInput: {
    backgroundColor: '#fff',
    padding: 14,
    margin: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 16,
  },
  hikeCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  hikeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  hikeName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2e7d32',
    flex: 1,
    marginRight: 8,
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  hikeInfo: {
    fontSize: 14,
    color: '#666',
    marginTop: 6,
    lineHeight: 20,
  },
  notificationIndicator: {
    backgroundColor: '#e8f5e9',
    padding: 8,
    borderRadius: 6,
    marginTop: 12,
  },
  notificationText: {
    fontSize: 12,
    color: '#2e7d32',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
  },
  
  // Compact Button Design
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 6,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 5,
  },
  
  button: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  
  addButton: {
    backgroundColor: '#2e7d32',
  },
  notificationButton: {
    backgroundColor: '#03a9f4',
  },
  deleteButton: {
    backgroundColor: '#d32f2f',
  },
  
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
});
