/**
 * Lightweight, O(H) + O(1) dynamic pipeline stage resolver and status label formatter.
 * Preserves the existing StagePipelineTracker UI and layout.
 */

export function formatStatusLabel(status, labelFn) {
  if (!status) return 'New';
  if (typeof labelFn === 'function') {
    const mapped = labelFn(status);
    if (mapped && mapped !== status) return mapped;
  }
  return String(status)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function collectVisitedStatuses(currentStatus, history) {
  const visited = new Set();
  if (currentStatus) visited.add(String(currentStatus).toLowerCase());
  if (Array.isArray(history)) {
    for (let i = 0; i < history.length; i += 1) {
      const item = history[i];
      if (!item) continue;
      const prev = item.previousStatus ? String(item.previousStatus).toLowerCase() : '';
      const next = item.newStatus || item.status ? String(item.newStatus || item.status).toLowerCase() : '';
      if (prev) visited.add(prev);
      if (next) visited.add(next);
    }
  }
  return visited;
}

export function getDynamicPipelineStages(baseStages = [], currentStatus = 'new', history = []) {
  const normalized = String(currentStatus || 'new').toLowerCase();

  if (normalized === 'rejected') {
    return [
      { key: 'new', label: 'New' },
      { key: 'quotation_sent', label: 'Quotation Sent' },
      { key: 'rejected', label: 'Rejected' }
    ];
  }

  if (normalized === 'not_quoted') {
    return [
      { key: 'new', label: 'New' },
      { key: 'not_quoted', label: 'Not Quoted' }
    ];
  }

  const visited = collectVisitedStatuses(normalized, history);
  const stages = [{ key: 'new', label: 'New' }];

  const hasPriority1 = visited.has('priority_1');
  const hasPriority2 = visited.has('priority_2');
  const hasFollowUp = visited.has('follow_up');

  if (hasPriority1) stages.push({ key: 'priority_1', label: 'Priority-1' });
  if (hasPriority2) stages.push({ key: 'priority_2', label: 'Priority-2' });
  if (hasFollowUp) stages.push({ key: 'follow_up', label: 'Follow-Up' });

  if (!hasPriority1 && !hasPriority2 && !hasFollowUp) {
    stages.push({ key: 'technical_offer', label: 'Technical Offer' });
  } else if (visited.has('technical_offer')) {
    stages.push({ key: 'technical_offer', label: 'Technical Offer' });
  }

  stages.push({ key: 'quotation_sent', label: 'Quotation Sent' });

  if (normalized === 'quote_revision' || visited.has('quote_revision')) {
    stages.push({ key: 'quote_revision', label: 'Quote Revision' });
  }

  stages.push({ key: 'order_received', label: 'Order Received' });
  stages.push({ key: 'convert_to_po', label: 'PO Converted' });

  return stages.length > 0 ? stages : baseStages;
}
