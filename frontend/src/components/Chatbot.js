import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, 
  TextField, 
  IconButton, 
  Typography, 
  Paper, 
  Avatar, 
  Chip,
  Fade,
  CircularProgress,
  Alert,
  Fab,
  Zoom,
  Button
} from '@mui/material';
import {
  Send as SendIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  SmartToy as BotIcon,
  SmartToy,
  Person as PersonIcon,
  Clear as ClearIcon,
  VolumeUp as VolumeIcon,
  Agriculture,
  Cloud,
  Science,
  Spa
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const Chatbot = () => {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [error, setError] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true;
      recognitionInstance.lang = 'hi-IN'; // Default to Hindi for voice input
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
        setError(null);
      };
      
      recognitionInstance.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          } else {
            interimTranscript += transcript;
          }
        }
        
        if (finalTranscript) {
          setInputMessage(finalTranscript);
        }
      };
      
      recognitionInstance.onerror = (event) => {
        setError('Speech recognition error: ' + event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(recognitionInstance);
    } else {
      setError('Speech recognition is not supported in your browser.');
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load chat history on component mount
  useEffect(() => {
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/chatbot/history?limit=10');
      if (response.data.history) {
        const formattedMessages = response.data.history.map(item => ([
          { text: item.user_message, sender: 'user', timestamp: item.timestamp },
          { text: item.ai_response, sender: 'bot', timestamp: item.timestamp }
        ])).flat();
        setMessages(formattedMessages);
      }
    } catch (error) {
      console.error('Error loading chat history:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to chat
    const newUserMessage = {
      text: userMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:5000/api/chatbot', {
        message: userMessage
      });

      const botMessage = {
        text: response.data.response,
        sender: 'bot',
        timestamp: response.data.timestamp,
        confidence: response.data.confidence,
        language: response.data.language
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date().toISOString(),
        error: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (!recognition) {
      setError('Speech recognition is not available.');
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
    }
  };

  const clearChat = async () => {
    try {
      await axios.post('http://localhost:5000/api/chatbot/clear');
      setMessages([]);
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const formatMessageTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Paper 
      elevation={8} 
      sx={{ 
        height: '100vh', 
        display: 'flex', 
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '20px',
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <Paper elevation={0} sx={{ 
        p: 3, 
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: 1, 
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 0
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ 
              width: 40, 
              height: 40, 
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: '#fff'
            }}>
              <BotIcon />
            </Avatar>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#fff' }}>
                {t('Farmer Query Support')}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                AI-Powered Agricultural Assistant
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={clearChat} sx={{ color: 'white' }}>
            <ClearIcon />
          </IconButton>
        </Box>
      </Paper>

      {/* Chat Messages */}
      <Box sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        p: 2,
        background: 'rgba(255, 255, 255, 0.1)'
      }}>
        {messages.length === 0 && (
          <Fade in={true}>
            <Box sx={{ 
              textAlign: 'center', 
              mt: 4,
              p: 4,
              background: 'rgba(255, 255, 255, 0.9)',
              borderRadius: 3,
              maxWidth: 600,
              mx: 'auto'
            }}>
              <Avatar sx={{ 
                width: 80, 
                height: 80, 
                mx: 'auto', 
                mb: 2,
                bgcolor: '#4CAF50'
              }}>
                <BotIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Typography variant="h5" gutterBottom color="primary">
                Welcome to Farmer Query Support!
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                I'm your AI-powered agricultural assistant. I can help you with:
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mb: 2 }}>
                <Chip icon={<SmartToy />} label="Crop Yield Prediction" size="small" />
                <Chip icon={<SmartToy />} label="Weather Advice" size="small" />
                <Chip icon={<SmartToy />} label="Soil Health" size="small" />
                <Chip icon={<SmartToy />} label="Pest Management" size="small" />
                <Chip icon={<SmartToy />} label="Fertilizer Guidance" size="small" />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Type your question below or use the microphone for voice input. 
                I understand both English and Hindi!
              </Typography>
            </Box>
          </Fade>
        )}

        {messages.map((message, index) => (
          <Fade in={true} timeout={500} key={index}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
              mb: 2
            }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'flex-start',
                maxWidth: '75%'
              }}>
                {message.sender === 'bot' && (
                  <Avatar sx={{ 
                    width: 32, 
                    height: 32, 
                    mr: 1,
                    bgcolor: message.error ? 'error.main' : 'primary.main'
                  }}>
                    {message.error ? <ClearIcon /> : <BotIcon />}
                  </Avatar>
                )}
                
                <Paper elevation={3} sx={{ 
                  p: 2,
                  background: message.sender === 'user' 
                    ? 'rgba(255, 255, 255, 0.9)' 
                    : 'rgba(255, 255, 255, 0.15)',
                  color: message.sender === 'user' ? '#333' : '#fff',
                  borderRadius: message.sender === 'user' ? '20px 20px 5px 20px' : '20px 20px 20px 5px',
                  backdropFilter: 'blur(10px)',
                  border: message.sender === 'user' 
                    ? '1px solid rgba(255, 255, 255, 0.3)' 
                    : '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <Box display="flex" alignItems="center" gap={1} mb={1}>
                    {message.sender === 'bot' && <SmartToy sx={{ fontSize: 16, color: '#fff' }} />}
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      {formatMessageTime(message.timestamp)}
                    </Typography>
                  </Box>
                  <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', fontSize: '0.95rem', lineHeight: 1.4 }}>
                    {message.text}
                  </Typography>
                </Paper>
                
                {message.sender === 'user' && (
                  <Avatar sx={{ 
                    width: 32, 
                    height: 32, 
                    ml: 1,
                    bgcolor: 'secondary.main'
                  }}>
                    <PersonIcon />
                  </Avatar>
                )}
              </Box>
            </Box>
          </Fade>
        ))}

        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }}>
              <BotIcon />
            </Avatar>
            <Paper elevation={1} sx={{ 
              p: 2, 
              background: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
              borderRadius: '20px 20px 20px 5px'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={16} />
                <Typography variant="body2" color="text.secondary">
                  Thinking...
                </Typography>
              </Box>
            </Paper>
          </Box>
        )}
        
        <div ref={messagesEndRef} />
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ m: 2, borderRadius: 2 }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {/* Input Area */}
      <Paper elevation={4} sx={{ 
        p: 3, 
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderTop: 1, 
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 0
      }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
          <IconButton
            color="primary"
            onClick={handleVoiceInput}
            disabled={isLoading}
            sx={{ 
              alignSelf: 'flex-end',
              backgroundColor: isListening ? '#ff4444' : 'rgba(255, 255, 255, 0.2)',
              color: '#fff',
              '&:hover': {
                backgroundColor: isListening ? '#ff2222' : 'rgba(255, 255, 255, 0.3)'
              },
              transition: 'all 0.3s ease',
              animation: isListening ? 'pulse 1.5s infinite' : 'none'
            }}
          >
            {isListening ? <MicOffIcon /> : <MicIcon />}
          </IconButton>
          
          <TextField
            fullWidth
            multiline
            maxRows={3}
            variant="outlined"
            placeholder={isListening ? "Listening... Speak now" : t('Ask me anything about farming...')}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading || isListening}
            sx={{
              '& .MuiOutlinedInput-root': {
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '25px',
                '& fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.3)'
                },
                '&:hover fieldset': {
                  borderColor: 'rgba(255, 255, 255, 0.5)'
                },
                '&.Mui-focused fieldset': {
                  borderColor: '#fff'
                }
              }
            }}
          />
          
          <Button
            variant="contained"
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading || isListening}
            endIcon={<SendIcon />}
            sx={{ 
              alignSelf: 'flex-end',
              borderRadius: '25px',
              backgroundColor: '#4CAF50',
              '&:hover': {
                backgroundColor: '#45a049'
              },
              textTransform: 'none',
              fontWeight: 'bold'
            }}
          >
            {t('Send')}
          </Button>
        </Box>
        
        {isListening && (
          <Alert 
            severity="info" 
            sx={{ 
              mt: 2,
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '15px'
            }}
          >
            🎤 {t('Listening... Speak now')}
          </Alert>
        )}
      </Paper>

      {/* CSS Animation for pulsing microphone */}
      <style jsx>{`
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(244, 67, 54, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(244, 67, 54, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(244, 67, 54, 0);
          }
        }
      `}</style>
    </Paper>
  );
};

export default Chatbot;