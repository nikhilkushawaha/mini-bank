const accountService = require('../services/AccountService');

function isValidPositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

exports.createAccount = async (req, res) => {
  try {
    const { holderName, isKYCVerified } = req.body || {};

    if (!holderName || typeof holderName !== 'string' || holderName.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Holder name is required',
        data: null,
      });
    }

    if (
      typeof isKYCVerified !== 'undefined' &&
      typeof isKYCVerified !== 'boolean'
    ) {
      return res.status(400).json({
        success: false,
        message: 'isKYCVerified must be a boolean',
        data: null,
      });
    }

    const account = await accountService.createAccount({
      holderName,
      isKYCVerified,
    });

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: account,
    });
  } catch (error) {
    console.error('Error creating account:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create account',
      data: null,
    });
  }
};

exports.getAllAccounts = async (req, res) => {
  try {
    const accounts = await accountService.getAllAccounts();
    return res.status(200).json({
      success: true,
      message: 'Accounts fetched successfully',
      data: accounts,
    });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch accounts',
      data: null,
    });
  }
};

exports.deposit = async (req, res) => {
  try {
    const { accountNo, amount } = req.body || {};

    if (!accountNo) {
      return res.status(400).json({
        success: false,
        message: 'Account number is required',
        data: null,
      });
    }

    if (!isValidPositiveNumber(amount)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount',
        data: null,
      });
    }

    const account = await accountService.deposit({ accountNo, amount });

    return res.status(200).json({
      success: true,
      message: 'Deposit successful',
      data: account,
    });
  } catch (error) {
    console.error('Error in deposit:', error);
    if (error && typeof error.statusCode === 'number') {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        data: null,
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Failed to deposit amount',
      data: null,
    });
  }
};

exports.withdraw = async (req, res) => {
  try {
    const { accountNo, amount } = req.body || {};

    if (!accountNo) {
      return res.status(400).json({
        success: false,
        message: 'Account number is required',
        data: null,
      });
    }

    if (!isValidPositiveNumber(amount)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount',
        data: null,
      });
    }

    const account = await accountService.withdraw({ accountNo, amount });

    return res.status(200).json({
      success: true,
      message: 'Withdrawal successful',
      data: account,
    });
  } catch (error) {
    console.error('Error in withdraw:', error);
    if (error && typeof error.statusCode === 'number') {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        data: null,
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Failed to withdraw amount',
      data: null,
    });
  }
};

exports.transfer = async (req, res) => {
  try {
    const {
      senderAccount,
      receiverAccount,
      amount,
      transactionId, // optional, used to prevent duplicate requests
    } = req.body || {};

    if (!senderAccount) {
      return res.status(400).json({
        success: false,
        message: 'Sender account is required',
        data: null,
      });
    }

    if (!receiverAccount) {
      return res.status(400).json({
        success: false,
        message: 'Receiver account is required',
        data: null,
      });
    }

    if (senderAccount === receiverAccount) {
      return res.status(400).json({
        success: false,
        message: 'Cannot transfer to the same account',
        data: null,
      });
    }

    if (!isValidPositiveNumber(amount)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transfer amount',
        data: null,
      });
    }

    const result = await accountService.transfer({
      senderAccount,
      receiverAccount,
      amount,
      transactionId,
    });

    return res.status(200).json({
      success: true,
      message: 'Transfer successful',
      data: result,
    });
  } catch (error) {
    console.error('Error in transfer:', error);

    if (error && typeof error.statusCode === 'number') {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        data: null,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to transfer amount',
      data: null,
    });
  }
};


