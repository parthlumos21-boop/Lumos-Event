import React from 'react';
import { Briefcase } from 'lucide-react';
import DetailCard from '../../shared/components/DetailCard';
import DetailField from '../../shared/components/DetailField';

export const DealInformation = ({ deal }) => {
  if (!deal) return null;

  return (
    <DetailCard title="Deal Information" icon={Briefcase}>
      <div className="space-y-3">
        <DetailField label="Description" value={deal.description} />
        <DetailField label="Product Category" value={deal.productCategory} />
        <DetailField label="Project Name" value={deal.projectName || deal.dealName} />
        <DetailField label="Job No." value={deal.jobNo} mono />
      </div>
    </DetailCard>
  );
};

export default DealInformation;
