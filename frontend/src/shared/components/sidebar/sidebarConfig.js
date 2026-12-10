import {
  BarChart2,
  Briefcase,
  Calendar,
  CalendarRange,
  Eye,
  FileText,
  Handshake,
  LayoutDashboard,
  PlusCircle,
  QrCode,
  Search,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';

export function getAdminSidebarConfig() {
  return [
    {
      id: 'overview',
      title: 'Overview',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
          to: '/admin/dashboard',
          type: 'link'
        },
        {
          id: 'employees',
          label: 'Employees',
          icon: UserCheck,
          to: '/admin/employees',
          matchPrefix: '/admin/employees',
          type: 'link'
        },
        {
          id: 'appointment',
          label: 'Appointment',
          icon: Calendar,
          type: 'group',
          matchPrefixes: ['/admin/appointment'],
          children: [
            { id: 'add-appointment', label: 'Add Appointment', to: '/admin/appointmentform' },
            { id: 'appointments', label: 'Appointments', to: '/admin/appointments' }
          ]
        },
        {
          id: 'event',
          label: 'Event',
          icon: CalendarRange,
          type: 'group',
          matchPrefixes: ['/admin/guests', '/admin/form'],
          children: [
            { id: 'guests', label: 'Guests', icon: Users, to: '/admin/guests', matchPrefix: '/admin/guests' },
            { id: 'experience-form', label: 'Experience Form', icon: FileText, to: '/admin/form', matchPrefix: '/admin/form' }
          ]
        },
        {
          id: 'sales-crm',
          label: 'Sales CRM',
          icon: Briefcase,
          type: 'group',
          matchPrefixes: ['/admin/crm', '/admin/sales/quotations', '/admin/quotations'],
          children: [
            { id: 'add-account', label: 'Add Account', icon: UserPlus, to: '/admin/crm/accounts/new' },
            { id: 'my-accounts', label: 'My Accounts', icon: Users, to: '/admin/crm/accounts/my' },
            { id: 'search-accounts', label: 'Search Accounts', icon: Search, to: '/admin/crm/accounts/search' },
            { id: 'my-deals', label: 'My Deals', icon: Handshake, to: '/admin/crm/deals/my' },
            { id: 'search-deals', label: 'Search Deals', icon: Search, to: '/admin/crm/deals/search' },
            {
              id: 'quotations',
              label: 'Quotations',
              icon: FileText,
              type: 'nested',
              matchPrefixes: ['/admin/sales/quotations', '/admin/quotations'],
              children: [
                { id: 'view-quotations', label: 'View Quotations', icon: Eye, to: '/admin/sales/quotations' }
              ]
            },
            {
              id: 'reports',
              label: 'Reports',
              icon: FileText,
              type: 'nested',
              matchPrefixes: ['/admin/reports'],
              children: [
                { id: 'custom-reports', label: 'Custom Reports', icon: FileText, to: '/admin/reports' }
              ]
            },
            {
              id: 'graphs',
              label: 'Graphs',
              icon: TrendingUp,
              type: 'nested',
              matchPrefixes: ['/admin/graphs'],
              children: [
                { id: 'add-graph', label: 'Add Graph', icon: PlusCircle, to: '/admin/graphs/create' },
                { id: 'my-graphs', label: 'My Graphs', icon: BarChart2, to: '/admin/graphs' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'tools',
      title: 'Tools',
      items: [
        {
          id: 'team-view',
          label: 'Team View',
          icon: Users,
          to: '/admin/team-view',
          type: 'link'
        },
        {
          id: 'qr-code',
          label: 'Permanent QR Code',
          icon: QrCode,
          type: 'action',
          actionKey: 'qr'
        }
      ]
    }
  ];
}

export function getUserSidebarConfig() {
  return [
    {
      id: 'overview',
      title: 'Overview',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: LayoutDashboard,
          to: '/users/dashboard',
          type: 'link'
        },
        {
          id: 'appointment',
          label: 'Appointment',
          icon: Calendar,
          type: 'group',
          matchPrefixes: ['/user/appointment', '/users/appointment'],
          children: [
            { id: 'add-appointment', label: 'Add Appointment', to: '/user/appointmentform' },
            { id: 'appointments', label: 'Appointments', to: '/user/appointments' }
          ]
        },
        {
          id: 'event',
          label: 'Event',
          icon: CalendarRange,
          type: 'group',
          matchPrefixes: ['/users/all', '/users/guests', '/users/form'],
          children: [
            { id: 'guests', label: 'Guests', icon: Users, to: '/users/all', matchPrefix: '/users/guests' },
            { id: 'experience-form', label: 'Experience Form', icon: FileText, to: '/users/form', matchPrefix: '/users/form' }
          ]
        },
        {
          id: 'sales-crm',
          label: 'Sales CRM',
          icon: Briefcase,
          type: 'group',
          matchPrefixes: ['/user/crm', '/sales/quotations', '/user/sales/quotations', '/user/quotations', '/quotations'],
          children: [
            { id: 'add-account', label: 'Add Account', icon: UserPlus, to: '/user/crm/accounts/new' },
            { id: 'my-accounts', label: 'My Accounts', icon: Users, to: '/user/crm/accounts/my' },
            { id: 'search-accounts', label: 'Search Accounts', icon: Search, to: '/user/crm/accounts/search' },
            { id: 'my-deals', label: 'My Deals', icon: Handshake, to: '/user/crm/deals/my' },
            { id: 'search-deals', label: 'Search Deals', icon: Search, to: '/user/crm/deals/search' },
            {
              id: 'quotations',
              label: 'Quotations',
              icon: FileText,
              type: 'nested',
              matchPrefixes: ['/sales/quotations', '/user/sales/quotations', '/user/quotations', '/quotations'],
              children: [
                { id: 'view-quotations', label: 'View Quotations', icon: Eye, to: '/sales/quotations' }
              ]
            },
            {
              id: 'reports',
              label: 'Reports',
              icon: FileText,
              type: 'nested',
              matchPrefixes: ['/user/reports', '/reports'],
              children: [
                { id: 'custom-reports', label: 'Custom Reports', icon: FileText, to: '/user/reports/shared' }
              ]
            },
            {
              id: 'graphs',
              label: 'Graphs',
              icon: TrendingUp,
              type: 'nested',
              matchPrefixes: ['/user/graphs'],
              children: [
                { id: 'add-graph', label: 'Add Graph', icon: PlusCircle, to: '/user/graphs/create' },
                { id: 'my-graphs', label: 'My Graphs', icon: BarChart2, to: '/user/graphs' }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'tools',
      title: 'Tools',
      items: [
        {
          id: 'team-view',
          label: 'Team View',
          icon: Users,
          to: '/user/team-view',
          type: 'link'
        },
        {
          id: 'qr-code',
          label: 'Permanent QR Code',
          icon: QrCode,
          type: 'action',
          actionKey: 'qr'
        }
      ]
    }
  ];
}
