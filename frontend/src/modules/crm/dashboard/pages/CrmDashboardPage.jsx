import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  FileText,
  Handshake,
  MessageSquare,
  PanelRightOpen,
  RefreshCw,
  UserCheck,
  UserPlus,
  Users
} from 'lucide-react';
import useDashboardData from '../hooks/useDashboardData';
import KPIGrid from '../components/KPIGrid';
import UpcomingRemindersPanel from '../components/UpcomingRemindersPanel';
import EmployeePerformanceSection from '../components/EmployeePerformanceSection';
import { ActivitiesDrawer, RecentRecordsDrawer } from '../components/DashboardDrawers';

export const CrmDashboardPage = ({ mode = 'employee' }) => {
  const isAdmin = mode === 'admin';
  const navigate = useNavigate();
  const base = isAdmin ? '/admin/crm' : '/user/crm';

  const [activitiesOpen, setActivitiesOpen] = useState(false);
  const [recordsOpen, setRecordsOpen] = useState(false);
  const [showCommunications, setShowCommunications] = useState(false);

  const {
    datePreset,
    setDatePreset,
    employeeId,
    setEmployeeId,
    data,
    loading,
    error,
    refresh
  } = useDashboardData({ isAdmin });

  const employees = data?.employeeOverview || [];
  const salesRows = data?.salesOverview || [];
  const quickActions = [
    {
      key: 'add-account',
      label: 'Add Account',
      icon: UserPlus,
      to: `${base}/accounts/new`
    },
    {
      key: 'team-view',
      label: 'Team-View',
      icon: Users,
      to: isAdmin ? '/admin/team-view' : '/user/team-view'
    },
    ...(isAdmin
      ? [
          {
            key: 'employees',
            label: 'Employees',
            icon: UserCheck,
            to: '/admin/employees'
          }
        ]
      : []),
    {
      key: 'accounts',
      label: 'Accounts',
      icon: Users,
      to: `${base}/accounts/${isAdmin ? 'search' : 'my'}`
    },
    {
      key: 'deals',
      label: 'Deals',
      icon: Handshake,
      to: `${base}/deals/${isAdmin ? 'search' : 'my'}`
    }
  ];

  const STAGE_COLORS = ['#31747d', '#0EA5E9', '#F59E0B', '#3B82F6', '#16A34A'];
  const totalSalesDeals = salesRows.reduce((sum, r) => sum + (r.count || 0), 0);
  const donutGradient = (() => {
    if (totalSalesDeals === 0) return 'conic-gradient(#E2E6E7 0deg 360deg)';
    let acc = 0;
    const stops = salesRows.map((row, idx) => {
      const deg = ((row.count || 0) / totalSalesDeals) * 360;
      const start = acc;
      acc += deg;
      return `${STAGE_COLORS[idx % STAGE_COLORS.length]} ${start}deg ${acc}deg`;
    });
    return `conic-gradient(${stops.join(', ')})`;
  })();

  return (
    <div className="space-y-4">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[16px] font-bold text-gray-900">
            {isAdmin ? 'CRM Dashboard' : 'My CRM Dashboard'}
          </h1>
          <p className="text-[12px] text-gray-500">
            {isAdmin ? 'Company-wide business overview' : 'Your assigned accounts, deals & reminders'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="h-8 px-2.5 text-[12px] bg-white border border-[#E2E6E7] rounded-lg text-gray-700 focus:outline-none focus:border-[#31747d]"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.employeeName}
                </option>
              ))}
            </select>
          )}

          <select
            value={datePreset}
            onChange={(e) => setDatePreset(e.target.value)}
            className="h-8 px-2.5 text-[12px] bg-white border border-[#E2E6E7] rounded-lg text-gray-700 focus:outline-none focus:border-[#31747d]"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>

          <button
            type="button"
            onClick={refresh}
            title="Refresh"
            className="h-8 w-8 flex items-center justify-center bg-white border border-[#E2E6E7] rounded-lg text-gray-500 hover:text-[#31747d] cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle size={15} />
            {error}
          </span>
          <button
            type="button"
            onClick={refresh}
            className="px-2.5 py-1 rounded bg-white border border-red-200 font-semibold hover:bg-red-50 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. KPI Cards (Left) + Sales Overview (Right) - Equal Height */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7">
          <KPIGrid overview={data?.overview} isAdmin={isAdmin} onNavigate={navigate} />
        </div>

        <section className="lg:col-span-5 h-full bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="bg-[#31747d] px-4 py-2.5 flex items-center justify-between gap-2 text-white">
            <h2 className="text-[13px] font-semibold">
              {isAdmin ? 'Sales Overview' : 'My Sales Overview'}
            </h2>
            <button
              type="button"
              onClick={() => navigate(`${base}/deals/${isAdmin ? 'search' : 'my'}`)}
              className="text-[12px] font-medium text-white/90 hover:text-white cursor-pointer"
            >
              {isAdmin ? 'View All Deals →' : 'View My Deals →'}
            </button>
          </div>

          <div className="p-4 flex-1 flex items-center justify-center">
            <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-5">
              {/* Lightweight Clickable SVG Donut Chart */}
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="transparent"
                    stroke="#E5E7EB"
                    strokeWidth="5"
                  />
                  {(() => {
                    let offset = 0;
                    const circumference = 2 * Math.PI * 14;
                    return salesRows.map((row, idx) => {
                      if (!totalSalesDeals || !row.count) return null;
                      const pct = row.count / totalSalesDeals;
                      const dash = pct * circumference;
                      const segOffset = offset;
                      offset += dash;
                      return (
                        <circle
                          key={row.key}
                          cx="18"
                          cy="18"
                          r="14"
                          fill="transparent"
                          stroke={STAGE_COLORS[idx % STAGE_COLORS.length]}
                          strokeWidth="5"
                          strokeDasharray={`${dash} ${circumference - dash}`}
                          strokeDashoffset={-segOffset}
                          className="cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() =>
                            navigate(
                              `${base}/deals/${isAdmin ? 'search' : 'my'}?status=${encodeURIComponent(row.key || row.label)}`
                            )
                          }
                        >
                          <title>{`${row.label}: ${row.count}`}</title>
                        </circle>
                      );
                    });
                  })()}
                </svg>
                <div className="absolute w-14 h-14 rounded-full bg-white flex flex-col items-center justify-center text-center shadow-2xs pointer-events-none">
                  <span className="text-sm font-bold text-gray-900 leading-none">
                    {totalSalesDeals}
                  </span>
                  <span className="text-[9px] text-gray-500 mt-0.5">Deals</span>
                </div>
              </div>

              {/* Stage Legend (Clickable) */}
              <div className="w-full max-w-[200px] space-y-1 text-[11px]">
                {salesRows.map((row, idx) => (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() =>
                      navigate(
                        `${base}/deals/${isAdmin ? 'search' : 'my'}?stage=${encodeURIComponent(row.label)}`
                      )
                    }
                    className="w-full flex items-center justify-between gap-2 px-1.5 py-0.5 rounded-md hover:bg-[#E9F0F0]/70 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: STAGE_COLORS[idx % STAGE_COLORS.length] }}
                      />
                      <span className="text-gray-700 truncate">{row.label}</span>
                    </div>
                    <span className="font-semibold text-gray-900 shrink-0">{row.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 3. Main Row: Upcoming Reminders (50%) + Quick Actions (50%) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        <UpcomingRemindersPanel
          reminders={data?.upcomingReminders || []}
          tasksSummary={data?.tasks}
          basePath={base}
          onNavigate={navigate}
        />

        <section className="bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="bg-[#31747d] px-4 py-2.5 flex items-center justify-between gap-2 text-white">
            <h2 className="text-[13px] font-semibold">Quick Actions</h2>
            <button
              type="button"
              onClick={() => setShowCommunications((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-medium text-white transition-colors cursor-pointer"
            >
              <MessageSquare size={12} />
              <span>
                {showCommunications
                  ? 'Hide Communications'
                  : isAdmin
                    ? 'Communication Activities'
                    : 'My Communications'}
              </span>
            </button>
          </div>

          <div className="p-2.5 flex-1 flex">
            <div className="w-full h-full grid grid-cols-2 auto-rows-fr gap-2.5">
              {quickActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.key}
                    type="button"
                    onClick={() => navigate(act.to)}
                    className="h-full min-h-[96px] px-3 py-4 rounded-xl border border-gray-200/80 hover:border-[#31747d]/40 bg-[#F8FAFC] hover:bg-[#E9F0F0]/50 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center">
                      <Icon size={16} />
                    </span>
                    <span className="text-[11px] font-semibold text-gray-800">{act.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Conditional Communication Activities (Hidden by default, zero reserved space) */}
      {showCommunications && (
        <section className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
                <MessageSquare size={13} />
              </span>
              <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#31747d]">
                {isAdmin ? 'Communication Activities' : 'My Communications'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/${isAdmin ? 'admin' : 'user'}/communication-activities`)}
              className="text-[12px] font-semibold text-[#31747d] hover:underline cursor-pointer"
            >
              View All →
            </button>
          </div>

          {(data?.communications?.latest || []).length === 0 ? (
            <div className="border border-gray-100 rounded-xl p-3 text-center text-xs text-gray-400">
              No recent communications.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {(data?.communications?.latest || []).slice(0, 3).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivitiesOpen(true)}
                  className="w-full p-2.5 rounded-xl border border-gray-200/80 hover:border-[#31747d]/40 bg-white shadow-2xs text-left flex items-start gap-2.5 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0 mt-0.5">
                    <MessageSquare size={12} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold text-[#31747d] truncate">
                      By: {item.sender}
                    </p>
                    <p className="text-[11px] font-medium text-gray-900 truncate mt-0.5">
                      {item.preview}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      {new Date(item.createdAt).toLocaleString([], {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. Admin-Only Employee Performance */}
      {isAdmin && (
        <EmployeePerformanceSection
          employees={employees}
          onSelectEmployee={(id) => setEmployeeId(id)}
        />
      )}

      {/* 5. On-Demand Recently Updated Records Trigger */}
      <div>
        <button
          type="button"
          onClick={() => setRecordsOpen(true)}
          className="w-full bg-white border border-gray-200/90 hover:border-[#31747d]/40 rounded-2xl shadow-xs p-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
              <FileText size={16} />
            </span>
            <div>
              <h2 className="text-[13px] font-semibold text-gray-900">
                {isAdmin ? 'Recently Updated Records' : 'My Recently Updated Records'}
              </h2>
              <p className="text-[11px] text-gray-500">Open paginated accounts & deals</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#31747d]">
            <span>Open</span>
            <PanelRightOpen size={15} />
          </span>
        </button>
      </div>

      {/* On-Demand Drawers */}
      <ActivitiesDrawer
        isOpen={activitiesOpen}
        onClose={() => setActivitiesOpen(false)}
        filters={{ employeeId: isAdmin ? employeeId : undefined }}
        basePath={base}
        onNavigate={navigate}
      />

      <RecentRecordsDrawer
        isOpen={recordsOpen}
        onClose={() => setRecordsOpen(false)}
        filters={{ employeeId: isAdmin ? employeeId : undefined }}
        basePath={base}
        onNavigate={navigate}
      />
    </div>
  );
};

export default CrmDashboardPage;
