import React from 'react';
import FormField from './FormField';
import QuotationSection from './QuotationSection';

export const ClientDetails = ({ form, onChange }) => (
  <QuotationSection title="Client Details" collapsible defaultOpen={false}>
    <div className="grid grid-cols-1 min-[1001px]:grid-cols-2 gap-x-6 gap-y-2.5">
      <FormField
        label="Address Line 1"
        value={form.addressLine1}
        onChange={(v) => onChange('addressLine1', v)}
        placeholder="Street / Building"
      />
      <FormField
        label="Address Line 2"
        value={form.addressLine2}
        onChange={(v) => onChange('addressLine2', v)}
        placeholder="Area / Landmark"
      />
      <FormField
        label="City"
        value={form.city}
        onChange={(v) => onChange('city', v)}
        placeholder="City"
      />
      <FormField
        label="State"
        value={form.state}
        onChange={(v) => onChange('state', v)}
        placeholder="State"
      />
      <FormField
        label="Postal Code"
        value={form.postalCode}
        onChange={(v) => onChange('postalCode', v)}
        placeholder="PIN / ZIP"
      />
      <FormField
        label="Contact Person"
        value={form.clientContactPerson}
        onChange={(v) => onChange('clientContactPerson', v)}
        placeholder="Contact person"
      />
      <FormField
        label="Email"
        type="email"
        value={form.clientEmail}
        onChange={(v) => onChange('clientEmail', v)}
        placeholder="client@example.com"
      />
      <FormField
        label="Phone"
        type="tel"
        value={form.clientPhone}
        onChange={(v) => onChange('clientPhone', v)}
        placeholder="Phone number"
      />
      <FormField
        label="GSTIN"
        value={form.clientGstin}
        onChange={(v) => onChange('clientGstin', v)}
        placeholder="Client GSTIN"
      />
      <FormField
        label="State Code"
        value={form.clientStateCode}
        onChange={(v) => onChange('clientStateCode', v)}
        placeholder="e.g. 24"
      />
    </div>
  </QuotationSection>
);

export default ClientDetails;
