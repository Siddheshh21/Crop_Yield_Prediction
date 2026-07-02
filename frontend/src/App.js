import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import { useTranslation } from 'react-i18next';

// Import components
import Dashboard from './components/Dashboard';
import PredictionForm from './components/PredictionForm';
import WeatherAlerts from './pages/WeatherAlerts';
import WhatIfAnalysis from './components/WhatIfAnalysis';
import Visualizations from './components/Visualizations';
import ChatbotPage from './pages/ChatbotPage';
import Navbar from './components/Navbar';

// Import i18n configuration
import './i18n';

// Create a theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#4CAF50',
    },
    secondary: {
      main: '#2196F3',
    },
    accent: {
      main: '#FFC107',
    },
    background: {
      default: '#f5f7fa',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 600,
    },
    h2: {
      fontWeight: 600,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: Array(25).fill('none').map((_, i) => 
    i === 0 
      ? 'none' 
      : `0px ${i}px ${i * 2}px rgba(0, 0, 0, ${0.05 + i * 0.01})`
  ),
});

function App() {
  const { t, i18n } = useTranslation();
  
  // Listen for language change events
  useEffect(() => {
    const handleLanguageChange = () => {
      document.documentElement.lang = i18n.language;
      // Force re-render of components
      window.dispatchEvent(new Event('languageChanged'));
    };
    
    // Set initial language
    document.documentElement.lang = i18n.language;
    
    // Add event listener
    window.addEventListener('languageChanged', handleLanguageChange);
    
    // Clean up
    return () => {
      window.removeEventListener('languageChanged', handleLanguageChange);
    };
  }, [i18n]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {/* Hidden Google Translate element */}
      <div id="google_translate_element" style={{ display: 'none' }}></div>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<WelcomeScreen />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/predict" element={<PredictionForm />} />
          <Route path="/weather-alerts" element={<WeatherAlerts />} />
          <Route path="/what-if" element={<WhatIfAnalysis />} />
          <Route path="/visualize" element={<Visualizations />} />
          <Route path="/chatbot" element={<ChatbotPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

// Simple Welcome Screen
const WelcomeScreen = () => {
  const { t } = useTranslation();
  
  return (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: 'linear-gradient(to bottom right, #e8f5e9, #b2dfdb)',
      }}
    >
      <Paper
        elevation={3}
        sx={{
          p: 4,
          maxWidth: 600,
          textAlign: 'center',
          borderRadius: 4,
        }}
      >
        <Typography variant="h3" color="primary" gutterBottom>
          {t('SmartFarm AI')}
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {t('Predict, Optimize, Prosper')}
        </Typography>
        <Typography variant="body1" paragraph>
          {t('Welcome to SmartFarmAI, your intelligent farming assistant. Get accurate crop yield predictions, personalized recommendations, and optimize your farming practices with AI-powered insights.')}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          size="large"
          sx={{ mt: 2 }}
          href="/dashboard"
        >
          {t('Get Started')}
        </Button>
      </Paper>
    </Box>
  );
};

export default App;