const express = require('express');
const {
  createAccount,
  getAllAccounts,
  deposit,
  withdraw,
  transfer,
} = require('../controllers/accountController');

const router = express.Router();

// POST /api/accounts/create
router.post('/create', createAccount);

// GET /api/accounts
router.get('/', getAllAccounts);

// POST /api/accounts/deposit
router.post('/deposit', deposit);

// POST /api/accounts/withdraw
router.post('/withdraw', withdraw);

// POST /api/accounts/transfer
router.post('/transfer', transfer);

module.exports = router;


