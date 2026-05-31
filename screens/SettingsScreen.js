import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllScheduledNotifications, cancelAllNotifications } from '../utils/notifications';
import { deleteAllHikes } from '../database/db';

export default function SettingsScreen() {
  const handleViewNotifications = async () => {
    const notifications = await getAllScheduledNotifications();
    
    if (notifications.length === 0) {
      Alert.alert('No Notifications', 'No upcoming hike reminders scheduled.');
    } else {
      const message = `You have ${notifications.length} reminder${notifications.length > 1 ? 's' : ''} scheduled:\n\n${notifications.map((n, i) => `${i + 1}. ${n.content.title}`).join('\n')}`;
      Alert.alert('Scheduled Notifications', message);
    }
  };

  const handleClearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all hikes and cancel all notifications? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await cancelAllNotifications();
            deleteAllHikes();
            Alert.alert('Success', 'All data cleared successfully');
          }
        }
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      'About M-Hike Manager',
      'M-Hike Manager v1.0\n\nA comprehensive hiking management application.\n\nFeatures:\n• Track hikes with 10 detailed fields\n• SQLite database storage\n• Weather forecasts\n• Location mapping\n• Notification reminders\n• Search functionality',
      [{ text: 'OK' }]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView>
        <View style={styles.content}>
          <Text style={styles.title}>Settings</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notifications</Text>
            
            <TouchableOpacity style={styles.item} onPress={handleViewNotifications}>
              <Text style={styles.itemIcon}>🔔</Text>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>View Scheduled Notifications</Text>
                <Text style={styles.itemSubtitle}>See all upcoming hike reminders</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data Management</Text>
            
            <TouchableOpacity style={styles.item} onPress={handleClearAllData}>
              <Text style={styles.itemIcon}>🗑️</Text>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>Clear All Data</Text>
                <Text style={styles.itemSubtitle}>Delete all hikes and notifications</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            
            <TouchableOpacity style={styles.item} onPress={handleAbout}>
              <Text style={styles.itemIcon}>ℹ️</Text>
              <View style={styles.itemContent}>
                <Text style={styles.itemTitle}>About M-Hike Manager</Text>
                <Text style={styles.itemSubtitle}>Version and app information</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>M-Hike Manager v1.0</Text>
            <Text style={styles.footerSubtext}>Built with React Native & Expo</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  item: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  itemIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  itemContent: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#999',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#bbb',
  },
});
