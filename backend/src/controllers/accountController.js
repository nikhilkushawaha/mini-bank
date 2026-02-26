const mongoose = require('mongoose');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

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

    const accountNo = await Account.generateUniqueAccountNo();

    const account = await Account.create({
      accountNo,
      holderName: holderName.trim(),
      balance: 0,
      isKYCVerified: !!isKYCVerified,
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
    const accounts = await Account.find({}).sort({ createdAt: -1 });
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

    const account = await Account.findOne({ accountNo });
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found',
        data: null,
      });
    }

    account.balance += amount;
    await account.save();

    return res.status(200).json({
      success: true,
      message: 'Deposit successful',
      data: account,
    });
  } catch (error) {
    console.error('Error in deposit:', error);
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

    const account = await Account.findOne({ accountNo });
    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found',
        data: null,
      });
    }

    if (account.balance < amount) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance',
        data: null,
      });
    }

    account.balance -= amount;
    await account.save();

    return res.status(200).json({
      success: true,
      message: 'Withdrawal successful',
      data: account,
    });
  } catch (error) {
    console.error('Error in withdraw:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to withdraw amount',
      data: null,
    });
  }
};

exports.transfer = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      senderAccount,
      receiverAccount,
      amount,
      transactionId, // optional, used to prevent duplicate requests
    } = req.body || {};

    if (!senderAccount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Sender account not found',
        data: null,
      });
    }

    if (!receiverAccount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Receiver account not found',
        data: null,
      });
    }

    if (senderAccount === receiverAccount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Invalid transfer amount',
        data: null,
      });
    }

    if (!isValidPositiveNumber(amount)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Invalid transfer amount',
        data: null,
      });
    }

    const [sender, receiver] = await Promise.all([
      Account.findOne({ accountNo: senderAccount }).session(session),
      Account.findOne({ accountNo: receiverAccount }).session(session),
    ]);

    if (!sender) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        success: false,
        message: 'Sender account not found',
        data: null,
      });
    }

    if (!receiver) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({
        success: false,
        message: 'Receiver account not found',
        data: null,
      });
    }

    if (!sender.isKYCVerified) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Sender not KYC verified',
        data: null,
      });
    }

    if (sender.balance < amount) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: 'Insufficient balance',
        data: null,
      });
    }

    if (transactionId) {
      const existingTx = await Transaction.findOne({
        transactionId,
      }).session(session);

      if (existingTx) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: 'Duplicate transaction',
          data: null,
        });
      }
    }

    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save({ session });
    await receiver.save({ session });

    if (transactionId) {
      await Transaction.create(
        [
          {
            transactionId,
            senderAccountNo: senderAccount,
            receiverAccountNo: receiverAccount,
            amount,
          },
        ],
        { session }
      );
    }

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: 'Transfer successful',
      data: {
        sender,
        receiver,
      },
    });
  } catch (error) {
    console.error('Error in transfer:', error);
    await session.abortTransaction();
    session.endSession();

    return res.status(500).json({
      success: false,
      message: 'Failed to transfer amount',
      data: null,
    });
  }
};


