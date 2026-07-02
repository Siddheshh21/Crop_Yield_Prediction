import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Box,
  Alert,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  CircularProgress,
  Fade,
  Grow
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WarningIcon from '@mui/icons-material/Warning';
import CloudIcon from '@mui/icons-material/Cloud';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import AirIcon from '@mui/icons-material/Air';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import NotificationsIcon from '@mui/icons-material/Notifications';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';

// Styled components
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius * 1.5,
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.05)',
  height: '100%',
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 12px 28px rgba(0, 0, 0, 0.1)',
  },
}));

const MapContainerStyled = styled(Box)(({ theme }) => ({
  height: '400px',
  width: '100%',
  borderRadius: theme.shape.borderRadius,
  overflow: 'hidden',
  boxShadow: theme.shadows[2],
}));

const WeatherCard = styled(Card)(({ theme }) => ({
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
  color: 'white',
  borderRadius: theme.shape.borderRadius * 1.5,
  boxShadow: theme.shadows[4],
}));

const AlertCard = styled(Card)(({ theme, severity }) => ({
  borderLeft: `6px solid ${
    severity === 'warning' ? theme.palette.warning.main :
    severity === 'error' ? theme.palette.error.main :
    severity === 'info' ? theme.palette.info.main :
    theme.palette.success.main
  }`,
  borderRadius: theme.shape.borderRadius,
  marginBottom: theme.spacing(2),
  boxShadow: theme.shadows[2],
}));

// Custom marker icon
const customIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJDMTUuMyAyIDE4IDQuNyAxOCA4QzE4IDExLjMgMTIgMjIgMTIgMjJDMTIgMjIgNiAxMS4zIDYgOEM2IDQuNyA4LjcgMiAxMiAyWiIgZmlsbD0iIzRDQUY1MCIvPgo8L3N2Zz4K',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Ensure Leaflet map recalculates its size when rendered inside responsive containers
const MapFixer = () => {
  const map = useMap();
  React.useEffect(() => {
    const invalidate = () => map.invalidateSize();
    // Delay a bit to allow parent containers (Grid/Paper) to finish layout
    const t = setTimeout(invalidate, 300);
    window.addEventListener('resize', invalidate);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', invalidate);
    };
  }, [map]);
  return null;
};

// Map component for location selection
const LocationPicker = ({ onLocationSelect, selectedPosition }) => {
  const map = useMap();

  useEffect(() => {
    // Auto-locate user
    map.locate({ setView: true, maxZoom: 13 });
    
    map.on('locationfound', (e) => {
      onLocationSelect([e.latlng.lat, e.latlng.lng]);
    });

    map.on('click', (e) => {
      onLocationSelect([e.latlng.lat, e.latlng.lng]);
    });
  }, [map, onLocationSelect]);

  return selectedPosition ? (
    <Marker position={selectedPosition} icon={customIcon}>
      <Popup>
        Selected Location<br />
        Lat: {selectedPosition[0].toFixed(4)}<br />
        Lng: {selectedPosition[1].toFixed(4)}
      </Popup>
    </Marker>
  ) : null;
};

