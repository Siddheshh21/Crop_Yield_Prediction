import React, { useState, useRef } from 'react';
import { 
  Container, Box, Typography, Paper, Grid, Card, CardContent, 
  Slider, Button, IconButton, Tooltip, Zoom, useTheme, Grow, Fade
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import InfoIcon from '@mui/icons-material/Info';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import LocalFloristIcon from '@mui/icons-material/LocalFlorist';
import SentimentSatisfiedAltIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import SentimentNeutralIcon from '@mui/icons-material/SentimentNeutral';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
// No Header import needed as it's handled by App.js

const WhatIfAnalysis = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  
  // State for selected crop and soil
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [selectedSoil, setSelectedSoil] = useState(null);
  
  // State for sliders
  const [fertilizer, setFertilizer] = useState(50);
  const [rainfall, setRainfall] = useState(60);
  const [temperature, setTemperature] = useState(30);
  
  // State for prediction results
  const [showResults, setShowResults] = useState(false);
  const [yieldScore, setYieldScore] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [yieldQuality, setYieldQuality] = useState('');
  const [didYouKnowFact, setDidYouKnowFact] = useState('');
  
  // Animation references
  const resultsRef = useRef(null);
  const yieldTextRef = useRef(null);
  
  // Crops with icons
  const crops = [
    { id: 'rice', name: t('Rice'), icon: '🌾', color: '#f8e1a3' },
    { id: 'wheat', name: t('Wheat'), icon: '🌿', color: '#e8d68f' },
    { id: 'corn', name: t('Corn'), icon: '🌽', color: '#f3e37c' },
    { id: 'cotton', name: t('Cotton'), icon: '☁️', color: '#ffffff' }
  ];
  
  // Soil types with colors
  const soilTypes = [
    { id: 'clay', name: t('Clay Soil'), color: '#8b4513' },
    { id: 'loam', name: t('Loam Soil'), color: '#a0522d' },
    { id: 'sandy', name: t('Sandy Soil'), color: '#f4a460' },
    { id: 'silt', name: t('Silt Soil'), color: '#d2b48c' }
  ];
  
  // Handle crop selection
  const handleCropSelect = (crop) => {
    setSelectedCrop(crop);
    // Reset results when changing crop
    setShowResults(false);
  };
  
  // Handle soil selection
  const handleSoilSelect = (soil) => {
    setSelectedSoil(soil);
    // Reset results when changing soil
    setShowResults(false);
  };
  
  // Handle slider changes
  const handleFertilizerChange = (event, newValue) => {
    setFertilizer(newValue);
    setShowResults(false);
  };
  
  const handleRainfallChange = (event, newValue) => {
    setRainfall(newValue);
    setShowResults(false);
  };
  
  const handleTemperatureChange = (event, newValue) => {
    setTemperature(newValue);
    setShowResults(false);
  };
  
  // Get yield quality based on score
  const getYieldQuality = (score) => {
    if (score >= 70) return 'excellent';
    if (score >= 40) return 'good';
    return 'poor';
  };
  
  // Get dynamic fact based on crop, soil and yield
  const getDidYouKnowFact = (crop, soil, score, quality) => {
    const facts = {
      excellent: [
        `${crop?.name || 'Your crop'} thrives in ${soil?.name || 'this soil'} with proper care, potentially increasing your profits by 25-30%.`,
        `With this yield level, your ${crop?.name || 'crop'} is performing in the top 10% of farms in your region.`,
        `Maintaining organic matter in your soil can help sustain these excellent yields for future seasons.`
      ],
      good: [
        `Balanced fertilizer application is key for ${crop?.name || 'crops'} - consider soil testing for precise nutrient management.`,
        `${crop?.name || 'Your crop'} at this yield level provides good returns while maintaining soil health.`,
        `Crop rotation can further improve your soil structure and future yields.`
      ],
      poor: [
        `${crop?.name || 'Your crop'} yields can be improved by optimizing irrigation timing.`,
        `Consider adding organic matter to your soil to improve water retention and nutrient availability.`,
        `Precision application of fertilizers can help increase your yields by 15-20% next season.`
      ]
    };
    
    // Select a random fact based on yield quality
    const relevantFacts = facts[quality];
    return relevantFacts[Math.floor(Math.random() * relevantFacts.length)];
  };
  
  // Calculate yield prediction
  const calculateYield = () => {
    setIsAnimating(true);
    
    // Simulate calculation with timeout for animation
    setTimeout(() => {
      // Simple algorithm based on slider values
      const fertilizerFactor = fertilizer / 100;
      const rainfallFactor = rainfall / 100;
      const temperatureFactor = 1 - Math.abs((temperature - 25) / 25);
      
      // Calculate score (0-100)
      let score = (fertilizerFactor * 0.4 + rainfallFactor * 0.3 + temperatureFactor * 0.3) * 100;
      score = Math.min(Math.max(score, 0), 100);
      const roundedScore = Math.round(score);
      
      const quality = getYieldQuality(roundedScore);
      const fact = getDidYouKnowFact(selectedCrop, selectedSoil, roundedScore, quality);
      
      setYieldScore(roundedScore);
      setYieldQuality(quality);
      setDidYouKnowFact(fact);
      setShowResults(true);
      setIsAnimating(false);
      
      // Scroll to results after they're shown
      setTimeout(() => {
        resultsRef?.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }, 1500);
  };
  
  // Get yield status icon
  const getYieldStatusIcon = () => {
    if (yieldScore >= 70) {
      return <SentimentSatisfiedAltIcon sx={{ color: 'green', fontSize: '3rem' }} />;
    } else if (yieldScore >= 40) {
      return <SentimentNeutralIcon sx={{ color: 'orange', fontSize: '3rem' }} />;
    } else {
      return <SentimentVeryDissatisfiedIcon sx={{ color: 'red', fontSize: '3rem' }} />;
    }
  };
  
  // Get yield tip based on values
  const getYieldTip = () => {
    if (fertilizer < 40) {
      return t("Try adding more fertilizer for better results!");
    } else if (rainfall < 40) {
      return t("Your crops need more water to grow well!");
    } else if (temperature > 35 || temperature < 20) {
      return t("This temperature might not be ideal for your crop!");
    } else if (yieldScore >= 70) {
      return t("Great job! Your farming practices look excellent!");
    } else {
      return t("Try adjusting your farming practices for better results!");
    }
  };
  
  return (
    <Box sx={{ 
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      bgcolor: theme.palette.background.default
    }}>
      
      <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Grow in={true} timeout={800}>
            <Box>
              <Box sx={{ fontSize: '4rem', mb: 2 }}>👨‍🌾</Box>
              <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                {t('Try Out Farming Changes!')}
              </Typography>
              <Typography variant="h6" sx={{ color: theme.palette.text.secondary }}>
                {t('See how small changes can improve your crop yield')}
              </Typography>
            </Box>
          </Grow>
        </Box>
        
        <Grid container spacing={4}>
          {/* Crop Selection */}
          <Grid item xs={12}>
            <Fade in={true} timeout={1000}>
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 3, 
                  borderRadius: 4,
                  border: `2px solid ${theme.palette.primary.main}`,
                }}
              >
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                  <LocalFloristIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
                  {t('Pick Your Crop')}
                </Typography>
                
                <Grid container spacing={2} sx={{ mt: 2 }}>
                  {crops.map((crop) => (
                    <Grid item xs={6} sm={3} key={crop.id}>
                      <Card 
                        onClick={() => handleCropSelect(crop)}
                        sx={{ 
                          cursor: 'pointer',
                          height: '100%',
                          transition: 'all 0.3s',
                          transform: selectedCrop?.id === crop.id ? 'scale(1.05)' : 'scale(1)',
                          border: selectedCrop?.id === crop.id ? `3px solid ${theme.palette.primary.main}` : 'none',
                          borderRadius: 3,
                          boxShadow: selectedCrop?.id === crop.id ? 6 : 2,
                          '&:hover': {
                            transform: 'scale(1.05)',
                            boxShadow: 6
                          }
                        }}
                      >
                        <CardContent sx={{ 
                          textAlign: 'center',
                          p: 3,
                          bgcolor: selectedCrop?.id === crop.id ? `${crop.color}30` : 'transparent'
                        }}>
                          <Box sx={{ fontSize: '3rem', mb: 1 }}>{crop.icon}</Box>
                          <Typography variant="h6">{crop.name}</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Fade>
          </Grid>
          
          {/* Soil Selection */}
          <Grid item xs={12}>
            <Fade in={true} timeout={1200}>
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 3, 
                  borderRadius: 4,
                  border: `2px solid ${theme.palette.primary.main}`,
                }}
              >
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
                  <Box sx={{ mr: 1, color: theme.palette.primary.main }}>🌱</Box>
                  {t('Choose Your Soil')}
                </Typography>
                
                <Grid container spacing={2} sx={{ mt: 2 }}>
                  {soilTypes.map((soil) => (
                    <Grid item xs={6} sm={3} key={soil.id}>
                      <Card 
                        onClick={() => handleSoilSelect(soil)}
                        sx={{ 
                          cursor: 'pointer',
                          height: '100%',
                          transition: 'all 0.3s',
                          transform: selectedSoil?.id === soil.id ? 'scale(1.05)' : 'scale(1)',
                          border: selectedSoil?.id === soil.id ? `3px solid ${theme.palette.primary.main}` : 'none',
                          borderRadius: 3,
                          boxShadow: selectedSoil?.id === soil.id ? 6 : 2,
                          '&:hover': {
                            transform: 'scale(1.05)',
                            boxShadow: 6
                          }
                        }}
                      >
                        <CardContent sx={{ 
                          textAlign: 'center',
                          p: 3
                        }}>
                          <Box 
                            sx={{ 
                              width: 60, 
                              height: 60, 
                              borderRadius: '50%', 
                              bgcolor: soil.color,
                              mx: 'auto',
                              mb: 2,
                              border: '2px solid #00000030'
                            }} 
                          />
                          <Typography variant="h6">{soil.name}</Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Fade>
          </Grid>
          
          {/* Sliders */}
          <Grid item xs={12}>
            <Fade in={true} timeout={1400}>
              <Paper 
                elevation={3} 
                sx={{ 
                  p: 3, 
                  borderRadius: 4,
                  border: `2px solid ${theme.palette.primary.main}`,
                }}
              >
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {t('Adjust Your Farming')}
                </Typography>
                
                <Box sx={{ mt: 4 }}>
                  {/* Fertilizer Slider */}
                  <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <LocalFloristIcon sx={{ mr: 1, color: 'green' }} />
                      <Typography variant="h6">{t('Fertilizer Amount (kg/acre)')}</Typography>
                      <Tooltip title={t('How much fertilizer to apply per acre of land')}>
                        <IconButton size="small" sx={{ ml: 1 }}>
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Box sx={{ px: 2, position: 'relative' }}>
                      <Slider
                        value={fertilizer}
                        onChange={handleFertilizerChange}
                        aria-label="Fertilizer"
                        valueLabelDisplay="on"
                        valueLabelFormat={(value) => `${value} ${t('kg/acre')}`}
                        step={5}
                        marks={[
                          { value: 0, label: t('0 kg/acre') },
                          { value: 25, label: t('25 kg/acre') },
                          { value: 50, label: t('50 kg/acre') },
                          { value: 75, label: t('75 kg/acre') },
                          { value: 100, label: t('100 kg/acre') }
                        ]}
                        min={0}
                        max={100}
                        sx={{ 
                          '& .MuiSlider-thumb': {
                            height: 28,
                            width: 28,
                          },
                          '& .MuiSlider-track': {
                            height: 10,
                            borderRadius: 5
                          },
                          '& .MuiSlider-rail': {
                            height: 10,
                            borderRadius: 5
                          }
                        }}
                      />
                      <Box sx={{ 
                        position: 'absolute',
                        left: `${fertilizer}%`,
                        top: -30,
                        transform: 'translateX(-50%)',
                        transition: 'left 0.3s',
                        fontSize: '1.5rem'
                      }}>
                        🌱
                      </Box>
                    </Box>
                  </Box>
                  
                  {/* Rainfall Slider */}
                  <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <WaterDropIcon sx={{ mr: 1, color: 'blue' }} />
                      <Typography variant="h6">{t('Rainfall Level')}</Typography>
                      <Tooltip title={t('Expected rainfall level for your crops')}>
                        <IconButton size="small" sx={{ ml: 1 }}>
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Box sx={{ px: 2, position: 'relative' }}>
                      <Slider
                        value={rainfall}
                        onChange={handleRainfallChange}
                        aria-label="Rainfall"
                        valueLabelDisplay="on"
                        valueLabelFormat={(value) => {
                          if (value < 33) return t('Low');
                          if (value < 66) return t('Moderate');
                          return t('High');
                        }}
                        step={null}
                        marks={[
                          { value: 0, label: t('Very Low') },
                          { value: 33, label: t('Low') },
                          { value: 66, label: t('Moderate') },
                          { value: 100, label: t('High') }
                        ]}
                        min={0}
                        max={100}
                        sx={{ 
                          '& .MuiSlider-thumb': {
                            height: 28,
                            width: 28,
                          },
                          '& .MuiSlider-track': {
                            height: 10,
                            borderRadius: 5
                          },
                          '& .MuiSlider-rail': {
                            height: 10,
                            borderRadius: 5
                          }
                        }}
                      />
                      <Box sx={{ 
                        position: 'absolute',
                        left: `${rainfall}%`,
                        top: -30,
                        transform: 'translateX(-50%)',
                        transition: 'left 0.3s',
                        fontSize: '1.5rem'
                      }}>
                        {rainfall < 33 ? '💧' : rainfall < 66 ? '💧💧' : '💧💧💧'}
                      </Box>
                    </Box>
                  </Box>
                  
                  {/* Temperature Slider */}
                  <Box sx={{ mb: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <WbSunnyIcon sx={{ mr: 1, color: 'orange' }} />
                      <Typography variant="h6">{t('Temperature (°C)')}</Typography>
                      <Tooltip title={t('Average temperature in degrees Celsius')}>
                        <IconButton size="small" sx={{ ml: 1 }}>
                          <InfoIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Box sx={{ px: 2, position: 'relative' }}>
                      <Slider
                        value={temperature}
                        onChange={handleTemperatureChange}
                        aria-label="Temperature"
                        valueLabelDisplay="on"
                        valueLabelFormat={(value) => `${value}°C`}
                        step={1}
                        marks={[
                          { value: 10, label: '10°C' },
                          { value: 20, label: '20°C' },
                          { value: 30, label: '30°C' },
                          { value: 40, label: '40°C' }
                        ]}
                        min={10}
                        max={40}
                        sx={{ 
                          '& .MuiSlider-thumb': {
                            height: 28,
                            width: 28,
                          },
                          '& .MuiSlider-track': {
                            height: 10,
                            borderRadius: 5
                          },
                          '& .MuiSlider-rail': {
                            height: 10,
                            borderRadius: 5
                          }
                        }}
                      />
                      <Box sx={{ 
                        position: 'absolute',
                        left: `${((temperature - 10) / 30) * 100}%`,
                        top: -30,
                        transform: 'translateX(-50%)',
                        transition: 'left 0.3s',
                        fontSize: '1.5rem'
                      }}>
                        {temperature > 30 ? '🔥' : temperature > 20 ? '☀️' : '❄️'}
                      </Box>
                    </Box>
                  </Box>
                </Box>
                

              </Paper>
            </Fade>
          </Grid>
          
          {/* Show Yield Button */}
          <Grid item xs={12} sx={{ textAlign: 'center', my: 2 }}>
            <Zoom in={true} timeout={1600}>
              <Button
                variant="contained"
                color="primary"
                size="large"
                disabled={!selectedCrop || !selectedSoil || isAnimating}
                onClick={calculateYield}
                sx={{ 
                  py: 2,
                  px: 6,
                  borderRadius: 8,
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  boxShadow: 6,
                  '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: 8
                  },
                  transition: 'all 0.3s'
                }}
              >
                {isAnimating ? (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ mr: 1, animation: 'spin 2s linear infinite', '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } } }}>
                      🌱
                    </Box>
                    {t('Calculating...')}
                  </Box>
                ) : t('Show Yield')}
              </Button>
            </Zoom>
          </Grid>
          
          {/* Results */}
  {showResults && (
    <Grid item xs={12} ref={resultsRef}>
      <Grow in={showResults} timeout={800}>
        <Paper 
          elevation={4} 
          sx={{ 
            p: 4, 
            borderRadius: 4,
            border: `3px solid ${theme.palette.primary.main}`,
            bgcolor: `${theme.palette.primary.main}10`,
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box 
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '8px',
              background: yieldQuality === 'excellent' ? '#4caf50' : 
                          yieldQuality === 'good' ? '#ff9800' : '#f44336',
              animation: 'pulse 2s infinite',
              '@keyframes pulse': {
                '0%': { opacity: 0.6 },
                '50%': { opacity: 1 },
                '100%': { opacity: 0.6 }
              }
            }}
          />
          <Typography variant="h4" gutterBottom sx={{ 
            textAlign: 'center', 
            fontWeight: 'bold', 
            color: theme.palette.primary.main,
            animation: 'fadeInDown 0.8s ease-out',
            '@keyframes fadeInDown': {
              '0%': { opacity: 0, transform: 'translateY(-20px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' }
            }
          }}>
            {t('Your Crop Yield Prediction')}
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center',
            mt: 3
          }}>
            {/* Yield Score */}
            <Box sx={{ 
              position: 'relative',
              width: 200,
              height: 200,
              borderRadius: '50%',
              border: `10px solid ${theme.palette.grey[300]}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
              animation: 'scaleIn 1s ease-out',
              '@keyframes scaleIn': {
                '0%': { transform: 'scale(0.8)', opacity: 0 },
                '100%': { transform: 'scale(1)', opacity: 1 }
              }
            }}>
              <Box sx={{ 
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                background: `conic-gradient(${theme.palette.primary.main} ${yieldScore}%, transparent 0)`,
                transform: 'rotate(-90deg)',
                animation: 'fillProgress 1.5s ease-out',
                '@keyframes fillProgress': {
                  '0%': { background: `conic-gradient(${theme.palette.primary.main} 0%, transparent 0)` },
                  '100%': { background: `conic-gradient(${theme.palette.primary.main} ${yieldScore}%, transparent 0)` }
                }
              }} />
              <Box sx={{ 
                position: 'absolute',
                top: 10,
                left: 10,
                width: 'calc(100% - 20px)',
                height: 'calc(100% - 20px)',
                borderRadius: '50%',
                bgcolor: theme.palette.background.paper,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}>
                <Typography variant="h3" sx={{ 
                  fontWeight: 'bold',
                  animation: 'countUp 2s ease-out',
                  '@keyframes countUp': {
                    '0%': { opacity: 0 },
                    '50%': { opacity: 1 },
                    '100%': { opacity: 1 }
                  }
                }}>
                  {yieldScore}%
                </Typography>
                <Box sx={{ 
                  mt: 1,
                  animation: 'fadeIn 1s ease-out 0.5s both',
                  '@keyframes fadeIn': {
                    '0%': { opacity: 0 },
                    '100%': { opacity: 1 }
                  }
                }}>
                  {getYieldStatusIcon()}
                </Box>
              </Box>
            </Box>
            
            {/* Yield Description */}
            <Box sx={{ 
              p: 3, 
              bgcolor: theme.palette.background.paper,
              borderRadius: 3,
              maxWidth: 600,
              width: '100%',
              textAlign: 'center',
              boxShadow: 2,
              animation: 'slideUp 0.8s ease-out 0.3s both',
              '@keyframes slideUp': {
                '0%': { opacity: 0, transform: 'translateY(20px)' },
                '100%': { opacity: 1, transform: 'translateY(0)' }
              }
            }}>
              <Typography variant="h6" gutterBottom>
                {getYieldTip()}
              </Typography>
              
              <Box sx={{ 
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mt: 2
              }}>
                <Box sx={{ 
                  fontSize: '2rem',
                  mr: 2,
                  animation: 'bounce 2s infinite',
                  '@keyframes bounce': {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' }
                  }
                }}>
                  {selectedCrop?.icon || '🌾'}
                </Box>
                <Typography>
                  {t('Your {{crop}} in {{soil}} could yield about {{score}}% of the maximum possible harvest.', 
                    { 
                      crop: selectedCrop?.name || t('crop'), 
                      soil: selectedSoil?.name || t('soil'), 
                      score: yieldScore 
                    }
                  )}
                </Typography>
              </Box>
            </Box>
            
            {/* Preview Next Season Button */}
            <Button
              variant="outlined"
              color="primary"
              sx={{ 
                mt: 4, 
                borderRadius: 4, 
                py: 1.5, 
                px: 4,
                animation: 'fadeInButton 1s ease-out 0.8s both',
                '@keyframes fadeInButton': {
                  '0%': { opacity: 0, transform: 'scale(0.9)' },
                  '100%': { opacity: 1, transform: 'scale(1)' }
                },
                '&:hover': {
                  transform: 'scale(1.05)',
                  transition: 'transform 0.3s'
                }
              }}
            >
              {t('Preview Next Season')}
            </Button>
            
            {/* Did You Know */}
            <Paper 
              elevation={1} 
              sx={{ 
                p: 2, 
                mt: 4, 
                borderRadius: 3,
                bgcolor: `${theme.palette.info.main}10`,
                border: `1px solid ${theme.palette.info.main}30`,
                maxWidth: 600,
                width: '100%',
                animation: 'fadeIn 1s ease-out 1s both',
                '@keyframes fadeIn': {
                  '0%': { opacity: 0 },
                  '100%': { opacity: 1 }
                }
              }}
            >
              <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center' }}>
                <Box sx={{ mr: 1, fontSize: '1.2rem' }}>💡</Box>
                <strong>Did You Know?</strong> {t(didYouKnowFact)}
              </Typography>
            </Paper>
          </Box>
        </Paper>
      </Grow>
    </Grid>
  )}
        </Grid>
      </Container>
    </Box>
  );
};

export default WhatIfAnalysis;