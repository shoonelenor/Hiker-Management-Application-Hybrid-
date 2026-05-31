import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { getWeatherForecast, getWeatherEmoji, getMockWeather } from '../utils/weather';

export default function WeatherScreen({ route }) {
  const { hike } = route.params;
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const weatherData = await getWeatherForecast(hike.location);
      
      if (weatherData.success) {
        setWeather(weatherData);
      } else {
        // Use mock data if API fails
        const mockData = getMockWeather(hike.location);
        setWeather(mockData);
        setError('Using sample weather data (API unavailable)');
      }
    } catch (err) {
      const mockData = getMockWeather(hike.location);
      setWeather(mockData);
      setError('Using sample weather data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Weather Forecast</Text>
        <Text style={styles.subtitle}>{hike.name}</Text>
        <Text style={styles.location}>📍 {hike.location}</Text>
        <Text style={styles.date}>📅 {hike.date}</Text>

        {!weather && !loading && (
          <TouchableOpacity style={styles.fetchButton} onPress={fetchWeather}>
            <Text style={styles.fetchButtonText}>🌤️ Check Weather</Text>
          </TouchableOpacity>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2e7d32" />
            <Text style={styles.loadingText}>Fetching weather data...</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>ℹ️ {error}</Text>
          </View>
        )}

        {weather && !loading && (
          <View style={styles.weatherCard}>
            <View style={styles.currentWeather}>
              <Text style={styles.weatherEmoji}>
                {getWeatherEmoji(weather.condition)}
              </Text>
              <Text style={styles.temperature}>{weather.temperature}°C</Text>
              <Text style={styles.condition}>{weather.condition}</Text>
              <Text style={styles.feelsLike}>Feels like {weather.feelsLike}°C</Text>
            </View>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>💧 Humidity</Text>
                <Text style={styles.detailValue}>{weather.humidity}%</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>💨 Wind</Text>
                <Text style={styles.detailValue}>{weather.windSpeed} km/h</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>🌡️ Max Temp</Text>
                <Text style={styles.detailValue}>{weather.forecast.maxTemp}°C</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>🌡️ Min Temp</Text>
                <Text style={styles.detailValue}>{weather.forecast.minTemp}°C</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>🌅 Sunrise</Text>
                <Text style={styles.detailValue}>{weather.forecast.sunrise}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>🌇 Sunset</Text>
                <Text style={styles.detailValue}>{weather.forecast.sunset}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.refreshButton} onPress={fetchWeather}>
              <Text style={styles.refreshButtonText}>🔄 Refresh Weather</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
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
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    color: '#333',
    marginBottom: 12,
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  fetchButton: {
    backgroundColor: '#2e7d32',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  fetchButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorBanner: {
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  errorText: {
    color: '#856404',
    fontSize: 14,
  },
  weatherCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 16,
  },
  currentWeather: {
    alignItems: 'center',
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  weatherEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  condition: {
    fontSize: 20,
    color: '#666',
    marginTop: 8,
  },
  feelsLike: {
    fontSize: 14,
    color: '#999',
    marginTop: 4,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 20,
  },
  detailItem: {
    width: '50%',
    padding: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  refreshButton: {
    backgroundColor: '#f5f5f5',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  refreshButtonText: {
    color: '#2e7d32',
    fontSize: 16,
    fontWeight: '600',
  },
});

