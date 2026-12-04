import React, { useRef, useState } from 'react';
import { FileText, Paperclip, Trash2, Upload } from 'lucide-react';
import quotationApi from '../../services/quotationApi';

const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const AttachmentManager = ({
  isOpen = false,
  quotationId,
  revisionId,
  attachments = [],
  readOnly = false,
  onUploaded,
  onDeleted
}) => {
  const fileInputRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (!quotationId) {
      setError('Generate the quotation first to attach files.');
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    setStatusMsg('Uploading...');
    try {
      const uploaded = await quotationApi.uploadAttachment(
        quotationId,
        file,
        revisionId,
        setProgress
      );
      setStatusMsg('Uploaded');
      onUploaded?.(uploaded);
    } catch (err) {
      setError(err?.response?.data?.message || 'Upload failed.');
      setStatusMsg('');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (attachmentId) => {
    if (!quotationId || readOnly) return;
    setError('');
    try {
      await quotationApi.deleteAttachment(quotationId, attachmentId);
      onDeleted?.(attachmentId);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to remove attachment.');
    }
  };

  return (
    <div className="bg-[#F5F7FA] border border-[#E1E7EF] rounded-xl p-3.5 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-[#202938]">
          <Paperclip size={13} className="text-[#32838C]" />
          <span>Attachments ({attachments.length})</span>
        </div>

        {!readOnly && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls,.docx,.doc,.csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1 rounded-lg bg-[#32838C] hover:bg-[#276b73] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Upload size={12} />
              <span>{uploading ? `Uploading ${progress}%` : 'Choose File'}</span>
            </button>
          </div>
        )}
      </div>

      {uploading && (
        <div className="w-full h-1.5 bg-[#E1E7EF] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#32838C] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {statusMsg && !error && <p className="text-[11px] text-emerald-700">{statusMsg}</p>}
      {error && <p className="text-[11px] text-rose-600">{error}</p>}

      {attachments.length === 0 ? (
        <p className="text-[11px] text-[#70798B]">No attachments added yet.</p>
      ) : (
        <div className="space-y-1.5">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="flex items-center justify-between gap-2 bg-white border border-[#E1E7EF] rounded-lg px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileText size={13} className="text-[#32838C] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#202938] truncate">{att.fileName}</div>
                  <div className="text-[10.5px] text-[#70798B]">
                    {formatBytes(att.fileSize)} • {att.contentType}
                  </div>
                </div>
              </div>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() => handleDelete(att.id)}
                  className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer shrink-0"
                  title="Remove attachment"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AttachmentManager;
