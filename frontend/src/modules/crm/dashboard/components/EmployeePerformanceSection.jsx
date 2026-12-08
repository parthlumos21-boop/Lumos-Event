import React, { useMemo, useState } from 'react';
import { Award, BarChart2, Star, Trophy, Users } from 'lucide-react';
import { formatINRCompact } from './KPIGrid';

export const EmployeePerformanceSection = ({ employees = [], onSelectEmployee }) => {
  const [viewMode, setViewMode] = useState('overview'); // 'overview' | 'table'

  const insights = useMemo(() => {
    if (!employees.length) return { topPerformer: null, mostAccounts: null, highestPo: null };
    let topPerformer = employees[0];
    let mostAccounts = employees[0];
    let highestPo = employees[0];

    for (let i = 1; i < employees.length; i += 1) {
      const e = employees[i];
      if ((e.deals || 0) > (topPerformer.deals || 0) || ((e.deals || 0) === (topPerformer.deals || 0) && (e.poValue || 0) > (topPerformer.poValue || 0))) {
        topPerformer = e;
      }
      if ((e.accounts || 0) > (mostAccounts.accounts || 0)) {
        mostAccounts = e;
      }
      if ((e.poValue || 0) > (highestPo.poValue || 0)) {
        highestPo = e;
      }
    }
    return { topPerformer, mostAccounts, highestPo };
  }, [employees]);

  const maxCount = Math.max(
    1,
    ...employees.map((e) => Math.max(e.accounts || 0, e.deals || 0))
  );
  const maxPo = Math.max(1, ...employees.map((e) => e.poValue || 0));

  return (
    <section className="bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-hidden">
      {/* Lumos Teal Header */}
      <div className="bg-[#31747d] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-white">
        <div className="flex items-center gap-2">
          <Users size={16} />
          <h2 className="text-[13px] font-semibold">Employee Performance</h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-white/15 p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setViewMode('overview')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                viewMode === 'overview' ? 'bg-white text-[#31747d] font-semibold' : 'text-white/90 hover:text-white'
              }`}
            >
              Performance Overview
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-[#31747d] font-semibold' : 'text-white/90 hover:text-white'
              }`}
            >
              By Employee
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Chart or Table */}
        <div className="xl:col-span-8 min-w-0">
          {employees.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No employee records found.</p>
          ) : viewMode === 'overview' ? (
            <div className="space-y-3">
              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-gray-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#3B82F6]" />
                  Accounts
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#31747d]" />
                  Deals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#16A34A]" />
                  PO Value (₹)
                </span>
              </div>

              {/* Lightweight Grouped Bar Chart */}
              <div className="overflow-x-auto pb-1">
                <div className="min-w-[420px] h-44 border-b border-l border-gray-200 px-3 pt-4 flex items-end justify-around gap-3">
                  {employees.slice(0, 8).map((emp) => {
                    const accH = Math.round(((emp.accounts || 0) / maxCount) * 100);
                    const dealH = Math.round(((emp.deals || 0) / maxCount) * 100);
                    const poH = Math.round(((emp.poValue || 0) / maxPo) * 100);

                    return (
                      <button
                        key={emp.employeeId}
                        type="button"
                        onClick={() => onSelectEmployee?.(emp.employeeId)}
                        className="flex flex-col items-center gap-1.5 group cursor-pointer flex-1 max-w-[96px]"
                      >
                        <div className="flex items-end gap-1.5 h-32 w-full justify-center">
                          <div className="flex flex-col items-center justify-end h-full">
                            <span className="text-[10px] font-semibold text-gray-700 mb-0.5">
                              {emp.accounts || 0}
                            </span>
                            <div
                              className="w-3.5 rounded-t-xs bg-[#3B82F6] transition-all"
                              style={{ height: `${Math.max(accH, emp.accounts > 0 ? 8 : 2)}%` }}
                            />
                          </div>
                          <div className="flex flex-col items-center justify-end h-full">
                            <span className="text-[10px] font-semibold text-gray-700 mb-0.5">
                              {emp.deals || 0}
                            </span>
                            <div
                              className="w-3.5 rounded-t-xs bg-[#31747d] transition-all"
                              style={{ height: `${Math.max(dealH, emp.deals > 0 ? 8 : 2)}%` }}
                            />
                          </div>
                          <div className="flex flex-col items-center justify-end h-full">
                            <span className="text-[10px] font-semibold text-gray-700 mb-0.5">
                              {emp.poValue > 0 ? formatINRCompact(emp.poValue).replace('₹', '') : 0}
                            </span>
                            <div
                              className="w-3.5 rounded-t-xs bg-[#16A34A] transition-all"
                              style={{ height: `${Math.max(poH, emp.poValue > 0 ? 8 : 2)}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-gray-700 group-hover:text-[#31747d] truncate w-full text-center">
                          {emp.employeeName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500">
                    <th className="py-2 pr-3 font-semibold">Employee</th>
                    <th className="py-2 px-3 font-semibold">Accounts</th>
                    <th className="py-2 px-3 font-semibold">Deals</th>
                    <th className="py-2 px-3 font-semibold">PO Value</th>
                    <th className="py-2 pl-3 font-semibold">Pending Tasks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {employees.map((emp) => (
                    <tr
                      key={emp.employeeId}
                      onClick={() => onSelectEmployee?.(emp.employeeId)}
                      className="hover:bg-[#E9F0F0]/40 cursor-pointer"
                    >
                      <td className="py-2 pr-3 font-medium text-[#31747d]">{emp.employeeName}</td>
                      <td className="py-2 px-3 text-gray-700">{emp.accounts}</td>
                      <td className="py-2 px-3 text-gray-700">{emp.deals}</td>
                      <td className="py-2 px-3 text-gray-700">{formatINRCompact(emp.poValue)}</td>
                      <td className="py-2 pl-3 text-gray-700">{emp.pendingTasks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Key Insights */}
        <div className="xl:col-span-4 border border-[#E2E6E7] rounded-xl p-3.5 bg-[#F8FAFC] space-y-2.5">
          <div className="flex items-center gap-1.5 text-[12px] font-bold text-gray-800">
            <BarChart2 size={14} className="text-[#31747d]" />
            <span>Key Insights</span>
          </div>

          <div className="divide-y divide-gray-200/80 text-[12px]">
            <div className="py-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-gray-600">
                <Award size={14} className="text-[#31747d]" />
                Top Performer
              </span>
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {insights.topPerformer?.employeeName || '-'}
                </p>
                <p className="text-[11px] text-gray-500">
                  {insights.topPerformer
                    ? `${insights.topPerformer.deals} Deals, ${formatINRCompact(insights.topPerformer.poValue)}`
                    : '-'}
                </p>
              </div>
            </div>

            <div className="py-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-gray-600">
                <Star size={14} className="text-amber-500" />
                Most Accounts
              </span>
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {insights.mostAccounts?.employeeName || '-'}
                </p>
                <p className="text-[11px] text-gray-500">
                  {insights.mostAccounts ? `${insights.mostAccounts.accounts} Accounts` : '-'}
                </p>
              </div>
            </div>

            <div className="py-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-gray-600">
                <Trophy size={14} className="text-emerald-600" />
                Highest PO Value
              </span>
              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {insights.highestPo?.employeeName || '-'}
                </p>
                <p className="text-[11px] text-gray-500">
                  {insights.highestPo ? formatINRCompact(insights.highestPo.poValue) : '-'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EmployeePerformanceSection;
