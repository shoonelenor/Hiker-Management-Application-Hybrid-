import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Suppress Expo Go notification warnings
const originalWarn = console.warn;
const originalError = console.error;

console.warn = (...args) => {
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('expo-notifications') ||
     args[0].includes('remote notifications') ||
     args[0].includes('Push notifications'))
  ) {
    return;
  }
  originalWarn(...args);
};

console.error = (...args) => {
  if (
    typeof args[0] === 'string' &&
    (args[0].includes('expo-notifications') ||
     args[0].includes('remote notifications'))
  ) {
    return;
  }
  originalError(...args);
};

// Configure how notifications appear
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// Request permission to send notifications
export const requestNotificationPermission = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Notification permission denied');
      return false;
    }
    
    // For Android, set notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('hike-reminders', {
        name: 'Hike Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#2e7d32',
        sound: 'default',
      });
    }
    
    return true;
  } catch (error) {
    console.log('Notification permission error:', error);
    return false;
  }
};

// Parse date and calculate time difference
const parseHikeDate = (dateString) => {
  try {
    // Support multiple date formats
    let hikeDate;
    
    if (dateString.includes('-')) {
      // Format: YYYY-MM-DD
      const [year, month, day] = dateString.split('-').map(Number);
      hikeDate = new Date(year, month - 1, day, 8, 0, 0); // 8 AM on hike day
    } else if (dateString.includes('/')) {
      // Format: DD/MM/YYYY
      const [day, month, year] = dateString.split('/').map(Number);
      hikeDate = new Date(year, month - 1, day, 8, 0, 0);
    } else {
      return null;
    }
    
    return hikeDate;
  } catch (error) {
    console.log('Date parsing error:', error);
    return null;
  }
};

// Calculate seconds until hike
const calculateTimeUntilHike = (hikeDate) => {
  const now = new Date();
  const diffInSeconds = Math.floor((hikeDate - now) / 1000);
  return diffInSeconds;
};

// Schedule multiple notifications for a hike
export const scheduleHikeNotification = async (hike) => {
  try {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) {
      console.log('No notification permission');
      return null;
    }

    const hikeDate = parseHikeDate(hike.date);
    
    if (!hikeDate || isNaN(hikeDate.getTime())) {
      console.log('Invalid hike date:', hike.date);
      return null;
    }

    const now = new Date();
    const secondsUntilHike = calculateTimeUntilHike(hikeDate);
    
    // Don't schedule if hike is in the past
    if (secondsUntilHike < 0) {
      console.log('Hike date is in the past');
      return null;
    }

    const notificationIds = [];

    console.log('⏰ Scheduling TEST notifications for:', hike.name);
    console.log('📅 Hike date:', hikeDate.toLocaleString());
    console.log('⏳ Time until hike:', Math.floor(secondsUntilHike / 3600), 'hours');

    // ⚡ QUICK TEST NOTIFICATIONS (FOR DEMONSTRATION)
    // These fire quickly so you can see them work!

    // NOTIFICATION 1: "1-Day Before" reminder (fires in 30 seconds)
    try {
      const id1 = await Notifications.scheduleNotificationAsync({
        content: {
          title: `🥾 Hike Tomorrow: ${hike.name}`,
          body: `Don't forget! Your hike at ${hike.location} is tomorrow. Weather: ${hike.weatherCondition}. Remember to bring: ${hike.equipment}`,
          data: { hikeId: hike.id, type: 'reminder_1day' },
          sound: true,
          priority: 'high',
          channelId: 'hike-reminders',
        },
        trigger: {
          seconds: 30, // 🔥 30 seconds (instead of 1 day)
          channelId: 'hike-reminders',
        },
      });
      notificationIds.push(id1);
      console.log(`✅ Scheduled "1-day before" reminder: ${id1} (in 30 seconds)`);
    } catch (err) {
      console.log('❌ Error scheduling 1-day notification:', err);
    }

    // NOTIFICATION 2: "1-Hour Before" reminder (fires in 60 seconds)
    try {
      const id2 = await Notifications.scheduleNotificationAsync({
        content: {
          title: `⏰ Hike Starting Soon: ${hike.name}`,
          body: `Your ${hike.length}km hike starts in 1 hour! Location: ${hike.location}. Duration: ${hike.estimatedDuration}. Have a great hike!`,
          data: { hikeId: hike.id, type: 'reminder_1hour' },
          sound: true,
          priority: 'max',
          channelId: 'hike-reminders',
        },
        trigger: {
          seconds: 60, // 🔥 60 seconds (instead of 1 hour)
          channelId: 'hike-reminders',
        },
      });
      notificationIds.push(id2);
      console.log(`✅ Scheduled "1-hour before" reminder: ${id2} (in 60 seconds)`);
    } catch (err) {
      console.log('❌ Error scheduling 1-hour notification:', err);
    }

    // NOTIFICATION 3: Confirmation (fires in 10 seconds)
    try {
      const testId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `✅ Reminder Set: ${hike.name}`,
          body: `You will be notified about your hike at ${hike.location} on ${hike.date}. Have a great hike!`,
          data: { hikeId: hike.id, type: 'confirmation' },
          sound: true,
          channelId: 'hike-reminders',
        },
        trigger: {
          seconds: 10, // 🔥 10 seconds
          channelId: 'hike-reminders',
        },
      });
      notificationIds.push(testId);
      console.log(`✅ Scheduled confirmation notification: ${testId} (in 10 seconds)`);
    } catch (err) {
      console.log('❌ Error scheduling test notification:', err);
    }

    console.log(`🎯 Total notifications scheduled: ${notificationIds.length}`);

    // Return all notification IDs as JSON string
    return notificationIds.length > 0 ? JSON.stringify(notificationIds) : null;
  } catch (error) {
    console.log('❌ Error scheduling notifications:', error);
    return null;
  }
};

