import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  FileText,
  History,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  Search,
  UserCheck
} from 'lucide-react';
import axiosClient from '../../../api/axiosClient';

const ACTIVITY_TYPE_OPTIONS = [
  { value: 'all', label: 'All Activities' },
  { value: 'status_changed', label: 'Status Changes' },
  { value: 'deal_created', label: 'Deal Created' },
  { value: 'deal_updated', label: 'Deal Updated' },
  { value: 'owner_changed', label: 'Ownership Changes' },
  { value: 'quotation_generated', label: 'Quotation Activities' },
  { value: 'po_converted', label: 'PO Activities' },
  { value: 'remark_added', label: 'Remarks' },
  { value: 'document_uploaded', label: 'Documents' }
];

const STATUS_LABELS = {
  new: 'New',
  priority_1: 'Priority 1',
  priority_2: 'Priority 2',
  follow_up: 'Follow-Up',
  technical_offer: 'Technical Offer',
  commercial_offer: 'Commercial Offer',
  quotation_sent: 'Quotation Sent',
  quote_revision: 'Quote Revision',
  not_quoted: 'Not Quoted',
  order_received: 'Order Received',
  convert_to_po: 'Convert to PO',
  won: 'Won',
  rejected: 'Rejected',
  lost: 'Lost'
};

