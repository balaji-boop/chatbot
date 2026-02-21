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

const PasscodeSetup = () => {
  const [passcode, setPasscode] = useState(['', '', '', '']);
  const [confirmPasscode, setConfirmPasscode] = useState(['', '', '', '']);
  const [isConfirming, setIsConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { setupPasscode, user } = useAuth();
  
  // Get profile info from URL params or location state
  const profileType = searchParams.get('profileType') || location.state?.profileType || 'self';
  const patientId = searchParams.get('patientId') ? parseInt(searchParams.get('patientId')) : location.state?.patientId || null;
  const profileName = searchParams.get('profileName') || location.state?.profileName || user?.firstName || 'Your Profile';
  
  const inputRefs = useRef([]);
  const confirmInputRefs = useRef([]);

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleInputChange = (index, value, isConfirm = false) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;
    
    const state = isConfirm ? confirmPasscode : passcode;
    const setState = isConfirm ? setConfirmPasscode : setPasscode;
    const refs = isConfirm ? confirmInputRefs.current : inputRefs.current;
    
    const newValue = [...state];
    newValue[index] = value;
    setState(newValue);
    
    // Clear error when user starts typing
    if (error) setError('');
    
    // Auto-focus next input
    if (value && index < 3 && refs[index + 1]) {
      refs[index + 1].focus();
    }
    
    // If all fields filled and it's the confirm step, auto-submit
    if (isConfirm && newValue.every(v => v !== '') && newValue.join('').length === 4) {
      handleConfirm();
    }
  };

  const handleKeyDown = (index, e, isConfirm = false) => {
    const state = isConfirm ? confirmPasscode : passcode;
    const setState = isConfirm ? setConfirmPasscode : setPasscode;
    const refs = isConfirm ? confirmInputRefs.current : inputRefs.current;
    
    if (e.key === 'Backspace' && !state[index] && index > 0) {
      refs[index - 1].focus();
    }
  };

  const handlePaste = (e, isConfirm = false) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 4);
    
    if (!/^\d{1,4}$/.test(pastedData)) return;
    
    const setState = isConfirm ? setConfirmPasscode : setPasscode;
    const refs = isConfirm ? confirmInputRefs.current : inputRefs.current;
    
    const newValue = [...(isConfirm ? confirmPasscode : passcode)];
    pastedData.split('').forEach((char, i) => {
      if (i < 4) newValue[i] = char;
    });
    
    setState(newValue);
    
    // Focus next empty input or last input
    const nextIndex = Math.min(pastedData.length, 3);
    if (refs[nextIndex]) {
      refs[nextIndex].focus();
    }
  };

  const handleSubmit = () => {
    const passcodeStr = passcode.join('');
    
    if (passcodeStr.length !== 4) {
      setError('Please enter a 4-digit passcode');
      return;
    }
    
    setIsConfirming(true);
    // Focus first confirm input
    setTimeout(() => {
      if (confirmInputRefs.current[0]) {
        confirmInputRefs.current[0].focus();
      }
    }, 100);
  };

  const handleConfirm = async () => {
    const passcodeStr = passcode.join('');
    const confirmPasscodeStr = confirmPasscode.join('');
    
    if (confirmPasscodeStr.length !== 4) {
      setError('Please confirm your 4-digit passcode');
      return;
    }
    
    if (passcodeStr !== confirmPasscodeStr) {
      setError('Passcodes do not match. Please try again.');
      setConfirmPasscode(['', '', '', '']);
      // Focus first confirm input
      if (confirmInputRefs.current[0]) {
        confirmInputRefs.current[0].focus();
      }
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const result = await setupPasscode(passcodeStr, confirmPasscodeStr, profileType, patientId);
      
      if (result.success) {
        toast.success(`Passcode set successfully for ${profileName}!`);
        navigate('/dashboard');
      } else {
        setError(result.error || 'Failed to set passcode');
        toast.error(result.error || 'Failed to set passcode');
      }
    } catch (err) {
      setError('An unexpected error occurred');
      toast.error('Failed to set passcode');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setIsConfirming(false);
    setConfirmPasscode(['', '', '', '']);
    setError('');
    // Focus last passcode input
    if (inputRefs.current[3]) {
      inputRefs.current[3].focus();
    }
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
                {isConfirming ? 'Confirm Your Passcode' : 'Set Your Passcode'}
              </Typography>
              
              <Typography variant="body2" color="primary" sx={{ mb: 1, fontWeight: 'medium' }}>
                For: {profileName}
              </Typography>
              
              <Typography variant="body1" color="text.secondary">
                {isConfirming
                  ? 'Please re-enter your 4-digit passcode to confirm'
                  : 'Create a 4-digit passcode for this profile'}
              </Typography>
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
                {(isConfirming ? confirmPasscode : passcode).map((digit, index) => (
                  <TextField
                    key={index}
                    inputRef={(el) => {
                      const refs = isConfirming ? confirmInputRefs.current : inputRefs.current;
                      refs[index] = el;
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
                    onChange={(e) => handleInputChange(index, e.target.value, isConfirming)}
                    onKeyDown={(e) => handleKeyDown(index, e, isConfirming)}
                    onPaste={(e) => handlePaste(e, isConfirming)}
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

            <Box sx={{ display: 'flex', gap: 2 }}>
              {isConfirming && (
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={handleBack}
                  disabled={loading}
                  sx={{ py: 1.5 }}
                >
                  Back
                </Button>
              )}
              
              <Button
                fullWidth
                variant="contained"
                onClick={isConfirming ? handleConfirm : handleSubmit}
                disabled={loading || (isConfirming ? confirmPasscode.some(d => !d) : passcode.some(d => !d))}
                sx={{
                  py: 1.5,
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
                ) : isConfirming ? (
                  'Confirm Passcode'
                ) : (
                  'Continue'
                )}
              </Button>
            </Box>

            {!isConfirming && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
                This passcode will be required every time you log in
              </Typography>
            )}
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default PasscodeSetup;

