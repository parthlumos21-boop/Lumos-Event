const express = require('express');
const router = express.Router();

const accountRoutes = require('./accounts/account.routes');
const dealRoutes = require('./deals/deal.routes');
const activityRoutes = require('./activities/activity.routes');
const reminderRoutes = require('./reminders/reminder.routes');
const quotationRoutes = require('./quotations/quotation.routes');
const { searchExistingCustomers } = require('./shared/source-search.service');
const { createActivity } = require('./activities/activity.service');
const User = require('../../../models/User');
const { verifyToken } = require('../../../middleware/authMiddleware');

router.use('/accounts', accountRoutes);
router.use('/deals', dealRoutes);
router.use('/activities', activityRoutes);
router.use('/reminders', reminderRoutes);
router.use('/quotations', quotationRoutes);

// Existing customer search across leads + deals (deduplicated)
router.get('/customers/search', verifyToken, async (req, res) => {
  try {
    const items = await searchExistingCustomers(req.query.q || '', req.user);
    return res.json({ success: true, items });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Active team members for Owner / Re-assign / Reminder dropdowns
router.get('/users/options', verifyToken, async (_req, res) => {
  try {
    const users = await User.find({})
      .select({ name: 1, email: 1, role: 1, department: 1 })
      .sort({ name: 1 })
      .lean();
    return res.json({ success: true, items: users });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Send Mail & log email activity
router.post('/mail/send', verifyToken, async (req, res) => {
  try {
    const { entityType, entityId, to, subject, message } = req.body || {};
    if (!['account', 'deal'].includes(entityType) || !entityId || !to || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'entityType, entityId, recipient (to), subject, and message are required.'
      });
    }

    const activity = await createActivity(
      {
        entityType,
        entityId,
        tab: 'mail',
        title: `Email Sent: ${subject}`,
        notes: `To: ${to}\n\n${message}`,
        metadata: { to, subject }
      },
      req.user
    );

    return res.status(201).json({ success: true, data: activity, message: 'Email logged and queued.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
