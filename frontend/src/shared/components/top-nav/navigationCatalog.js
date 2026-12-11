import {
  BarChart3,
  Briefcase,
  Calendar,
  FileText,
  Handshake,
  Home,
  Layers,
  LayoutDashboard,
  UserCheck,
  Users
} from 'lucide-react';

export const NAV_ICON_MAP = {
  Home,
  LayoutDashboard,
  Briefcase,
  Users,
  Handshake,
  FileText,
  Calendar,
  UserCheck,
  BarChart3,
  Layers
};

export const NAV_ICON_OPTIONS = Object.keys(NAV_ICON_MAP);

export const ALLOWED_NAV_MODULES = [
  {
    moduleKey: 'dashboard',
    label: 'Dashboard',
    pages: [
      { pageKey: 'admin_dashboard', label: 'Admin Dashboard', routePath: '/admin/dashboard' },
      { pageKey: 'user_dashboard', label: 'User Dashboard', routePath: '/users/dashboard' }
    ]
  },
  {
    moduleKey: 'crm_dashboard',
    label: 'CRM Dashboard',
    pages: [
      { pageKey: 'admin_crm_dashboard', label: 'Admin CRM Dashboard', routePath: '/admin/crm/dashboard' },
      { pageKey: 'user_crm_dashboard', label: 'User CRM Dashboard', routePath: '/user/crm/dashboard' }
    ]
  },
  {
    moduleKey: 'crm_accounts',
    label: 'CRM Accounts',
    pages: [
      { pageKey: 'admin_my_accounts', label: 'My Accounts (Admin)', routePath: '/admin/crm/accounts/my' },
      { pageKey: 'admin_search_accounts', label: 'Search Accounts (Admin)', routePath: '/admin/crm/accounts/search' },
      { pageKey: 'admin_add_account', label: 'Add Account (Admin)', routePath: '/admin/crm/accounts/new' },
      { pageKey: 'user_my_accounts', label: 'My Accounts (User)', routePath: '/user/crm/accounts/my' },
      { pageKey: 'user_search_accounts', label: 'Search Accounts (User)', routePath: '/user/crm/accounts/search' },
      { pageKey: 'user_add_account', label: 'Add Account (User)', routePath: '/user/crm/accounts/new' }
    ]
  },
  {
    moduleKey: 'crm_deals',
    label: 'CRM Deals',
    pages: [
      { pageKey: 'admin_my_deals', label: 'My Deals (Admin)', routePath: '/admin/crm/deals/my' },
      { pageKey: 'admin_search_deals', label: 'Search Deals (Admin)', routePath: '/admin/crm/deals/search' },
      { pageKey: 'user_my_deals', label: 'My Deals (User)', routePath: '/user/crm/deals/my' },
      { pageKey: 'user_search_deals', label: 'Search Deals (User)', routePath: '/user/crm/deals/search' }
    ]
  },
  {
    moduleKey: 'quotations',
    label: 'Quotations',
    pages: [
      { pageKey: 'admin_quotations', label: 'View Quotations (Admin)', routePath: '/admin/sales/quotations' },
      { pageKey: 'user_quotations', label: 'View Quotations (User)', routePath: '/sales/quotations' }
    ]
  },
  {
    moduleKey: 'event',
    label: 'Event & Appointments',
    pages: [
      { pageKey: 'admin_guests', label: 'Guests (Admin)', routePath: '/admin/guests' },
      { pageKey: 'user_guests', label: 'Guests (User)', routePath: '/user/guests' },
      { pageKey: 'admin_appointment', label: 'Appointment (Admin)', routePath: '/admin/appointment' },
      { pageKey: 'user_appointment', label: 'Appointment (User)', routePath: '/user/appointment' },
      { pageKey: 'admin_employees', label: 'Employees (Admin)', routePath: '/admin/employees' }
    ]
  },
  {
    moduleKey: 'graph-dashboard',
    label: 'Graph Dashboard',
    pages: [
      { pageKey: 'admin_graph_dashboard', label: 'Graph Dashboard (Admin)', routePath: '/admin/graph-studio/dashboard' },
      { pageKey: 'user_graph_dashboard', label: 'Graph Dashboard (User)', routePath: '/user/graph-studio/dashboard' }
    ]
  }
];
