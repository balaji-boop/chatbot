import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  List,
  ListItem,
  ListItemText,
  Paper,
  IconButton,
  Chip,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Send as SendIcon,
  Mic as MicIcon,
  MicOff as MicOffIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  HealthAndSafety as HealthIcon,
  ExpandMore as ExpandMoreIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import aiService from '../services/aiService';
import diseasePredictionService from '../services/diseasePredictionService';

function ChatBot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: 'Hello! I\'m SmartHealthBot, your AI healthcare assistant. I can help you with symptom analysis, health tips, and mental wellness support. How can I assist you today?',
      timestamp: new Date(),
      urgency: 'low'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recognition, setRecognition] = useState(null);
  const [diseasePrediction, setDiseasePrediction] = useState(null);
  const [availableDiseases, setAvailableDiseases] = useState([]);
  const [availableSymptoms, setAvailableSymptoms] = useState([]);
  const messagesEndRef = useRef(null);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = true; // Enable interim results for better text extraction
      recognitionInstance.lang = 'en-US';
      recognitionInstance.maxAlternatives = 3; // Get multiple alternatives for better accuracy
      
      recognitionInstance.onresult = (event) => {
        if (event.results && event.results.length > 0) {
          // Get the most confident result
          let finalTranscript = '';
          for (let i = event.results.length - 1; i >= 0; i--) {
            if (event.results[i].isFinal) {
              finalTranscript = event.results[i][0].transcript;
              break;
            }
          }
          
          // If no final result, use the last result
          if (!finalTranscript && event.results.length > 0) {
            finalTranscript = event.results[event.results.length - 1][0].transcript;
          }
          
          console.log('Voice transcript:', finalTranscript);
          if (finalTranscript.trim()) {
            setInputMessage(finalTranscript.trim());
            toast.success('Voice input captured successfully!');
          } else {
            toast.error('No speech detected. Please try again.');
          }
          setIsListening(false);
          // Don't auto-send, let user review first
        }
      };
      
      recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast.error('Voice recognition failed. Please try again.');
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
      };
      
      recognitionInstance.onstart = () => {
        console.log('Speech recognition started');
        setIsListening(true);
      };
      
      setRecognition(recognitionInstance);
    }
  }, []);

  // Load available diseases and symptoms on component mount
  useEffect(() => {
    loadDiseaseData();
  }, []);

  const loadDiseaseData = async () => {
    try {
      const [diseasesData, symptomsData] = await Promise.all([
        diseasePredictionService.getAvailableDiseases(),
        diseasePredictionService.getAvailableSymptoms()
      ]);

      if (!diseasesData.error) {
        setAvailableDiseases(diseasesData.diseases || []);
      }
      if (!symptomsData.error) {
        setAvailableSymptoms(symptomsData.symptoms || []);
      }
    } catch (error) {
      console.error('Error loading disease data:', error);
    }
  };

  // Auto-scroll to bottom with improved behavior
  useEffect(() => {
    if (messagesEndRef.current) {
      // Use setTimeout to ensure DOM is updated
      setTimeout(() => {
        messagesEndRef.current.scrollIntoView({ 
          behavior: 'smooth',
          block: 'end',
          inline: 'nearest'
        });
      }, 100);
    }
  }, [messages]);

  // Also scroll when processing state changes
  useEffect(() => {
    if (messagesEndRef.current && isProcessing) {
      setTimeout(() => {
        messagesEndRef.current.scrollIntoView({ 
          behavior: 'smooth',
          block: 'end',
          inline: 'nearest'
        });
      }, 100);
    }
  }, [isProcessing]);

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    // Detect if this message was from voice input
    // We can infer this if the message matches the current inputMessage AND isListening was just active, 
    // or we can treat all messages sent while microphone mode was recently active as voice.
    // Simpler approach: if the message argument is different from inputMessage, it came from the suggestion chips.
    // If it matches inputMessage, we check if we were listening.
    // However, the cleanest way without complex state is to just check if `isListening` was true before we stopped it, 
    // but `isListening` is toggled. 
    // Let's use a ref or just rely on a new state `isVoiceInteraction`.
    
    // For now, let's assume if the user used voice input, they might want voice output. 
    // Since we don't have a robust way to track "source" in this function signature without changing it everywhere, 
    // we will assume if the last input was set via voice (which sets inputMessage), we should reply with voice.
    // But `inputMessage` is just string. 
    
    // Better approach: Check if speech synthesis is supported and enabled.
    // Use a simple heuristic: If the user clicked the mic button recently (we can track this), use voice.
    
    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsProcessing(true);

    // Stop listening if we were
    if (isListening) {
      setIsListening(false);
      if (recognition) recognition.stop();
    }

    try {
      // Process with AI service
      const analysis = aiService.processUserInput(message);
      const response = await aiService.generateResponse(analysis);

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: response.message,
        recommendations: response.recommendations,
        urgency: response.urgency,
        followUp: response.followUp,
        timestamp: new Date(),
        analysis: analysis,
        disease: response.disease,
        confidence: response.confidence,
        symptoms: response.symptoms
      };

      setMessages(prev => [...prev, botMessage]);

      // Voice Output Logic
      // 1. Speak the main message
      const utterance = new SpeechSynthesisUtterance(response.message);
      
      // 2. Adjust voice settings (optional)
      // utterance.pitch = 1;
      // utterance.rate = 1;
      
      // 3. Speak
      window.speechSynthesis.cancel(); // Cancel previous speech
      window.speechSynthesis.speak(utterance);

      // Show urgency alert
      if (response.urgency === 'high') {
        toast.error('⚠️ High urgency detected. Please monitor symptoms closely!');
      } else if (response.urgency === 'moderate') {
        toast('⚠️ Moderate urgency. Consider consulting a healthcare provider.', {
          icon: '⚠️',
          style: {
            background: '#f57c00',
            color: '#fff',
          },
        });
      }

    } catch (error) {
      console.error('Error processing message:', error);
      toast.error('Sorry, I encountered an error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVoiceInput = () => {
    if (!recognition) {
      toast.error('Voice recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      toast.success('Voice recording stopped');
    } else {
      try {
        recognition.start();
        toast.success('Listening... Speak now!');
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        toast.error('Failed to start voice recording. Please try again.');
        setIsListening(false);
      }
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return 'error';
      case 'moderate': return 'warning';
      default: return 'success';
    }
  };

  const formatTime = (timestamp) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };



  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column', mb: 2 }}>
        <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 0 }}>
          {/* Header */}
          <Box sx={{ 
            p: 2, 
            borderBottom: 1, 
            borderColor: 'divider',
            backgroundColor: 'primary.main',
            color: 'white'
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: 'white', color: 'primary.main' }}>
                <BotIcon />
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  SmartHealthBot
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  AI Healthcare Assistant & Disease Predictor
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Main Chat Interface */}
          <Box sx={{ height: 'calc(100vh - 200px)', display: 'flex', flexDirection: 'column' }}>
            {/* Messages */}
            <Box sx={{ 
              flex: 1, 
              overflow: 'auto', 
              p: 2,
              backgroundColor: '#f8f9fa',
              scrollBehavior: 'smooth',
              '&::-webkit-scrollbar': {
                width: '8px',
              },
              '&::-webkit-scrollbar-track': {
                background: '#f1f1f1',
                borderRadius: '4px',
              },
              '&::-webkit-scrollbar-thumb': {
                background: '#c1c1c1',
                borderRadius: '4px',
                '&:hover': {
                  background: '#a8a8a8',
                },
              },
            }}>
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Box sx={{ 
                display: 'flex', 
                justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start',
                mb: 2
              }}>
                <Paper
                  sx={{
                    maxWidth: '70%',
                    p: 2,
                    backgroundColor: message.type === 'user' ? 'primary.main' : 'white',
                    color: message.type === 'user' ? 'white' : 'text.primary',
                    borderRadius: 3,
                    boxShadow: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                    <Avatar 
                      sx={{ 
                        width: 32, 
                        height: 32,
                        bgcolor: message.type === 'user' ? 'white' : 'primary.main',
                        color: message.type === 'user' ? 'primary.main' : 'white'
                      }}
                    >
                      {message.type === 'user' ? <PersonIcon /> : <BotIcon />}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="body1" sx={{ mb: 1 }}>
                        {message.content}
                      </Typography>
                      
                      {message.disease && (
                        <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.light', borderRadius: 2, color: 'white' }}>
                          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                            🏥 AI Disease Prediction
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Condition:</strong> {message.disease}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 1 }}>
                            <strong>Confidence:</strong> {(message.confidence * 100).toFixed(1)}%
                          </Typography>
                          <Typography variant="body2">
                            <strong>Symptoms Detected:</strong> {message.symptoms?.join(', ')}
                          </Typography>
                        </Box>
                      )}

                      {message.recommendations && message.recommendations.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                            {message.disease ? 'Precautions & Recommendations:' : 'Recommendations:'}
                          </Typography>
                          <List dense sx={{ p: 0 }}>
                            {message.recommendations.map((rec, index) => (
                              <ListItem key={index} sx={{ p: 0, mb: 0.5 }}>
                                <ListItemText 
                                  primary={`• ${rec}`}
                                  sx={{ 
                                    '& .MuiListItemText-primary': {
                                      fontSize: '0.875rem',
                                      lineHeight: 1.4
                                    }
                                  }}
                                />
                              </ListItem>
                            ))}
                          </List>
                        </Box>
                      )}

                      {message.urgency && (
                        <Box sx={{ mt: 2 }}>
                          <Chip 
                            label={`Urgency: ${message.urgency}`}
                            color={getUrgencyColor(message.urgency)}
                            size="small"
                            variant="outlined"
                          />
                        </Box>
                      )}

                      <Typography variant="caption" sx={{ 
                        display: 'block', 
                        mt: 1, 
                        opacity: 0.7 
                      }}>
                        {formatTime(message.timestamp)}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>

        {isProcessing && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <Paper sx={{ p: 2, borderRadius: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={20} />
                <Typography variant="body2">SmartHealthBot is thinking...</Typography>
              </Box>
            </Paper>
          </Box>
        )}

        <div ref={messagesEndRef} />
      </Box>

            {/* Input Area */}
            <Box sx={{ 
              p: 2, 
              borderTop: 1, 
              borderColor: 'divider',
              backgroundColor: 'white'
            }}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
                <TextField
                  fullWidth
                  multiline
                  maxRows={4}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Describe your symptoms, ask health questions, or request disease prediction..."
                  variant="outlined"
                  size="small"
                  disabled={isProcessing}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 3,
                    }
                  }}
                />
                <IconButton
                  onClick={handleVoiceInput}
                  disabled={isProcessing}
                  sx={{
                    bgcolor: isListening ? 'error.main' : 'primary.main',
                    color: 'white',
                    '&:hover': {
                      bgcolor: isListening ? 'error.dark' : 'primary.dark',
                    }
                  }}
                >
                  {isListening ? <MicOffIcon /> : <MicIcon />}
                </IconButton>
                <Button
                  variant="contained"
                  onClick={() => handleSendMessage()}
                  disabled={!inputMessage.trim() || isProcessing}
                  sx={{ borderRadius: 3, px: 3 }}
                  endIcon={<SendIcon />}
                >
                  Send
                </Button>
              </Box>
              
              {isListening && (
                <Alert severity="info" sx={{ mt: 1 }}>
                  🎤 Listening... Speak clearly into your microphone
                </Alert>
              )}
            </Box>

            {/* Quick Actions */}
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', p: 2 }}>
              {[
                'I have a headache and fever',
                'I feel anxious and can\'t sleep',
                'I need diet advice for diabetes',
                'How to improve sleep quality',
                'I have muscle pain and fatigue',
                'I feel nauseous and dizzy'
              ].map((suggestion) => (
                <Chip
                  key={suggestion}
                  label={suggestion}
                  onClick={() => handleSendMessage(suggestion)}
                  variant="outlined"
                  clickable
                  disabled={isProcessing}
                  sx={{ borderRadius: 2 }}
                />
              ))}
            </Box>

            {/* Available Conditions & Symptoms Info */}
            <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', backgroundColor: '#f8f9fa' }}>
              <Accordion>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="subtitle1" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <InfoIcon />
                    Available Conditions & Symptoms ({availableDiseases.length} diseases, {availableSymptoms.length} symptoms)
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Conditions ({availableDiseases.length})
                      </Typography>
                      <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                        {availableDiseases.slice(0, 20).map((disease, index) => (
                          <Chip
                            key={index}
                            label={disease}
                            size="small"
                            variant="outlined"
                            sx={{ m: 0.5 }}
                          />
                        ))}
                        {availableDiseases.length > 20 && (
                          <Typography variant="caption" color="text.secondary">
                            ... and {availableDiseases.length - 20} more
                          </Typography>
                        )}
                      </Box>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Symptoms ({availableSymptoms.length})
                      </Typography>
                      <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                        {availableSymptoms.slice(0, 20).map((symptom, index) => (
                          <Chip
                            key={index}
                            label={symptom}
                            size="small"
                            variant="outlined"
                            sx={{ m: 0.5 }}
                          />
                        ))}
                        {availableSymptoms.length > 20 && (
                          <Typography variant="caption" color="text.secondary">
                            ... and {availableSymptoms.length - 20} more
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );

}

export default ChatBot;

