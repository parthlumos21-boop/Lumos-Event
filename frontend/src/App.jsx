import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Public & Landing Components
import LandingPage from './components/LandingPage';
import LoginPage from './components/auth/LoginPage';

// Admin Components & Layout
import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminGuests from './components/admin/AdminGuests';
import AdminEmployees from './components/admin/AdminEmployees';

// User Components & Layout
import UserLayout from './components/layout/UserLayout';
import UserGuestList from './components/users/UserGuestList';
import UserDashboard from './components/users/UserDashboard';

// Guest Profile & Audit Management
import GuestProfile from './components/guest/GuestProfile';
import GuestExportPage from './components/guest/GuestExportPage';

// Reusable Form
import ReusableEventForm from './components/form/ReusableEventForm';

// Appointments
import AppointmentForm from './components/appointments/AppointmentForm';
import AppointmentList from './components/appointments/AppointmentList';
import AppointmentProfile from './components/appointments/AppointmentProfile';

// Lazy-loaded Sales CRM Module (Isolated)
const AccountCreate = lazy(() => import('./modules/crm/accounts/pages/AccountCreate'));
const CrmDashboardPage = lazy(() => import('./modules/crm/dashboard/pages/CrmDashboardPage'));
const ManageUserGroupsPage = lazy(() => import('./modules/team/pages/ManageUserGroupsPage'));
const AdminTeamViewPage = lazy(() => import('./modules/team/pages/AdminTeamViewPage'));
const UserTeamViewPage = lazy(() => import('./modules/team/pages/UserTeamViewPage'));
const AdminCalendarPage = lazy(() => import('./modules/calendar/pages/AdminCalendarPage'));
const UserCalendarPage = lazy(() => import('./modules/calendar/pages/UserCalendarPage'));
const CommunicationActivitiesPage = lazy(() => import('./modules/communication-activities/pages/CommunicationActivitiesPage'));
const CustomReports = lazy(() => import('./modules/reports/admin/pages/CustomReports'));
const ReportBuilderPage = lazy(() => import('./modules/reports/admin/pages/ReportBuilderPage'));
const SharedReports = lazy(() => import('./modules/reports/employee/pages/SharedReports'));
const ViewReportPage = lazy(() => import('./modules/reports/components/ViewReportPage'));
const AdminMyGraphsPage = lazy(() => import('./modules/graphs/admin/pages/AdminMyGraphsPage'));
const AdminGraphBuilderPage = lazy(() => import('./modules/graphs/admin/pages/AdminGraphBuilderPage'));
const UserMyGraphsPage = lazy(() => import('./modules/graphs/employee/pages/UserMyGraphsPage'));
const UserGraphBuilderPage = lazy(() => import('./modules/graphs/employee/pages/UserGraphBuilderPage'));
const DashboardSetupPage = lazy(() => import('./modules/graph-studio/admin/pages/DashboardSetupPage'));
const AdminDashboardViewPage = lazy(() => import('./modules/graph-studio/admin/pages/AdminDashboardViewPage'));
const EmployeeGraphDashboardPage = lazy(() => import('./modules/graph-studio/employee/pages/EmployeeGraphDashboardPage'));
const AccountList = lazy(() => import('./modules/crm/accounts/pages/AccountList'));
const AccountDetails = lazy(() => import('./modules/crm/accounts/pages/AccountDetails'));
const DealList = lazy(() => import('./modules/crm/deals/pages/DealList'));
const DealDetails = lazy(() => import('./modules/crm/deals/pages/DealDetails'));
const MyAccountsPage = lazy(() =>
  import('./modules/accounts/pages/MyAccountsPage').then((m) => ({ default: m.MyAccountsPage }))
);
const SearchAccountsPage = lazy(() =>
  import('./modules/accounts/pages/MyAccountsPage').then((m) => ({ default: m.SearchAccountsPage }))
);
const ViewDealsPage = lazy(() =>
  import('./modules/deals/pages/ViewDealsPage').then((m) => ({ default: m.ViewDealsPage }))
);
const SearchDealsPage = lazy(() =>
  import('./modules/deals/pages/ViewDealsPage').then((m) => ({ default: m.SearchDealsPage }))
);
const ReassignDealPage = lazy(() => import('./modules/deals/pages/ReassignDealPage'));
const QuotationsPage = lazy(() => import('./features/quotations/pages/QuotationsPage'));
const AccountRevisionHistoryPage = lazy(() => import('./features/quotations/pages/revisions/AccountRevisionHistoryPage'));
const DealRevisionHistoryPage = lazy(() => import('./features/quotations/pages/revisions/DealRevisionHistoryPage'));
const QuotationViewerPage = lazy(() => import('./shared/quotations/pages/QuotationViewerPage'));

