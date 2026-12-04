import React from 'react';
import { useAuth } from '../../../context/AuthContext';
import { hasPermission } from '../../../shared/constants/permissions';

export const PermissionGuard = ({ permission, fallback = null, children }) => {
  const { user } = useAuth();
  if (!hasPermission(user, permission)) return fallback;
  return children;
};

export default PermissionGuard;
