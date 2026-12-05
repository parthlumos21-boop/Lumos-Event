import React from 'react';
import EntityOverviewHeader from '../../shared/components/EntityOverviewHeader';

export const AccountHeader = ({
  account,
  onBack,
  actionItems = [],
  onInlineFieldSave,
  onInlineStatusChange
}) => {
  if (!account) return null;

  const primary = account.contacts?.[0] || {};
  const locationText =
    [account.city, account.state].filter(Boolean).join(', ') || account.location || '';

  return (
    <EntityOverviewHeader
      backLabel="Back to Accounts"
      onBack={onBack}
      actionItems={actionItems}
      title={account.accountName || account.customerName}
      rawTitle={account.accountName || account.customerName || ''}
      idValue={account.accountNumber || account.accountNo || account._id}
      statusKey={account.status || account.stage || 'new'}
      temperature={account.customerPriority || account.temperature || 'Normal'}
      contactPerson={account.contactPerson || primary.name}
      phone={account.contactMobile || primary.mobile}
      email={account.contactEmail || primary.email}
      location={locationText}
      rawState={account.state || ''}
      ownerLabel="Account Owner"
      ownerValue={account.accountOwner}
      categoryValue={account.verticalName || account.accountCategory}
      sourceValue={account.accountSource}
      showSource
      updatedAt={account.updatedAt}
      onInlineFieldSave={onInlineFieldSave}
      onInlineStatusChange={onInlineStatusChange}
    />
  );
};

export default AccountHeader;
