import axios from 'axios';

// Free weather API (no API key needed for basic use)
const WEATHER_API_BASE = 'https://wttr.in';

// Fetch weather forecast for a location
export const getWeatherForecast = async (location) => {
  try {
    // wttr.in provides free weather data
    // Format: ?format=j1 returns JSON format
    const response = await axios.get(`${WEATHER_API_BASE}/${encodeURIComponent(location)}?format=j1`, {
      timeout: 10000, // 10 second timeout
    });

    if (response.data && response.data.weather) {
      const weather = response.data.weather[0]; // Today's weather
      const current = response.data.current_condition[0];

      return {
        success: true,
        location: location,
        temperature: current.temp_C,
        condition: current.weatherDesc[0].value,
        humidity: current.humidity,
        windSpeed: current.windspeedKmph,
        feelsLike: current.FeelsLikeC,
        forecast: {
          maxTemp: weather.maxtempC,
          minTemp: weather.mintempC,
          sunrise: weather.astronomy[0].sunrise,
          sunset: weather.astronomy[0].sunset,
        },
      };
    } else {
      return {
        success: false,
        error: 'Unable to fetch weather data',
      };
    }
  } catch (error) {
    console.error('Weather API Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to fetch weather',
    };
  }
};

// Get simple weather emoji based on condition
export const getWeatherEmoji = (condition) => {
  const lowerCondition = condition?.toLowerCase() || '';
  
  if (lowerCondition.includes('sunny') || lowerCondition.includes('clear')) return '☀️';
  if (lowerCondition.includes('cloud')) return '☁️';
  if (lowerCondition.includes('rain') || lowerCondition.includes('drizzle')) return '🌧️';
  if (lowerCondition.includes('snow')) return '❄️';
  if (lowerCondition.includes('thunder') || lowerCondition.includes('storm')) return '⛈️';
  if (lowerCondition.includes('fog') || lowerCondition.includes('mist')) return '🌫️';
  if (lowerCondition.includes('wind')) return '💨';
  
  return '🌤️'; // Default
};

// Mock weather data (fallback if API fails)
export const getMockWeather = (location) => {
  return {
    success: true,
    location: location,
    temperature: '22',
    condition: 'Partly Cloudy',
    humidity: '65',
    windSpeed: '15',
    feelsLike: '21',
    forecast: {
      maxTemp: '25',
      minTemp: '18',
      sunrise: '6:30 AM',
      sunset: '6:45 PM',
    },
    isMock: true,
  };
};
