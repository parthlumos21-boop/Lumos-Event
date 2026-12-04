export const ROLES = Object.freeze({
  ADMIN: 'admin',
  EMPLOYEE: 'employee'
});

export const isAdminRole = (role) => String(role || '').toLowerCase() === ROLES.ADMIN;
export const isEmployeeRole = (role) => String(role || '').toLowerCase() === ROLES.EMPLOYEE;
