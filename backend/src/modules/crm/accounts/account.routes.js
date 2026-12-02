const express = require('express');
const router = express.Router();
const accountController = require('./account.controller');
const { verifyToken, requireRole } = require('../../../../middleware/authMiddleware');

router.post('/', verifyToken, accountController.createAccount);
router.get('/', verifyToken, accountController.getAllAccounts);
router.get('/my', verifyToken, accountController.getMyAccounts);
router.get('/search', verifyToken, accountController.getAllAccounts);
router.get('/:id', verifyToken, accountController.getAccountById);
router.put('/:id', verifyToken, accountController.updateAccount);
router.patch('/:id/reassign', verifyToken, accountController.reassignAccount);
router.delete('/:id', verifyToken, requireRole('admin'), accountController.deleteAccount);

module.exports = router;
