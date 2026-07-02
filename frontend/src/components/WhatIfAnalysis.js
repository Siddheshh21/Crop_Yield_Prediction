import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, Typography, Paper, Grid, Slider, FormControl, 
  InputLabel, Select, MenuItem, Button, CircularProgress,
  Card, CardContent, Divider, Alert, Tooltip, IconButton,
  Fade, Grow, Zoom, TextField, Chip, Container
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import { Line, Bar, Radar } from 'react-chartjs-2';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, 
  LineElement, Title, Tooltip as ChartTooltip, Legend, 
  BarElement, RadialLinearScale
} from 'chart.js';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import ScienceIcon from '@mui/icons-material/Science';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import GrassIcon from '@mui/icons-material/Grass';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import InfoIcon from '@mui/icons-material/Info';

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, RadialLinearScale, Title, ChartTooltip, Legend);

// Styled components for animations and visual appeal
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

const AnimatedCard = styled(Card)(({ theme }) => ({
  height: '100%',
  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 20px rgba(0, 0, 0, 0.1)',
  },
}));

const SliderWithTooltip = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1, 2, 2),
  '& .MuiSlider-thumb': {
    transition: 'transform 0.2s',
    '&:hover': {
      transform: 'scale(1.2)',
    },
  },
}));

const ChartContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  height: '100%',
  minHeight: 300,
}));