function formatBadgeValue(raw) {
  if (!raw) return '';
  const key = String(raw).trim().toLowerCase();
  if (STATUS_LABELS[key]) return STATUS_LABELS[key];
  return String(raw)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeTitle(rawTitle = '') {
  const lower = rawTitle.toLowerCase();
  if (lower.includes('status')) return 'Status Changed';
  if (lower.includes('reassign') || lower.includes('owner')) return 'Owner Changed';
  if (lower.includes('po') || lower.includes('purchase order')) return 'PO Converted';
  if (lower.includes('quotation')) return 'Quotation Generated';
  if (lower.includes('created')) return 'Deal Created';
  if (lower.includes('remark')) return 'Remark Added';
  if (lower.includes('document') || lower.includes('attachment')) return 'Document Uploaded';
  return rawTitle.replace(/^System\s+(Account|Deal)\s+/i, '').trim() || 'Activity';
}

function extractTransition(act) {
  const meta = act.metadata || {};
  if (meta.oldValue || meta.newValue) {
    return { oldVal: meta.oldValue, newVal: meta.newValue };
  }
  const notes = act.notes || '';
  const match = notes.match(/from\s+([^\s]+(?:\s+[^\s]+)*?)\s+to\s+([^\s.]+(?:\s+[^\s.]+)*)/i);
  if (match) {
    return { oldVal: match[1].trim(), newVal: match[2].trim() };
  }
  return null;
}

function getActivityIcon(title = '') {
  const lower = title.toLowerCase();
  if (lower.includes('status')) return RefreshCw;
  if (lower.includes('owner')) return UserCheck;
  if (lower.includes('po')) return BadgeCheck;
  if (lower.includes('quotation') || lower.includes('document')) return FileText;
  if (lower.includes('created')) return PlusCircle;
  if (lower.includes('remark')) return MessageSquare;
  return History;
}

function formatDatePart(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatTimePart(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export const SystemHistory = ({ entityType, entityId, items: fallbackItems = [] }) => {
  const [activityType, setActivityType] = useState('all');
  const [search, setSearch] = useState('');
  const [dateOpen, setDateOpen] = useState(false);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchActivities = useCallback(
    async (targetPage = 1, append = false) => {
      if (!entityType || !entityId) {
        setItems(fallbackItems);
        setTotal(fallbackItems.length);
        setHasMore(false);
        return;
      }

      setLoading(true);
      setError('');
      try {
        const res = await axiosClient.get(`/sales-crm/activities/${entityType}/${entityId}`, {
          params: {
            tab: 'system',
            activityType: activityType !== 'all' ? activityType : undefined,
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,
            search: search.trim() || undefined,
            page: targetPage,
            pageSize: 15
          }
        });
        const list = res.data?.items || res.data?.data || [];
        setItems((prev) => (append ? [...prev, ...list] : list));
        setTotal(res.data?.total ?? list.length);
        setHasMore(Boolean(res.data?.hasMore));
        setPage(targetPage);
      } catch {
        setError('Failed to load system activities.');
      } finally {
        setLoading(false);
      }
    },
    [entityType, entityId, activityType, fromDate, toDate, search, fallbackItems]
  );

  useEffect(() => {
    const timer = setTimeout(() => fetchActivities(1, false), 200);
    return () => clearTimeout(timer);
  }, [fetchActivities]);

  return (
    <div className="space-y-3">
      {/* Header & Compact Controls */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-gray-500">Recent system activities</span>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10.5px] font-semibold">
            {total} {total === 1 ? 'Update' : 'Updates'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={activityType}
            onChange={(e) => setActivityType(e.target.value)}
            aria-label="Filter activity type"
            className="h-7 px-2 border border-gray-200 rounded-lg bg-white text-[11px] font-medium text-gray-700 focus:border-[#31747d] focus:outline-none cursor-pointer"
          >
            {ACTIVITY_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setDateOpen((v) => !v)}
            className={`h-7 px-2 border rounded-lg text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer ${
              fromDate || toDate
                ? 'border-[#31747d] bg-[#31747d]/10 text-[#31747d]'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Calendar size={11} />
            <span>Date Range</span>
          </button>

          <div className="relative flex-1 min-w-[120px]">
            <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activities..."
              className="w-full h-7 pl-6 pr-2 border border-gray-200 rounded-lg bg-white text-[11px] text-gray-700 placeholder:text-gray-400 focus:border-[#31747d] focus:outline-none"
            />
          </div>
        </div>

        {dateOpen && (
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="h-7 px-2 border border-gray-200 rounded-lg text-[11px] accent-[#31747d] focus:border-[#31747d] focus:outline-none"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="h-7 px-2 border border-gray-200 rounded-lg text-[11px] accent-[#31747d] focus:border-[#31747d] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* States */}
      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs text-rose-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => fetchActivities(1, false)}
            className="font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading && items.length === 0 ? (
        <div className="space-y-3 py-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 animate-pulse">
              <div className="w-6 h-6 rounded-full bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-100 rounded w-2/3" />
                <div className="h-2.5 bg-gray-100 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-8 px-4 rounded-xl border border-dashed border-gray-200 text-center space-y-1">
          <History size={20} className="mx-auto text-gray-300" />
          <p className="text-xs font-semibold text-gray-600">No system activities yet</p>
          <p className="text-[11px] text-gray-400">
            Activities will appear here when this record is created or updated.
          </p>
        </div>
      ) : (
        <div className="max-h-96 overflow-y-auto pr-1">
          {items.map((act, idx) => {
            const title = normalizeTitle(act.title || '');
            const Icon = getActivityIcon(title);
            const transition = extractTransition(act);
            const actorName = act.createdByName || 'System';
            const isLast = idx === items.length - 1;

            return (
              <div key={act._id || act.id || idx} className="relative flex gap-3 pb-4 last:pb-1">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3 top-6 bottom-0 w-px bg-gray-200"
                  />
                )}

                <span className="relative z-10 w-6 h-6 rounded-full bg-[#31747d]/10 border border-[#31747d]/25 text-[#31747d] flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={12} />
                </span>

                <div className="flex-1 min-w-0 space-y-1.5 pb-3 border-b border-gray-100 last:border-b-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-gray-900">{title}</span>
                    <span className="text-[10.5px] font-mono text-gray-400 shrink-0">
                      {formatDatePart(act.createdAt)}
                    </span>
                  </div>

                  {transition ? (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-semibold border border-gray-200">
                        {formatBadgeValue(transition.oldVal)}
                      </span>
                      <ArrowRight size={12} className="text-gray-400 shrink-0" />
                      <span className="px-2 py-0.5 rounded-md bg-[#31747d]/10 text-[#31747d] font-semibold border border-[#31747d]/20">
                        {formatBadgeValue(transition.newVal)}
                      </span>
                    </div>
                  ) : (
                    act.notes && (
                      <p className="text-xs text-gray-600 whitespace-pre-line break-words">
                        {act.notes}
                      </p>
                    )
                  )}

                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                    <span className="w-4 h-4 rounded-full bg-gray-200 text-gray-700 text-[9px] font-bold flex items-center justify-center shrink-0">
                      {getInitials(actorName)}
                    </span>
                    <span className="font-medium text-gray-700 truncate">{actorName}</span>
                    <span className="text-gray-300">·</span>
                    <span className="font-mono text-[10.5px] text-gray-400">
                      {formatTimePart(act.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {hasMore && (
            <div className="pt-2 text-center">
              <button
                type="button"
                disabled={loading}
                onClick={() => fetchActivities(page + 1, true)}
                className="px-3.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-[#31747d] disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SystemHistory;
