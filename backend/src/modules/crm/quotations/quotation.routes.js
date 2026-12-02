const express = require('express');
const router = express.Router();
const quotationService = require('./quotation.service');
const CRMQuotation = require('./quotation.model');
const { verifyToken } = require('../../../../middleware/authMiddleware');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { entityType, entityId } = req.body || {};
    if (!['account', 'deal'].includes(entityType) || !entityId) {
      return res.status(400).json({ success: false, message: 'Valid entityType and entityId are required.' });
    }
    const quotation = await quotationService.createQuotation(req.body, req.user);
    return res.status(201).json({ success: true, data: quotation });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ success: false, message: err.message });
  }
});

router.get('/:entityType/:entityId', verifyToken, async (req, res) => {
  try {
    const items = await quotationService.listQuotations(req.params.entityType, req.params.entityId);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id/pdf', verifyToken, async (req, res) => {
  try {
    const quotation = await CRMQuotation.findById(req.params.id).lean();
    if (!quotation) return res.status(404).json({ success: false, message: 'Quotation not found.' });

    const pdfBuffer = await quotationService.generateQuotationPDF(quotation);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${quotation.quotationNumber}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
