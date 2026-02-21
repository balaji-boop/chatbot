import React from 'react';
import { AuthProvider } from '../contexts/AuthContext';

const AuthWrapper = ({ children }) => {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
};

export default AuthWrapper;
