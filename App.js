import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initDatabase } from './database/db';

// Import screens
import HomeScreen from './screens/HomeScreen';
import AddHikeScreen from './screens/AddHikeScreen';
import HikeDetailScreen from './screens/HikeDetailScreen';
import WeatherScreen from './screens/WeatherScreen';
import MapScreen from './screens/MapScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    // Initialize database when app starts
    try {
      initDatabase();
      console.log('✅ App initialized successfully');
    } catch (error) {
      console.log('❌ Initialization error:', error);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#2e7d32',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          {/* HOME SCREEN - NO BACK BUTTON */}
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{
              headerTitle: '🏔️ M-Hike Manager',
              headerLeft: null,
            }}
          />
          
          {/* ADD HIKE SCREEN - DYNAMIC BACK BUTTON */}
          <Stack.Screen
            name="AddHike"
            component={AddHikeScreen}
            options={({ route }) => ({
              headerTitle: 'Add New Hike',
              // 🆕 Hide back button if on confirmation screen
              headerLeft: route.params?.hideBackButton ? null : undefined,
            })}
          />
          
          {/* OTHER SUB-SCREENS - WITH BACK BUTTON */}
          <Stack.Screen
            name="HikeDetail"
            component={HikeDetailScreen}
            options={{
              headerTitle: 'Hike Details',
            }}
          />
          <Stack.Screen
            name="Weather"
            component={WeatherScreen}
            options={{
              headerTitle: 'Weather Forecast',
            }}
          />
          <Stack.Screen
            name="Map"
            component={MapScreen}
            options={{
              headerTitle: 'View Location',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
