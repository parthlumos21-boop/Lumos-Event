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
  BadgeCheck,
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
import DetailsWorkspace from '../../shared/components/DetailsWorkspace';
import ActivityTimeline from '../../../../features/remarks/components/ActivityTimeline';
import AddRemarksModal from '../../../../features/remarks/components/AddRemarksModal';
import QuotationModal from '../../shared/components/QuotationModal';
import ReassignAccountModal from '../../../accounts/modals/ReassignAccountModal';
import AccountChangeStatusModal from '../../../accounts/modals/AccountChangeStatusModal';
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
  const [notesInitialTab, setNotesInitialTab] = useState('general');
  const [quoteMode, setQuoteMode] = useState(null);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusModalInitial, setStatusModalInitial] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleInlineFieldSave = async (fieldKey, value) => {
    await accountApi.update(id, { [fieldKey]: value });
    await reload();
  };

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
    {
      key: 'convertToPo',
      label: account?.status === 'convert_to_po' ? 'PO Converted' : 'Convert To PO',
      icon: BadgeCheck,
      onClick: () => {
        setStatusModalInitial('convert_to_po');
        setStatusModalOpen(true);
      }
    },
    { key: 'genQuote', label: 'Generate Quotation', icon: FilePlus2, onClick: () => setQuoteMode('create') },
    {
      key: 'viewQuote',
      label: `View Quotation (${quotations.length})`,
      icon: FileText,
      onClick: () => setQuoteMode('view')
    },
    { key: 'reassign', label: 'Re-Assign Account', icon: UserCog, onClick: () => setReassignOpen(true) },
    {
      key: 'status',
      label: 'Change Status',
      icon: RefreshCw,
      onClick: () => {
        setStatusModalInitial(null);
        setStatusModalOpen(true);
      }
    },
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
    <div className="account-details-page space-y-3 pb-6 font-sans">
      {/* 1. ACCOUNT HEADER */}
      <AccountHeader
        account={account}
        onBack={() => navigate(`${base}/accounts/my`)}
        actionItems={actionItems}
        onInlineFieldSave={handleInlineFieldSave}
        onInlineStatusChange={updateAccountStage}
      />

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* 2. ACCOUNT SUMMARY (Metadata + Lifecycle Pipeline) */}
      <AccountMetadata
        account={account}
        updatingStatus={updatingStage}
        onInlineStatusChange={updateAccountStage}
        onInlineFieldSave={handleInlineFieldSave}
      />

      <AccountStageTracker
        account={account}
        updating={updatingStage}
        onSelectStage={updateAccountStage}
      />

      {/* 3. COMPACT TWO-COLUMN WORKSPACE (Left: All Business Info | Right: Quick Actions + Activity & Updates) */}
      <DetailsWorkspace
        primaryContent={
          <>
            <CustomerProjectInformation
              account={account}
              linkedDeals={linkedDeals}
              onViewDeal={(dealId) => navigate(`${base}/deals/${dealId}`)}
              onSaveField={handleInlineFieldSave}
            />
            <ContactAddress account={account} onSaveField={handleInlineFieldSave} />
            <AdditionalInformation
              account={account}
              onSaveField={handleInlineFieldSave}
            />
          </>
        }
        sidebarContent={
          <>
            <QuickActions
              onEmail={() => setMailOpen(true)}
              onCallLog={() => {
                setNotesInitialTab('call-log');
                setNotesOpen(true);
              }}
              onAddRemark={() => {
                setNotesInitialTab('general');
                setNotesOpen(true);
              }}
              onReminder={() => setReminderOpen(true)}
              onStatus={() => setStatusModalOpen(true)}
              onDocuments={() => setQuoteMode('view')}
            />

            <ActivityTimeline
              entityType="account"
              entityId={id}
              systemActivities={activities}
              refreshKey={notesOpen ? 0 : 1}
              onReminderCompleted={reload}
            />
          </>
        }
      />

      <AccountChangeStatusModal
        isOpen={statusModalOpen}
        onClose={() => {
          setStatusModalOpen(false);
          setStatusModalInitial(null);
        }}
        account={account}
        initialStatus={statusModalInitial}
        onUpdated={reload}
      />

      {/* Existing Modals */}
      <AddRemarksModal
        isOpen={notesOpen}
        initialCategory={notesInitialTab}
        onClose={() => setNotesOpen(false)}
        entityType="account"
        entityId={id}
        entityData={account}
        userOptions={userOptions}
        onSuccess={reload}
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

      <ReassignAccountModal
        isOpen={reassignOpen}
        onClose={() => setReassignOpen(false)}
        account={account}
        onReassigned={reload}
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
