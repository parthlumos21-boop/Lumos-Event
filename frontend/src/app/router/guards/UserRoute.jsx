import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { isAdminRole } from '../../../shared/constants/roles';

export const UserRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (isAdminRole(user.role)) return <Navigate to="/admin/accounts/my-accounts" replace />;
  return children;
};

export default UserRoute;
