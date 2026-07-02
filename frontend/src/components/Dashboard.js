import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Box, Grid, Paper, Typography, Card, CardContent, 
  Divider, CircularProgress, LinearProgress, Chip,
  Button, IconButton, Tooltip, Container, Avatar,
  keyframes, useMediaQuery
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { useTheme } from '@mui/material/styles';
import { Link as RouterLink } from 'react-router-dom';
import BarChartIcon from '@mui/icons-material/BarChart';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import NatureIcon from '@mui/icons-material/Nature';
import PestControlIcon from '@mui/icons-material/PestControl';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import ScienceIcon from '@mui/icons-material/Science';
import GrassIcon from '@mui/icons-material/Grass';
import BugReportIcon from '@mui/icons-material/BugReport';
import LocalFloristIcon from '@mui/icons-material/LocalFlorist';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import CloudIcon from '@mui/icons-material/Cloud';
import { useNavigate } from 'react-router-dom';

// Define animations
const growAndShrink = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
`;

const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
`;

const rotate = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const pulse = keyframes`
  0% { opacity: 0.7; }
  50% { opacity: 1; }
  100% { opacity: 0.7; }
`;

// Styled components
const AnimatedIcon = styled(Box)(({ theme, animation }) => ({
  animation: `${animation} 3s infinite ease-in-out`,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
}));

const FloatingElement = styled(Box)(({ theme }) => ({
  position: 'absolute',
  animation: `${float} 6s infinite ease-in-out`,
  zIndex: 1,
}));

