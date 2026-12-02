import React from 'react';
import { Clock } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';
import { formatDateTime, calculateAgeing } from './utils/dealDetailsHelpers';

export const TrackingInformation = ({ deal }) => {
  if (!deal) return null;

  return (
    <DetailCard title="Tracking Information" icon={Clock}>
      <div className="space-y-3">
        <DetailField label="Last Updated" value={formatDateTime(deal.updatedAt)} />
        <DetailField label="Added By" value={deal.createdByName} />
        <DetailField label="Aging" value={calculateAgeing(deal.createdAt)} />
        <DetailField label="Deal Type" value={deal.dealType || deal.sourceType} />
      </div>
    </DetailCard>
  );
};

export default TrackingInformation;
