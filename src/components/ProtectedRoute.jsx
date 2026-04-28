import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) return null; // Or a spinner

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}