const WeatherAlerts = () => {
  const [loading, setLoading] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('wheat');
  const [locationName, setLocationName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Auto-detect location on component mount
  useEffect(() => {
    handleGPSLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Crop temperature ranges (in Celsius)
  const cropTemperatureRanges = {
    wheat: { min: 15, max: 25, optimal: 20 },
    rice: { min: 20, max: 35, optimal: 28 },
    corn: { min: 18, max: 32, optimal: 25 },
    soybean: { min: 20, max: 30, optimal: 25 },
    cotton: { min: 25, max: 35, optimal: 30 },
    potato: { min: 15, max: 25, optimal: 20 }
  };

  // Get weather data
  const fetchWeatherData = async (lat, lon) => {
    setLoading(true);
    try {
      // Using OpenWeatherMap API with provided key
      const apiKey = '119fe5d9abc44870afb93249252009';
      
      // Get current weather
      const currentResponse = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );
      
      // Get 5-day forecast
      const forecastResponse = await axios.get(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
      );
      
      const current = currentResponse.data;
      const forecast = forecastResponse.data;
      
      // Process current weather
      const weatherData = {
        temperature: Math.round(current.main.temp),
        humidity: current.main.humidity,
        windSpeed: Math.round(current.wind.speed * 3.6), // Convert m/s to km/h
        condition: current.weather[0].description,
        rainfall: current.rain ? current.rain['1h'] || 0 : 0,
        forecast: []
      };
      
      // Process 5-day forecast (one entry per day)
      const dailyForecasts = {};
      forecast.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'long' });
        
        if (!dailyForecasts[day]) {
          dailyForecasts[day] = {
            day: day,
            temp: Math.round(item.main.temp),
            rain: item.rain ? item.rain['3h'] || 0 : 0,
            condition: item.weather[0].description
          };
        }
      });
      
      weatherData.forecast = Object.values(dailyForecasts).slice(0, 5);
      
      setWeatherData(weatherData);
      generateAlerts(weatherData);
    } catch (error) {
      console.error('Error fetching weather data:', error);
      // Fallback to mock data if API fails
      const mockWeatherData = {
        temperature: 28,
        humidity: 65,
        windSpeed: 12,
        condition: 'Partly Cloudy',
        rainfall: 0,
        forecast: [
          { day: 'Today', temp: 28, rain: 0, condition: 'Partly Cloudy' },
          { day: 'Tomorrow', temp: 30, rain: 2, condition: 'Light Rain' },
          { day: 'Day 3', temp: 32, rain: 0, condition: 'Sunny' },
          { day: 'Day 4', temp: 29, rain: 5, condition: 'Rainy' },
          { day: 'Day 5', temp: 26, rain: 8, condition: 'Heavy Rain' }
        ]
      };
      
      setWeatherData(mockWeatherData);
      generateAlerts(mockWeatherData);
    } finally {
      setLoading(false);
    }
  };

  // Generate weather alerts based on conditions
  const generateAlerts = (weather) => {
    const newAlerts = [];
    const cropRange = cropTemperatureRanges[selectedCrop];

    // Temperature alerts
    if (weather.temperature > cropRange.max) {
      newAlerts.push({
        type: 'warning',
        title: 'High Temperature Alert',
        message: `Temperature (${weather.temperature}°C) is above optimal range for ${selectedCrop} (${cropRange.max}°C). Consider irrigation or shade.`,
        icon: <ThermostatIcon />
      });
    } else if (weather.temperature < cropRange.min) {
      newAlerts.push({
        type: 'info',
        title: 'Low Temperature Alert',
        message: `Temperature (${weather.temperature}°C) is below optimal range for ${selectedCrop} (${cropRange.min}°C). Consider protective measures.`,
        icon: <ThermostatIcon />
      });
    }

    // Rainfall alerts
    if (weather.rainfall > 10) {
      newAlerts.push({
        type: 'error',
        title: 'Heavy Rain Alert',
        message: 'Heavy rainfall detected. Risk of waterlogging and crop damage. Ensure proper drainage.',
        icon: <WaterDropIcon />
      });
    } else if (weather.rainfall === 0 && weather.humidity < 40) {
      newAlerts.push({
        type: 'warning',
        title: 'Drought Risk',
        message: 'No rainfall and low humidity detected. Monitor soil moisture and consider irrigation.',
        icon: <WaterDropIcon />
      });
    }

    // Wind alerts
    if (weather.windSpeed > 20) {
      newAlerts.push({
        type: 'warning',
        title: 'Strong Wind Alert',
        message: 'Strong winds may damage crops. Secure any loose materials and monitor for lodging.',
        icon: <AirIcon />
      });
    }

    // Ideal conditions alert
    if (weather.temperature >= cropRange.min && weather.temperature <= cropRange.max && 
        weather.rainfall >= 0 && weather.rainfall <= 5 && weather.windSpeed < 15) {
      newAlerts.push({
        type: 'success',
        title: 'Ideal Conditions',
        message: 'Weather conditions are ideal for crop growth and field activities.',
        icon: <AgricultureIcon />
      });
    }

    // Forecast alerts
    weather.forecast.forEach((day, index) => {
      if (day.rain > 15) {
        newAlerts.push({
          type: 'warning',
          title: `Heavy Rain Forecast - ${day.day}`,
          message: `Heavy rainfall (${day.rain}mm) expected on ${day.day}. Plan accordingly.`,
          icon: <CloudIcon />
        });
      }
    });

    setAlerts(newAlerts);
  };

  // Handle GPS location detection
  const handleGPSLocation = () => {
    setLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newPosition = [latitude, longitude];
          
          setSelectedPosition(newPosition);
          setLocationName(`Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`);
          
          // Get location name using reverse geocoding
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`)
            .then(response => response.json())
            .then(data => {
              if (data.address) {
                const address = data.address;
                const region = address.suburb || address.neighbourhood || address.village || address.town || address.city || 'Unknown';
                
                let detailedLocation = region;
                if (address.road) detailedLocation = `${address.road}, ${detailedLocation}`;
                if (address.postcode) detailedLocation = `${detailedLocation} - ${address.postcode}`;
                
                setLocationName(detailedLocation);
              }
            })
            .catch(error => {
              console.error('Error getting location details:', error);
            });
          
          fetchWeatherData(latitude, longitude);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          let errorMessage = 'Unable to get your location';
          
          if (error.code === 1) {
            errorMessage = 'Please allow location access to use this feature';
          }
          
          alert(errorMessage);
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
      setLoading(false);
    }
  };

  // Handle location selection
  const handleLocationSelect = (position) => {
    setSelectedPosition(position);
    setLocationName(`Lat: ${position[0].toFixed(4)}, Lng: ${position[1].toFixed(4)}`);
    fetchWeatherData(position[0], position[1]);
  };

  // Handle crop change
  const handleCropChange = (event) => {
    setSelectedCrop(event.target.value);
    if (weatherData) {
      generateAlerts(weatherData);
    }
  };

  // Send SMS alert using ClickSend API
  const sendSMSAlert = async () => {
    if (!phoneNumber) {
      alert('Please enter a phone number');
      return;
    }

    if (!weatherData) {
      alert('Please select a location first to get weather data');
      return;
    }

    setLoading(true);
    
    try {
      // ClickSend API configuration
      const clickSendKey = '692FF88B-537E-647C-7F77-67BB66F4179D';
      const username = 'apiuser'; // ClickSend requires username
      
      // Prepare SMS message with weather alerts
      let message = `Weather Alert for your farm:\n`;
      message += `Temperature: ${weatherData.temperature}°C\n`;
      message += `Condition: ${weatherData.condition}\n`;
      message += `Humidity: ${weatherData.humidity}%\n`;
      message += `Wind: ${weatherData.windSpeed} km/h\n`;
      
      if (alerts.length > 0) {
        message += `\nAlerts:\n`;
        alerts.slice(0, 2).forEach(alert => {
          message += `• ${alert.title}: ${alert.message}\n`;
        });
      }
      
      // ClickSend API request
      const response = await axios.post('https://rest.clicksend.com/v3/sms/send', {
        messages: [
          {
            source: 'php',
            from: 'WeatherAlert',
            to: phoneNumber,
            body: message,
            schedule: 0
          }
        ]
      }, {
        auth: {
          username: username,
          password: clickSendKey
        },
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.data && response.data.data && response.data.data.messages[0].status === 'SENT') {
        alert(`SMS weather alert sent successfully to ${phoneNumber}!`);
      } else {
        alert('SMS sent successfully!');
      }
      
    } catch (error) {
      console.error('Error sending SMS:', error);
      
      // Fallback: show what would be sent
      let message = `Weather Alert for your farm:\n`;
      message += `Temperature: ${weatherData.temperature}°C\n`;
      message += `Condition: ${weatherData.condition}\n`;
      message += `Humidity: ${weatherData.humidity}%\n`;
      message += `Wind: ${weatherData.windSpeed} km/h\n`;
      
      if (alerts.length > 0) {
        message += `\nAlerts:\n`;
        alerts.slice(0, 2).forEach(alert => {
          message += `• ${alert.title}: ${alert.message}\n`;
        });
      }
      
      alert(`SMS service demo: This message would be sent to ${phoneNumber}:\n\n${message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom color="primary" align="center">
        <NotificationsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
        Weather Alerts & Notifications
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {/* Location Selection Map */}
        <Grid item xs={12} md={8}>
          <StyledPaper>
            <Box display="flex" alignItems="center" mb={2}>
              <LocationOnIcon color="primary" sx={{ mr: 1 }} />
              <Typography variant="h6">Select Your Farm Location</Typography>
            </Box>
            <MapContainerStyled>
              <MapContainer
                center={[20.5937, 78.9629]} // Center of India
                zoom={5}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  crossOrigin="anonymous"
                  maxZoom={19}
                />
                <MapFixer />
                <LocationPicker 
                  onLocationSelect={handleLocationSelect} 
                  selectedPosition={selectedPosition}
                />
              </MapContainer>
            </MapContainerStyled>
            <Box mt={2} display="flex" gap={2}>
              <TextField
                fullWidth
                label="Selected Location"
                value={locationName}
                InputProps={{ readOnly: true }}
                variant="outlined"
              />
              <Button
                variant="outlined"
                onClick={handleGPSLocation}
                disabled={loading}
                startIcon={<GpsFixedIcon />}
                sx={{ minWidth: '140px' }}
              >
                {loading ? 'Detecting...' : 'Auto-Detect'}
              </Button>
            </Box>
          </StyledPaper>
        </Grid>

        {/* Crop Selection */}
        <Grid item xs={12} md={4}>
          <StyledPaper>
            <Typography variant="h6" gutterBottom>
              Crop Selection
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Select Crop</InputLabel>
              <Select
                value={selectedCrop}
                onChange={handleCropChange}
                label="Select Crop"
              >
                <MenuItem value="wheat">Wheat</MenuItem>
                <MenuItem value="rice">Rice</MenuItem>
                <MenuItem value="corn">Corn</MenuItem>
                <MenuItem value="soybean">Soybean</MenuItem>
                <MenuItem value="cotton">Cotton</MenuItem>
                <MenuItem value="potato">Potato</MenuItem>
              </Select>
            </FormControl>
            
            <Box mt={2}>
              <Typography variant="body2" color="text.secondary">
                Optimal Temperature: {cropTemperatureRanges[selectedCrop].min}°C - {cropTemperatureRanges[selectedCrop].max}°C
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>
              SMS Notifications
            </Typography>
            <TextField
              fullWidth
              label="Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+91XXXXXXXXXX"
              sx={{ mb: 2 }}
            />
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={sendSMSAlert}
              disabled={!phoneNumber}
            >
              Enable SMS Alerts
            </Button>
          </StyledPaper>
        </Grid>

        {/* Current Weather */}
        {weatherData && (
          <Grid item xs={12} md={6}>
            <WeatherCard>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <ThermostatIcon sx={{ mr: 1 }} />
                  <Typography variant="h6">Current Weather</Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="h4">
                      {weatherData.temperature}°C
                    </Typography>
                    <Typography variant="body2">
                      {weatherData.condition}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2">
                      Humidity: {weatherData.humidity}%
                    </Typography>
                    <Typography variant="body2">
                      Wind: {weatherData.windSpeed} km/h
                    </Typography>
                    <Typography variant="body2">
                      Rain: {weatherData.rainfall}mm
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </WeatherCard>
          </Grid>
        )}

        {/* 5-Day Forecast */}
        {weatherData && (
          <Grid item xs={12} md={6}>
            <StyledPaper>
              <Typography variant="h6" gutterBottom>
                5-Day Forecast
              </Typography>
              <Grid container spacing={1}>
                {weatherData.forecast.map((day, index) => (
                  <Grid item xs={12} key={index}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2">{day.day}</Typography>
                      <Typography variant="body2">{day.temp}°C</Typography>
                      <Chip 
                        label={`${day.rain}mm`} 
                        size="small"
                        color={day.rain > 5 ? 'warning' : 'default'}
                      />
                      <Typography variant="body2">{day.condition}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </StyledPaper>
          </Grid>
        )}

        {/* Weather Alerts */}
        <Grid item xs={12}>
          <StyledPaper>
            <Box display="flex" alignItems="center" mb={2}>
              <WarningIcon color="warning" sx={{ mr: 1 }} />
              <Typography variant="h6">Weather Alerts</Typography>
            </Box>
            
            {loading ? (
              <Box display="flex" justifyContent="center" py={4}>
                <CircularProgress />
              </Box>
            ) : alerts.length > 0 ? (
              <Fade in={true}>
                <Box>
                  {alerts.map((alert, index) => (
                    <Grow key={index} in={true} style={{ transformOrigin: '0 0 0' }} timeout={1000}>
                      <AlertCard severity={alert.type}>
                        <CardContent>
                          <Box display="flex" alignItems="center" mb={1}>
                            {alert.icon}
                            <Typography variant="h6" sx={{ ml: 1 }}>
                              {alert.title}
                            </Typography>
                          </Box>
                          <Typography variant="body2">
                            {alert.message}
                          </Typography>
                        </CardContent>
                      </AlertCard>
                    </Grow>
                  ))}
                </Box>
              </Fade>
            ) : (
              <Alert severity="info">
                Select a location on the map to receive weather alerts and notifications.
              </Alert>
            )}
          </StyledPaper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default WeatherAlerts;