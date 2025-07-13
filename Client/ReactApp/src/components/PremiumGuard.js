// src/components/PremiumGuard.jsx
import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

export default function PremiumGuard({ children }) {
  const { isPremium } = useContext(AuthContext);
  const location = useLocation();

  if (!isPremium) {
    return <Navigate to="/subscription" state={{ from: location }} replace />;
  }
  return children;
}
