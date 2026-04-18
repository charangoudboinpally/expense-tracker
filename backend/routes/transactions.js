const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const transactionController = require('../controllers/transactionController');

// @route   GET api/transactions
// @desc    Get all user transactions
// @access  Private
router.get('/', auth, transactionController.getTransactions);

// @route   POST api/transactions
// @desc    Add new transaction
// @access  Private
router.post('/', auth, transactionController.addTransaction);

// @route   PUT api/transactions/:id
// @desc    Update transaction
// @access  Private
router.put('/:id', auth, transactionController.updateTransaction);

// @route   DELETE api/transactions/:id
// @desc    Delete transaction
// @access  Private
router.delete('/:id', auth, transactionController.deleteTransaction);

module.exports = router;
