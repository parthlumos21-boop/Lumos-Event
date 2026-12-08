import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Plus,
  Search
} from 'lucide-react';
import calendarApi from '../services/calendarApi';
import SideDrawer from '../../../shared/components/drawer/SideDrawer';
import BaseModal from '../../../shared/modals/BaseModal';

const VIEWS = ['month', 'week', 'day'];
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 8 AM - 8 PM

function toDateKey(d) {
  return new Date(d).toISOString().slice(0, 10);
}

function getInitials(name) {
  if (!name || name === '-') return 'U';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function formatHourLabel(h) {
  if (h === 12) return '12 PM';
  return h > 12 ? `${h - 12} PM` : `${h} AM`;
}

function getPillStyle(sourceModule) {
  if (sourceModule === 'appointments') {
    return { bg: 'bg-amber-50 border-amber-200 text-amber-900', dot: 'bg-amber-500', accent: 'border-l-amber-500' };
  }
  if (sourceModule === 'deals') {
    return { bg: 'bg-emerald-50 border-emerald-200 text-emerald-900', dot: 'bg-emerald-500', accent: 'border-l-emerald-600' };
  }
  return { bg: 'bg-[#E9F0F0] border-[#31747d]/25 text-[#1F2937]', dot: 'bg-[#31747d]', accent: 'border-l-[#31747d]' };
}

export const CalendarLayout = ({ isAdmin = false }) => {
  const navigate = useNavigate();
  const [view, setView] = useState('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [sourceModule, setSourceModule] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Create Reminder form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState(() => toDateKey(new Date()));
  const [newTime, setNewTime] = useState('10:00');
  const [saving, setSaving] = useState(false);

  const range = useMemo(() => {
    const y = cursorDate.getFullYear();
    const m = cursorDate.getMonth();
    const start = new Date(y, m, 1);
    const end = new Date(y, m + 1, 0);
    return {
      startDate: toDateKey(start),
      endDate: toDateKey(end)
    };
  }, [cursorDate]);

  const loadItems = useCallback(() => {
    setLoading(true);
    calendarApi
      .list({
        startDate: range.startDate,
        endDate: range.endDate,
        sourceModule: sourceModule || undefined,
        status: statusFilter || undefined,
        search: search.trim() || undefined
      })
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [range.startDate, range.endDate, sourceModule, statusFilter, search]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const itemsByDate = useMemo(() => {
    const map = new Map();
    for (let i = 0; i < items.length; i += 1) {
      const key = toDateKey(items[i].startAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(items[i]);
    }
    return map;
  }, [items]);

  const monthDays = useMemo(() => {
    const y = cursorDate.getFullYear();
    const m = cursorDate.getMonth();
    const firstDay = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i += 1) cells.push(null);
    for (let d = 1; d <= totalDays; d += 1) cells.push(new Date(y, m, d));
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const d = new Date(cursorDate);
    const day = d.getDay();
    const diff = d.getDate() - (day === 0 ? 6 : day - 1); // Monday start
    const monday = new Date(d.setDate(diff));
    return Array.from({ length: 7 }, (_, i) => {
      const x = new Date(monday);
      x.setDate(monday.getDate() + i);
      return x;
    });
  }, [cursorDate]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (saving || !newTitle.trim()) return;
    setSaving(true);
    try {
      await calendarApi.create({
        title: newTitle.trim(),
        description: newDesc.trim() || null,
        sourceModule: 'personal',
        startAt: new Date(`${newDate}T${newTime}:00`).toISOString()
      });
      setNewTitle('');
      setNewDesc('');
      setCreateOpen(false);
      loadItems();
    } finally {
      setSaving(false);
    }
  };

  const handleMarkComplete = async (item) => {
    await calendarApi.updateStatus(item.id, 'Completed');
    setSelectedItem(null);
    loadItems();
  };

  const baseCrm = isAdmin ? '/admin/crm' : '/user/crm';

  const openRelatedRecord = (item) => {
    if (!item?.relatedEntityId) return;
    if (item.sourceModule === 'accounts') navigate(`${baseCrm}/accounts/${item.relatedEntityId}`);
    else if (item.sourceModule === 'deals') navigate(`${baseCrm}/deals/${item.relatedEntityId}`);
    else if (item.sourceModule === 'appointments')
      navigate(isAdmin ? '/admin/appointment' : '/user/appointment');
  };

  const todayKey = toDateKey(new Date());
  const selectedDayKey = toDateKey(cursorDate);
  const selectedDayItems = itemsByDate.get(selectedDayKey) || [];

  return (
    <div className="space-y-4">
      {/* Header */}
      {/* Header & Controls */}
      <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
              <CalendarIcon size={16} />
            </span>
            <div>
              <h1 className="text-[16px] font-bold text-gray-900 leading-tight">Calendar</h1>
              <p className="text-[11px] text-gray-500">
                Manage your CRM reminders, appointments, and scheduled tasks
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search icon toggle -> rounded search bar */}
            {searchOpen ? (
              <div className="relative flex items-center">
                <Search size={14} className="absolute left-3 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && !search) setSearchOpen(false);
                  }}
                  placeholder="Search reminders..."
                  className="w-44 sm:w-52 h-8 pl-8 pr-7 border border-gray-300 rounded-full text-[12px] focus:outline-none focus:border-[#31747d]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSearchOpen(false);
                  }}
                  aria-label="Close search"
                  className="absolute right-2 text-gray-400 hover:text-gray-600 text-xs cursor-pointer"
                >
                  ✕
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search reminders"
                title="Search reminders"
                className="w-8 h-8 rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-[#31747d] flex items-center justify-center cursor-pointer"
              >
                <Search size={14} />
              </button>
            )}

            {/* Day / Week / Month tabs */}
            <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50 text-[12px]">
              {VIEWS.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={`px-3 py-1 rounded-md capitalize cursor-pointer ${
                    view === v
                      ? 'bg-[#31747d] text-white font-semibold shadow-2xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Dropdown filters between tabs and Create Reminder */}
            <select
              value={sourceModule}
              onChange={(e) => setSourceModule(e.target.value)}
              className="h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
            >
              <option value="">All Sources</option>
              <option value="accounts">Accounts</option>
              <option value="deals">Deals</option>
              <option value="appointments">Appointments</option>
              <option value="personal">Personal</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="h-8 px-3 rounded-lg bg-[#31747d] text-white text-[12px] font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} />
              <span>Create Reminder</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCursorDate(new Date())}
            className="px-3 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] text-[12px] font-semibold hover:bg-[#31747d] hover:text-white transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() =>
              setCursorDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
            }
            className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-[13px] font-bold text-gray-900 min-w-[120px] text-center">
            {cursorDate.toLocaleString([], { month: 'long', year: 'numeric' })}
          </span>
          <button
            type="button"
            onClick={() =>
              setCursorDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
            }
            className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Calendar Views */}
      {loading ? (
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-8 text-center text-xs text-gray-400">
          Loading calendar...
        </div>
      ) : view === 'month' ? (
        /* IMAGE 1: MONTH VIEW */
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-hidden">
          <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/70 text-center text-[11px] font-semibold text-gray-500 py-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-gray-100">
            {monthDays.map((dateObj, idx) => {
              if (!dateObj) return <div key={`empty-${idx}`} className="min-h-[104px] bg-gray-50/30" />;
              const key = toDateKey(dateObj);
              const dayItems = itemsByDate.get(key) || [];
              const isToday = key === todayKey;

              return (
                <div
                  key={key}
                  onClick={() => {
                    setCursorDate(dateObj);
                    setView('day');
                  }}
                  className={`min-h-[104px] p-1.5 text-left cursor-pointer transition-colors ${
                    isToday ? 'bg-[#E9F0F0]/25' : 'hover:bg-gray-50/60'
                  }`}
                >
                  <div className="flex justify-center mb-1">
                    <span
                      className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full ${
                        isToday ? 'bg-[#31747d] text-white' : 'text-gray-700'
                      }`}
                    >
                      {dateObj.getDate()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {dayItems.slice(0, 3).map((it) => {
                      const st = getPillStyle(it.sourceModule);
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedItem(it);
                          }}
                          className={`w-full px-1.5 py-0.5 rounded-md border flex items-center justify-between gap-1 text-[10px] font-medium cursor-pointer ${st.bg}`}
                        >
                          <span className="flex items-center gap-1 min-w-0">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${st.dot}`} />
                            <span className="truncate">{it.title}</span>
                          </span>
                          <span className="w-4 h-4 rounded-full bg-white text-[#31747d] text-[8px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(it.assignedToName)}
                          </span>
                        </button>
                      );
                    })}
                    {dayItems.length > 3 && (
                      <p className="text-[10px] text-[#31747d] font-semibold text-center">
                        +{dayItems.length - 3} Show more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : view === 'day' ? (
        /* IMAGE 2: DAY VIEW (Hourly Timeline + Mini Calendar & Filters) */
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4 items-start">
          <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-hidden">
            <div className="px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCursorDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1))
                }
                className="p-1 rounded border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <div className="flex items-center gap-2 text-[13px] font-semibold text-gray-900">
                <span>{cursorDate.toLocaleDateString([], { weekday: 'long' })}</span>
                <span className="w-6 h-6 rounded-full bg-[#31747d] text-white text-[11px] flex items-center justify-center">
                  {cursorDate.getDate()}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCursorDate((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1))
                }
                className="p-1 rounded border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="divide-y divide-gray-100 max-h-[540px] overflow-y-auto">
              {HOURS.map((hr) => {
                const hrItems = selectedDayItems.filter((it) => new Date(it.startAt).getHours() === hr);
                return (
                  <div key={hr} className="flex min-h-[54px]">
                    <div className="w-16 shrink-0 py-2 px-2 text-right text-[11px] text-gray-400 border-r border-gray-100">
                      {formatHourLabel(hr)}
                    </div>
                    <div className="flex-1 p-1.5 space-y-1.5">
                      {hrItems.map((it) => {
                        const st = getPillStyle(it.sourceModule);
                        return (
                          <button
                            key={it.id}
                            type="button"
                            onClick={() => setSelectedItem(it)}
                            className={`w-full p-2.5 rounded-xl border border-l-4 text-left flex items-center justify-between gap-2 cursor-pointer ${st.bg} ${st.accent}`}
                          >
                            <div className="min-w-0">
                              <p className="text-[10px] text-gray-500">
                                {new Date(it.startAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                              <p className="text-[12px] font-semibold text-gray-900 truncate">
                                {it.title}
                              </p>
                            </div>
                            <span className="w-6 h-6 rounded-full bg-[#31747d] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {getInitials(it.assignedToName)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Mini Month Calendar + Filters */}
          <aside className="space-y-3">
            <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-3.5">
              <p className="text-[12px] font-bold text-gray-900 text-center mb-2">
                {cursorDate.toLocaleString([], { month: 'long', year: 'numeric' })}
              </p>
              <div className="grid grid-cols-7 text-center text-[10px] text-gray-400 mb-1">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <div key={i}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center text-[11px]">
                {monthDays.map((dObj, i) => {
                  if (!dObj) return <div key={`m-${i}`} />;
                  const k = toDateKey(dObj);
                  const hasItems = itemsByDate.has(k);
                  const isSel = k === selectedDayKey;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCursorDate(dObj)}
                      className={`py-1 rounded-full flex flex-col items-center cursor-pointer ${
                        isSel ? 'bg-[#31747d] text-white font-bold' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{dObj.getDate()}</span>
                      {hasItems && (
                        <span
                          className={`w-1 h-1 rounded-full mt-0.5 ${
                            isSel ? 'bg-white' : 'bg-[#31747d]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-3.5 space-y-2 text-[12px]">
              <p className="font-bold text-gray-800">Activity Types</p>
              {[
                { key: '', label: 'All Sources' },
                { key: 'deals', label: 'Deals' },
                { key: 'accounts', label: 'Accounts' },
                { key: 'appointments', label: 'Appointments' }
              ].map((opt) => (
                <label key={opt.label} className="flex items-center gap-2 cursor-pointer text-gray-700">
                  <input
                    type="radio"
                    name="daySource"
                    checked={sourceModule === opt.key}
                    onChange={() => setSourceModule(opt.key)}
                    className="text-[#31747d] focus:ring-[#31747d]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </aside>
        </div>
      ) : view === 'week' ? (
        /* IMAGE 3: WEEK VIEW (7-column hourly time-grid) */
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
              <div className="py-2 text-center text-[10px] text-gray-400">Time</div>
              {weekDays.map((dObj) => {
                const k = toDateKey(dObj);
                const isToday = k === todayKey;
                return (
                  <div key={k} className="py-2 text-center border-l border-gray-100">
                    <p className="text-[11px] text-gray-500">
                      {dObj.toLocaleDateString([], { weekday: 'short' })}
                    </p>
                    <span
                      className={`inline-flex w-6 h-6 items-center justify-center rounded-full text-[12px] font-bold mt-0.5 ${
                        isToday ? 'bg-[#31747d] text-white' : 'text-gray-800'
                      }`}
                    >
                      {String(dObj.getDate()).padStart(2, '0')}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="divide-y divide-gray-100 max-h-[540px] overflow-y-auto">
              {HOURS.map((hr) => (
                <div key={hr} className="grid grid-cols-[64px_repeat(7,1fr)] min-h-[52px]">
                  <div className="py-2 px-2 text-right text-[10px] text-gray-400 border-r border-gray-100">
                    {formatHourLabel(hr)}
                  </div>
                  {weekDays.map((dObj) => {
                    const k = toDateKey(dObj);
                    const slotItems = (itemsByDate.get(k) || []).filter(
                      (it) => new Date(it.startAt).getHours() === hr
                    );
                    return (
                      <div key={`${k}-${hr}`} className="p-1 border-l border-gray-100 space-y-1">
                        {slotItems.map((it) => {
                          const st = getPillStyle(it.sourceModule);
                          return (
                            <button
                              key={it.id}
                              type="button"
                              onClick={() => setSelectedItem(it)}
                              className={`w-full p-1.5 rounded-lg border border-l-4 text-left flex items-center justify-between gap-1 cursor-pointer ${st.bg} ${st.accent}`}
                            >
                              <div className="min-w-0">
                                <p className="text-[10px] font-semibold text-gray-900 truncate">
                                  {it.title}
                                </p>
                                <p className="text-[9px] text-gray-500">
                                  {new Date(it.startAt).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </p>
                              </div>
                              <span className="w-4 h-4 rounded-full bg-[#31747d] text-white text-[8px] font-bold flex items-center justify-center shrink-0">
                                {getInitials(it.assignedToName)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* AGENDA VIEW */
        <div className="bg-white border border-gray-200/90 rounded-2xl shadow-xs p-4 space-y-2">
          {items.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No reminders or events.</p>
          ) : (
            items.map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() => setSelectedItem(it)}
                className="w-full p-3 rounded-xl border border-gray-100 hover:border-[#31747d]/40 bg-[#F8FAFC] flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-gray-900 truncate">{it.title}</p>
                  <p className="text-[11px] text-gray-500">
                    {new Date(it.startAt).toLocaleString()} · {it.sourceModule} ·{' '}
                    {it.assignedToName}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E9F0F0] text-[#31747d] shrink-0">
                  {it.status}
                </span>
              </button>
            ))
          )}
        </div>
      )}

      {/* Item Details Drawer */}
      <SideDrawer
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title || 'Reminder Details'}
        subtitle={selectedItem ? `${selectedItem.sourceModule} · ${selectedItem.status}` : ''}
        footer={
          selectedItem && (
            <div className="flex items-center justify-end gap-2">
              {selectedItem.relatedEntityId && (
                <button
                  type="button"
                  onClick={() => openRelatedRecord(selectedItem)}
                  className="px-3 h-8 rounded-lg border border-gray-200 text-[12px] font-medium text-gray-700 hover:bg-gray-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink size={13} />
                  <span>Open Related Record</span>
                </button>
              )}
              {selectedItem.status !== 'Completed' && selectedItem.sourceModule !== 'appointments' && (
                <button
                  type="button"
                  onClick={() => handleMarkComplete(selectedItem)}
                  className="px-3.5 h-8 rounded-lg bg-[#31747d] text-white text-[12px] font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 size={13} />
                  <span>Mark Complete</span>
                </button>
              )}
            </div>
          )
        }
      >
        {selectedItem && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl border border-gray-200/80 bg-[#F8FAFC] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-500">Date & Time</span>
                <span className="font-medium text-gray-900">
                  {new Date(selectedItem.startAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Assigned To</span>
                <span className="font-medium text-gray-900">{selectedItem.assignedToName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Created By</span>
                <span className="font-medium text-gray-900">{selectedItem.createdByName}</span>
              </div>
            </div>
            {selectedItem.description && (
              <div>
                <p className="text-[11px] font-semibold text-gray-500 mb-1">Description</p>
                <p className="text-gray-700">{selectedItem.description}</p>
              </div>
            )}
          </div>
        )}
      </SideDrawer>

      {/* Create Reminder Modal */}
      <BaseModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Reminder"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreate} className="space-y-3 text-xs">
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Reminder title..."
              className="w-full h-9 px-3 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[12px] font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full h-9 px-2.5 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-gray-700 mb-1">Time</label>
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full h-9 px-2.5 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Optional notes..."
              className="w-full p-2.5 border border-gray-200 rounded-lg text-[13px] focus:outline-none focus:border-[#31747d]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 h-9 rounded-lg border border-gray-200 text-[13px] font-medium text-gray-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 h-9 rounded-lg bg-[#31747d] text-white text-[13px] font-semibold hover:bg-[#275e65] disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Create'}
            </button>
          </div>
        </form>
      </BaseModal>
    </div>
  );
};

export default CalendarLayout;