const Dashboard = () => {
  const theme = useTheme();
  const { t } = useTranslation();

  const featureCards = [
    {
      title: t('Yield Prediction'),
      description: t('Predict crop yields based on soil, weather, and management practices'),
      icon: <AgricultureIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />,
      link: '/predict'
    },
    {
      title: t('Fertilizer Optimization'),
      description: t('Get recommendations for optimal NPK application based on soil nutrients'),
      icon: <ScienceIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />,
      link: '/predict'
    },
    {
      title: t('Irrigation Planning'),
      description: t('Plan irrigation schedules based on rainfall and crop water requirements'),
      icon: <WaterDropIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />,
      link: '/predict'
    },
    {
      title: t('Seed Rate Recommendation'),
      description: t('Optimize seed rate for maximum yield and cost efficiency'),
      icon: <GrassIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />,
      link: '/predict'
    },
    {
      title: t('Pesticide Management'),
      description: t('Get recommendations for sustainable pest management'),
      icon: <BugReportIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />,
      link: '/predict'
    },
    {
      title: t('What-If Analysis'),
      description: t('Simulate different scenarios to optimize farming decisions'),
      icon: <BarChartIcon fontSize="large" sx={{ color: theme.palette.primary.main }} />,
      link: '/what-if'
    }
  ];

  return (
    <Container maxWidth="lg">
      <Box my={4} sx={{ position: 'relative' }}>
        {/* Floating animated elements */}
        <FloatingElement sx={{ top: -20, left: '5%', animationDelay: '0s' }}>
          <GrassIcon sx={{ color: '#4caf50', fontSize: 40 }} />
        </FloatingElement>
        <FloatingElement sx={{ top: 10, right: '10%', animationDelay: '1s' }}>
          <LocalFloristIcon sx={{ color: '#8bc34a', fontSize: 36 }} />
        </FloatingElement>
        <FloatingElement sx={{ top: 100, right: '5%', animationDelay: '2s' }}>
          <WbSunnyIcon sx={{ color: '#ffc107', fontSize: 48 }} />
        </FloatingElement>
        <FloatingElement sx={{ top: 80, left: '8%', animationDelay: '1.5s' }}>
          <CloudIcon sx={{ color: '#90caf9', fontSize: 42 }} />
        </FloatingElement>
        
        <Paper 
          elevation={3} 
          sx={{ 
            p: 4, 
            mb: 4, 
            backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.8)), url(/farm-background.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderRadius: '16px',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(135deg, rgba(139, 195, 74, 0.2) 0%, rgba(76, 175, 80, 0.2) 100%)',
              zIndex: 0
            }
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography variant="h3" component="h1" gutterBottom align="center" 
              sx={{ 
                fontWeight: 700, 
                color: '#2e7d32',
                textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
              }}>
              {t('SmartFarm AI Dashboard')}
            </Typography>
            <Typography variant="h6" align="center" color="text.secondary" paragraph
              sx={{ 
                maxWidth: '800px', 
                mx: 'auto',
                animation: `${pulse} 4s infinite ease-in-out`
              }}>
              {t('Make data-driven farming decisions with our advanced prediction and optimization tools')}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Button 
                variant="contained" 
                color="primary" 
                size="large" 
                component={RouterLink} 
                to="/predict"
                sx={{ 
                  mr: 2, 
                  borderRadius: '28px', 
                  px: 4,
                  background: 'linear-gradient(45deg, #2e7d32 30%, #4caf50 90%)',
                  boxShadow: '0 3px 5px 2px rgba(76, 175, 80, .3)',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: '0 6px 10px 4px rgba(76, 175, 80, .3)',
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AnimatedIcon animation={growAndShrink} sx={{ mr: 1 }}>
                    <AgricultureIcon />
                  </AnimatedIcon>
                  {t('Predict')}
                </Box>
              </Button>
              <Button 
                variant="outlined" 
                color="primary" 
                size="large" 
                component={RouterLink} 
                to="/visualize"
                sx={{ 
                  borderRadius: '28px', 
                  px: 4,
                  borderWidth: '2px',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    borderWidth: '2px',
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AnimatedIcon animation={rotate} sx={{ mr: 1 }}>
                    <BarChartIcon />
                  </AnimatedIcon>
                  {t('View Analytics')}
                </Box>
              </Button>
            </Box>
          </Box>
        </Paper>

        <Typography variant="h4" component="h2" gutterBottom sx={{ 
          textAlign: 'center', 
          color: '#2e7d32',
          fontWeight: 700,
          position: 'relative',
          '&::after': {
            content: '""',
            display: 'block',
            width: '80px',
            height: '4px',
            background: 'linear-gradient(90deg, #4caf50, #8bc34a)',
            margin: '8px auto',
            borderRadius: '2px'
          }
        }}>
          {t('Features')}
        </Typography>
        
        <Grid container spacing={3}>
          {featureCards.map((card, index) => (
            <Grid item xs={12} sm={6} md={4} key={index} 
              sx={{ 
                transform: 'translateY(20px)',
                opacity: 0,
                animation: `${keyframes`
                  from { 
                    opacity: 0;
                    transform: translateY(20px);
                  }
                  to { 
                    opacity: 1;
                    transform: translateY(0);
                  }
                `} 0.5s forwards`,
                animationDelay: `${index * 0.1}s`
              }}
            >
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid rgba(76, 175, 80, 0.2)',
                  background: 'linear-gradient(135deg, #ffffff 0%, #f9f9f9 100%)',
                  '&:hover': {
                    transform: 'translateY(-8px) scale(1.02)',
                    boxShadow: '0 12px 20px rgba(76, 175, 80, 0.2)',
                    '& .card-icon': {
                      transform: 'scale(1.1) rotate(5deg)'
                    }
                  }
                }}
              >
                <CardContent sx={{ flexGrow: 1, position: 'relative' }}>
                  <Box 
                    className="card-icon"
                    sx={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      mb: 2,
                      transition: 'transform 0.3s ease',
                      transform: 'scale(1) rotate(0deg)',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        background: 'rgba(76, 175, 80, 0.1)',
                        zIndex: 0,
                        top: '20px',
                        animation: `${pulse} 3s infinite ease-in-out`
                      }
                    }}
                  >
                    <AnimatedIcon animation={index % 2 === 0 ? float : growAndShrink} sx={{ zIndex: 1 }}>
                      {React.cloneElement(card.icon, { fontSize: 'large', sx: { color: theme.palette.primary.main, fontSize: 40 } })}
                    </AnimatedIcon>
                  </Box>
                  <Typography 
                    gutterBottom 
                    variant="h5" 
                    component="h2" 
                    align="center"
                    sx={{ 
                      fontWeight: 600,
                      color: '#2e7d32'
                    }}
                  >
                    {card.title}
                  </Typography>
                  <Typography 
                    align="center"
                    sx={{ 
                      color: 'text.secondary',
                      fontSize: '0.95rem'
                    }}
                  >
                    {card.description}
                  </Typography>
                </CardContent>
                <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', background: 'rgba(76, 175, 80, 0.05)' }}>
                  <Button 
                    size="medium" 
                    variant="outlined"
                    color="primary" 
                    component={RouterLink} 
                    to={card.link}
                    sx={{
                      borderRadius: '20px',
                      px: 3,
                      '&:hover': {
                        background: 'rgba(76, 175, 80, 0.1)'
                      }
                    }}
                  >
                    {t('Learn More')}
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
        
        <Paper sx={{ 
          mt: 4, 
          p: 4, 
          borderRadius: '16px',
          background: 'linear-gradient(135deg, #f1f8e9 0%, #e8f5e9 100%)',
          boxShadow: '0 8px 24px rgba(76, 175, 80, 0.15)',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: '150px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(139, 195, 74, 0.2) 0%, rgba(139, 195, 74, 0) 70%)',
            borderRadius: '50%'
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '120px',
            height: '120px',
            background: 'radial-gradient(circle, rgba(76, 175, 80, 0.15) 0%, rgba(76, 175, 80, 0) 70%)',
            borderRadius: '50%'
          }
        }}>
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Typography variant="h5" gutterBottom sx={{ 
              color: '#2e7d32',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center'
            }}>
              <AnimatedIcon animation={growAndShrink} sx={{ mr: 1 }}>
                <GrassIcon sx={{ color: '#4caf50', fontSize: 28 }} />
              </AnimatedIcon>
              {t('About This Project')}
            </Typography>
            <Typography variant="body1" paragraph sx={{ 
              fontSize: '1.05rem',
              lineHeight: 1.6,
              color: 'rgba(0, 0, 0, 0.7)'
            }}>
              {t('This AI-driven Crop Yield Prediction and Optimization Web Application uses machine learning models trained on ~20K records of agricultural data to provide farmers with actionable insights.')}
            </Typography>
            <Typography variant="body1" paragraph sx={{ 
              fontSize: '1.05rem',
              lineHeight: 1.6,
              color: 'rgba(0, 0, 0, 0.7)'
            }}>
              {t('Our models consider factors like crop type, soil health, weather conditions, irrigation, fertilizer usage, and satellite data to make accurate predictions and provide optimization recommendations.')}
            </Typography>
            <Typography variant="body1" sx={{ 
              fontSize: '1.05rem',
              lineHeight: 1.6,
              color: 'rgba(0, 0, 0, 0.7)'
            }}>
              {t('The application is designed to be farmer-friendly with multilingual support and works on mobile devices even with limited connectivity.')}
            </Typography>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Dashboard;