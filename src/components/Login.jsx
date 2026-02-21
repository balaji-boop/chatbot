import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Link,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider,
  Container,
  Paper,
  Grid,
  Chip,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Login as LoginIcon,
  PersonAdd,
  Person,
  HealthAndSafety,
  Psychology,
  LocalHospital,
  Favorite,
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const { login, register, logout } = useAuth();
  const navigate = useNavigate();

  // clear session on mount
  useEffect(() => {
    logout();
  }, []);
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const location = useLocation();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    // Password validation - Alphanumeric only
    if (!/^[a-zA-Z0-9]+$/.test(formData.password)) {
      setError('Password must contain only letters and numbers (no special characters)');
      setLoading(false);
      return;
    }

    if (isSignup) {
      // Signup validation
      if (!formData.firstName) {
        setError('Please enter your first name');
        setLoading(false);
        return;
      }

      // Name validation - Alpha only
      if (!/^[a-zA-Z\s]+$/.test(formData.firstName)) {
        setError('Name must contain only letters and spaces');
        setLoading(false);
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }

      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters long');
        setLoading(false);
        return;
      }

      if (!formData.agreeToTerms) {
        setError('Please agree to the terms and conditions');
        setLoading(false);
        return;
      }

      try {
        const result = await register(formData);
        
        if (result.success) {
          toast.success('Account created successfully!');
          // Redirect to Dashboard after signup
          navigate('/dashboard');
        } else {
          setError(result.error);
          toast.error(result.error);
        }
      } catch (err) {
        setError('An unexpected error occurred');
        toast.error('Registration failed');
      } finally {
        setLoading(false);
      }
    } else {
      // Login
      try {
        const result = await login(formData.email, formData.password);
        
        if (result.success) {
          // Verify password again to ensure it matches strict criteria
           if (!/^[a-zA-Z0-9]+$/.test(formData.password)) {
             setError('Password must contain only letters and numbers');
             setLoading(false);
             return;
           }

          toast.success('Login successful!');
          
          if (result.requiresPasscode) {
            // Navigate to passcode verification if required
            navigate('/verify-passcode');
          } else {
            // Otherwise go directly to dashboard
            navigate('/dashboard');
          }
        } else {
          setError(result.error);
          toast.error(result.error);
        }
      } catch (err) {
        console.error('Login error:', err);
        setError('An unexpected error occurred');
        toast.error('Login failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const toggleMode = () => {
    setIsSignup(!isSignup);
    setError('');
    setFormData({
      email: '',
      password: '',
      firstName: '',
      confirmPassword: '',
      agreeToTerms: false,
    });
  };

  return (
    <>
      <style>
        {`
          body, html {
            margin: 0 !important;
            padding: 0 !important;
            height: 100vh !important;
            width: 100vw !important;
            overflow: hidden;
          }
        `}
      </style>
      <Box
        sx={{
          minHeight: '100vh',
          height: '100vh',
          width: '100vw',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          margin: 0,
          padding: 0,
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          animation: 'float 20s ease-in-out infinite',
        },
        '@keyframes float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      }}
    >
      <Container maxWidth="lg" sx={{ 
        position: 'relative', 
        zIndex: 1,
        height: '100vh',
        display: 'flex',
        alignItems: 'center'
      }}>
        <Grid container sx={{ 
          minHeight: '100vh',
          height: '100vh'
        }}>
          {/* Left Side - Branding */}
          <Grid item xs={12} md={6} sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center',
            alignItems: 'center',
            p: 4,
            color: 'white'
          }}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <Box sx={{ textAlign: 'center', mb: 4 }}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Box
                    sx={{
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      background: 'linear-gradient(45deg, #ffffff, #f0f0f0)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 3,
                      boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                    }}
                  >
                    <HealthAndSafety sx={{ color: '#667eea', fontSize: 60 }} />
                  </Box>
                </motion.div>
                
                <Typography variant="h2" component="h1" gutterBottom sx={{ 
                  fontWeight: 'bold',
                  mb: 2,
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                }}>
                  SmartHealthBot
                </Typography>
                
                <Typography variant="h5" sx={{ 
                  mb: 3,
                  opacity: 0.9,
                  fontWeight: 300
                }}>
                  Your AI-Powered Health Companion
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Chip 
                    icon={<Psychology />} 
                    label="Mental Health" 
                    sx={{ 
                      background: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      backdropFilter: 'blur(10px)'
                    }} 
                  />
                  <Chip 
                    icon={<LocalHospital />} 
                    label="Health Records" 
                    sx={{ 
                      background: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      backdropFilter: 'blur(10px)'
                    }} 
                  />
                  <Chip 
                    icon={<Favorite />} 
                    label="Wellness" 
                    sx={{ 
                      background: 'rgba(255,255,255,0.2)', 
                      color: 'white',
                      backdropFilter: 'blur(10px)'
                    }} 
                  />
                </Box>
              </Box>
            </motion.div>
          </Grid>

          {/* Right Side - Login Form */}
          <Grid item xs={12} md={6} sx={{ 
            display: 'flex', 
            alignItems: 'center',
            justifyContent: 'center',
            p: 4,
            color: 'white'
          }}>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Box sx={{ 
                maxWidth: 450,
                width: '100%',
                textAlign: 'center',
                mb: 4
              }}>
                <Typography variant="h4" component="h2" gutterBottom sx={{ 
                  fontWeight: 'bold',
                  mb: 2,
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                }}>
                  {isSignup ? 'Create Account' : 'Welcome Back'}
                </Typography>
                <Typography variant="h6" sx={{ 
                  opacity: 0.9,
                  fontWeight: 300,
                  mb: 4
                }}>
                  {isSignup ? 'Join SmartHealthBot and start your health journey' : 'Sign in to continue your health journey'}
                </Typography>
              </Box>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Alert severity="error" sx={{ 
                    mb: 3, 
                    borderRadius: 2,
                    background: 'rgba(255, 255, 255, 0.9)',
                    backdropFilter: 'blur(10px)'
                  }}>
                    {error}
                  </Alert>
                </motion.div>
              )}

              <Box component="form" onSubmit={handleSubmit}>
                {isSignup && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    <TextField
                      fullWidth
                      label="First Name"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      margin="normal"
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person sx={{ color: 'white' }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={{ 
                        mb: 3,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255, 255, 255, 0.5)',
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'white',
                          },
                        },
                        '& .MuiInputLabel-root': {
                          color: 'rgba(255, 255, 255, 0.8)',
                          '&.Mui-focused': {
                            color: 'white',
                          },
                        },
                        '& .MuiOutlinedInput-input': {
                          color: 'white',
                          '&::placeholder': {
                            color: 'rgba(255, 255, 255, 0.6)',
                          },
                        },
                      }}
                    />
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <TextField
                    fullWidth
                    label="Email Address"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    margin="normal"
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Email sx={{ color: 'white' }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{ 
                      mb: 3,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'white',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'rgba(255, 255, 255, 0.8)',
                        '&.Mui-focused': {
                          color: 'white',
                        },
                      },
                      '& .MuiOutlinedInput-input': {
                        color: 'white',
                        '&::placeholder': {
                          color: 'rgba(255, 255, 255, 0.6)',
                        },
                      },
                    }}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                >
                  <TextField
                    fullWidth
                    label="Password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    margin="normal"
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock sx={{ color: 'white' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={togglePasswordVisibility}
                            edge="end"
                            sx={{ color: 'white' }}
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ 
                      mb: 3,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 2,
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'rgba(255, 255, 255, 0.5)',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'white',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: 'rgba(255, 255, 255, 0.8)',
                        '&.Mui-focused': {
                          color: 'white',
                        },
                      },
                      '& .MuiOutlinedInput-input': {
                        color: 'white',
                        '&::placeholder': {
                          color: 'rgba(255, 255, 255, 0.6)',
                        },
                      },
                    }}
                  />
                </motion.div>

                {isSignup && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <TextField
                      fullWidth
                      label="Confirm Password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      margin="normal"
                      required
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Lock sx={{ color: 'white' }} />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              aria-label="toggle confirm password visibility"
                              onClick={toggleConfirmPasswordVisibility}
                              edge="end"
                              sx={{ color: 'white' }}
                            >
                              {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                      sx={{ 
                        mb: 3,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          background: 'rgba(255, 255, 255, 0.1)',
                          backdropFilter: 'blur(10px)',
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'rgba(255, 255, 255, 0.5)',
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'white',
                          },
                        },
                        '& .MuiInputLabel-root': {
                          color: 'rgba(255, 255, 255, 0.8)',
                          '&.Mui-focused': {
                            color: 'white',
                          },
                        },
                        '& .MuiOutlinedInput-input': {
                          color: 'white',
                          '&::placeholder': {
                            color: 'rgba(255, 255, 255, 0.6)',
                          },
                        },
                      }}
                    />
                  </motion.div>
                )}

                {isSignup && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          name="agreeToTerms"
                          checked={formData.agreeToTerms}
                          onChange={handleChange}
                          sx={{ 
                            color: 'white',
                            '&.Mui-checked': {
                              color: 'white',
                            },
                          }}
                        />
                      }
                      label={
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)' }}>
                          I agree to the{' '}
                          <Link href="#" sx={{ textDecoration: 'none', color: 'white', fontWeight: 'bold' }}>
                            Terms and Conditions
                          </Link>{' '}
                          and{' '}
                          <Link href="#" sx={{ textDecoration: 'none', color: 'white', fontWeight: 'bold' }}>
                            Privacy Policy
                          </Link>
                        </Typography>
                      }
                      sx={{ mb: 3 }}
                    />
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                >
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    sx={{
                      mt: 2,
                      mb: 3,
                      py: 2,
                      fontSize: '1.1rem',
                      fontWeight: 'bold',
                      borderRadius: 2,
                      background: 'rgba(255, 255, 255, 0.2)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.3)',
                      color: 'white',
                      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                      '&:hover': {
                        background: 'rgba(255, 255, 255, 0.3)',
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
                        transform: 'translateY(-2px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      <>
                        {isSignup ? (
                          <>
                            <PersonAdd sx={{ mr: 1 }} />
                            Create Account
                          </>
                        ) : (
                          <>
                            <LoginIcon sx={{ mr: 1 }} />
                            Sign In
                          </>
                        )}
                      </>
                    )}
                  </Button>
                </motion.div>

                {!isSignup && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                  >
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                      <Link
                        component={RouterLink}
                        to="/forgot-password"
                        variant="body2"
                        sx={{ 
                          textDecoration: 'none',
                          color: 'rgba(255, 255, 255, 0.9)',
                          fontWeight: 500,
                          '&:hover': {
                            textDecoration: 'underline',
                            color: 'white',
                          },
                        }}
                      >
                        Forgot your password?
                      </Link>
                    </Box>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
                >
                  <Divider sx={{ 
                    my: 3,
                    '&::before, &::after': {
                      borderColor: 'rgba(255, 255, 255, 0.3)',
                    },
                  }}>
                    <Typography variant="body2" sx={{ 
                      px: 2,
                      color: 'rgba(255, 255, 255, 0.8)',
                      background: 'rgba(255, 255, 255, 0.1)',
                      borderRadius: 1,
                    }}>
                      OR
                    </Typography>
                  </Divider>

                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ 
                      mb: 1,
                      color: 'rgba(255, 255, 255, 0.8)',
                    }}>
                      {isSignup ? 'Already have an account?' : "Don't have an account?"}
                    </Typography>
                    <Link
                      component="button"
                      variant="body2"
                      onClick={toggleMode}
                      sx={{ 
                        fontWeight: 'bold', 
                        textDecoration: 'none',
                        color: 'white',
                        cursor: 'pointer',
                        background: 'none',
                        border: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                          color: 'rgba(255, 255, 255, 0.8)',
                        },
                      }}
                    >
                      {isSignup ? 'Sign in here' : 'Create one here'}
                    </Link>
                  </Box>
                </motion.div>
              </Box>
            </motion.div>
          </Grid>
        </Grid>
      </Container>
    </Box>
    </>
  );
};

export default Login;
