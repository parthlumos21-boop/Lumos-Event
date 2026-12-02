const DEAL_REQUIRED_FIELDS = [
  ['sourceType', 'Source Type'],
  ['sourceId', 'Existing Customer / Source'],
  ['dealDate', 'Deal Date'],
  ['projectName', 'Project Name'],
  ['dealType', 'Deal Type'],
  ['dealOwner', 'Deal Owner'],
  ['expectedClosureDate', 'Expected Closure Date'],
  ['productCategory', 'Product Category'],
  ['contactMobile', 'Contact Mobile']
];

function validateCreateDeal(payload = {}) {
  const errors = [];
  for (const [key, label] of DEAL_REQUIRED_FIELDS) {
    const val = payload[key];
    if (val === undefined || val === null || String(val).trim() === '') {
      errors.push(`${label} is required.`);
    }
  }

  const mobile = String(payload.contactMobile || '').replace(/\D/g, '');
  if (mobile && mobile.length < 10) {
    errors.push('Contact Mobile must be at least 10 digits.');
  }

  return errors;
}

module.exports = {
  validateCreateDeal
};
