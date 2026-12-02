import React, { useState } from 'react';
import { X, Mail, Loader2 } from 'lucide-react';
import crmSharedApi from '../services/crmSharedApi';

export const SendMailModal = ({ isOpen, onClose, entityType, entityId, defaultTo = '', onSent }) => {
  const [to, setTo] = useState(defaultTo);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!to.trim() || !subject.trim() || !message.trim()) {
      setError('Recipient, subject, and message are required.');
      return;
    }
    setSending(true);
    setError('');
    try {
      await crmSharedApi.sendMail({
        entityType,
        entityId,
        to: to.trim(),
        subject: subject.trim(),
        message: message.trim()
      });
      setSubject('');
      setMessage('');
      onSent?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to send email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#31747d]/10 text-[#31747d] flex items-center justify-center">
              <Mail size={15} />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Send Mail</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Recipient Email *</label>
            <input
              type="email"
              required
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="client@example.com"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Subject *</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Quotation / Follow-up regarding project..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Message *</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your email message..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none resize-y"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending}
              className="px-4 py-2 rounded-xl bg-[#31747d] text-white font-semibold hover:bg-[#275e65] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {sending && <Loader2 size={13} className="animate-spin" />}
              <span>Send & Log Mail</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SendMailModal;
