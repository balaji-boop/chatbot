import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Paper,
} from '@mui/material';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock } from '@mui/icons-material';
import patientService from '../services/patientService';

const PasscodeVerification = () => {
  const [passcode, setPasscode] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [profileInfo, setProfileInfo] = useState(null);
  
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { verifyPasscode, logout } = useAuth();
  
  // Load profile info
  useEffect(() => {
    const loadProfileInfo = async () => {
      try {
        const result = await patientService.getSelectedProfile();
        if (result.success) {
          setProfileInfo(result.selectedProfile);
        }
      } catch (error) {
        console.error('Error loading profile info:', error);
      }
    };
    loadProfileInfo();
  }, []);
  
  const inputRefs = useRef([]);

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleInputChange = (index, value) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;
    
    const newValue = [...passcode];
    newValue[index] = value;
    setPasscode(newValue);
    
    // Clear error when user starts typing
    if (error) setError('');
    
    // Auto-focus next input
    if (value && index < 3 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
    
    // Auto-submit when all 4 digits are entered
    if (newValue.every(v => v !== '') && newValue.join('').length === 4) {
      handleVerify(newValue.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !passcode[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 4);
    
    if (!/^\d{1,4}$/.test(pastedData)) return;
    
    const newValue = [...passcode];
    pastedData.split('').forEach((char, i) => {
      if (i < 4) newValue[i] = char;
    });
    
    setPasscode(newValue);
    
    // Auto-submit if 4 digits pasted
    if (pastedData.length === 4) {
      handleVerify(pastedData);
    } else {
      // Focus next empty input or last input
      const nextIndex = Math.min(pastedData.length, 3);
      if (inputRefs.current[nextIndex]) {
        inputRefs.current[nextIndex].focus();
      }
    }
  };

  const handleVerify = async (passcodeStr = null) => {
    const codeToVerify = passcodeStr || passcode.join('');
    
    if (codeToVerify.length !== 4) {
      setError('Please enter a 4-digit passcode');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Get profile info for verification
      const profileType = profileInfo?.profileType || searchParams.get('profileType') || 'self';
      const patientId = (profileInfo?.patientId || searchParams.get('patientId')) 
        ? parseInt(profileInfo?.patientId || searchParams.get('patientId')) 
        : null;
      
      const result = await verifyPasscode(codeToVerify, profileType, patientId);
      
      if (result.success) {
        const profileName = profileInfo?.profileName || searchParams.get('profileName') || 'Profile';
        toast.success(`Passcode verified! Welcome to ${profileName}.`);
        // Navigate to dashboard after successful verification
        navigate('/dashboard');
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        
        if (newAttempts >= 3) {
          setError('Too many failed attempts. Please log in again.');
          toast.error('Too many failed attempts');
          setTimeout(() => {
            logout();
            navigate('/login');
          }, 2000);
        } else {
          setError(result.error || 'Invalid passcode. Please try again.');
          setPasscode(['', '', '', '']);
          // Focus first input after error
          setTimeout(() => {
            if (inputRefs.current[0]) {
              inputRefs.current[0].focus();
            }
          }, 100);
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
      toast.error('Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2,
      }}
    >
      <Container maxWidth="sm">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 4,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(45deg, #667eea, #764ba2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <Lock sx={{ color: 'white', fontSize: 40 }} />
              </Box>
              
              <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Enter Passcode
              </Typography>
              
              {profileInfo && (
                <Typography variant="body2" color="primary" sx={{ mb: 1, fontWeight: 'medium' }}>
                  For: {profileInfo.profileType === 'patient' && profileInfo.patientId ? 'Patient Profile' : 'Your Profile'}
                </Typography>
              )}
              
              <Typography variant="body1" color="text.secondary">
                Please enter your 4-digit passcode to continue
              </Typography>
              
              {attempts > 0 && attempts < 3 && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {3 - attempts} attempt{3 - attempts > 1 ? 's' : ''} remaining
                </Typography>
              )}
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Box sx={{ mb: 4 }}>
              <Box
                sx={{
                  display: 'flex',
                  gap: 2,
                  justifyContent: 'center',
                  mb: 3,
                }}
              >
                {passcode.map((digit, index) => (
                  <TextField
                    key={index}
                    inputRef={(el) => {
                      inputRefs.current[index] = el;
                    }}
                    inputProps={{
                      maxLength: 1,
                      style: {
                        textAlign: 'center',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        padding: '16px',
                      },
                    }}
                    value={digit}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    disabled={loading}
                    sx={{
                      width: 70,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        fontSize: '1.5rem',
                      },
                    }}
                    type="password"
                    autoComplete="off"
                  />
                ))}
              </Box>
            </Box>

            <Button
              fullWidth
              variant="contained"
              onClick={() => handleVerify()}
              disabled={loading || passcode.some(d => !d)}
              sx={{
                py: 1.5,
                mb: 2,
                fontSize: '1.1rem',
                fontWeight: 'bold',
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #5568d3, #654391)',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                'Verify Passcode'
              )}
            </Button>

            <Button
              fullWidth
              variant="text"
              onClick={handleLogout}
              disabled={loading}
              sx={{
                py: 1,
                color: 'text.secondary',
              }}
            >
              Log out and try again
            </Button>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default PasscodeVerification;

