import React from 'react';

export const FeedbackForm = ({ content, onChange }) => (
  <div>
    <label className="block text-xs font-semibold text-gray-700 mb-1.5">
      Feedback <span className="text-red-500">*</span>
    </label>
    <textarea
      rows={4}
      value={content}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Enter client or internal feedback..."
      className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
    />
  </div>
);

export default FeedbackForm;
