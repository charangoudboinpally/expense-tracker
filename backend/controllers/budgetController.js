const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

exports.getBudgets = async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().substring(0, 7);
    const userId = req.user.id;

    // Get budget limits
    let budget = await Budget.findOne({ userId, month });
    
    // Get transactions for the month to calculate spent
    const startRegex = new RegExp(`^${month}`);
    const transactions = await Transaction.find({
      userId,
      date: { $regex: startRegex },
      type: 'expense'
    });

    const spentMap = {};
    transactions.forEach(t => {
      // Use original category from DB (already preserved case in previous step)
      const cat = t.category;
      spentMap[cat] = (spentMap[cat] || 0) + t.amount;
    });

    // If no budget found, we can return empty limits but with spent data
    const limits = budget ? Object.fromEntries(budget.limits) : {};
    
    // Merge all categories from both limits and spent
    const categories = new Set([...Object.keys(limits), ...Object.keys(spentMap)]);
    
    const results = Array.from(categories).map(cat => ({
      category: cat,
      limit: limits[cat] || 0,
      spent: spentMap[cat] || 0
    }));

    res.json(results);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};

exports.updateBudget = async (req, res) => {
  const { month, limits } = req.body;

  try {
    let budget = await Budget.findOne({ userId: req.user.id, month });

    if (budget) {
      budget.limits = limits;
      await budget.save();
      return res.json(budget);
    }

    budget = new Budget({
      userId: req.user.id,
      month,
      limits,
    });

    await budget.save();
    res.json(budget);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
};
