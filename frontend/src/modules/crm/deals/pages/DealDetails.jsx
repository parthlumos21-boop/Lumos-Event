import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  RefreshCw,
  FilePlus2,
  FileText,
  UserCog,
  BadgeCheck,
  Mail,
  Bell,
  Loader2,
  AlertCircle,
  X
} from 'lucide-react';
import DealHeader from '../details/DealHeader';
import DealSummary from '../components/DealSummary';
import DealStageTimeline from '../details/DealStageTimeline';
import DealInformation from '../details/DealInformation';
import OtherDetails from '../details/OtherDetails';
import QuickActions from '../details/QuickActions';
import DetailsWorkspace from '../../shared/components/DetailsWorkspace';
import ActivityTimeline from '../../../../features/remarks/components/ActivityTimeline';
import AddRemarksModal from '../../../../features/remarks/components/AddRemarksModal';
import QuotationModal from '../../shared/components/QuotationModal';
import ReassignDealModal from '../../../deals/modals/ReassignDealModal';
import DealChangeStatusModal from '../../../deals/modals/DealChangeStatusModal';
import SendMailModal from '../../shared/components/SendMailModal';
import ReminderModal from '../../shared/components/ReminderModal';
import useDealDetails from '../details/hooks/useDealDetails';
import dealApi from '../services/dealApi';
import crmSharedApi from '../../shared/services/crmSharedApi';
import { STAGE_META } from '../../shared/constants/crmOptions';
import '../details/styles/deal-details.css';

export const DealDetails = ({ portal = 'admin' }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';

  const {
    deal,
    linkedAccount,
    activities,
    quotations,
    reminders,
    userOptions,
    loading,
    updatingStage,
    error,
    reload,
    updateDealStage
  } = useDealDetails(id);

  const handleInlineFieldSave = async (fieldKey, value) => {
    await dealApi.update(id, { [fieldKey]: value });
    await reload();
  };

  const [notesOpen, setNotesOpen] = useState(false);
  const [notesInitialTab, setNotesInitialTab] = useState('general');
  const [quoteMode, setQuoteMode] = useState(null);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusModalInitial, setStatusModalInitial] = useState(null);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center gap-2 text-xs text-gray-500">
        <Loader2 size={16} className="animate-spin text-[#31747d]" />
        <span>Loading Deal Details...</span>
      </div>
    );
  }

  if (error && !deal) {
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
      key: 'changeStatus',
      label: 'Change Status',
      icon: RefreshCw,
      onClick: () => {
        setStatusModalInitial(null);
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
    { key: 'reassign', label: 'Re-Assign Deal', icon: UserCog, onClick: () => setReassignOpen(true) },
    {
      key: 'po',
      label: deal?.poConverted || deal?.status === 'convert_to_po' ? 'PO Converted' : 'Convert To PO',
      icon: BadgeCheck,
      disabled: Boolean(deal?.poConverted || deal?.status === 'convert_to_po'),
      onClick: () => {
        setStatusModalInitial('convert_to_po');
        setStatusModalOpen(true);
      }
    },
    { key: 'mail', label: 'Send Mail', icon: Mail, onClick: () => setMailOpen(true) },
    { key: 'reminder', label: 'Add Reminder', icon: Bell, onClick: () => setReminderOpen(true) }
  ];

  return (
    <div className="deal-details-page space-y-4 pb-10 font-sans">
      <DealHeader
        deal={deal}
        linkedAccount={linkedAccount}
        onBack={() => navigate(`${base}/deals/my`)}
        onViewAccount={(acctId) => navigate(`${base}/accounts/${acctId}`)}
        actionItems={actionItems}
      />

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* 6 Compact Summary Cards */}
      <DealSummary
        deal={deal}
        updatingStatus={updatingStage}
        onInlineStatusChange={updateDealStage}
        onInlineFieldSave={handleInlineFieldSave}
      />

      {/* Dynamic Pipeline View (matches Account Pipeline) */}
      <DealStageTimeline
        deal={deal}
        currentStage={deal?.status || deal?.stage || 'new'}
        updating={updatingStage}
        onSelectStage={updateDealStage}
      />

      {/* COMPACT TWO-COLUMN WORKSPACE (Left: Deal Info + Additional Info | Right: Quick Actions + Activity & Updates) */}
      <DetailsWorkspace
        primaryContent={
          <>
            <DealInformation deal={deal} onSaveField={handleInlineFieldSave} />
            <OtherDetails deal={deal} onSaveField={handleInlineFieldSave} />
          </>
        }
        sidebarContent={
          <>
            <QuickActions
              deal={deal}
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
              onStatus={() => {
                setStatusModalInitial(null);
                setStatusModalOpen(true);
              }}
              onDocuments={() => setQuoteMode('view')}
              onConvertToPO={() => {
                setStatusModalInitial('convert_to_po');
                setStatusModalOpen(true);
              }}
            />

            <ActivityTimeline
              entityType="deal"
              entityId={id}
              systemActivities={activities}
              refreshKey={notesOpen ? 0 : 1}
              onReminderCompleted={reload}
            />
          </>
        }
      />

      <DealChangeStatusModal
        isOpen={statusModalOpen}
        onClose={() => {
          setStatusModalOpen(false);
          setStatusModalInitial(null);
        }}
        deal={deal}
        initialStatus={statusModalInitial}
        onUpdated={reload}
      />

      {/* Existing Modals */}
      <AddRemarksModal
        isOpen={notesOpen}
        initialCategory={notesInitialTab}
        onClose={() => setNotesOpen(false)}
        entityType="deal"
        entityId={id}
        entityData={deal}
        userOptions={userOptions}
        onSuccess={reload}
      />

      <QuotationModal
        isOpen={Boolean(quoteMode)}
        mode={quoteMode || 'create'}
        onClose={() => setQuoteMode(null)}
        entityType="deal"
        entityId={id}
        customerName={deal?.customerName}
        projectName={deal?.projectName}
        quotations={quotations}
        onCreated={reload}
      />

      <ReassignDealModal
        isOpen={reassignOpen}
        onClose={() => setReassignOpen(false)}
        deal={deal}
        onReassigned={reload}
      />

      <SendMailModal
        isOpen={mailOpen}
        onClose={() => setMailOpen(false)}
        entityType="deal"
        entityId={id}
        defaultTo={deal?.contactEmail || ''}
        onSent={reload}
      />

      <ReminderModal
        isOpen={reminderOpen}
        onClose={() => setReminderOpen(false)}
        entityType="deal"
        entityId={id}
        userOptions={userOptions}
        onCreated={reload}
      />
    </div>
  );
};

export default DealDetails;
