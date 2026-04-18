const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

exports.getMonthlySummary = async (req, res) => {
  try {
    const { month } = req.query; // Expecting YYYY-MM
    if (!month) {
      return res.status(400).json({ msg: 'Month parameter (YYYY-MM) is required' });
    }

    const startRegex = new RegExp(`^${month}`);

    const transactions = await Transaction.find({
      userId: req.user.id,
      date: { $regex: startRegex }
    });

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryBreakdown = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
        if (!categoryBreakdown[t.category]) {
          categoryBreakdown[t.category] = 0;
        }
        categoryBreakdown[t.category] += t.amount;
      }
    });

    const expenseByCategory = Object.keys(categoryBreakdown).map(key => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: categoryBreakdown[key]
    }));

    res.json({
      summary: {
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense
      },
      expenseByCategory
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.getTrends = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    
    // Calculate date 6 months ago
    const d = new Date();
    d.setMonth(d.getMonth() - 5);
    const sixMonthsAgo = d.toISOString().split('T')[0].substring(0, 7); // YYYY-MM

    const pipeline = [
      {
        $match: {
          userId: userId,
          date: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            month: { $substr: ["$date", 0, 7] }, // Group by YYYY-MM
            type: "$type"
          },
          totalAmount: { $sum: "$amount" }
        }
      },
      {
        $sort: { "_id.month": 1 }
      }
    ];

    const results = await Transaction.aggregate(pipeline);

    // Format results to array of { month: 'YYYY-MM', income: 100, expense: 50 }
    const trendsMap = {};
    results.forEach(item => {
      const month = item._id.month;
      if (!trendsMap[month]) {
        trendsMap[month] = { month, income: 0, expense: 0 };
      }
      trendsMap[month][item._id.type] = item.totalAmount;
    });

    res.json(Object.values(trendsMap));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.getCategories = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    
    const pipeline = [
      {
        $match: {
          userId: userId,
          type: 'expense'
        }
      },
      {
        $group: {
          _id: {
            month: { $substr: ["$date", 0, 7] },
            category: "$category"
          },
          totalAmount: { $sum: "$amount" }
        }
      },
      {
        $sort: { "_id.month": 1 }
      }
    ];

    const results = await Transaction.aggregate(pipeline);

    const categoriesMap = {};
    results.forEach(item => {
      const month = item._id.month;
      if (!categoriesMap[month]) {
        categoriesMap[month] = { month };
      }
      categoriesMap[month][item._id.category] = item.totalAmount;
    });

    res.json(Object.values(categoriesMap));
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
