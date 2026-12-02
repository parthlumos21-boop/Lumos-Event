const express = require('express');
const router = express.Router();
const dealController = require('./deal.controller');
const { verifyToken } = require('../../../../middleware/authMiddleware');

router.post('/', verifyToken, dealController.createDeal);
router.get('/', verifyToken, dealController.getAllDeals);
router.get('/my', verifyToken, dealController.getMyDeals);
router.get('/search', verifyToken, dealController.getAllDeals);
router.get('/:id', verifyToken, dealController.getDealById);
router.put('/:id', verifyToken, dealController.updateDeal);
router.patch('/:id/reassign', verifyToken, dealController.reassignDeal);
router.patch('/:id/convert-to-po', verifyToken, dealController.convertToPO);

module.exports = router;
