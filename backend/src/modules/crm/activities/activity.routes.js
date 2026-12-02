const express = require('express');
const router = express.Router();
const activityService = require('./activity.service');
const { verifyToken } = require('../../../../middleware/authMiddleware');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { entityType, entityId, notes } = req.body || {};
    if (!['account', 'deal'].includes(entityType) || !entityId) {
      return res.status(400).json({ success: false, message: 'Valid entityType and entityId are required.' });
    }
    if (!notes || !String(notes).trim()) {
      return res.status(400).json({ success: false, message: 'Note content is required.' });
    }
    const activity = await activityService.createActivity(req.body, req.user);
    return res.status(201).json({ success: true, data: activity });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:entityType/:entityId', verifyToken, async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    const { tab = 'all' } = req.query;
    const items = await activityService.listActivities(entityType, entityId, tab);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
