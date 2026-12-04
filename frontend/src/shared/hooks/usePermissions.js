import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../constants/permissions';
import { isAdminRole, isEmployeeRole } from '../constants/roles';

export const usePermissions = () => {
  const { user } = useAuth();
  return {
    user,
    isAdmin: isAdminRole(user?.role),
    isEmployee: isEmployeeRole(user?.role),
    ownerCode: user?.ownerCode ?? null,
    can: (permission) => hasPermission(user, permission)
  };
};

export default usePermissions;
