const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');

// @route   GET api/export/csv
// @desc    Export transactions to CSV
// @access  Private
router.get('/csv', auth, async (req, res) => {
  try {
    const { month } = req.query; // YYYY-MM
    let query = { userId: req.user.id };
    
    if (month) {
      query.date = { $regex: new RegExp(`^${month}`) };
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });

    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
    const rows = transactions.map(t => [
      t.date,
      `"${t.description.replace(/"/g, '""')}"`, // escape quotes
      t.category,
      t.type,
      t.amount
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const filename = month ? `transactions-${month}.csv` : 'transactions.csv';

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.status(200).send(csvContent);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;
