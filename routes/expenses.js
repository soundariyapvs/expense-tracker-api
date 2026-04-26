const express = require('express');
const { getExpenses, getExpense, createExpense, updateExpense, deleteExpense, getSummary } = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect); // All expense routes require auth

router.get('/summary', getSummary);

router.route('/')
  .get(getExpenses)
  .post(createExpense);

router.route('/:id')
  .get(getExpense)
  .put(updateExpense)
  .delete(deleteExpense);

module.exports = router;
