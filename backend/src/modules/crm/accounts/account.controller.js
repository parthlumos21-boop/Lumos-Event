const accountService = require('./account.service');
const { validateCreateAccount } = require('./account.validation');

exports.createAccount = async (req, res) => {
  try {
    const errors = validateCreateAccount(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }
    const account = await accountService.createAccount(req.body, req.user);
    return res.status(201).json({ success: true, data: account });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.getAllAccounts = async (req, res) => {
  try {
    const result = await accountService.listAccounts(req.query, req.user, false);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.getMyAccounts = async (req, res) => {
  try {
    const result = await accountService.listAccounts(req.query, req.user, true);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.getAccountById = async (req, res) => {
  try {
    const result = await accountService.getAccountById(req.params.id, req.user);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.updateAccount = async (req, res) => {
  try {
    const account = await accountService.updateAccount(req.params.id, req.body, req.user);
    return res.json({ success: true, data: account });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.reassignAccount = async (req, res) => {
  try {
    const { newOwnerName } = req.body || {};
    if (!newOwnerName || !String(newOwnerName).trim()) {
      return res.status(400).json({ success: false, message: 'New Account Owner is required.' });
    }
    const account = await accountService.reassignAccount(req.params.id, req.body, req.user);
    return res.json({ success: true, data: account });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const result = await accountService.deleteAccountAdminOnly(req.params.id, req.user);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};
