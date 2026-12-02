import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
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
import ContactInformation from '../details/ContactInformation';
import DealInformation from '../details/DealInformation';
import TrackingInformation from '../details/TrackingInformation';
import OtherDetails from '../details/OtherDetails';
import QuickActions from '../details/QuickActions';
import ActivityUpdates from '../../shared/components/activity/ActivityUpdates';
import NotesRemarksModal from '../../shared/components/NotesRemarksModal';
import QuotationModal from '../../shared/components/QuotationModal';
import ReassignModal from '../../shared/components/ReassignModal';
import ConvertToPOModal from '../../shared/components/ConvertToPOModal';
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

  const [notesOpen, setNotesOpen] = useState(false);
  const [quoteMode, setQuoteMode] = useState(null);
  const [reassignOpen, setReassignOpen] = useState(false);
  const [poOpen, setPoOpen] = useState(false);
  const [mailOpen, setMailOpen] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);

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
      label: deal?.poConverted ? `PO Converted (${deal.poNumber})` : 'Convert To PO',
      icon: BadgeCheck,
      disabled: Boolean(deal?.poConverted),
      onClick: () => setPoOpen(true)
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
      <DealSummary deal={deal} />

      {/* Dynamic Pipeline View (matches Account Pipeline) */}
      <DealStageTimeline
        deal={deal}
        currentStage={deal?.status || deal?.stage || 'new'}
        updating={updatingStage}
        onSelectStage={updateDealStage}
      />

      {/* ROW 1: Contact Information | Deal Information | Tracking Information */}
      <div className="deal-primary-grid">
        <ContactInformation deal={deal} />
        <DealInformation deal={deal} />
        <TrackingInformation deal={deal} />
      </div>

      {/* ROW 2: Other Details | Quick Actions + Activity & Updates */}
      <div className="deal-secondary-grid">
        <OtherDetails deal={deal} />
        <div className="deal-secondary-right">
          <QuickActions
            deal={deal}
            onEmail={() => setMailOpen(true)}
            onCallLog={() => setNotesOpen(true)}
            onAddRemark={() => setNotesOpen(true)}
            onReminder={() => setReminderOpen(true)}
            onStatus={() => setStatusModalOpen(true)}
            onDocuments={() => setQuoteMode('view')}
            onConvertToPO={() => setPoOpen(true)}
          />

          <ActivityUpdates
            moduleType="deal"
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

      {/* Status Update Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm border border-gray-200 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Update Deal Stage</h3>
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
                const active = (deal?.status || deal?.stage || 'new') === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={updatingStage}
                    onClick={async () => {
                      await updateDealStage(key);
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
        entityType="deal"
        entityId={id}
        userOptions={userOptions}
        onSaved={reload}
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

      <ReassignModal
        isOpen={reassignOpen}
        onClose={() => setReassignOpen(false)}
        title="Re-Assign Deal"
        currentOwner={deal?.dealOwner}
        userOptions={userOptions}
        onConfirm={async (payload) => {
          await dealApi.reassign(id, payload);
          await reload();
        }}
      />

      <ConvertToPOModal
        isOpen={poOpen}
        onClose={() => setPoOpen(false)}
        defaultPoValue={deal?.poValue || deal?.dealValue || 0}
        onConfirm={async (payload) => {
          await dealApi.convertToPO(id, payload);
          await reload();
        }}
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
