import axios from 'axios';

const API_BASE_URL = 'http://localhost:5002/api'; // Adjust based on your backend URL

class AuthService {
  constructor() {
    this.token = localStorage.getItem('token');
    this.user = JSON.parse(localStorage.getItem('user') || 'null');
  }

  // Set up axios defaults
  setupAxiosDefaults() {
    if (this.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`;
    }
  }

  // Login user
  async login(email, password) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      }, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.data.token) {
        this.token = response.data.token;
        this.user = response.data.user;
        
        // Store in localStorage
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
        
        // Set up axios defaults
        this.setupAxiosDefaults();
        
        return { 
          success: true, 
          user: this.user,
          requiresPasscode: response.data.requiresPasscode || false
        };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle different types of errors
      if (error.code === 'ECONNABORTED') {
        return { 
          success: false, 
          error: 'Request timeout. Please check your internet connection and try again.' 
        };
      } else if (error.code === 'ERR_NETWORK') {
        return { 
          success: false, 
          error: 'Network error. Please check if the server is running and try again.' 
        };
      } else if (error.response?.status === 401) {
        return { 
          success: false, 
          error: 'Invalid email or password' 
        };
      } else if (error.response?.status === 500) {
        return { 
          success: false, 
          error: 'Server error. Please try again later.' 
        };
      } else {
        return { 
          success: false, 
          error: error.response?.data?.message || 'Login failed. Please try again.' 
        };
      }
    }
  }

  // Register user
  async register(userData) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, userData, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.data.token) {
        this.token = response.data.token;
        this.user = response.data.user;
        
        // Store in localStorage
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
        
        // Set up axios defaults
        this.setupAxiosDefaults();
        
        return { success: true, user: this.user };
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle different types of errors
      if (error.code === 'ECONNABORTED') {
        return { 
          success: false, 
          error: 'Request timeout. Please check your internet connection and try again.' 
        };
      } else if (error.code === 'ERR_NETWORK') {
        return { 
          success: false, 
          error: 'Network error. Please check if the server is running and try again.' 
        };
      } else if (error.response?.status === 400) {
        return { 
          success: false, 
          error: error.response.data.message || 'Invalid data provided' 
        };
      } else if (error.response?.status === 500) {
        return { 
          success: false, 
          error: 'Server error. Please try again later.' 
        };
      } else {
        return { 
          success: false, 
          error: error.response?.data?.message || 'Registration failed. Please try again.' 
        };
      }
    }
  }

  // Logout user
  logout() {
    this.token = null;
    this.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('selectedPatient');
    delete axios.defaults.headers.common['Authorization'];
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.token;
  }

  // Get current user
  getCurrentUser() {
    return this.user;
  }

  // Get token
  getToken() {
    return this.token;
  }

  // Update user profile
  async updateProfile(userData) {
    try {
      const response = await axios.put(`${API_BASE_URL}/auth/profile`, userData);
      this.user = response.data.user;
      localStorage.setItem('user', JSON.stringify(this.user));
      return { success: true, user: this.user };
    } catch (error) {
      console.error('Profile update error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Profile update failed' 
      };
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await axios.put(`${API_BASE_URL}/auth/change-password`, {
        currentPassword,
        newPassword
      });
      return { success: true };
    } catch (error) {
      console.error('Password change error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Password change failed' 
      };
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/forgot-password`, {
        email
      });
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Forgot password error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to send reset email' 
      };
    }
  }

  // Reset password
  async resetPassword(token, newPassword) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/reset-password`, {
        token,
        newPassword
      });
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Reset password error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Password reset failed' 
      };
    }
  }

  // Setup passcode (4-digit PIN) - supports profile-specific passcodes
  async setupPasscode(passcode, confirmPasscode, profileType = 'self', patientId = null) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/setup-passcode`, {
        passcode,
        confirmPasscode,
        profileType,
        patientId
      });
      
      if (response.data.user) {
        this.user = response.data.user;
        localStorage.setItem('user', JSON.stringify(this.user));
      }
      
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error('Setup passcode error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Passcode setup failed' 
      };
    }
  }

  // Verify passcode (4-digit PIN) - supports profile-specific passcodes
  async verifyPasscode(passcode, profileType = 'self', patientId = null) {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/verify-passcode`, {
        passcode,
        profileType,
        patientId
      });
      
      if (response.data.token) {
        this.token = response.data.token;
        this.user = response.data.user;
        localStorage.setItem('token', this.token);
        localStorage.setItem('user', JSON.stringify(this.user));
        this.setupAxiosDefaults();
      }
      
      return { success: true, user: this.user };
    } catch (error) {
      console.error('Verify passcode error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Invalid passcode' 
      };
    }
  }

  // Check if profile has passcode set
  async checkPasscodeStatus(profileType = 'self', patientId = null) {
    try {
      let url = `${API_BASE_URL}/auth/check-passcode-status?profileType=${profileType}`;
      if (patientId) {
        url += `&patientId=${patientId}`;
      }
      const response = await axios.get(url);
      return { success: true, hasPasscode: response.data.hasPasscode };
    } catch (error) {
      console.error('Check passcode status error:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Failed to check passcode status' 
      };
    }
  }
}

// Create and export a singleton instance
const authService = new AuthService();
export default authService;
