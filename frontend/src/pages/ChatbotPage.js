import React from 'react';
import { 
  Box, 
  Container, 
  Paper, 
  Typography,
  Breadcrumbs,
  Link,
  Fade,
  Slide,
  Grid,
  Card,
  CardContent,
  Avatar
} from '@mui/material';
import { 
  Home as HomeIcon, 
  Chat as ChatIcon,
  Psychology as PsychologyIcon,
  Agriculture as AgricultureIcon,
  Mic as MicIcon,
  Speed as SpeedIcon,
  BarChart as BarChartIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import Chatbot from '../components/Chatbot';

const ChatbotPage = () => {
  const { t } = useTranslation();

  return (
    <Box sx={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      {/* Header Section */}
      <Paper elevation={2} sx={{ 
        background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
        color: 'white',
        borderRadius: 0,
        mb: 0
      }}>
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
              <ChatIcon sx={{ fontSize: 40 }} />
              <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold' }}>
                {t('Farmer Query Support')}
              </Typography>
            </Box>
            <Typography variant="h6" sx={{ opacity: 0.9, mb: 2 }}>
              {t('AI-Powered Agricultural Assistant')}
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.8, maxWidth: 600, mx: 'auto' }}>
              {t('Get instant answers about crop yields, weather conditions, soil health, and farming best practices. Our AI assistant understands both English and Hindi!')}
            </Typography>
          </Box>

          {/* Breadcrumbs */}
          <Box sx={{ mt: 3 }}>
            <Breadcrumbs aria-label="breadcrumb" sx={{ color: 'white' }}>
              <Link 
                underline="hover" 
                color="inherit" 
                href="/"
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <HomeIcon sx={{ mr: 0.5, fontSize: 20 }} />
                {t('Home')}
              </Link>
              <Typography color="inherit" sx={{ display: 'flex', alignItems: 'center' }}>
                <ChatIcon sx={{ mr: 0.5, fontSize: 20 }} />
                {t('Chatbot')}
              </Typography>
            </Breadcrumbs>
          </Box>
        </Container>
      </Paper>

      {/* Main Chatbot Section */}
      <Container maxWidth="lg" sx={{ py: 0 }}>
        <Box sx={{ 
          background: 'rgba(255, 255, 255, 0.1)',
          borderRadius: 0,
          overflow: 'hidden'
        }}>
          <Chatbot />
        </Box>
      </Container>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Typography variant="h4" align="center" sx={{ color: 'white', mb: 4, fontWeight: 'bold' }}>
          {t('How Our AI Assistant Helps You')}
        </Typography>
        
        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, 
          gap: 4 
        }}>
          <Paper elevation={3} sx={{ 
            p: 4, 
            textAlign: 'center',
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 3,
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'translateY(-5px)'
            }
          }}>
            <Box sx={{ 
              width: 60, 
              height: 60, 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              mx: 'auto',
              mb: 2
            }}>
              <ChatIcon sx={{ fontSize: 30, color: 'white' }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              {t('Instant Answers')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('Get immediate responses to your farming questions with our advanced AI technology.')}
            </Typography>
          </Paper>

          <Paper elevation={3} sx={{ 
            p: 4, 
            textAlign: 'center',
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 3,
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'translateY(-5px)'
            }
          }}>
            <Box sx={{ 
              width: 60, 
              height: 60, 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              mx: 'auto',
              mb: 2
            }}>
              <ChatIcon sx={{ fontSize: 30, color: 'white' }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              {t('Voice Input')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('Simply speak your questions in Hindi or English - no typing required!')}
            </Typography>
          </Paper>

          <Paper elevation={3} sx={{ 
            p: 4, 
            textAlign: 'center',
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: 3,
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'translateY(-5px)'
            }
          }}>
            <Box sx={{ 
              width: 60, 
              height: 60, 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)',
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              mx: 'auto',
              mb: 2
            }}>
              <ChatIcon sx={{ fontSize: 30, color: 'white' }} />
            </Box>
            <Typography variant="h6" gutterBottom>
              {t('Smart Predictions')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {t('Get accurate crop yield predictions based on weather, soil, and historical data.')}
            </Typography>
          </Paper>
        </Box>
      </Container>

      {/* FAQ Section */}
      <Container maxWidth="lg" sx={{ py: 6, background: 'rgba(255, 255, 255, 0.1)' }}>
        <Typography variant="h4" align="center" sx={{ color: 'white', mb: 4, fontWeight: 'bold' }}>
          {t('Frequently Asked Questions')}
        </Typography>
        
        <Box sx={{ maxWidth: 800, mx: 'auto' }}>
          <Paper elevation={2} sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('What languages does the chatbot support?')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('Our AI assistant supports both English and Hindi. You can speak or type in either language, and the chatbot will respond in the same language.')}
            </Typography>
          </Paper>

          <Paper elevation={2} sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('How accurate are the crop yield predictions?')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('Our predictions are based on advanced machine learning models trained on historical data, weather patterns, soil conditions, and regional factors. Accuracy typically ranges from 85-95%.')}
            </Typography>
          </Paper>

          <Paper elevation={2} sx={{ p: 3, mb: 2, borderRadius: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('Can I ask questions about specific crops?')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('Yes! You can ask about any crop - wheat, rice, corn, soybeans, cotton, and more. The AI assistant has knowledge about various crops suitable for different regions.')}
            </Typography>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default ChatbotPage;