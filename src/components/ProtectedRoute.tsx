import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const FullPageSpinner: React.FC = () => (
  <div className="min-h-screen bg-navy flex flex-col items-center justify-center text-white gap-4">
    <div className="h-11 w-11 rounded-full border-4 border-aqua/30 border-t-teal animate-spin" />
    <p className="text-sm text-aqua font-medium tracking-wide">Loading FluentFlow...</p>
  </div>
);

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};

export const PremiumRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, subscription, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  if (profile?.role === 'admin') return <>{children}</>;

  if (subscription && !subscription.is_premium_active) {
    return <Navigate to="/pricing?trialExpired=1" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
};

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace />;
  if (profile?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};