const NonAdminSalesLayout = () => {
  const { user } = useAuth();
  const location = useLocation();
  if (user?.role?.toLowerCase() === 'admin') {
    return <Navigate to={`/admin${location.pathname}${location.search}`} replace />;
  }
  return <UserLayout />;
};

const CRMRouteFallback = (
  <div className="py-16 text-center text-xs text-gray-500 font-sans">Loading Sales CRM...</div>
);

const withCRMSuspense = (node) => <Suspense fallback={CRMRouteFallback}>{node}</Suspense>;

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Public Form Route (Accessible directly by anyone without login) */}
          <Route path="/form" element={<ReusableEventForm portalType="public" />} />

          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Routes: Only accessible by role: admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="guests" element={<AdminGuests />} />
            <Route path="guests/export" element={<GuestExportPage portal="admin" />} />
            <Route path="guests/:id" element={<GuestProfile portal="admin" />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="form" element={<ReusableEventForm portalType="admin" />} />
            <Route path="appointmentform" element={<AppointmentForm portalType="admin" />} />
            <Route path="appointments" element={<AppointmentList portal="admin" />} />
            <Route path="appointments/:id" element={<AppointmentProfile portal="admin" />} />
            <Route path="crm/accounts/new" element={withCRMSuspense(<AccountCreate portal="admin" />)} />
            <Route path="crm/dashboard" element={withCRMSuspense(<CrmDashboardPage mode="admin" />)} />
            <Route path="user-management/manage-user-groups" element={withCRMSuspense(<ManageUserGroupsPage />)} />
            <Route path="team-view" element={withCRMSuspense(<AdminTeamViewPage />)} />
            <Route path="calendar" element={withCRMSuspense(<AdminCalendarPage />)} />
            <Route path="communication-activities" element={withCRMSuspense(<CommunicationActivitiesPage mode="admin" />)} />
            <Route path="reports" element={withCRMSuspense(<CustomReports />)} />
            <Route path="reports/create" element={withCRMSuspense(<ReportBuilderPage />)} />
            <Route path="reports/:id/edit" element={withCRMSuspense(<ReportBuilderPage />)} />
            <Route path="reports/:id/view" element={withCRMSuspense(<ViewReportPage isAdmin />)} />
            <Route path="graphs" element={withCRMSuspense(<AdminMyGraphsPage />)} />
            <Route path="graphs/create" element={withCRMSuspense(<AdminGraphBuilderPage />)} />
            <Route path="graphs/:id/edit" element={withCRMSuspense(<AdminGraphBuilderPage />)} />
            <Route path="graph-studio/dashboard-setup" element={withCRMSuspense(<DashboardSetupPage />)} />
            <Route path="graph-studio/dashboard" element={withCRMSuspense(<AdminDashboardViewPage />)} />
            <Route path="crm/accounts/my" element={withCRMSuspense(<AccountList portal="admin" onlyMine />)} />
            <Route path="crm/accounts/search" element={withCRMSuspense(<AccountList portal="admin" />)} />
            <Route path="crm/accounts/:id" element={withCRMSuspense(<AccountDetails portal="admin" />)} />
            <Route path="crm/deals/my" element={withCRMSuspense(<DealList portal="admin" onlyMine />)} />
            <Route path="crm/deals/search" element={withCRMSuspense(<DealList portal="admin" />)} />
            <Route path="crm/deals/:id" element={withCRMSuspense(<DealDetails portal="admin" />)} />
            <Route path="accounts/my-accounts" element={withCRMSuspense(<MyAccountsPage portal="admin" />)} />
            <Route path="accounts/search" element={withCRMSuspense(<SearchAccountsPage portal="admin" />)} />
            <Route path="accounts/view/:id" element={withCRMSuspense(<AccountDetails portal="admin" />)} />
            <Route path="deals/my" element={withCRMSuspense(<ViewDealsPage portal="admin" />)} />
            <Route path="deals/view" element={withCRMSuspense(<ViewDealsPage portal="admin" />)} />
            <Route path="deals/search" element={withCRMSuspense(<SearchDealsPage portal="admin" />)} />
            <Route path="deals/view/:id" element={withCRMSuspense(<DealDetails portal="admin" />)} />
            <Route path="crm-actions/re-assign-deal" element={withCRMSuspense(<ReassignDealPage portal="admin" />)} />
          </Route>

          {/* User Routes: Accessible by authenticated users/employees/admin */}
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboard />} />
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="all" element={<UserGuestList />} />
            <Route path="guests/export" element={<GuestExportPage portal="user" />} />
            <Route path="guests/:id" element={<GuestProfile portal="user" />} />
            <Route path="form" element={<ReusableEventForm portalType="user" />} />
            <Route path="appointmentform" element={<AppointmentForm portalType="user" />} />
            <Route path="appointments" element={<AppointmentList portal="user" />} />
            <Route path="appointments/:id" element={<AppointmentProfile portal="user" />} />
            <Route path="crm/accounts/new" element={withCRMSuspense(<AccountCreate portal="user" />)} />
            <Route path="crm/dashboard" element={withCRMSuspense(<CrmDashboardPage mode="employee" />)} />
            <Route path="team-view" element={withCRMSuspense(<UserTeamViewPage />)} />
            <Route path="calendar" element={withCRMSuspense(<UserCalendarPage />)} />
            <Route path="communication-activities" element={withCRMSuspense(<CommunicationActivitiesPage mode="employee" />)} />
            <Route path="reports/shared" element={withCRMSuspense(<SharedReports />)} />
            <Route path="reports/:id/view" element={withCRMSuspense(<ViewReportPage isAdmin={false} />)} />
            <Route path="graphs" element={withCRMSuspense(<UserMyGraphsPage />)} />
            <Route path="graphs/create" element={withCRMSuspense(<UserGraphBuilderPage />)} />
            <Route path="graphs/:id/edit" element={withCRMSuspense(<UserGraphBuilderPage />)} />
            <Route path="graph-studio/dashboard" element={withCRMSuspense(<EmployeeGraphDashboardPage />)} />
            <Route path="crm/accounts/my" element={withCRMSuspense(<AccountList portal="user" onlyMine />)} />
            <Route path="crm/accounts/search" element={withCRMSuspense(<AccountList portal="user" />)} />
            <Route path="crm/accounts/:id" element={withCRMSuspense(<AccountDetails portal="user" />)} />
            <Route path="crm/deals/my" element={withCRMSuspense(<DealList portal="user" onlyMine />)} />
            <Route path="crm/deals/search" element={withCRMSuspense(<DealList portal="user" />)} />
            <Route path="crm/deals/:id" element={withCRMSuspense(<DealDetails portal="user" />)} />
          </Route>

          {/* User Portal Alternative Route */}
          <Route
            path="/user"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<UserDashboard />} />
            <Route path="dashboard" element={<UserDashboard />} />
            <Route path="all" element={<UserGuestList />} />
            <Route path="guests/export" element={<GuestExportPage portal="user" />} />
            <Route path="guests/:id" element={<GuestProfile portal="user" />} />
            <Route path="form" element={<ReusableEventForm portalType="user" />} />
            <Route path="appointmentform" element={<AppointmentForm portalType="user" />} />
            <Route path="appointments" element={<AppointmentList portal="user" />} />
            <Route path="appointments/:id" element={<AppointmentProfile portal="user" />} />
            <Route path="crm/accounts/new" element={withCRMSuspense(<AccountCreate portal="user" />)} />
            <Route path="crm/dashboard" element={withCRMSuspense(<CrmDashboardPage mode="employee" />)} />
            <Route path="team-view" element={withCRMSuspense(<UserTeamViewPage />)} />
            <Route path="calendar" element={withCRMSuspense(<UserCalendarPage />)} />
            <Route path="communication-activities" element={withCRMSuspense(<CommunicationActivitiesPage mode="employee" />)} />
            <Route path="reports/shared" element={withCRMSuspense(<SharedReports />)} />
            <Route path="reports/:id/view" element={withCRMSuspense(<ViewReportPage isAdmin={false} />)} />
            <Route path="graphs" element={withCRMSuspense(<UserMyGraphsPage />)} />
            <Route path="graphs/create" element={withCRMSuspense(<UserGraphBuilderPage />)} />
            <Route path="graphs/:id/edit" element={withCRMSuspense(<UserGraphBuilderPage />)} />
            <Route path="graph-studio/dashboard" element={withCRMSuspense(<EmployeeGraphDashboardPage />)} />
            <Route path="crm/accounts/my" element={withCRMSuspense(<AccountList portal="user" onlyMine />)} />
            <Route path="crm/accounts/search" element={withCRMSuspense(<AccountList portal="user" />)} />
            <Route path="crm/accounts/:id" element={withCRMSuspense(<AccountDetails portal="user" />)} />
            <Route path="crm/deals/my" element={withCRMSuspense(<DealList portal="user" onlyMine />)} />
            <Route path="crm/deals/search" element={withCRMSuspense(<DealList portal="user" />)} />
            <Route path="crm/deals/:id" element={withCRMSuspense(<DealDetails portal="user" />)} />
            <Route path="deals/my" element={withCRMSuspense(<ViewDealsPage portal="user" />)} />
            <Route path="deals/view" element={withCRMSuspense(<ViewDealsPage portal="user" />)} />
            <Route path="deals/search" element={withCRMSuspense(<SearchDealsPage portal="user" />)} />
            <Route path="deals/view/:id" element={withCRMSuspense(<DealDetails portal="user" />)} />
            <Route path="sales/quotations" element={withCRMSuspense(<QuotationsPage />)} />
            <Route
              path="sales/quotations/account/:quotationId/revisions"
              element={withCRMSuspense(<AccountRevisionHistoryPage />)}
            />
            <Route
              path="sales/quotations/deal/:quotationId/revisions"
              element={withCRMSuspense(<DealRevisionHistoryPage />)}
            />
            <Route path="quotations/accounts" element={withCRMSuspense(<QuotationsPage defaultTab="account" />)} />
            <Route path="quotations/accounts/view" element={withCRMSuspense(<QuotationViewerPage contextType="account" />)} />
            <Route path="quotations/deals" element={withCRMSuspense(<QuotationsPage defaultTab="deal" />)} />
            <Route path="quotations/deals/view" element={withCRMSuspense(<QuotationViewerPage contextType="deal" />)} />
          </Route>

          {/* Admin Sales Quotations & Separate Revision History Routes */}
          <Route
            path="/admin/sales"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="quotations" element={withCRMSuspense(<QuotationsPage />)} />
            <Route
              path="quotations/account/:quotationId/revisions"
              element={withCRMSuspense(<AccountRevisionHistoryPage />)}
            />
            <Route
              path="quotations/deal/:quotationId/revisions"
              element={withCRMSuspense(<DealRevisionHistoryPage />)}
            />
          </Route>

          {/* Non-Admin Sales Quotations & Separate Revision History Routes */}
          <Route
            path="/sales"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <NonAdminSalesLayout />
              </ProtectedRoute>
            }
          >
            <Route path="quotations" element={withCRMSuspense(<QuotationsPage />)} />
            <Route
              path="quotations/account/:quotationId/revisions"
              element={withCRMSuspense(<AccountRevisionHistoryPage />)}
            />
            <Route
              path="quotations/deal/:quotationId/revisions"
              element={withCRMSuspense(<DealRevisionHistoryPage />)}
            />
          </Route>

          {/* Admin Isolated Account & Deal Quotations + Viewer Routes */}
          <Route
            path="/admin/quotations"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="accounts" element={withCRMSuspense(<QuotationsPage defaultTab="account" />)} />
            <Route path="accounts/view" element={withCRMSuspense(<QuotationViewerPage contextType="account" />)} />
            <Route path="deals" element={withCRMSuspense(<QuotationsPage defaultTab="deal" />)} />
            <Route path="deals/view" element={withCRMSuspense(<QuotationViewerPage contextType="deal" />)} />
          </Route>

          {/* Normal User (Employee) Isolated Account & Deal Quotations + Viewer Routes */}
          <Route
            path="/quotations"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <NonAdminSalesLayout />
              </ProtectedRoute>
            }
          >
            <Route path="accounts" element={withCRMSuspense(<QuotationsPage defaultTab="account" />)} />
            <Route path="accounts/view" element={withCRMSuspense(<QuotationViewerPage contextType="account" />)} />
            <Route path="deals" element={withCRMSuspense(<QuotationsPage defaultTab="deal" />)} />
            <Route path="deals/view" element={withCRMSuspense(<QuotationViewerPage contextType="deal" />)} />
          </Route>

          {/* Normal User Isolated Accounts & Deals Routes */}
          <Route
            path="/accounts"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route path="my-accounts" element={withCRMSuspense(<MyAccountsPage portal="user" />)} />
            <Route path="search" element={withCRMSuspense(<SearchAccountsPage portal="user" />)} />
            <Route path="view/:id" element={withCRMSuspense(<AccountDetails portal="user" />)} />
          </Route>

          <Route
            path="/deals"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route path="my" element={withCRMSuspense(<ViewDealsPage portal="user" />)} />
            <Route path="view" element={withCRMSuspense(<ViewDealsPage portal="user" />)} />
            <Route path="search" element={withCRMSuspense(<SearchDealsPage portal="user" />)} />
            <Route path="view/:id" element={withCRMSuspense(<DealDetails portal="user" />)} />
          </Route>

          <Route
            path="/crm-actions"
            element={
              <ProtectedRoute allowedRoles={['admin', 'employee', 'user']}>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route path="re-assign-deal" element={withCRMSuspense(<ReassignDealPage portal="user" />)} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
