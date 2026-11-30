import React from 'react';
import { Filter, Check, X, Loader2 } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';

export const ExportFiltersCard = ({
  filters,
  filterOptions = {},
  optionsLoading = false,
  matchingCount,
  counting,
  onUpdateFilter,
  onApply,
  onClear
}) => {
  const ratingOptions = (filterOptions.ratings?.length ? filterOptions.ratings : [5, 4, 3, 2, 1]).map(
    (r) => ({ value: String(r), label: `${r} Star${Number(r) > 1 ? 's' : ''}` })
  );

  const staffRatingOptions = (
    filterOptions.staffRatings?.length ? filterOptions.staffRatings : [5, 4, 3, 2, 1]
  ).map((r) => ({ value: String(r), label: `${r} Star${Number(r) > 1 ? 's' : ''}` }));

  const followUpOptions = [
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' }
  ];

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-gray-100 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
            <Filter size={14} />
          </div>
          <h2 className="text-sm font-bold text-gray-900">
            Step 1 — Filter Records
          </h2>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#31747d]/10 border border-[#31747d]/20 text-xs font-semibold text-[#31747d] self-start sm:self-auto">
          {counting ? (
            <>
              <Loader2 size={12} className="animate-spin" />
              <span>Counting...</span>
            </>
          ) : (
            <span>
              Matching: <strong className="font-bold">{matchingCount ?? '—'}</strong>
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Event Date From */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Event Date From
          </label>
          <input
            type="date"
            value={filters.eventDateFrom || ''}
            onChange={(e) => onUpdateFilter('eventDateFrom', e.target.value)}
            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
          />
        </div>

        {/* Event Date To */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Event Date To
          </label>
          <input
            type="date"
            value={filters.eventDateTo || ''}
            onChange={(e) => onUpdateFilter('eventDateTo', e.target.value)}
            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
          />
        </div>

        {/* Event Type */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Event Type
          </label>
          <SearchableSelect
            options={filterOptions.eventTypes || []}
            value={filters.eventType}
            onChange={(val) => onUpdateFilter('eventType', val)}
            placeholder="All Event Types"
            searchPlaceholder="Search event type..."
            loading={optionsLoading}
          />
        </div>

        {/* Guest Name */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Guest Name
          </label>
          <input
            type="text"
            placeholder="Search guest name..."
            value={filters.guestName || ''}
            onChange={(e) => onUpdateFilter('guestName', e.target.value)}
            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
          />
        </div>

        {/* Company */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Company
          </label>
          <input
            type="text"
            placeholder="Search company..."
            value={filters.company || ''}
            onChange={(e) => onUpdateFilter('company', e.target.value)}
            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
          />
        </div>

        {/* Contact Number */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Contact Number
          </label>
          <input
            type="text"
            placeholder="Search phone..."
            value={filters.phone || ''}
            onChange={(e) => onUpdateFilter('phone', e.target.value)}
            className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
          />
        </div>

        {/* Relationship */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Relationship
          </label>
          <SearchableSelect
            options={filterOptions.relationships || []}
            value={filters.relationship}
            onChange={(val) => onUpdateFilter('relationship', val)}
            placeholder="All Relationships"
            searchPlaceholder="Search relationship..."
            loading={optionsLoading}
          />
        </div>

        {/* Interests (Multi-select) */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Interests
          </label>
          <SearchableSelect
            multiple
            options={filterOptions.interests || []}
            value={filters.interests || []}
            onChange={(val) => onUpdateFilter('interests', val)}
            placeholder="All Interests"
            searchPlaceholder="Search interests..."
            loading={optionsLoading}
          />
        </div>

        {/* Experience Rating */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Experience Rating
          </label>
          <SearchableSelect
            options={ratingOptions}
            value={filters.rating}
            onChange={(val) => onUpdateFilter('rating', val)}
            placeholder="All Ratings"
            searchPlaceholder="Search rating..."
            loading={optionsLoading}
          />
        </div>

        {/* Staff Rating */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Staff Rating
          </label>
          <SearchableSelect
            options={staffRatingOptions}
            value={filters.staffRating}
            onChange={(val) => onUpdateFilter('staffRating', val)}
            placeholder="All Staff Ratings"
            searchPlaceholder="Search staff rating..."
            loading={optionsLoading}
          />
        </div>

        {/* Follow-up Required */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Follow-up Required
          </label>
          <SearchableSelect
            options={followUpOptions}
            value={filters.followUpRequired}
            onChange={(val) => onUpdateFilter('followUpRequired', val)}
            placeholder="All"
            searchPlaceholder="Search Yes / No..."
          />
        </div>

        {/* Preferred Method */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Preferred Method
          </label>
          <SearchableSelect
            options={filterOptions.preferredMethods || []}
            value={filters.preferredMethod}
            onChange={(val) => onUpdateFilter('preferredMethod', val)}
            placeholder="All Methods"
            searchPlaceholder="Search method..."
            loading={optionsLoading}
          />
        </div>

        {/* Added By */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            Added By
          </label>
          <SearchableSelect
            options={filterOptions.addedBy || []}
            value={filters.addedBy}
            onChange={(val) => onUpdateFilter('addedBy', val)}
            placeholder="All Staff"
            searchPlaceholder="Search staff name..."
            loading={optionsLoading}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2 mt-3.5 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={onClear}
          disabled={counting}
          className="w-full sm:w-auto px-3.5 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <X size={13} />
          <span>Clear Filters</span>
        </button>

        <button
          type="button"
          onClick={onApply}
          disabled={counting}
          className="w-full sm:w-auto px-4 py-1.5 rounded-xl bg-[#31747d] text-white text-xs font-semibold hover:bg-[#275e65] transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
        >
          {counting ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
          <span>Apply Filters</span>
        </button>
      </div>
    </section>
  );
};

export default ExportFiltersCard;
