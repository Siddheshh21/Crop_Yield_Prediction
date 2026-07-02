import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Box, Typography, Paper, Grid, FormControl, 
  InputLabel, Select, MenuItem, Card, CardContent,
  Divider, CircularProgress, Tab, Tabs
} from '@mui/material';
import { 
  Bar, Line, Pie, Radar, Scatter 
} from 'react-chartjs-2';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title, 
  Tooltip, 
  Legend,
  Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title, 
  Tooltip, 
  Legend,
  Filler
);

const Visualizations = () => {
  const [tabValue, setTabValue] = useState(0);
  const [cropData, setCropData] = useState(null);
  const [soilData, setSoilData] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [yieldData, setYieldData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedYear, setSelectedYear] = useState('2023');
  
  const regions = ['all', 'north', 'south', 'east', 'west', 'central'];
  const years = ['2020', '2021', '2022', '2023'];
  
  useEffect(() => {
    // In a real app, this would fetch from the backend
    // For demo purposes, we'll use synthetic data
    fetchSyntheticData();
  }, [selectedRegion, selectedYear]);
  
  const fetchSyntheticData = () => {
    setLoading(true);
    
    // Simulate API call delay
    setTimeout(() => {
      // Generate synthetic data based on selected region and year
      const crops = ['Wheat', 'Rice', 'Maize', 'Cotton', 'Sugarcane'];
      const soilTypes = ['Loam', 'Clay', 'Sandy', 'Silt', 'Black'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      
      // Crop distribution data
      const cropYields = crops.map(() => Math.floor(Math.random() * 50) + 20);
      const cropAreas = crops.map(() => Math.floor(Math.random() * 1000) + 500);
      
      // Soil nutrient data
      const nitrogenLevels = soilTypes.map(() => Math.floor(Math.random() * 100) + 50);
      const phosphorusLevels = soilTypes.map(() => Math.floor(Math.random() * 80) + 30);
      const potassiumLevels = soilTypes.map(() => Math.floor(Math.random() * 120) + 40);
      const phLevels = soilTypes.map(() => (Math.random() * 3) + 5);
      
      // Weather data
      const rainfall = months.map(() => Math.floor(Math.random() * 200) + 10);
      const temperature = months.map(() => Math.floor(Math.random() * 25) + 10);
      const humidity = months.map(() => Math.floor(Math.random() * 40) + 40);
      
      // Yield prediction data
      const actualYields = crops.map(() => Math.floor(Math.random() * 40) + 20);
      const predictedYields = actualYields.map(y => y + (Math.random() * 10) - 5);
      
      setCropData({
        yields: {
          labels: crops,
          datasets: [
            {
              label: 'Average Yield (quintals/ha)',
              data: cropYields,
              backgroundColor: [
                'rgba(255, 99, 132, 0.6)',
                'rgba(54, 162, 235, 0.6)',
                'rgba(255, 206, 86, 0.6)',
                'rgba(75, 192, 192, 0.6)',
                'rgba(153, 102, 255, 0.6)'
              ],
              borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 206, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)'
              ],
              borderWidth: 1
            }
          ]
        },
        areas: {
          labels: crops,
          datasets: [
            {
              label: 'Cultivated Area (hectares)',
              data: cropAreas,
              backgroundColor: 'rgba(75, 192, 192, 0.6)',
              borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 1
            }
          ]
        }
      });
      
      setSoilData({
        nutrients: {
          labels: soilTypes,
          datasets: [
            {
              label: 'Nitrogen (kg/ha)',
              data: nitrogenLevels,
              backgroundColor: 'rgba(255, 99, 132, 0.6)',
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 1
            },
            {
              label: 'Phosphorus (kg/ha)',
              data: phosphorusLevels,
              backgroundColor: 'rgba(54, 162, 235, 0.6)',
              borderColor: 'rgba(54, 162, 235, 1)',
              borderWidth: 1
            },
            {
              label: 'Potassium (kg/ha)',
              data: potassiumLevels,
              backgroundColor: 'rgba(255, 206, 86, 0.6)',
              borderColor: 'rgba(255, 206, 86, 1)',
              borderWidth: 1
            }
          ]
        },
        ph: {
          labels: soilTypes,
          datasets: [
            {
              label: 'pH Level',
              data: phLevels,
              backgroundColor: 'rgba(153, 102, 255, 0.6)',
              borderColor: 'rgba(153, 102, 255, 1)',
              borderWidth: 1
            }
          ]
        }
      });
      
      setWeatherData({
        rainfall: {
          labels: months,
          datasets: [
            {
              label: 'Rainfall (mm)',
              data: rainfall,
              backgroundColor: 'rgba(54, 162, 235, 0.2)',
              borderColor: 'rgba(54, 162, 235, 1)',
              borderWidth: 1,
              fill: true
            }
          ]
        },
        temperature: {
          labels: months,
          datasets: [
            {
              label: 'Temperature (°C)',
              data: temperature,
              backgroundColor: 'rgba(255, 99, 132, 0.2)',
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 1,
              fill: false
            }
          ]
        },
        humidity: {
          labels: months,
          datasets: [
            {
              label: 'Humidity (%)',
              data: humidity,
              backgroundColor: 'rgba(75, 192, 192, 0.2)',
              borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 1,
              fill: false
            }
          ]
        }
      });
      
      setYieldData({
        comparison: {
          labels: crops,
          datasets: [
            {
              label: 'Actual Yield',
              data: actualYields,
              backgroundColor: 'rgba(75, 192, 192, 0.6)',
              borderColor: 'rgba(75, 192, 192, 1)',
              borderWidth: 1
            },
            {
              label: 'Predicted Yield',
              data: predictedYields,
              backgroundColor: 'rgba(153, 102, 255, 0.6)',
              borderColor: 'rgba(153, 102, 255, 1)',
              borderWidth: 1
            }
          ]
        },
        factors: {
          labels: ['Nitrogen', 'Phosphorus', 'Potassium', 'pH', 'Rainfall', 'Temperature', 'Humidity', 'Irrigation'],
          datasets: [
            {
              label: 'Impact on Yield',
              data: [8, 7, 6, 5, 9, 8, 6, 7],
              backgroundColor: 'rgba(255, 99, 132, 0.2)',
              borderColor: 'rgba(255, 99, 132, 1)',
              borderWidth: 1,
              pointBackgroundColor: 'rgba(255, 99, 132, 1)'
            }
          ]
        }
      });
      
      setLoading(false);
    }, 1000);
  };
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Agricultural Data Visualization',
      },
    },
  };
  
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Data Visualizations & Analytics
      </Typography>
      <Typography variant="body1" paragraph>
        Explore agricultural data through interactive visualizations to gain insights for better decision-making.
      </Typography>
      
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Region</InputLabel>
              <Select
                value={selectedRegion}
                label="Region"
                onChange={(e) => setSelectedRegion(e.target.value)}
              >
                {regions.map(region => (
                  <MenuItem key={region} value={region}>
                    {region.charAt(0).toUpperCase() + region.slice(1)}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <FormControl fullWidth>
              <InputLabel>Year</InputLabel>
              <Select
                value={selectedYear}
                label="Year"
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {years.map(year => (
                  <MenuItem key={year} value={year}>{year}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>
      
      <Paper sx={{ width: '100%', mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="Crop Data" />
          <Tab label="Soil Analysis" />
          <Tab label="Weather Patterns" />
          <Tab label="Yield Predictions" />
        </Tabs>
      </Paper>
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Crop Data Tab */}
          {tabValue === 0 && cropData && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Crop Yield Comparison
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Bar data={cropData.yields} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart shows the average yield for different crops in quintals per hectare.
                      Higher bars indicate better productivity for that crop type.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Cultivated Area by Crop
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Pie data={cropData.areas} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart displays the distribution of cultivated area among different crops.
                      Larger segments represent crops with more land allocation.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
          
          {/* Soil Analysis Tab */}
          {tabValue === 1 && soilData && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Soil Nutrient Levels by Soil Type
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Bar data={soilData.nutrients} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart compares nitrogen, phosphorus, and potassium levels across different soil types.
                      Balanced nutrient levels are essential for optimal crop growth.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Soil pH Levels
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Line data={soilData.ph} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart shows pH levels across different soil types. Most crops prefer
                      a pH between 6.0 and 7.0 for optimal nutrient availability.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
          
          {/* Weather Patterns Tab */}
          {tabValue === 2 && weatherData && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Monthly Rainfall
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Line data={weatherData.rainfall} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart displays monthly rainfall patterns. Understanding rainfall distribution
                      helps in planning irrigation and crop selection.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Temperature & Humidity Trends
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Line 
                        data={{
                          labels: weatherData.temperature.labels,
                          datasets: [
                            weatherData.temperature.datasets[0],
                            weatherData.humidity.datasets[0]
                          ]
                        }} 
                        options={chartOptions} 
                      />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart shows monthly temperature and humidity trends. These factors
                      significantly impact crop growth, disease pressure, and irrigation needs.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
          
          {/* Yield Predictions Tab */}
          {tabValue === 3 && yieldData && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Predicted vs Actual Yield
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Bar data={yieldData.comparison} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This chart compares predicted yields from our AI model with actual harvested yields.
                      Close alignment indicates high prediction accuracy.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Factors Influencing Yield
                    </Typography>
                    <Divider sx={{ mb: 2 }} />
                    <Box sx={{ height: 400 }}>
                      <Radar data={yieldData.factors} options={chartOptions} />
                    </Box>
                    <Typography variant="body2" sx={{ mt: 2 }}>
                      This radar chart shows the relative importance of different factors in determining crop yield.
                      Factors with higher values have more significant impact on productivity.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </>
      )}
    </Box>
  );
};

export default Visualizations;