import React from 'react';
import { 
  Box, Button, Card, CardContent, Divider, Grid, 
  Typography, Paper, List, ListItem, ListItemText
} from '@mui/material';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { useTranslation } from 'react-i18next';

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

const PredictionResults = ({ results, onReset }) => {
  const { t } = useTranslation();
  
  if (!results) return null;
  
  const { prediction, recommendations } = results;
  
  // Prepare feature importance data for chart
  const featureImportanceData = {
    labels: Object.keys(prediction.feature_importance).map(key => 
      t(key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()))
    ),
    datasets: [
      {
        label: t('Feature Importance'),
        data: Object.values(prediction.feature_importance),
        backgroundColor: [
          '#4CAF50', '#8BC34A', '#CDDC39', '#FFEB3B', 
          '#FFC107', '#FF9800', '#FF5722', '#F44336',
          '#E91E63', '#9C27B0', '#673AB7', '#3F51B5',
          '#2196F3', '#03A9F4'
        ],
        borderWidth: 1,
      },
    ],
  };

  return (
    <Box>
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            {t('Yield Prediction Results')}
          </Typography>
          
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper elevation={3} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <Typography variant="h4" align="center" color="primary" gutterBottom>
                  {prediction.yield_per_hectare.toFixed(2)} {t('tons/ha')}
                </Typography>
                <Typography variant="subtitle1" align="center" gutterBottom>
                  {t('Predicted Yield')}
                </Typography>
                <Typography variant="body2" align="center" color="text.secondary">
                  {t('Confidence Score')}: {(prediction.confidence_score * 100).toFixed(1)}%
                </Typography>
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  {t('Feature Importance')}
                </Typography>
                <Box sx={{ height: 200 }}>
                  <Doughnut 
                    data={featureImportanceData} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'right',
                          labels: {
                            boxWidth: 12,
                            font: {
                              size: 10
                            }
                          }
                        }
                      }
                    }}
                  />
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h5" gutterBottom>
            {t('Optimization Recommendations')}
          </Typography>
          
          <Grid container spacing={3}>
            {/* Fertilizer Recommendations */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Fertilizer Optimization
                </Typography>
                <Typography variant="body1" paragraph>
                  Recommended Application Rates:
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={4}>
                    <Paper elevation={1} sx={{ p: 1, textAlign: 'center', bgcolor: '#e8f5e9' }}>
                      <Typography variant="h6">{recommendations.fertilizer.n_kg_per_ha}</Typography>
                      <Typography variant="body2">N (kg/ha)</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={4}>
                    <Paper elevation={1} sx={{ p: 1, textAlign: 'center', bgcolor: '#e8f5e9' }}>
                      <Typography variant="h6">{recommendations.fertilizer.p_kg_per_ha}</Typography>
                      <Typography variant="body2">P (kg/ha)</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={4}>
                    <Paper elevation={1} sx={{ p: 1, textAlign: 'center', bgcolor: '#e8f5e9' }}>
                      <Typography variant="h6">{recommendations.fertilizer.k_kg_per_ha}</Typography>
                      <Typography variant="body2">K (kg/ha)</Typography>
                    </Paper>
                  </Grid>
                </Grid>
                <Typography variant="body2" sx={{ mt: 2 }}>
                  Estimated Cost: ₹{recommendations.fertilizer.total_cost_estimate}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Application Schedule:</Typography>
                <List dense>
                  {recommendations.fertilizer.application_schedule.map((item, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemText 
                        primary={item.stage} 
                        secondary={`N: ${item.n_percent}%, P: ${item.p_percent}%, K: ${item.k_percent}%`} 
                      />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
            
            {/* Irrigation Recommendations */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Irrigation Planning
                </Typography>
                <Typography variant="body1" paragraph>
                  Total Water Requirement: {recommendations.irrigation.total_irrigation_requirement_mm} mm
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Irrigation Schedule:</Typography>
                <List dense>
                  {recommendations.irrigation.schedule.map((item, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemText 
                        primary={`${item.stage} (${item.duration_days} days)`} 
                        secondary={`Water: ${item.water_requirement_mm} mm, Frequency: Every ${item.irrigation_frequency_days} days`} 
                      />
                    </ListItem>
                  ))}
                </List>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Water Saving Potential:</Typography>
                <Typography variant="body2">
                  Drip Irrigation: Save {recommendations.irrigation.water_saving_potential.drip_irrigation.saving_percent}% 
                  ({recommendations.irrigation.water_saving_potential.drip_irrigation.water_saved_mm} mm)
                </Typography>
              </Paper>
            </Grid>
            
            {/* Seed Rate Recommendations */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Seed Rate Recommendation
                </Typography>
                <Typography variant="body1" paragraph>
                  Recommended Seed Rate: {recommendations.seed_rate.recommended_seed_rate_kg_per_ha} kg/ha
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Planting Specifications:</Typography>
                <Typography variant="body2">
                  Row Spacing: {recommendations.seed_rate.seed_spacing_cm.row_spacing} cm
                </Typography>
                <Typography variant="body2">
                  Plant Spacing: {recommendations.seed_rate.seed_spacing_cm.plant_spacing} cm
                </Typography>
                <Typography variant="body2">
                  Expected Germination Rate: {recommendations.seed_rate.expected_germination_rate}%
                </Typography>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Estimated Seed Cost: ₹{recommendations.seed_rate.cost_estimate}
                </Typography>
              </Paper>
            </Grid>
            
            {/* Pesticide Recommendations */}
            <Grid item xs={12} md={6}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" color="primary" gutterBottom>
                  Pesticide Management
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  Risk Level: <strong>{recommendations.pesticide.risk_assessment.risk_level.toUpperCase()}</strong>
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Monitoring Frequency: {recommendations.pesticide.monitoring_frequency}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Potential Pests:</Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  {recommendations.pesticide.potential_pests.join(', ')}
                </Typography>
                <Divider sx={{ my: 1 }} />
                <Typography variant="subtitle2">Recommendations:</Typography>
                <List dense>
                  {recommendations.pesticide.recommendations.map((item, index) => (
                    <ListItem key={index} sx={{ py: 0 }}>
                      <ListItemText primary={item} />
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={onReset}
          size="large"
        >
          Make Another Prediction
        </Button>
      </Box>
    </Box>
  );
};

export default PredictionResults;