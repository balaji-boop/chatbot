import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';

// Components
import Layout from './components/Layout';
import ChatBot from './components/ChatBot';
import Dashboard from './components/Dashboard';
import HealthRecords from './components/HealthRecords';
import DietPlanner from './components/DietPlanner';
import MentalHealth from './components/MentalHealth';
import Login from './components/Login';
import Profiles from './components/Profiles';
import PasscodeSetup from './components/PasscodeSetup';
import PasscodeVerification from './components/PasscodeVerification';
import ProtectedRoute from './components/ProtectedRoute';

// Context
import AuthWrapper from './components/AuthWrapper';

// Create theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#2196f3',
      light: '#64b5f6',
      dark: '#1976d2',
    },
    secondary: {
      main: '#4caf50',
      light: '#81c784',
      dark: '#388e3c',
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthWrapper>
        <Router
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}
        >
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Passcode routes (require authentication but not full auth) */}
            <Route path="/setup-passcode" element={<PasscodeSetup />} />
            <Route path="/verify-passcode" element={<PasscodeVerification />} />
            
            {/* Protected routes */}
            <Route path="/profiles" element={
              <ProtectedRoute>
                <Profiles />
              </ProtectedRoute>
            } />
            <Route path="/" element={
              <ProtectedRoute>
                <Layout>
                  <ChatBot />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/health-records" element={
              <ProtectedRoute>
                <Layout>
                  <HealthRecords />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/diet-planner" element={
              <ProtectedRoute>
                <Layout>
                  <DietPlanner />
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/mental-health" element={
              <ProtectedRoute>
                <Layout>
                  <MentalHealth />
                </Layout>
              </ProtectedRoute>
            } />
          </Routes>
        </Router>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </AuthWrapper>
    </ThemeProvider>
  );
}

export default App;

