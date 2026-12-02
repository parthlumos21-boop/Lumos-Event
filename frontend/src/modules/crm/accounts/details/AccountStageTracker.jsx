import React from 'react';
import StagePipelineTracker from '../../shared/components/StagePipelineTracker';
import { ACCOUNT_TIMELINE_STAGES } from '../../shared/constants/crmOptions';

export const AccountStageTracker = ({ account, updating = false, onSelectStage }) => {
  if (!account) return null;

  return (
    <StagePipelineTracker
      title="Account Summary & Stage Pipeline"
      stages={ACCOUNT_TIMELINE_STAGES}
      currentStatus={account.status || account.stage || 'new'}
      createdByName={account.createdByName}
      ownerName={account.accountOwner}
      createdAt={account.createdAt}
      updatedAt={account.updatedAt}
      updating={updating}
      onSelectStage={onSelectStage}
    />
  );
};

export default AccountStageTracker;
