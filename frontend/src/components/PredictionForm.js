import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Box, Button, Typography, TextField, Grid, Paper, Divider,
  Stepper, Step, StepLabel, CircularProgress, Alert,
  Slider, FormControl, InputLabel, Select, MenuItem, CardContent, Card,
  useTheme, ToggleButton, ToggleButtonGroup,
  Radio, RadioGroup, FormControlLabel, FormLabel, Switch,
  LinearProgress, FormGroup, IconButton, Menu, Chip, Fade, Grow
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import WheatIcon from '@mui/icons-material/Grass';
import RiceIcon from '@mui/icons-material/Grass';
import CottonIcon from '@mui/icons-material/Spa';
import MaizeIcon from '@mui/icons-material/Grass';
import RefreshIcon from '@mui/icons-material/Refresh';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import ScienceIcon from '@mui/icons-material/Science';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import BarChartIcon from '@mui/icons-material/BarChart';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import TranslateIcon from '@mui/icons-material/Translate';
import SendIcon from '@mui/icons-material/Send';
import 'leaflet/dist/leaflet.css';

// Styled components
const FormContainer = styled(Box)(({ theme }) => ({
  maxWidth: 1000,
  margin: '0 auto',
  padding: theme.spacing(3),
}));

const FormPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: theme.shape.borderRadius * 2,
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.05)',
  overflow: 'hidden',
}));

const StepContent = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4, 1, 4),
  minHeight: '400px',
}));

const CropCard = styled(Card)(({ theme, selected }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(3),
  cursor: 'pointer',
  transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
  border: selected ? `2px solid ${theme.palette.primary.main}` : 'none',
  backgroundColor: selected ? theme.palette.primary.light + '20' : theme.palette.background.paper,
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 20px rgba(0, 0, 0, 0.1)',
  },
}));

const ResultCard = styled(Card)(({ theme }) => ({
  marginTop: theme.spacing(3),
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius * 1.5,
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.08)',
  background: `linear-gradient(135deg, ${theme.palette.primary.light}20, ${theme.palette.background.paper})`,
}));

const FeatureImportanceBar = styled(LinearProgress)(({ theme, color }) => ({
  height: 8,
  borderRadius: 4,
  backgroundColor: theme.palette.grey[200],
  '& .MuiLinearProgress-bar': {
    backgroundColor: color ? theme.palette[color] : theme.palette.primary.main,
  },
}));

const StepIcon = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '80px',
  height: '80px',
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main + '20',
  marginBottom: theme.spacing(2),
  '& svg': {
    fontSize: '40px',
    color: theme.palette.primary.main,
  },
}));

const AnimatedPlant = styled(Box)(({ theme, stage }) => ({
  width: '100%',
  height: '120px',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  position: 'relative',
  '& .stem': {
    width: '6px',
    height: stage * 30,
    backgroundColor: '#4CAF50',
    transition: 'height 1s ease-in-out',
  },
  '& .leaf': {
    position: 'absolute',
    width: '20px',
    height: '10px',
    backgroundColor: '#81C784',
    borderRadius: '50%',
    transition: 'all 1s ease-in-out',
  },
  '& .leaf-1': {
    transform: 'rotate(-45deg)',
    bottom: stage > 1 ? 40 : 0,
    left: 'calc(50% - 15px)',
    opacity: stage > 1 ? 1 : 0,
  },
  '& .leaf-2': {
    transform: 'rotate(45deg)',
    bottom: stage > 1 ? 40 : 0,
    right: 'calc(50% - 15px)',
    opacity: stage > 1 ? 1 : 0,
  },
  '& .leaf-3': {
    transform: 'rotate(-45deg)',
    bottom: stage > 2 ? 70 : 0,
    left: 'calc(50% - 15px)',
    opacity: stage > 2 ? 1 : 0,
  },
  '& .leaf-4': {
    transform: 'rotate(45deg)',
    bottom: stage > 2 ? 70 : 0,
    right: 'calc(50% - 15px)',
    opacity: stage > 2 ? 1 : 0,
  },
  '& .flower': {
    position: 'absolute',
    bottom: stage > 3 ? 100 : 0,
    left: 'calc(50% - 15px)',
    width: '30px',
    height: '30px',
    backgroundColor: '#FFC107',
    borderRadius: '50%',
    opacity: stage > 3 ? 1 : 0,
    transition: 'all 1s ease-in-out',
  },
}));