const WhatIfAnalysis = () => {
  const theme = useTheme();
  
  const [baseParams, setBaseParams] = useState({
    crop_type: 'wheat',
    soil_type: 'loam',
    nitrogen: 80,
    phosphorus: 40,
    potassium: 40,
    ph: 6.5,
    rainfall: 800,
    temperature: 25,
    humidity: 60,
    irrigation: 500,
    seed_rate: 100,
    pesticide_use: 'moderate'
  });
  
  const [variableParam, setVariableParam] = useState('nitrogen');
  const [variableValues, setVariableValues] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [simulationResults, setSimulationResults] = useState(null);
  
  const paramRanges = {
    nitrogen: { min: 0, max: 200, step: 10, unit: 'kg/ha' },
    phosphorus: { min: 0, max: 150, step: 10, unit: 'kg/ha' },
    potassium: { min: 0, max: 150, step: 10, unit: 'kg/ha' },
    ph: { min: 4, max: 9, step: 0.5, unit: 'pH' },
    rainfall: { min: 200, max: 2000, step: 100, unit: 'mm' },
    temperature: { min: 10, max: 40, step: 1, unit: '°C' },
    humidity: { min: 30, max: 90, step: 5, unit: '%' },
    irrigation: { min: 0, max: 1000, step: 50, unit: 'mm' },
    seed_rate: { min: 50, max: 200, step: 10, unit: 'kg/ha' }
  };
  
  const cropOptions = ['wheat', 'rice', 'maize', 'cotton', 'sugarcane'];
  const soilOptions = ['loam', 'clay', 'sandy', 'silt', 'black'];
  const pesticideOptions = ['low', 'moderate', 'high'];
  
  // Generate variable values based on selected parameter
  useEffect(() => {
    if (variableParam && paramRanges[variableParam]) {
      const { min, max, step } = paramRanges[variableParam];
      const values = [];
      for (let i = min; i <= max; i += step) {
        values.push(i);
      }
      setVariableValues(values);
      setPredictions([]);
    } else if (variableParam === 'crop_type') {
      setVariableValues(cropOptions);
      setPredictions([]);
    } else if (variableParam === 'soil_type') {
      setVariableValues(soilOptions);
      setPredictions([]);
    } else if (variableParam === 'pesticide_use') {
      setVariableValues(pesticideOptions);
      setPredictions([]);
    }
  }, [variableParam]);
  
  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Real API call to backend
      const requests = variableValues.map(value => {
        const params = { ...baseParams };
        params[variableParam] = value;
        return axios.post('http://localhost:5000/api/predict', params);
      });
      
      const responses = await Promise.all(requests);
      const results = responses.map(res => res.data.prediction.yield);
      
      setPredictions(results);
      
      // Get recommendations from the backend
      const recommendationResponse = await axios.post('http://localhost:5000/api/recommendations', baseParams);
      const recommendations = recommendationResponse.data.recommendations || [];
      
      // Calculate profit estimate
      const profitEstimate = (parseFloat(results[results.length - 1]) * 250).toFixed(0); // ₹250 per ton
      
      setSimulationResults({
        recommendations,
        profitEstimate
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching predictions:', err);
      setError('Failed to get predictions. Using fallback data.');
      
      // Fallback to mock data if API fails
      setTimeout(() => {
        // Generate mock predictions based on variable parameter
        const mockResults = variableValues.map(value => {
          // Base yield
          let yield_value = 4.5;
          
          // Adjust based on parameter
          if (variableParam === 'nitrogen') {
            yield_value = 3.0 + (value / 200) * 3.0; // 3.0 to 6.0 tons/ha
          } else if (variableParam === 'phosphorus' || variableParam === 'potassium') {
            yield_value = 3.5 + (value / 150) * 2.5; // 3.5 to 6.0 tons/ha
          } else if (variableParam === 'rainfall') {
            // Optimal rainfall around 800-1000mm
            const optimal = 900;
            const diff = Math.abs(value - optimal);
            yield_value = 5.0 - (diff / 1000) * 2.0; // Penalty for deviation
          } else if (variableParam === 'temperature') {
            // Optimal temperature around 25°C
            const optimal = 25;
            const diff = Math.abs(value - optimal);
            yield_value = 5.0 - (diff / 15) * 2.5; // Penalty for deviation
          } else {
            // Random variation for other parameters
            yield_value = 4.0 + Math.random() * 2.0;
          }
          
          return Math.max(2.0, Math.min(7.0, yield_value)).toFixed(2);
        });
        
        setPredictions(mockResults);
        
        // Generate simulation results with recommendations
        const recommendations = [];
        
        if (baseParams.nitrogen < 60) {
          recommendations.push('Consider increasing nitrogen application for better growth.');
        }
        
        if (baseParams.rainfall < 600) {
          recommendations.push('Your area has low rainfall. Consider additional irrigation.');
        }
        
        if (baseParams.temperature > 30) {
          recommendations.push('High temperatures may stress crops. Consider shade or changing planting dates.');
        }
        
        setSimulationResults({
          recommendations,
          profitEstimate: (parseFloat(mockResults[mockResults.length - 1]) * 250).toFixed(0), // ₹250 per ton
        });
        
        setLoading(false);
      }, 500);
    }
  };
  
  const handleBaseParamChange = (param, value) => {
    setBaseParams(prev => ({ ...prev, [param]: value }));
  };
  
  // Enhanced chart data with animations and colors
  const chartData = {
    labels: variableValues.map(v => v.toString()),
    datasets: [
      {
        label: `Yield vs ${variableParam} ${paramRanges[variableParam]?.unit || ''}`,
        data: predictions,
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.5)',
        tension: 0.1
      }
    ]
  };
  
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'What-If Analysis Results',
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return `Yield: ${context.parsed.y.toFixed(2)} quintals/ha`;
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: variableParam + (paramRanges[variableParam]?.unit ? ` (${paramRanges[variableParam].unit})` : '')
        }
      },
      y: {
        title: {
          display: true,
          text: 'Predicted Yield (quintals/ha)'
        }
      }
    }
  };
  
  return (
    <Fade in={true} timeout={800}>
      <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
        <Grow in={true} timeout={800}>
          <Paper 
            elevation={3} 
            sx={{ 
              p: 4, 
              mb: 4, 
              backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0.9)), url(/images/farm-pattern.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderRadius: theme.shape.borderRadius * 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <ScienceIcon sx={{ fontSize: 40, color: theme.palette.primary.main, mr: 2 }} />
              <Typography variant="h4" component="h1" gutterBottom>
                What-If Analysis
              </Typography>
            </Box>
            <Typography variant="h6" color="text.secondary" paragraph>
              Explore how changing different farming practices affects your crop yield
            </Typography>
            
            <Alert severity="info" sx={{ mb: 3 }}>
              <Typography variant="body2">
                This tool helps you experiment with different farming practices without risk. 
                Adjust the parameters below to see how they might affect your crop yield.
              </Typography>
            </Alert>
          </Paper>
        </Grow>

        <Grid container spacing={4}>
          <Grid item xs={12} md={5}>
            <Grow in={true} timeout={1000}>
              <StyledPaper>
                <Typography variant="h6" gutterBottom>
                  Base Parameters
                </Typography>
                <Divider sx={{ mb: 3 }} />
                
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Crop Type</InputLabel>
                      <Select
                        value={baseParams.crop_type}
                        onChange={(e) => handleBaseParamChange('crop_type', e.target.value)}
                        label="Crop Type"
                      >
                        {cropOptions.map(crop => (
                          <MenuItem key={crop} value={crop}>
                            {crop.charAt(0).toUpperCase() + crop.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Soil Type</InputLabel>
                      <Select
                        value={baseParams.soil_type}
                        onChange={(e) => handleBaseParamChange('soil_type', e.target.value)}
                        label="Soil Type"
                      >
                        {soilOptions.map(soil => (
                          <MenuItem key={soil} value={soil}>
                            {soil.charAt(0).toUpperCase() + soil.slice(1)}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body1">
                        Nitrogen (kg/ha): {baseParams.nitrogen}
                      </Typography>
                      <Tooltip title="Amount of nitrogen fertilizer applied per hectare">
                        <IconButton size="small">
                          <HelpOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <SliderWithTooltip>
                      <Slider
                        value={baseParams.nitrogen}
                        onChange={(e, value) => handleBaseParamChange('nitrogen', value)}
                        min={paramRanges.nitrogen.min}
                        max={paramRanges.nitrogen.max}
                        step={paramRanges.nitrogen.step}
                        valueLabelDisplay="auto"
                        marks={[
                          { value: paramRanges.nitrogen.min, label: paramRanges.nitrogen.min.toString() },
                          { value: paramRanges.nitrogen.max, label: paramRanges.nitrogen.max.toString() },
                        ]}
                      />
                    </SliderWithTooltip>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body1">
                        Phosphorus (kg/ha): {baseParams.phosphorus}
                      </Typography>
                      <Tooltip title="Amount of phosphorus fertilizer applied per hectare">
                        <IconButton size="small">
                          <HelpOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <SliderWithTooltip>
                      <Slider
                        value={baseParams.phosphorus}
                        onChange={(e, value) => handleBaseParamChange('phosphorus', value)}
                        min={paramRanges.phosphorus.min}
                        max={paramRanges.phosphorus.max}
                        step={paramRanges.phosphorus.step}
                        valueLabelDisplay="auto"
                        marks={[
                          { value: paramRanges.phosphorus.min, label: paramRanges.phosphorus.min.toString() },
                          { value: paramRanges.phosphorus.max, label: paramRanges.phosphorus.max.toString() },
                        ]}
                      />
                    </SliderWithTooltip>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <WaterDropIcon sx={{ color: theme.palette.primary.main, mr: 1, fontSize: 20 }} />
                      <Typography variant="body1">
                        Rainfall (mm): {baseParams.rainfall}
                      </Typography>
                      <Tooltip title="Annual rainfall in millimeters">
                        <IconButton size="small">
                          <HelpOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <SliderWithTooltip>
                      <Slider
                        value={baseParams.rainfall}
                        onChange={(e, value) => handleBaseParamChange('rainfall', value)}
                        min={paramRanges.rainfall.min}
                        max={paramRanges.rainfall.max}
                        step={paramRanges.rainfall.step}
                        valueLabelDisplay="auto"
                        marks={[
                          { value: paramRanges.rainfall.min, label: paramRanges.rainfall.min.toString() },
                          { value: paramRanges.rainfall.max, label: paramRanges.rainfall.max.toString() },
                        ]}
                      />
                    </SliderWithTooltip>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <ThermostatIcon sx={{ color: theme.palette.primary.main, mr: 1, fontSize: 20 }} />
                      <Typography variant="body1">
                        Temperature (°C): {baseParams.temperature}
                      </Typography>
                      <Tooltip title="Average growing season temperature">
                        <IconButton size="small">
                          <HelpOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <SliderWithTooltip>
                      <Slider
                        value={baseParams.temperature}
                        onChange={(e, value) => handleBaseParamChange('temperature', value)}
                        min={paramRanges.temperature.min}
                        max={paramRanges.temperature.max}
                        step={paramRanges.temperature.step}
                        valueLabelDisplay="auto"
                        marks={[
                          { value: paramRanges.temperature.min, label: paramRanges.temperature.min.toString() },
                          { value: paramRanges.temperature.max, label: paramRanges.temperature.max.toString() },
                        ]}
                      />
                    </SliderWithTooltip>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>Variable Parameter</InputLabel>
                      <Select
                        value={variableParam}
                        onChange={(e) => setVariableParam(e.target.value)}
                        label="Variable Parameter"
                      >
                        <MenuItem value="nitrogen">Nitrogen</MenuItem>
                        <MenuItem value="phosphorus">Phosphorus</MenuItem>
                        <MenuItem value="potassium">Potassium</MenuItem>
                        <MenuItem value="ph">pH</MenuItem>
                        <MenuItem value="rainfall">Rainfall</MenuItem>
                        <MenuItem value="temperature">Temperature</MenuItem>
                        <MenuItem value="humidity">Humidity</MenuItem>
                        <MenuItem value="irrigation">Irrigation</MenuItem>
                        <MenuItem value="seed_rate">Seed Rate</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      onClick={runAnalysis}
                      disabled={loading || variableValues.length === 0}
                      fullWidth
                      size="large"
                      sx={{ mt: 2 }}
                    >
                      {loading ? (
                        <>
                          <CircularProgress size={24} sx={{ mr: 1, color: 'white' }} />
                          Running Analysis...
                        </>
                      ) : 'Run Analysis'}
                    </Button>
                  </Grid>
                </Grid>
              </StyledPaper>
            </Grow>
          </Grid>
          
          <Grid item xs={12} md={7}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: 400 }}>
                <CircularProgress size={60} thickness={4} />
              </Box>
            ) : predictions.length > 0 ? (
              <Grow in={true} timeout={1200}>
                <StyledPaper>
                  <Typography variant="h6" gutterBottom>
                    Analysis Results
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  
                  <Grid container spacing={3}>
                    {simulationResults && (
                      <Grid item xs={12}>
                        <AnimatedCard sx={{ mb: 3, backgroundColor: theme.palette.primary.light + '20' }}>
                          <CardContent>
                            <Typography variant="h5" gutterBottom align="center">
                              Estimated Maximum Yield: {Math.max(...predictions.map(p => parseFloat(p)))} tons/hectare
                            </Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                              <Chip 
                                label={`Optimal ${variableParam.replace('_', ' ')}: ${variableValues[predictions.indexOf(Math.max(...predictions.map(p => parseFloat(p))))]}`} 
                                color="success" 
                                sx={{ mr: 2 }}
                              />
                              <Chip 
                                label={`₹${simulationResults.profitEstimate} per hectare`} 
                                color="primary" 
                                variant="outlined"
                              />
                            </Box>
                          </CardContent>
                        </AnimatedCard>
                      </Grid>
                    )}
                    
                    <Grid item xs={12}>
                      <ChartContainer>
                        <Line 
                          data={chartData}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              title: {
                                display: true,
                                text: `Effect of ${variableParam.replace('_', ' ')} on Crop Yield`,
                                font: {
                                  size: 16,
                                  weight: 'bold',
                                }
                              },
                              legend: {
                                position: 'top',
                              },
                            },
                            scales: {
                              y: {
                                title: {
                                  display: true,
                                  text: 'Predicted Yield (tons/hectare)',
                                },
                              },
                              x: {
                                title: {
                                  display: true,
                                  text: variableParam === 'crop_type' || variableParam === 'soil_type' || variableParam === 'pesticide_use' 
                                    ? variableParam.replace('_', ' ') 
                                    : `${variableParam.replace('_', ' ')} (${paramRanges[variableParam]?.unit || ''})`,
                                },
                              },
                            },
                            animation: {
                              duration: 2000,
                            },
                          }}
                        />
                      </ChartContainer>
                    </Grid>
                    
                    {simulationResults && simulationResults.recommendations.length > 0 && (
                      <Grid item xs={12}>
                        <Typography variant="subtitle1" gutterBottom>
                          Recommendations
                        </Typography>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                          {simulationResults.recommendations.map((rec, index) => (
                            <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                              <InfoIcon sx={{ color: theme.palette.primary.main, mr: 1, mt: 0.5 }} />
                              <Typography variant="body1">{rec}</Typography>
                            </Box>
                          ))}
                        </Paper>
                      </Grid>
                    )}
                  </Grid>
                </StyledPaper>
              </Grow>
            ) : error ? (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            ) : (
              <Grow in={true} timeout={1200}>
                <StyledPaper>
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <AgricultureIcon sx={{ fontSize: 60, color: theme.palette.primary.main, mb: 2, opacity: 0.7 }} />
                    <Typography variant="h6" gutterBottom>
                      Select parameters and run the analysis to see predictions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      The analysis will show how changing the selected variable affects your crop yield
                    </Typography>
                  </Box>
                </StyledPaper>
              </Grow>
            )}
          </Grid>
        </Grid>
      </Container>
    </Fade>
  );
};

export default WhatIfAnalysis;