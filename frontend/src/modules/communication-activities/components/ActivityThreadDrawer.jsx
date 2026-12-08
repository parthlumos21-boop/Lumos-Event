import React, { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { CATEGORY_BADGE } from '../utils/activityHelpers';
import { useActivityThread } from '../hooks/useActivityThread';

const ThreadMessage = ({ msg, isRoot = false }) => (
  <div
    className={`p-3 rounded-xl border ${
      isRoot ? 'bg-[#F0F7F7] border-[#31747d]/25' : 'bg-white border-gray-200'
    }`}
  >
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="font-semibold text-[#31747d]">{msg.createdByName}</span>
      <span className="text-gray-400">
        {new Date(msg.createdAt).toLocaleString([], {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </span>
    </div>
    <p className="text-[12px] text-gray-800 mt-1 whitespace-pre-wrap">{msg.content}</p>
  </div>
);

export const ActivityThreadDrawer = ({ activityId, onClose, onReplyAdded }) => {
  const { root, replies, loading, sending, error, sendReply } = useActivityThread(activityId);
  const [replyText, setReplyText] = useState('');

  if (!activityId) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await sendReply(replyText);
    if (ok) {
      setReplyText('');
      onReplyAdded?.();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
      <div className="w-full md:w-[440px] h-full bg-white shadow-xl flex flex-col">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between gap-2 bg-[#31747d] text-white">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquare size={15} />
            <h3 className="text-[13px] font-semibold truncate">Discussion Thread</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close thread"
            className="p-1 rounded hover:bg-white/15 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading ? (
            <p className="text-xs text-gray-400 text-center py-8">Loading thread...</p>
          ) : root ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span
                  className={`px-2 py-0.5 rounded-full border font-medium capitalize ${
                    CATEGORY_BADGE[root.category] || CATEGORY_BADGE.general
                  }`}
                >
                  {root.category}
                </span>
                <span className="text-gray-600 font-medium capitalize">
                  {root.relatedEntityType}: {root.relatedEntityName}
                </span>
                <span className="text-gray-400">• Owner: {root.threadOwnerName}</span>
              </div>

              <ThreadMessage msg={root} isRoot />

              {replies.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    Replies ({replies.length})
                  </p>
                  {replies.map((r) => (
                    <ThreadMessage key={r.id} msg={r} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-gray-400 text-center py-8">Thread not found.</p>
          )}

          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-3 border-t border-gray-200 bg-gray-50 space-y-2">
          <textarea
            rows={2}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Write a reply..."
            className="w-full px-3 py-2 border border-gray-200 rounded-xl text-[12px] bg-white focus:outline-none focus:border-[#31747d] resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sending || !replyText.trim()}
              className="h-8 px-3.5 rounded-lg bg-[#31747d] text-white text-[12px] font-semibold hover:bg-[#275e65] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send size={13} />
              <span>{sending ? 'Sending...' : 'Send Reply'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
