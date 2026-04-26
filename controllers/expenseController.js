const Expense = require('../models/Expense');

exports.getExpenses = async (req, res, next) => {
  try {
    const { start_date, end_date, category, min_amount, max_amount } = req.query;
    let query = { user: req.user._id };

    if (start_date || end_date) query.date = {};
    if (start_date) query.date.$gte = new Date(start_date);
    if (end_date) query.date.$lte = new Date(end_date);
    if (category) query.category = category;
    if (min_amount || max_amount) query.amount = {};
    if (min_amount) query.amount.$gte = Number(min_amount);
    if (max_amount) query.amount.$lte = Number(max_amount);

    const expenses = await Expense.find(query).populate('category', 'name color').sort('-date');
    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (error) { next(error); }
};

exports.getExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id).populate('category', 'name color');
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, data: expense });
  } catch (error) { next(error); }
};

exports.createExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body;
    const expense = await Expense.create({ title, amount, category, date, notes, user: req.user._id });
    res.status(201).json({ success: true, data: expense });
  } catch (error) { next(error); }
};

exports.updateExpense = async (req, res, next) => {
  try {
    let expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: expense });
  } catch (error) { next(error); }
};

exports.deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found' });
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }
    await expense.deleteOne();
    res.json({ success: true, data: {} });
  } catch (error) { next(error); }
};

exports.getSummary = async (req, res, next) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).populate('category', 'name');
    
    let totalSpent = 0;
    const byCategory = {};

    expenses.forEach(exp => {
      totalSpent += exp.amount;
      const catName = exp.category ? exp.category.name : 'Uncategorized';
      if (!byCategory[catName]) byCategory[catName] = 0;
      byCategory[catName] += exp.amount;
    });

    res.json({ success: true, data: { totalSpent, byCategory } });
  } catch (error) { next(error); }
};
