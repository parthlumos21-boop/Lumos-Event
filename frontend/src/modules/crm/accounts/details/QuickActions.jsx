import React from 'react';
import {
  Zap,
  Mail,
  PhoneCall,
  MessageSquarePlus,
  Bell,
  RefreshCw,
  FileText
} from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import QuickActionButton from '../../shared/components/QuickActionButton';

export const QuickActions = ({
  onEmail,
  onCallLog,
  onAddRemark,
  onReminder,
  onStatus,
  onDocuments
}) => {
  return (
    <DetailCard title="Quick Actions" icon={Zap}>
      <div className="account-quick-actions-grid">
        <QuickActionButton icon={Mail} label="Email" variant="primary" onClick={onEmail} />
        <QuickActionButton icon={PhoneCall} label="Call Log" variant="primary" onClick={onCallLog} />
        <QuickActionButton icon={MessageSquarePlus} label="Add Remark" variant="primary" onClick={onAddRemark} />
        <QuickActionButton icon={Bell} label="Reminder" variant="primary" onClick={onReminder} />
        <QuickActionButton icon={RefreshCw} label="Status" variant="primary" onClick={onStatus} />
        <QuickActionButton icon={FileText} label="Documents" variant="primary" onClick={onDocuments} />
      </div>
    </DetailCard>
  );
};

export default QuickActions;
