import React, { useEffect, useState } from 'react';
import { Activity, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import SideDrawer from '../../../../shared/components/drawer/SideDrawer';
import dashboardService from '../services/dashboardService';
import { getDealStatusLabel } from '../../../deals/constants/dealStatusOptions';

export const ActivitiesDrawer = ({ isOpen, onClose, filters, basePath, onNavigate }) => {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, pageSize: 15 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    setLoading(true);
    dashboardService
      .getActivities({ ...filters, page, pageSize: 15, signal: controller.signal })
      .then((res) => setResult(res))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [isOpen, page, filters?.from, filters?.to, filters?.employeeId]);

  const totalPages = Math.max(1, Math.ceil((result.total || 0) / 15));

  return (
    <SideDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Recent Activities"
      subtitle={`${result.total || 0} total activities`}
      footer={
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      }
    >
      {loading ? (
        <p className="text-xs text-gray-400 py-4 text-center">Loading activities...</p>
      ) : result.items.length === 0 ? (
        <p className="text-xs text-gray-400 py-4 text-center">No activities found.</p>
      ) : (
        <div className="space-y-2.5">
          {result.items.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={() => {
                onNavigate?.(
                  `${basePath}/${act.entityType === 'deal' ? 'deals' : 'accounts'}/${act.entityId}`
                );
                onClose?.();
              }}
              className="w-full p-2.5 rounded-lg border border-[#E2E6E7] hover:border-[#31747d]/40 text-left flex items-start gap-2.5 transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0 mt-0.5">
                <Activity size={13} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-gray-900">{act.title}</p>
                {act.notes && <p className="text-[11px] text-gray-600 mt-0.5">{act.notes}</p>}
                <p className="text-[11px] text-gray-400 mt-1">
                  {act.actor} · {new Date(act.createdAt).toLocaleString()}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </SideDrawer>
  );
};

export const RecentRecordsDrawer = ({ isOpen, onClose, filters, basePath, onNavigate }) => {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, pageSize: 15 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    setLoading(true);
    dashboardService
      .getRecentRecords({ ...filters, page, pageSize: 15, signal: controller.signal })
      .then((res) => setResult(res))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [isOpen, page, filters?.from, filters?.to, filters?.employeeId]);

  const totalPages = Math.max(1, Math.ceil((result.total || 0) / 15));

  return (
    <SideDrawer
      isOpen={isOpen}
      onClose={onClose}
      title="Recently Updated Records"
      subtitle={`${result.total || 0} records`}
      footer={
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      }
    >
      {loading ? (
        <p className="text-xs text-gray-400 py-4 text-center">Loading records...</p>
      ) : result.items.length === 0 ? (
        <p className="text-xs text-gray-400 py-4 text-center">No records found.</p>
      ) : (
        <div className="space-y-2">
          {result.items.map((rec) => (
            <button
              key={`${rec.recordType}-${rec.id}`}
              type="button"
              onClick={() => {
                onNavigate?.(
                  `${basePath}/${rec.recordType === 'Account' ? 'accounts' : 'deals'}/${rec.id}`
                );
                onClose?.();
              }}
              className="w-full p-2.5 rounded-lg border border-[#E2E6E7] hover:border-[#31747d]/40 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-full bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
                  <FileText size={13} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-gray-900 truncate">
                    {rec.recordType} · {rec.recordNumber}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">
                    {getDealStatusLabel(rec.status)} · {new Date(rec.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <ChevronRight size={14} className="text-gray-400 shrink-0" />
            </button>
          ))}
        </div>
      )}
    </SideDrawer>
  );
};
