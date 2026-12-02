export const formatQuotationCurrency = (amount, currency = 'INR') => {
  const num = Number(amount || 0);
  const formatted = num.toLocaleString('en-IN');
  if (!currency || String(currency).toUpperCase() === 'INR') {
    return `₹${formatted}`;
  }
  return `${currency} ${formatted}`;
};

export const formatQuotationDateDMY = (dStr) => {
  if (!dStr) return '-';
  const d = new Date(dStr);
  if (isNaN(d.getTime())) return '-';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};
