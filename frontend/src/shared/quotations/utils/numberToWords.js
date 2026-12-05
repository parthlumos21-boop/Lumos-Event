const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen'
];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function twoDigits(n) {
  if (n < 20) return ONES[n];
  return TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '');
}

function threeDigits(n) {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  if (!h) return twoDigits(rem);
  return `${ONES[h]} Hundred${rem ? ` ${twoDigits(rem)}` : ''}`;
}

function indianWords(n) {
  if (n === 0) return 'Zero';
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts = [];
  if (crore) parts.push(`${indianWords(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (rest) parts.push(threeDigits(rest));
  return parts.join(' ').trim();
}

export function amountToWords(value, currency = 'INR') {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return '-';
  const fixed = num.toFixed(2);
  const [intPartStr, decPartStr] = fixed.split('.');
  const intPart = parseInt(intPartStr, 10);
  const decPart = parseInt(decPartStr, 10);
  const curr = (currency || 'INR').toUpperCase();
  const majorUnit = curr === 'INR' ? 'Rupees' : curr === 'USD' ? 'Dollars' : curr;
  const minorUnit = curr === 'INR' ? 'Paise' : 'Cents';
  const main = `${indianWords(intPart)} ${majorUnit}`;
  if (decPart > 0) {
    return `${main} and ${twoDigits(decPart)} ${minorUnit} Only`;
  }
  return `${main} Only`;
}

export default amountToWords;
