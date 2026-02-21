import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuthStatus = () => {
      const token = authService.getToken();
      const userData = authService.getCurrentUser();
      
      if (token && userData) {
        setUser(userData);
        setIsAuthenticated(true);
        authService.setupAxiosDefaults();
      }
      setLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result.success) {
        setUser(result.user);
        // Only set authenticated to true if passcode is not required
        // If passcode is required, authentication will be completed after passcode verification
        setIsAuthenticated(!result.requiresPasscode);
        return { 
          success: true, 
          requiresPasscode: result.requiresPasscode || false 
        };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: 'Login failed' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const result = await authService.register(userData);
      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: 'Registration failed' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateProfile = async (userData) => {
    try {
      const result = await authService.updateProfile(userData);
      if (result.success) {
        setUser(result.user);
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      return { success: false, error: 'Profile update failed' };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const result = await authService.changePassword(currentPassword, newPassword);
      return result;
    } catch (error) {
      return { success: false, error: 'Password change failed' };
    }
  };

  const forgotPassword = async (email) => {
    try {
      const result = await authService.forgotPassword(email);
      return result;
    } catch (error) {
      return { success: false, error: 'Failed to send reset email' };
    }
  };

  const resetPassword = async (token, newPassword) => {
    try {
      const result = await authService.resetPassword(token, newPassword);
      return result;
    } catch (error) {
      return { success: false, error: 'Password reset failed' };
    }
  };

  const setupPasscode = async (passcode, confirmPasscode, profileType = 'self', patientId = null) => {
    setLoading(true);
    try {
      const result = await authService.setupPasscode(passcode, confirmPasscode, profileType, patientId);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    } catch (error) {
      return { success: false, error: 'Passcode setup failed' };
    } finally {
      setLoading(false);
    }
  };

  const verifyPasscode = async (passcode, profileType = 'self', patientId = null) => {
    setLoading(true);
    try {
      const result = await authService.verifyPasscode(passcode, profileType, patientId);
      if (result.success) {
        setUser(result.user);
        setIsAuthenticated(true);
      }
      return result;
    } catch (error) {
      return { success: false, error: 'Passcode verification failed' };
    } finally {
      setLoading(false);
    }
  };

  const checkPasscodeStatus = async (profileType = 'self', patientId = null) => {
    try {
      const result = await authService.checkPasscodeStatus(profileType, patientId);
      return result;
    } catch (error) {
      return { success: false, error: 'Failed to check passcode status' };
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword,
    setupPasscode,
    verifyPasscode,
    checkPasscodeStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
