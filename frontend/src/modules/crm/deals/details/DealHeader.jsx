import React from 'react';
import { ExternalLink } from 'lucide-react';
import EntityOverviewHeader from '../../shared/components/EntityOverviewHeader';
import { stripHash } from './utils/dealDetailsHelpers';

export const DealHeader = ({
  deal,
  linkedAccount,
  onBack,
  onViewAccount,
  actionItems = []
}) => {
  if (!deal) return null;

  const primary = deal.contacts?.[0] || {};
  const locationText =
    [deal.city, deal.state].filter(Boolean).join(', ') || deal.location || '';

  return (
    <EntityOverviewHeader
      backLabel="Back to Deals"
      onBack={onBack}
      actionItems={actionItems}
      rightTopSlot={
        linkedAccount && (
          <button
            type="button"
            onClick={() => onViewAccount(linkedAccount._id)}
            className="px-3 py-2 rounded-xl border border-[#31747d]/30 bg-white text-xs font-semibold text-[#31747d] hover:bg-[#31747d]/5 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>Linked Account ({stripHash(linkedAccount.accountNumber)})</span>
            <ExternalLink size={13} />
          </button>
        )
      }
      title={deal.customerName || deal.linkedAccountName || deal.dealName}
      idValue={deal.dealNumber || deal._id}
      statusKey={deal.status || deal.stage || 'new'}
      temperature={deal.customerPriority || deal.temperature || 'Normal'}
      contactPerson={deal.contactPerson || primary.name}
      phone={deal.contactMobile || primary.mobile}
      email={deal.contactEmail || primary.email}
      location={locationText}
      ownerLabel="Deal Owner"
      ownerValue={deal.dealOwner}
      categoryValue={deal.productCategory || deal.dealType}
      showSource={false}
      updatedAt={deal.updatedAt}
    />
  );
};

export default DealHeader;
