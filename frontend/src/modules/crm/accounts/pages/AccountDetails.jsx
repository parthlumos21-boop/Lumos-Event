import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  FilePlus2,
  FileText,
  UserCog,
  Mail,
  Bell,
  RefreshCw,
  Trash2,
  Loader2,
  AlertCircle,
  X
} from 'lucide-react';
import { useAuth } from '../../../../context/AuthContext';
import AccountHeader from '../details/AccountHeader';
import AccountMetadata from '../details/AccountMetadata';
import AccountStageTracker from '../details/AccountStageTracker';
import ContactAddress from '../details/ContactAddress';
import CustomerProjectInformation from '../details/CustomerProjectInformation';
import QuickActions from '../details/QuickActions';
import AdditionalInformation from '../details/AdditionalInformation';
import ActivityUpdates from '../../shared/components/activity/ActivityUpdates';
import NotesRemarksModal from '../../shared/components/NotesRemarksModal';
import QuotationModal from '../../shared/components/QuotationModal';
import ReassignModal from '../../shared/components/ReassignModal';
import SendMailModal from '../../shared/components/SendMailModal';
import ReminderModal from '../../shared/components/ReminderModal';
import ConfirmDialog from '../../shared/components/ConfirmDialog';
import useAccountDetails from '../details/hooks/useAccountDetails';
import accountApi from '../services/accountApi';
import crmSharedApi from '../../shared/services/crmSharedApi';
import { STAGE_META } from '../../shared/constants/crmOptions';
import '../details/styles/account-details.css';

export const AccountDetails = ({ portal = 'admin' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { role } = useAuth();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';
  const isAdmin = role === 'admin';

  const {
    account,
    linkedDeals,
    activities,
    quotations,
    reminders,
    userOptions,
    loading,
    updatingStage,
    error,
    setError,
    reload,
    updateAccountStage
  } = useAccountDetails(id);

  const [notesOpen, setNotesOpen] = useState(false);
  const [quoteMode, setQuoteMode] = useState(null);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await accountApi.remove(id);
      navigate(`${base}/accounts/my`);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete account.');
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-xs text-gray-500">
        <Loader2 size={16} className="animate-spin text-[#31747d]" />
        <span>Loading Account Details...</span>
      </div>
    );
  }

  if (error && !account) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-600 flex items-center gap-2">
        <AlertCircle size={16} />
        <span>{error}</span>
      </div>
    );
  }

  const actionItems = [
    { key: 'notes', label: 'Add Notes / Remarks', icon: MessageSquare, onClick: () => setNotesOpen(true) },
    { key: 'genQuote', label: 'Generate Quotation', icon: FilePlus2, onClick: () => setQuoteMode('create') },
    {
      key: 'viewQuote',
      label: `View Quotation (${quotations.length})`,
      icon: FileText,
      onClick: () => setQuoteMode('view')
    },
    { key: 'reassign', label: 'Re-Assign Account', icon: UserCog, onClick: () => setReassignOpen(true) },
    { key: 'status', label: 'Change Status', icon: RefreshCw, onClick: () => setStatusModalOpen(true) },
    { key: 'mail', label: 'Send Mail', icon: Mail, onClick: () => setMailOpen(true) },
    { key: 'reminder', label: 'Add Reminder', icon: Bell, onClick: () => setReminderOpen(true) }
  ];

  if (isAdmin) {
    actionItems.push({
      key: 'delete',
      label: 'Delete Account',
      icon: Trash2,
      onClick: () => setDeleteOpen(true)
    });
  }

  return (
    <div className="account-details-page space-y-4 pb-10 font-sans">
      {/* 1. ACCOUNT HEADER */}
      <AccountHeader
        account={account}
        onBack={() => navigate(`${base}/accounts/my`)}
        actionItems={actionItems}
      />

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* 2. ACCOUNT SUMMARY (Metadata + Lifecycle Pipeline) */}
      <AccountMetadata account={account} />

      <AccountStageTracker
        account={account}
        updating={updatingStage}
        onSelectStage={updateAccountStage}
      />

      {/* 3. ROW 1: Customer & Project Information (50%) | Quick Actions + Activity & Updates (50%) */}
      <div className="account-row1-grid">
        <CustomerProjectInformation account={account} />

        <div className="account-row1-right">
          <QuickActions
            onEmail={() => setMailOpen(true)}
            onCallLog={() => setNotesOpen(true)}
            onAddRemark={() => setNotesOpen(true)}
            onReminder={() => setReminderOpen(true)}
            onStatus={() => setStatusModalOpen(true)}
            onDocuments={() => setQuoteMode('view')}
          />

          <ActivityUpdates
            moduleType="account"
            recordId={id}
            activities={activities}
            reminders={reminders}
            loading={loading}
            onRetry={reload}
            onCompleteReminder={async (remId) => {
              await crmSharedApi.updateReminderStatus(remId, 'Completed');
              reload();
            }}
          />
        </div>
      </div>

      {/* 4. ROW 2: Full-Width Contact & Address */}
      <ContactAddress account={account} />

      {/* 5. ROW 3: Full-Width Additional Information */}
      <AdditionalInformation
        account={account}
        linkedDeals={linkedDeals}
        onViewDeal={(dealId) => navigate(`${base}/deals/${dealId}`)}
      />

      {/* Change Status Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm border border-gray-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Update Account Status</h3>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-4 space-y-1.5">
              {Object.entries(STAGE_META).map(([key, meta]) => {
                const active = (account?.status || account?.stage || 'new') === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={updatingStage}
                    onClick={async () => {
                      await updateAccountStage(key);
                      setStatusModalOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left flex items-center justify-between cursor-pointer ${
                      active
                        ? 'border-[#31747d] bg-[#31747d]/10 text-[#31747d]'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span>{meta.label}</span>
                    {active && <span className="text-[10px] font-bold uppercase">Current</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Existing Modals */}
      <NotesRemarksModal
        isOpen={notesOpen}
        onClose={() => setNotesOpen(false)}
        entityType="account"
        entityId={id}
        userOptions={userOptions}
        onSaved={reload}
      />

      <QuotationModal
        isOpen={Boolean(quoteMode)}
        mode={quoteMode || 'create'}
        onClose={() => setQuoteMode(null)}
        entityType="account"
        entityId={id}
        customerName={account?.accountName}
        projectName={account?.projectName}
        quotations={quotations}
        onCreated={reload}
      />

      <ReassignModal
        isOpen={reassignOpen}
        onClose={() => setReassignOpen(false)}
        title="Re-Assign Account"
        currentOwner={account?.accountOwner}
        userOptions={userOptions}
        onConfirm={async (payload) => {
          await accountApi.reassign(id, payload);
          await reload();
        }}
      />

      <SendMailModal
        isOpen={mailOpen}
        onClose={() => setMailOpen(false)}
        entityType="account"
        entityId={id}
        defaultTo={account?.contactEmail || ''}
        onSent={reload}
      />

      <ReminderModal
        isOpen={reminderOpen}
        onClose={() => setReminderOpen(false)}
        entityType="account"
        entityId={id}
        userOptions={userOptions}
        onCreated={reload}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Delete Account"
        message={`Are you sure you want to delete "${account?.accountName}"? Accounts with linked deals or quotations cannot be deleted.`}
        confirmLabel="Delete Account"
        danger
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default AccountDetails;
