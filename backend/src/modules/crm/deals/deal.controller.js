const dealService = require('./deal.service');
const { validateCreateDeal } = require('./deal.validation');

exports.createDeal = async (req, res) => {
  try {
    const errors = validateCreateDeal(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }
    const deal = await dealService.createDeal(req.body, req.user);
    return res.status(201).json({ success: true, data: deal });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.getAllDeals = async (req, res) => {
  try {
    const result = await dealService.listDeals(req.query, req.user, false);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.getMyDeals = async (req, res) => {
  try {
    const result = await dealService.listDeals(req.query, req.user, true);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.getDealById = async (req, res) => {
  try {
    const result = await dealService.getDealById(req.params.id, req.user);
    return res.json({ success: true, ...result });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.updateDeal = async (req, res) => {
  try {
    const deal = await dealService.updateDeal(req.params.id, req.body, req.user);
    return res.json({ success: true, data: deal });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.reassignDeal = async (req, res) => {
  try {
    const { newOwnerName } = req.body || {};
    if (!newOwnerName || !String(newOwnerName).trim()) {
      return res.status(400).json({ success: false, message: 'New Deal Owner is required.' });
    }
    const deal = await dealService.reassignDeal(req.params.id, req.body, req.user);
    return res.json({ success: true, data: deal });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};

exports.convertToPO = async (req, res) => {
  try {
    const { poNumber } = req.body || {};
    if (!poNumber || !String(poNumber).trim()) {
      return res.status(400).json({ success: false, message: 'PO Number is required.' });
    }
    const deal = await dealService.convertToPO(req.params.id, req.body, req.user);
    return res.json({ success: true, data: deal });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
};
