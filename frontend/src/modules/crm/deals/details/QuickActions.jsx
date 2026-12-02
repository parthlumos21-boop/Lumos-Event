import React from 'react';
import {
  Zap,
  Mail,
  PhoneCall,
  MessageSquarePlus,
  Bell,
  RefreshCw,
  FileText,
  BadgeCheck
} from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import QuickActionButton from '../../shared/components/QuickActionButton';

export const QuickActions = ({
  deal,
  onEmail,
  onCallLog,
  onAddRemark,
  onReminder,
  onStatus,
  onDocuments,
  onConvertToPO
}) => {
  const isPOConverted = Boolean(deal?.poConverted);

  return (
    <DetailCard title="Quick Actions" icon={Zap}>
      <div className="deal-quick-actions-grid">
        <QuickActionButton icon={Mail} label="Email" onClick={onEmail} />
        <QuickActionButton icon={PhoneCall} label="Call Log" onClick={onCallLog} />
        <QuickActionButton icon={MessageSquarePlus} label="Add Remark" onClick={onAddRemark} />
        <QuickActionButton icon={Bell} label="Reminder" onClick={onReminder} />
        <QuickActionButton icon={RefreshCw} label="Status" onClick={onStatus} />
        <QuickActionButton icon={FileText} label="Documents" onClick={onDocuments} />
        <div className="col-span-2">
          <QuickActionButton
            icon={BadgeCheck}
            label={isPOConverted ? `PO Converted (${deal.poNumber})` : 'Convert to PO'}
            disabled={isPOConverted}
            variant="success"
            onClick={onConvertToPO}
          />
        </div>
      </div>
    </DetailCard>
  );
};

export default QuickActions;
