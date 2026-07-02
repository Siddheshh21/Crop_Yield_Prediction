import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Button, 
  Typography, 
  Container, 
  Paper, 
  ToggleButtonGroup, 
  ToggleButton,
  Fade
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import TranslateIcon from '@mui/icons-material/Translate';
import farmBackground from '../assets/farm-background.svg';

// Styled components
const WelcomeContainer = styled(Container)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  backgroundImage: `url(${farmBackground})`,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  padding: theme.spacing(4),
  position: 'relative',
}));

const ContentPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(6),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  backgroundColor: 'rgba(255, 255, 255, 0.9)',
  borderRadius: theme.spacing(2),
  boxShadow: theme.shadows[10],
  maxWidth: '600px',
  width: '100%',
}));

const BrandName = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  marginBottom: theme.spacing(1),
  color: theme.palette.primary.main,
  textAlign: 'center',
}));

const Tagline = styled(Typography)(({ theme }) => ({
  marginBottom: theme.spacing(4),
  color: theme.palette.text.secondary,
  textAlign: 'center',
}));

const GetStartedButton = styled(Button)(({ theme }) => ({
  marginTop: theme.spacing(4),
  padding: theme.spacing(1.5, 4),
  fontSize: '1.1rem',
  borderRadius: theme.spacing(3),
}));

const LanguageToggle = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(2),
  right: theme.spacing(2),
  zIndex: 10,
}));

const WelcomeScreen = () => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('en');

  const handleLanguageChange = (event, newLanguage) => {
    if (newLanguage !== null) {
      setLanguage(newLanguage);
      // Here you would implement the actual language change logic
      // using the translation API
    }
  };

  const handleGetStarted = () => {
    navigate('/predict');
  };

  // Translations object (would be expanded with actual translations)
  const translations = {
    en: {
      brandName: 'SmartFarmAI',
      tagline: 'Predict, Optimize, Prosper.',
      getStarted: 'Get Started',
    },
    hi: {
      brandName: 'स्मार्टफार्मAI',
      tagline: 'भविष्यवाणी करें, अनुकूलित करें, समृद्ध हों।',
      getStarted: 'शुरू करें',
    },
    te: {
      brandName: 'స్మార్ట్ఫార్మ్AI',
      tagline: 'అంచనా వేయండి, అనుకూలీకరించండి, వర్ధిల్లండి.',
      getStarted: 'ప్రారంభించండి',
    },
  };

  const t = translations[language] || translations.en;

  return (
    <Fade in={true} timeout={1000}>
      <WelcomeContainer maxWidth={false}>
        <LanguageToggle>
          <ToggleButtonGroup
            value={language}
            exclusive
            onChange={handleLanguageChange}
            aria-label="language selection"
            size="small"
            color="primary"
          >
            <ToggleButton value="en" aria-label="English">
              <TranslateIcon fontSize="small" sx={{ mr: 1 }} />
              EN
            </ToggleButton>
            <ToggleButton value="hi" aria-label="Hindi">
              <TranslateIcon fontSize="small" sx={{ mr: 1 }} />
              HI
            </ToggleButton>
            <ToggleButton value="te" aria-label="Telugu">
              <TranslateIcon fontSize="small" sx={{ mr: 1 }} />
              TE
            </ToggleButton>
          </ToggleButtonGroup>
        </LanguageToggle>

        <ContentPaper elevation={3}>
          <BrandName variant="h2" component="h1">
            {t.brandName}
          </BrandName>
          <Tagline variant="h5" component="h2">
            {t.tagline}
          </Tagline>
          <GetStartedButton
            variant="contained"
            color="primary"
            size="large"
            endIcon={<ArrowForwardIcon />}
            onClick={handleGetStarted}
          >
            {t.getStarted}
          </GetStartedButton>
        </ContentPaper>
      </WelcomeContainer>
    </Fade>
  );
};

export default WelcomeScreen;