const LanguageButton = styled(Button)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(2),
  right: theme.spacing(2),
  zIndex: 100,
}));

// Steps for the form
  
  const PredictionForm = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const navigate = useNavigate();
  
  const steps = [t('Pick Your Crop'), t('Location & Climate'), t('Soil & Farming Practices'), t('Review & Submit')];
  // State for form steps
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [animationStage, setAnimationStage] = useState(0);
  const [language, setLanguage] = useState('english');
  const [languageMenuAnchor, setLanguageMenuAnchor] = useState(null);
  
  // Form data state
  const [formData, setFormData] = useState({
    location: '',
    district: '',
    state: 'Punjab',
    useGPS: false,
    crop: '',
    season: 'Kharif',
    farmSize: 5,
    farmSizeUnit: 'acres',
    locationDetected: false,
    // Soil parameters
    soilType: 'loam',
    soil_ph: 6.5,
    nitrogen: 80,
    phosphorus: 40,
    potassium: 40,
    organic_carbon: 0.5,
    // Climate parameters
    rainfall: 800,
    temperature: 25,
    humidity: 60,
    // Farming practices
    irrigation: 50,
    pesticide_use: false,
    fertilizer_use: true,
    // Satellite data
    ndvi: 0.5,
    cloud_cover: 20
  });

  // Crop options with icons
  const cropOptions = [
    { value: 'wheat', label: t('Wheat'), icon: <WheatIcon /> },
    { value: 'rice', label: t('Rice'), icon: <RiceIcon /> },
    { value: 'cotton', label: t('Cotton'), icon: <CottonIcon /> },
    { value: 'maize', label: t('Maize'), icon: <MaizeIcon /> }
  ];

  // Language options
  const languages = [
    { value: 'english', label: 'English' },
    { value: 'hindi', label: 'हिंदी' },
    { value: 'marathi', label: 'मराठी' },
    { value: 'tamil', label: 'தமிழ்' }
  ];

  // Handle language menu
  const handleLanguageMenuOpen = (event) => {
    setLanguageMenuAnchor(event.currentTarget);
  };

  const handleLanguageMenuClose = () => {
    setLanguageMenuAnchor(null);
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    handleLanguageMenuClose();
  };

  // Handle form field changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Handle crop selection
  const handleCropSelect = (crop) => {
    setFormData({
      ...formData,
      crop: crop
    });
  };

  // Handle GPS location
  const handleGPSLocation = () => {
    setLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          // Create a hidden map element to display location
          const mapDiv = document.createElement('div');
          mapDiv.id = 'temp-map';
          mapDiv.style.display = 'none';
          document.body.appendChild(mapDiv);
          
          // Load Leaflet scripts dynamically
          const leafletCSS = document.createElement('link');
          leafletCSS.rel = 'stylesheet';
          leafletCSS.href = 'https://unpkg.com/leaflet@1.9.3/dist/leaflet.css';
          leafletCSS.integrity = 'sha256-kLaT2GOSpHechhsozzB+flnD+zUyjE2LlfWPgU04xyI=';
          leafletCSS.crossOrigin = '';
          document.head.appendChild(leafletCSS);
          
          const leafletScript = document.createElement('script');
          leafletScript.src = 'https://unpkg.com/leaflet@1.9.3/dist/leaflet.js';
          leafletScript.integrity = 'sha256-WBkoXOwTeyKclOHuWtc+i2uENFpDZ9YPdf5Hf+D7ewM=';
          leafletScript.crossOrigin = '';
          
          leafletScript.onload = () => {
            // Initialize map
            const L = window.L;
            const map = L.map('temp-map').setView([latitude, longitude], 13);
            
            L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
              maxZoom: 19,
              attribution: '© OpenStreetMap'
            }).addTo(map);
            
            // Add a marker with detailed popup - will update after geocoding
              const marker = L.marker([latitude, longitude]).addTo(map);
              marker.bindPopup(`<b>Detecting location...</b><br>Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`).openPopup();
              
              // Reverse geocoding to get location name with more detailed parameters
             fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`)
               .then(response => response.json())
               .then(data => {
                 console.log("Location data:", data); // For debugging
                 const address = data.address;
                 
                 // Get more precise location information
                 const region = address.suburb || address.neighbourhood || address.village || address.town || address.city || 'Unknown';
                 
                 // Try multiple fields for district to ensure we get a value
                 let district = address.county || address.state_district || '';
                 if (!district && address.city_district) {
                   district = address.city_district;
                 } else if (!district && address.city) {
                   // If we have a city but no district, use city + "District"
                   district = `${address.city} District`;
                 } else if (!district && region !== 'Unknown') {
                   // Last resort - use region name
                   district = `${region} Area`;
                 }
                 
                 const state = address.state || 'Unknown';
                 
                 // Get additional precise location details
                 const road = address.road || '';
                 const postalCode = address.postcode || '';
                 const subDistrict = address.suburb || address.neighbourhood || '';
                 
                 // Construct a detailed location string
                 let detailedLocation = region;
                 if (road) detailedLocation = `${road}, ${detailedLocation}`;
                 if (subDistrict && subDistrict !== region) detailedLocation = `${detailedLocation}, ${subDistrict}`;
                 if (postalCode) detailedLocation = `${detailedLocation} - ${postalCode}`;
                 
                 setFormData({
                   ...formData,
                   location: detailedLocation,
                   region: region,
                   district: district,
                   state: state,
                   latitude: latitude,
                   longitude: longitude,
                   postalCode: postalCode,
                   road: road,
                   locationDetailed: true,
                   locationDetected: true,
                   useGPS: true
                 });
                
                // Clean up
                document.body.removeChild(mapDiv);
                setLoading(false);
                
                // Initialize visible map
                setTimeout(() => {
                  const visibleMapElement = document.getElementById('location-map');
                  if (visibleMapElement) {
                    const visibleMap = L.map('location-map').setView([latitude, longitude], 13);
                    
                    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
                      maxZoom: 19,
                      attribution: '© OpenStreetMap'
                    }).addTo(visibleMap);
                    
                    // Add marker with popup with detailed information
                    L.marker([latitude, longitude])
                      .addTo(visibleMap)
                      .bindPopup(
                        `<b>${detailedLocation}</b><br>
                         <strong>District:</strong> ${district}<br>
                         <strong>State:</strong> ${state}<br>
                         <strong>Coordinates:</strong> ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                      )
                      .openPopup();
                  }
                }, 500);
              })
              .catch(error => {
                console.error('Error getting location details:', error);
                setFormData({
                  ...formData,
                  location: `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`,
                  district: 'Unknown',
                  state: 'Unknown',
                  latitude: latitude,
                  longitude: longitude,
                  locationDetected: true,
                  useGPS: true
                });
                
                // Clean up
                document.body.removeChild(mapDiv);
                setLoading(false);
              });
          };
          
          document.body.appendChild(leafletScript);
        },
        (error) => {
          console.error('Error getting location:', error);
          let errorMessage = 'Unable to get your location';
          
          if (error.code === 1) {
            errorMessage = 'Please allow location access to use this feature';
          }
          
          setError(errorMessage);
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
    }
  };

  // Handle slider changes
  const handleSliderChange = (name) => (e, value) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Handle farm size unit change
  const handleUnitChange = (e, newUnit) => {
    if (newUnit !== null) {
      setFormData({
        ...formData,
        farmSizeUnit: newUnit
      });
    }
  };

  // Increment/decrement farm size
  const adjustFarmSize = (amount) => {
    const newSize = Math.max(0.5, formData.farmSize + amount);
    setFormData({
      ...formData,
      farmSize: newSize
    });
  };

  // Navigation between steps
  const handleNext = () => {
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  // Handle form submission
  const handleSubmit = () => {
    setLoading(true);
    setError(null);
    
    // Prepare data for API call using all form fields
    const apiData = {
      crop_type: formData.crop || 'wheat',
      state: formData.state,
      season: formData.season,
      nitrogen: formData.nitrogen,
      phosphorus: formData.phosphorus,
      potassium: formData.potassium,
      soil_ph: formData.soil_ph,
      organic_carbon: formData.organic_carbon,
      rainfall: formData.rainfall,
      temperature: formData.temperature,
      humidity: formData.humidity,
      irrigation: formData.irrigation,
      pesticide_use: formData.pesticide_use ? 1 : 0,
      fertilizer_use: formData.fertilizer_use ? 1 : 0,
      ndvi: formData.ndvi,
      cloud_cover: formData.cloud_cover,
      soil_type: formData.soilType
    };
    
    // Make actual API call to backend
    fetch('http://localhost:5000/api/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(apiData),
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        // Process the prediction data directly from the backend response
        const predictionData = {
          yield: data.prediction.yield,
          confidence: data.prediction.confidence_score,
          plantingTime: formData.season === 'Kharif' ? 'June - July' : 'October - November',
          fertilizer: 'Urea 50kg, DAP 25kg',
          featureImportance: data.prediction.feature_importance,
          recommendations: data.recommendations
        };
        
        setPrediction(predictionData);
        // Start plant growth animation
        setAnimationStage(0);
        const animateGrowth = () => {
          for (let i = 1; i <= 4; i++) {
            setTimeout(() => setAnimationStage(i), i * 500);
          }
        };
        animateGrowth();
        setLoading(false);
      })
      .catch(err => {
        setError("An error occurred while making the prediction. Please try again.");
        console.error(err);
        setLoading(false);
      });
  };

  // Reset the form
  const handleReset = () => {
    setActiveStep(0);
    setPrediction(null);
    setError(null);
    setAnimationStage(0);
  };

  // Get current step content
  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <StepContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
              <StepIcon>
                <WheatIcon />
              </StepIcon>
              <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 3 }}>
                {t('Pick Your Crop')}
              </Typography>
            </Box>
            
            <Grow in={true} timeout={800}>
              <Grid container spacing={3} justifyContent="center">
                {cropOptions.map((option) => (
                  <Grid item xs={12} sm={6} md={3} key={option.value}>
                    <CropCard
                      selected={formData.crop === option.value}
                      onClick={() => handleCropSelect(option.value)}
                    >
                      <Box sx={{ fontSize: '3rem', mb: 1, color: formData.crop === option.value ? theme.palette.primary.main : 'inherit' }}>
                        {option.icon}
                      </Box>
                      <Typography variant="h6" color={formData.crop === option.value ? 'primary' : 'inherit'}>
                        {option.label}
                      </Typography>
                    </CropCard>
                  </Grid>
                ))}
              </Grid>
            </Grow>
          </StepContent>
        );
      case 1:
        return (
          <StepContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
              <StepIcon>
                <LocationOnIcon />
              </StepIcon>
              <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 'bold', mb: 3 }}>
                {t('Select Your Location')}
              </Typography>
            </Box>
            
            <Grow in={true} timeout={800}>
              <Grid container spacing={3} justifyContent="center">
                <Grid item xs={12} sm={8}>
                  {!formData.locationDetected ? (
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center',
                      p: 4,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: 2,
                      backgroundColor: theme.palette.background.paper,
                      mb: 3
                    }}>
                      <Typography variant="h6" gutterBottom align="center" sx={{ mb: 2 }}>
                        {t('We\'ll automatically detect your location')}
                      </Typography>
                      
                      <Button 
                        variant="contained" 
                        color="primary" 
                        startIcon={<GpsFixedIcon />}
                        onClick={handleGPSLocation}
                        disabled={loading}
                        size="large"
                        sx={{ 
                          py: 2, 
                          px: 4, 
                          borderRadius: 2,
                          fontSize: '1.2rem',
                          mb: 2
                        }}
                      >
                        {loading ? t('Detecting Location...') : t('Auto-Detect My Location')}
                      </Button>
                      
                      {loading && (
                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
                          <CircularProgress size={24} sx={{ mr: 1 }} />
                          <Typography variant="body1">{t('Finding your location...')}</Typography>
                        </Box>
                      )}
                    </Box>
                  ) : (
                    <>
                      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                          <LocationOnIcon color="primary" sx={{ mr: 1, fontSize: '1.8rem' }} />
                          <Typography variant="h6">{t('Your Location')}</Typography>
                        </Box>
                        
                        {/* Map container */}
                        <Box 
                          id="location-map" 
                          sx={{ 
                            height: '250px', 
                            width: '100%', 
                            borderRadius: 1, 
                            mb: 2,
                            border: `1px solid ${theme.palette.divider}`,
                            overflow: 'hidden'
                          }}
                        />
                        
                        <Grid container spacing={2}>
                          <Grid item xs={12}>
                            <Typography variant="body1">
                              <strong>State:</strong> {formData.state || 'Maharashtra'}
                            </Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Typography variant="body1">
                              <strong>District:</strong> {formData.district || 'Pune'}
                            </Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Typography variant="body1">
                              <strong>Region:</strong> {formData.region || formData.location || 'Hinjewadi'}
                            </Typography>
                          </Grid>
                          {formData.locationDetailed && (
                            <>
                              <Grid item xs={12}>
                                <Typography variant="body1">
                                  <strong>Detailed Location:</strong> {formData.location}
                                </Typography>
                              </Grid>
                              {formData.postalCode && (
                                <Grid item xs={12}>
                                  <Typography variant="body1">
                                    <strong>Postal Code:</strong> {formData.postalCode}
                                  </Typography>
                                </Grid>
                              )}
                            </>
                          )}
                          <Grid item xs={12} sx={{ mt: 1 }}>
                            <Button 
                              startIcon={<RefreshIcon />} 
                              onClick={() => {
                                setFormData({
                                  ...formData,
                                  locationDetected: false
                                });
                              }}
                              size="small"
                            >
                              Change Location
                            </Button>
                          </Grid>
                        </Grid>
                      </Paper>
                      
                      <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                          <WaterDropIcon sx={{ mr: 1, verticalAlign: 'middle' }} />       
                          {t('Climate Parameters')}
                        </Typography>
                    
                        <Typography gutterBottom>{t('Rainfall (mm)')}: {formData.rainfall}</Typography>
                        <Slider
                          name="rainfall"
                          value={formData.rainfall}
                          onChange={handleSliderChange('rainfall')}
                          min={0}
                          max={2000}
                          marks={[
                            { value: 0, label: '0' },
                            { value: 1000, label: '1000' },
                            { value: 2000, label: '2000' }
                          ]}
                          sx={{ mb: 3 }}
                        />
                        
                        <Typography gutterBottom>{t('Temperature (°C)')}: {formData.temperature}</Typography>
                        <Slider
                          name="temperature"
                          value={formData.temperature}
                          onChange={handleSliderChange('temperature')}
                          min={10}
                          max={40}
                          marks={[
                            { value: 10, label: '10' },
                            { value: 25, label: '25' },
                            { value: 40, label: '40' }
                          ]}
                          sx={{ mb: 3 }}
                        />
                        
                        <Typography gutterBottom>{t('Humidity (%)')}: {formData.humidity}</Typography>
                        <Slider
                          name="humidity"
                          value={formData.humidity}
                          onChange={handleSliderChange('humidity')}
                          min={0}
                          max={100}
                          marks={[
                            { value: 0, label: '0' },
                            { value: 50, label: '50' },
                            { value: 100, label: '100' }
                          ]}
                        />
                      </Paper>
                    </>
                  )}
                </Grid>
              </Grid>
            </Grow>
          </StepContent>
        );
      case 2:
        return (
          <StepContent>
            <div>
              <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  <AgricultureIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  {t('Farming Practices')}
                </Typography>
                  
                  <FormControl component="fieldset" sx={{ mb: 2 }}>
                    <FormLabel component="legend">{t('Season')}</FormLabel>
                    <RadioGroup
                      name="season"
                      value={formData.season}
                      onChange={handleChange}
                      row
                    >
                      <FormControlLabel value="Kharif" control={<Radio />} label={t('Kharif (Monsoon)')} />
                      <FormControlLabel value="Rabi" control={<Radio />} label={t('Rabi (Winter)')} />
                      <FormControlLabel value="Zaid" control={<Radio />} label={t('Zaid (Summer)')} />
                    </RadioGroup>
                  </FormControl>
                  
                  <Typography gutterBottom>{t('Irrigation (% of land irrigated)')}: {formData.irrigation}</Typography>
                  <Slider
                    name="irrigation"
                    value={formData.irrigation}
                    onChange={handleSliderChange('irrigation')}
                    min={0}
                    max={100}
                    marks={[
                      { value: 0, label: '0%' },
                      { value: 50, label: '50%' },
                      { value: 100, label: '100%' }
                    ]}
                    sx={{ mb: 3 }}
                  />
                  
                  <FormGroup row sx={{ mb: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.pesticide_use}
                          onChange={(e) => setFormData({...formData, pesticide_use: e.target.checked})}
                          name="pesticide_use"
                        />
                      }
                      label={t('Pesticide Use')}
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={formData.fertilizer_use}
                          onChange={(e) => setFormData({...formData, fertilizer_use: e.target.checked})}
                          name="fertilizer_use"
                        />
                      }
                      label={t('Fertilizer Use')}
                    />
                  </FormGroup>
              </Paper>
              
              <Paper elevation={2} sx={{ p: 3, mb: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  <ScienceIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  {t('Soil Parameters')}
                </Typography>
                
                <FormControl fullWidth sx={{ mb: 3 }}>
                  <InputLabel>{t('Soil Type')}</InputLabel>
                  <Select
                    name="soilType"
                    value={formData.soilType}
                    onChange={handleChange}
                    label={t('Soil Type')}
                    sx={{ height: '56px', fontSize: '1.1rem' }}
                  >
                    <MenuItem value="clay">{t('Clay')}</MenuItem>
                    <MenuItem value="loam">{t('Loamy')}</MenuItem>
                    <MenuItem value="sandy">{t('Sandy')}</MenuItem>
                    <MenuItem value="silt">{t('Silt')}</MenuItem>
                    <MenuItem value="peaty">{t('Peaty')}</MenuItem>
                  </Select>
                </FormControl>
                
                <Typography gutterBottom>{t('Soil pH')}: {formData.soil_ph}</Typography>
                <Slider
                  name="soil_ph"
                  value={formData.soil_ph}
                  onChange={handleSliderChange('soil_ph')}
                  min={4.0}
                  max={9.0}
                  step={0.1}
                  marks={[
                    { value: 4.0, label: '4.0' },
                    { value: 6.5, label: '6.5' },
                    { value: 9.0, label: '9.0' }
                  ]}
                  sx={{ mb: 3 }}
                />
                
                <Typography gutterBottom>{t('Nitrogen (kg/ha)')}: {formData.nitrogen}</Typography>
                <Slider
                  name="nitrogen"
                  value={formData.nitrogen}
                  onChange={handleSliderChange('nitrogen')}
                  min={0}
                  max={200}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 100, label: '100' },
                    { value: 200, label: '200' }
                  ]}
                  sx={{ mb: 3 }}
                />
                
                <Typography gutterBottom>{t('Phosphorus (kg/ha)')}: {formData.phosphorus}</Typography>
                <Slider
                  name="phosphorus"
                  value={formData.phosphorus}
                  onChange={handleSliderChange('phosphorus')}
                  min={0}
                  max={150}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 75, label: '75' },
                    { value: 150, label: '150' }
                  ]}
                  sx={{ mb: 3 }}
                />
                
                <Typography gutterBottom>{t('Potassium (kg/ha)')}: {formData.potassium}</Typography>
                <Slider
                  name="potassium"
                  value={formData.potassium}
                  onChange={handleSliderChange('potassium')}
                  min={0}
                  max={150}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 75, label: '75' },
                    { value: 150, label: '150' }
                  ]}
                  sx={{ mb: 3 }}
                />
                
                <Typography gutterBottom>{t('Organic Carbon (%)')}: {formData.organic_carbon}</Typography>
                <Slider
                  name="organic_carbon"
                  value={formData.organic_carbon}
                  onChange={handleSliderChange('organic_carbon')}
                  min={0}
                  max={2}
                  step={0.1}
                  marks={[
                    { value: 0, label: '0' },
                    { value: 1, label: '1' },
                    { value: 2, label: '2' }
                  ]}
                />
              </Paper>
            </div>
          </StepContent>
        );
      case 3:
        return (
          <StepContent>
            {prediction === null ? (
              <>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                  <StepIcon>
                    <AgricultureIcon />
                  </StepIcon>
                  <Typography variant="h5" gutterBottom align="center" sx={{ fontWeight: 'bold' }}>
                    {t('Review Your Inputs')}
                  </Typography>
                  <Typography variant="body1" color="text.secondary" align="center" sx={{ mb: 2 }}>
                    {t('Double check your farm details before submitting for AI yield prediction')}
                  </Typography>
                </Box>
                
                <Grow in={true} timeout={800}>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, height: '100%', borderRadius: 2 }}>
                        <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center' }}>
                          🌾 <Box component="span" sx={{ ml: 1 }}>{t('Crop & Climate Details')}</Box>
                        </Typography>
                        <Divider sx={{ mb: 1.5 }} />
                        <Typography variant="body2" paragraph>
                          <strong>{t('Selected Crop')}:</strong> {formData.crop ? formData.crop.toUpperCase() : 'Not selected'}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Season')}:</strong> {formData.season}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Temperature')}:</strong> {formData.temperature} °C
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Rainfall')}:</strong> {formData.rainfall} mm
                        </Typography>
                        <Typography variant="body2">
                          <strong>{t('Humidity')}:</strong> {formData.humidity} %
                        </Typography>
                      </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, height: '100%', borderRadius: 2 }}>
                        <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center' }}>
                          🌱 <Box component="span" sx={{ ml: 1 }}>{t('Soil & Farming Details')}</Box>
                        </Typography>
                        <Divider sx={{ mb: 1.5 }} />
                        <Typography variant="body2" paragraph>
                          <strong>{t('Soil Type')}:</strong> {formData.soilType.toUpperCase()}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Soil pH')}:</strong> {formData.soil_ph}
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Nutrients (N-P-K)')}:</strong> {formData.nitrogen} - {formData.phosphorus} - {formData.potassium} kg/ha
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Organic Carbon')}:</strong> {formData.organic_carbon} %
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Irrigation Percentage')}:</strong> {formData.irrigation} %
                        </Typography>
                        <Typography variant="body2" paragraph>
                          <strong>{t('Pesticide Use')}:</strong> {formData.pesticide_use ? t('Yes') : t('No')}
                        </Typography>
                        <Typography variant="body2">
                          <strong>{t('Fertilizer Use')}:</strong> {formData.fertilizer_use ? t('Yes') : t('No')}
                        </Typography>
                      </Paper>
                    </Grid>

                    {formData.locationDetected && (
                      <Grid item xs={12}>
                        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Typography variant="subtitle1" color="primary" sx={{ fontWeight: 'bold', mb: 1, display: 'flex', alignItems: 'center' }}>
                            📍 <Box component="span" sx={{ ml: 1 }}>{t('Location Details')}</Box>
                          </Typography>
                          <Divider sx={{ mb: 1.5 }} />
                          <Typography variant="body2">
                            <strong>{t('Farm Location')}:</strong> {formData.location || `${formData.state}, ${formData.district}`}
                          </Typography>
                        </Paper>
                      </Grid>
                    )}
                  </Grid>
                </Grow>
              </>
            ) : null}

            {loading ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', my: 4 }}>
                <CircularProgress size={60} thickness={4} />
                <Typography variant="h6" sx={{ mt: 2 }}>
                  Analyzing your farm data...
                </Typography>
              </Box>
            ) : (
              prediction !== null && (
                <Fade in={!loading} timeout={1000}>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <ResultCard sx={{ borderRadius: 3 }}>
                        <Grid container spacing={3}>
                          <Grid item xs={12} md={6}>
                            <Box sx={{ 
                              p: 3, 
                              borderRadius: 2, 
                              backgroundColor: theme.palette.success.light + '20',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center'
                            }}>
                              <Typography variant="h6" gutterBottom color="text.secondary">
                                Expected Yield
                              </Typography>
                              <Typography variant="h3" sx={{ mb: 2, fontWeight: 'bold', color: theme.palette.success.dark }}>
                                {prediction?.yield} quintals
                              </Typography>
                              <Chip 
                                label={`${Math.round(prediction?.confidence * 100)}% Confidence`}
                                color="success"
                                sx={{ alignSelf: 'flex-start', mb: 2 }}
                              />
                              
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <WbSunnyIcon sx={{ color: '#FFC107', mr: 1 }} />
                                <Typography variant="body1">
                                  <strong>Best Time to Plant:</strong> {prediction?.plantingTime} 🌦️
                                </Typography>
                              </Box>
                            </Box>
                          </Grid>
                          
                          <Grid item xs={12} md={6}>
                            <Box sx={{ 
                              p: 3, 
                              borderRadius: 2, 
                              backgroundColor: theme.palette.primary.light + '20',
                              height: '100%'
                            }}>
                              <Typography variant="h6" gutterBottom color="text.secondary">
                                Fertilizer Advice
                              </Typography>
                              <Typography variant="body1" sx={{ mb: 3 }}>
                                <strong>Recommended:</strong> {prediction?.fertilizer}
                              </Typography>
                              
                              <Typography variant="subtitle2" gutterBottom color="text.secondary">
                                Growth Timeline
                              </Typography>
                              <AnimatedPlant stage={animationStage}>
                                <div className="stem" />
                                <div className="leaf leaf-1" />
                                <div className="leaf leaf-2" />
                                <div className="leaf leaf-3" />
                                <div className="leaf leaf-4" />
                                <div className="flower" />
                              </AnimatedPlant>
                            </Box>
                          </Grid>
                          
                          <Grid item xs={12}>
                            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                              Recommendations
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                              {prediction?.recommendations.map((rec, index) => (
                                <Chip
                                  key={index}
                                  label={rec}
                                  sx={{ m: 0.5, py: 2 }}
                                  color="primary"
                                  variant="outlined"
                                />
                              ))}
                            </Box>
                          </Grid>
                        </Grid>
                      </ResultCard>
                    </Grid>
                  </Grid>
                </Fade>
              )
            )}
          </StepContent>
        );
      default:
        return 'Unknown step';
    }
  };;

  return (
    <FormContainer>
      <FormPaper>
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" gutterBottom align="center">
              {t('Crop Yield Prediction')}
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center">
              {t('Enter your farm details to get accurate yield predictions and recommendations')}
            </Typography>
          </Box>
          
          <IconButton onClick={handleLanguageMenuOpen}>
            <TranslateIcon />
          </IconButton>
          <Menu
            id="language-menu"
            anchorEl={languageMenuAnchor}
            keepMounted
            open={Boolean(languageMenuAnchor)}
            onClose={handleLanguageMenuClose}
          >
            {languages.map((option) => (
              <MenuItem 
                key={option.value} 
                onClick={() => handleLanguageChange(option.value)}
                selected={language === option.value}
              >
                {option.label}
              </MenuItem>
            ))}
          </Menu>
        </Box>

        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {getStepContent(activeStep)}

        {loading && (
          <Box sx={{ width: '100%', mt: 3 }}>
            <LinearProgress />
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
              Analyzing your data and generating predictions...
            </Typography>
          </Box>
        )}

        {activeStep < steps.length && !loading && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              startIcon={<ArrowBackIcon />}
              variant="outlined"
            >
              {t('Back')}
            </Button>
            <Button
              variant="contained"
              color="primary"
              disabled={activeStep === 0 && !formData.crop}
              onClick={activeStep === steps.length - 1 ? 
                (prediction ? () => navigate('/what-if') : handleSubmit) : 
                handleNext}
              endIcon={activeStep === steps.length - 1 ? <SendIcon /> : <ArrowForwardIcon />}
            >
              {activeStep === steps.length - 1 ? 
                (prediction ? t('Explore other farming changes for better yield') : t('Get Prediction')) : 
                t('Next')}
            </Button>
          </Box>
        )}
      </FormPaper>
    </FormContainer>
  );
};

export default PredictionForm;