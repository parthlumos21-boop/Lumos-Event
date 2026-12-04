import { isAdminRole } from './roles';

export const PERMISSIONS = Object.freeze({
  ACCOUNTS_VIEW: 'accounts.view',
  ACCOUNTS_REASSIGN: 'accounts.reassign',
  DEALS_VIEW: 'deals.view',
  DEALS_REASSIGN: 'deals.reassign',
  DEALS_CHANGE_STATUS: 'deals.change_status',
  DEALS_DELETE: 'deals.delete',
  REMINDERS_ADD: 'reminders.add',
  QUOTATIONS_GENERATE: 'quotations.generate'
});

/**
 * Evaluates explicit permission claims when provided by user object,
 * falling back to role-based internal company defaults (admin vs employee).
 */
export const hasPermission = (user, permission) => {
  if (!user || !permission) return false;

  if (Array.isArray(user.permissions)) {
    return user.permissions.includes(permission);
  }

  if (isAdminRole(user.role)) {
    return true;
  }

  return (
    permission === PERMISSIONS.ACCOUNTS_VIEW ||
    permission === PERMISSIONS.DEALS_VIEW ||
    permission === PERMISSIONS.DEALS_CHANGE_STATUS ||
    permission === PERMISSIONS.REMINDERS_ADD ||
    permission === PERMISSIONS.QUOTATIONS_GENERATE
  );
};
