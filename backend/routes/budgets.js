const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const budgetController = require('../controllers/budgetController');

// @route   GET api/budgets
// @desc    Get user budgets
// @access  Private
router.get('/', auth, budgetController.getBudgets);

// @route   POST api/budgets
// @desc    Create or update budget
// @access  Private
router.post('/', auth, budgetController.updateBudget);

module.exports = router;