// Cancel specific notifications by IDs
export const cancelNotification = async (notificationIdsString) => {
  try {
    if (!notificationIdsString) return;
    
    const ids = JSON.parse(notificationIdsString);
    console.log(`🗑️ Canceling ${ids.length} notifications`);
    
    for (const id of ids) {
      await Notifications.cancelScheduledNotificationAsync(id);
      console.log(`✅ Cancelled notification: ${id}`);
    }
  } catch (error) {
    console.log('❌ Error canceling notifications:', error);
  }
};

// Cancel all notifications
export const cancelAllNotifications = async () => {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('✅ All notifications cancelled');
  } catch (error) {
    console.log('❌ Error canceling all notifications:', error);
  }
};

// Get all scheduled notifications (for debugging and checking)
export const getAllScheduledNotifications = async () => {
  try {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    console.log(`📋 Total scheduled notifications: ${notifications.length}`);
    
    if (notifications.length > 0) {
      console.log('📝 Notification details:');
      notifications.forEach((notif, index) => {
        console.log(`  ${index + 1}. ${notif.content.title}`);
        if (notif.trigger && notif.trigger.seconds) {
          const seconds = notif.trigger.seconds;
          const minutes = Math.floor(seconds / 60);
          console.log(`     ⏰ In: ${minutes}m ${seconds % 60}s`);
        }
      });
    } else {
      console.log('📭 No notifications scheduled');
    }
    
    return notifications;
  } catch (error) {
    console.log('❌ Error getting notifications:', error);
    return [];
  }
};

// NEW FUNCTION: Check if there are any upcoming hike reminders
export const hasUpcomingReminders = async () => {
  try {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    
    // Filter for hike-related notifications (not test/confirmation ones)
    const hikeReminders = notifications.filter(notif => {
      const data = notif.content?.data;
      return data && (data.type === 'reminder_1day' || data.type === 'reminder_1hour');
    });
    
    console.log(`🔔 Upcoming hike reminders: ${hikeReminders.length}`);
    return hikeReminders.length > 0;
  } catch (error) {
    console.log('❌ Error checking reminders:', error);
    return false;
  }
};

// Format time remaining until notification
export const getTimeUntilNotification = (dateString) => {
  const hikeDate = parseHikeDate(dateString);
  if (!hikeDate) return 'Invalid date';
  
  const secondsUntil = calculateTimeUntilHike(hikeDate);
  
  if (secondsUntil < 0) return 'Date passed';
  
  const days = Math.floor(secondsUntil / 86400);
  const hours = Math.floor((secondsUntil % 86400) / 3600);
  const minutes = Math.floor((secondsUntil % 3600) / 60);
  
  if (days > 0) return `${days} day${days !== 1 ? 's' : ''}, ${hours} hour${hours !== 1 ? 's' : ''}`;
  if (hours > 0) return `${hours} hour${hours !== 1 ? 's' : ''}, ${minutes} minute${minutes !== 1 ? 's' : ''}`;
  return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
};
