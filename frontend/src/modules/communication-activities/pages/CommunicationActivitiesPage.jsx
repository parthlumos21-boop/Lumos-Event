import React, { useMemo, useState } from 'react';
import { Bell, MessageSquare, Phone, Presentation, Search } from 'lucide-react';
import { useCommunicationActivities } from '../hooks/useCommunicationActivities';
import {
  CATEGORY_BADGE,
  CATEGORY_OPTIONS,
  ENTITY_OPTIONS,
  groupActivitiesByDate
} from '../utils/activityHelpers';
import { ActivityThreadDrawer } from '../components/ActivityThreadDrawer';

const getCategoryIcon = (category) => {
  const cat = String(category || '').toLowerCase();
  if (cat.includes('reminder')) return Bell;
  if (cat === 'call-log') return Phone;
  if (cat === 'demo') return Presentation;
  return MessageSquare; // general, feedback, default
};

const ActivityItem = ({ item, isAdmin, onOpen }) => {
  const CategoryIcon = getCategoryIcon(item.category);
  return (
    <div className="p-3 bg-white border border-gray-200/80 hover:border-[#31747d]/40 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="w-6 h-6 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
            <CategoryIcon size={13} />
          </span>
          <span
            className={`px-2 py-0.5 rounded-full border font-medium capitalize ${
              CATEGORY_BADGE[item.category] || CATEGORY_BADGE.general
            }`}
          >
            {item.category}
          </span>
        <span className="font-medium text-gray-700 capitalize">
          {item.relatedEntityType}: {item.relatedEntityName}
        </span>
        {isAdmin && (
          <span className="text-[#31747d] font-semibold">• {item.threadOwnerName}</span>
        )}
      </div>

      <p className="text-[13px] text-gray-900 line-clamp-2">{item.content}</p>

      <div className="flex items-center gap-3 text-[11px] text-gray-400">
        <span>
          {new Date(item.createdAt).toLocaleString([], {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </span>
        <span>• {item.replyCount} {item.replyCount === 1 ? 'reply' : 'replies'}</span>
      </div>
    </div>

    <button
      type="button"
      onClick={() => onOpen(item.id)}
      className="h-8 px-3 rounded-lg bg-[#E9F0F0] text-[#31747d] hover:bg-[#31747d] hover:text-white text-[12px] font-semibold transition-colors shrink-0 cursor-pointer"
    >
      View Thread
    </button>
  </div>
  );
};

const ActivityDateGroup = ({ title, items, isAdmin, onOpen }) => {
  if (items.length === 0) return null;
  return (
    <div className="space-y-2">
      <h2 className="text-[11px] font-bold uppercase tracking-wider text-gray-500 px-1">
        {title} ({items.length})
      </h2>
      <div className="space-y-2">
        {items.map((item) => (
          <ActivityItem key={item.id} item={item} isAdmin={isAdmin} onOpen={onOpen} />
        ))}
      </div>
    </div>
  );
};

export const CommunicationActivitiesPage = ({ mode = 'employee' }) => {
  const isAdmin = mode === 'admin';
  const [selectedId, setSelectedId] = useState(null);

  const {
    items,
    loading,
    loadingMore,
    error,
    hasMore,
    search,
    setSearch,
    category,
    setCategory,
    entityType,
    setEntityType,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    loadMore,
    refresh
  } = useCommunicationActivities({ isAdmin });

  const { today, older } = useMemo(() => groupActivitiesByDate(items), [items]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
            <MessageSquare size={16} />
          </span>
          <div>
            <h1 className="text-[16px] font-bold text-gray-900">
              {isAdmin ? 'Communication Activities' : 'My Communication Activities'}
            </h1>
            <p className="text-[12px] text-gray-500">
              {isAdmin ? 'Company-wide communication history' : 'Your communication history'}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-3.5 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search communications..."
            className="w-full h-8 pl-8 pr-3 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
        >
          {CATEGORY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={entityType}
          onChange={(e) => setEntityType(e.target.value)}
          className="h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
        >
          {ENTITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="h-8 px-2 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="h-8 px-2 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
        />
      </div>

      {/* List */}
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl p-8 text-center text-xs text-gray-400">
          Loading communication activities...
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl p-8 text-center text-xs text-gray-400">
          No communication activities found.
        </div>
      ) : (
        <div className="space-y-4">
          <ActivityDateGroup title="Today" items={today} isAdmin={isAdmin} onOpen={setSelectedId} />
          <ActivityDateGroup title="Older" items={older} isAdmin={isAdmin} onOpen={setSelectedId} />

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={loadMore}
                disabled={loadingMore}
                className="h-8 px-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[12px] font-semibold text-gray-700 cursor-pointer"
              >
                {loadingMore ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      )}

      <ActivityThreadDrawer
        activityId={selectedId}
        onClose={() => setSelectedId(null)}
        onReplyAdded={refresh}
      />
    </div>
  );
};

export default CommunicationActivitiesPage;
