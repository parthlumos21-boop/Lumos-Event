import React, { useEffect, useState } from 'react';
import { Loader2, MessageSquare, X } from 'lucide-react';
import useCreateRemark from '../hooks/useCreateRemark';
import { getQuickReminderDate } from '../utils/remarkFormatting';
import RemarkCategoryTabs from './RemarkCategoryTabs';
import FeedbackForm from './FeedbackForm';
import GeneralRemarkForm from './GeneralRemarkForm';
import CallLogForm from './CallLogForm';

const INITIAL_REMINDER = {
  enabled: false,
  reminderDate: getQuickReminderDate('tomorrow'),
  reminderTime: '10:00',
  reminderAction: 'Follow Up',
  reminderPriority: 'Medium',
  assignMode: 'owner',
  assignedUserId: '',
  assignedToType: 'user',
  assignedGroup: '',
  reminderNote: ''
};

export const AddRemarksModal = ({
  isOpen = true,
  initialCategory = 'general',
  entityType,
  entityId,
  entityData = {},
  userOptions = [],
  onSuccess,
  onClose
}) => {
  const [category, setCategory] = useState(initialCategory);
  const [content, setContent] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('10:15');
  const [allowOvernight, setAllowOvernight] = useState(false);
  const [reminder, setReminder] = useState(INITIAL_REMINDER);

  const { createRemark, saving, error, setError } = useCreateRemark();

  useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory || 'general');
      setError('');
    }
  }, [isOpen, initialCategory, setError]);

  if (!isOpen) return null;

  const isDeal = entityType === 'deal';
  const primaryTitle = isDeal
    ? entityData?.projectName || entityData?.dealName || 'Deal'
    : entityData?.accountName || entityData?.customerName || 'Account';
  const codeBadge = isDeal ? entityData?.dealNumber : entityData?.accountNumber;

  const handleTabChange = (nextTab) => {
    setCategory(nextTab);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await createRemark({
      entityType,
      entityId,
      accountId: isDeal ? undefined : entityId,
      dealId: isDeal ? entityId : undefined,
      category,
      content,
      startTime: category === 'call-log' ? startTime : undefined,
      endTime: category === 'call-log' ? endTime : undefined,
      allowOvernight: category === 'call-log' ? allowOvernight : false,
      reminder: category === 'general' ? reminder : undefined
    });

    if (created) {
      setContent('');
      setReminder(INITIAL_REMINDER);
      onSuccess?.(created);
      onClose?.();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl border border-gray-200 overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
              <MessageSquare size={15} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-gray-900">Add Notes / Remarks</h3>
              <p className="text-[11px] text-gray-500 truncate">
                {primaryTitle}
                {codeBadge ? (
                  <span className="ml-1.5 font-mono font-semibold text-[#31747d]">
                    ({codeBadge})
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* 3 Category Tabs: Feedback, General, Call Log */}
        <RemarkCategoryTabs activeTab={category} onChange={handleTabChange} />

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600">
              {error}
            </div>
          )}

          {category === 'feedback' && (
            <FeedbackForm content={content} onChange={setContent} />
          )}

          {category === 'general' && (
            <GeneralRemarkForm
              content={content}
              onContentChange={setContent}
              reminder={reminder}
              onReminderChange={setReminder}
              userOptions={userOptions}
              ownerUserId={entityData?.ownerUserId || ''}
            />
          )}

          {category === 'call-log' && (
            <CallLogForm
              content={content}
              startTime={startTime}
              endTime={endTime}
              allowOvernight={allowOvernight}
              onContentChange={setContent}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
              onOvernightChange={setAllowOvernight}
            />
          )}

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#31747d] text-white font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving && <Loader2 size={13} className="animate-spin" />}
              <span>Save Remark</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRemarksModal;
