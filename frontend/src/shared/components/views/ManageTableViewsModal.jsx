import React, { useState } from 'react';
import { Pencil, Plus, Star, Trash2 } from 'lucide-react';
import BaseModal from '../../modals/BaseModal';

export const ManageTableViewsModal = ({
  isOpen,
  onClose,
  views = [],
  onCreateNew,
  onEditView,
  onDeleteView,
  onSetDefault
}) => {
  const [confirmId, setConfirmId] = useState('');
  const [busyId, setBusyId] = useState('');

  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await onDeleteView?.(id);
      setConfirmId('');
    } finally {
      setBusyId('');
    }
  };

  const handleSetDefault = async (id) => {
    setBusyId(id);
    try {
      await onSetDefault?.(id);
    } finally {
      setBusyId('');
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage My Views"
      subtitle="Personal saved table layouts (isolated to your account)."
      maxWidth="max-w-lg"
    >
      <div className="space-y-3 text-xs">
        <div className="border border-gray-200 rounded-xl divide-y divide-gray-100">
          <div className="px-3.5 py-2.5 flex items-center justify-between bg-gray-50/70">
            <div>
              <span className="font-semibold text-gray-800">Default View</span>
              <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-gray-200 text-gray-600 font-semibold">
                System
              </span>
            </div>
            <span className="text-[11px] text-gray-400">Read-only</span>
          </div>

          {views.length === 0 ? (
            <div className="px-3.5 py-6 text-center text-gray-400">
              No personal views created yet.
            </div>
          ) : (
            views.map((view) => (
              <div key={view.id} className="px-3.5 py-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-semibold text-gray-800 truncate">{view.viewName}</span>
                    {view.isDefault && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#31747d]/10 text-[#31747d] font-semibold shrink-0">
                        Default
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!view.isDefault && (
                      <button
                        type="button"
                        disabled={busyId === view.id}
                        onClick={() => handleSetDefault(view.id)}
                        title="Set as Default"
                        className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:text-[#31747d] hover:border-[#31747d] cursor-pointer"
                      >
                        <Star size={12} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onEditView?.(view);
                      }}
                      title="Edit View"
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-[#31747d] hover:border-[#31747d] cursor-pointer"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmId(confirmId === view.id ? '' : view.id)}
                      title="Delete View"
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {confirmId === view.id && (
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-between gap-2">
                    <span className="text-rose-700 font-medium">Delete "{view.viewName}"?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmId('')}
                        className="px-2 py-1 rounded border border-gray-200 bg-white text-gray-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busyId === view.id}
                        onClick={() => handleDelete(view.id)}
                        className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
                      >
                        {busyId === view.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="flex justify-between items-center pt-1">
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onCreateNew?.();
            }}
            className="inline-flex items-center gap-1.5 text-[#31747d] font-semibold hover:underline cursor-pointer"
          >
            <Plus size={13} />
            <span>Create New View</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export default ManageTableViewsModal;
