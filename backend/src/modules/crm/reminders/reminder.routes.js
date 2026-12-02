const express = require('express');
const router = express.Router();
const reminderService = require('./reminder.service');
const { verifyToken } = require('../../../../middleware/authMiddleware');

router.post('/', verifyToken, async (req, res) => {
  try {
    const { entityType, entityId, title, remindAt } = req.body || {};
    if (!['account', 'deal'].includes(entityType) || !entityId || !title || !remindAt) {
      return res.status(400).json({ success: false, message: 'entityType, entityId, title, and remindAt are required.' });
    }
    const reminder = await reminderService.createReminder(req.body, req.user);
    return res.status(201).json({ success: true, data: reminder });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const items = await reminderService.listReminders(req.query, req.user);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/:id', verifyToken, async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!['Pending', 'Completed', 'Dismissed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder status.' });
    }
    const updated = await reminderService.updateReminderStatus(req.params.id, status);
    if (!updated) return res.status(404).json({ success: false, message: 'Reminder not found.' });
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
