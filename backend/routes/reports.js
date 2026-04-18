const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const reportController = require('../controllers/reportController');

// @route   GET api/summary/monthly
// @desc    Get monthly summary
// @access  Private
router.get('/monthly', auth, reportController.getMonthlySummary);

// @route   GET api/reports/trends
// @desc    Get 6 months trends
// @access  Private
router.get('/trends', auth, reportController.getTrends);

// @route   GET api/reports/categories
// @desc    Get spending by category
// @access  Private
router.get('/categories', auth, reportController.getCategories);

module.exports = router;
