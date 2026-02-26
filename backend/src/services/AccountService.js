const mongoose = require('mongoose');
const Account = require('../models/Account');
const Transaction = require('../models/Transaction');

function isValidPositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

class AccountService {
  async createAccount({ holderName, isKYCVerified }) {
    const accountNo = await Account.generateUniqueAccountNo();

    const account = await Account.create({
      accountNo,
      holderName: holderName.trim(),
      balance: 0,
      isKYCVerified: !!isKYCVerified,
    });

    return account;
  }

  async getAllAccounts() {
    const accounts = await Account.find({}).sort({ createdAt: -1 });
    return accounts;
  }

  async deposit({ accountNo, amount }) {
    if (!isValidPositiveNumber(amount)) {
      const error = new Error('Invalid amount');
      error.statusCode = 400;
      throw error;
    }

    const account = await Account.findOne({ accountNo });
    if (!account) {
      const error = new Error('Account not found');
      error.statusCode = 404;
      throw error;
    }

    account.balance += amount;
    await account.save();

    return account;
  }

  async withdraw({ accountNo, amount }) {
    if (!isValidPositiveNumber(amount)) {
      const error = new Error('Invalid amount');
      error.statusCode = 400;
      throw error;
    }

    const account = await Account.findOne({ accountNo });
    if (!account) {
      const error = new Error('Account not found');
      error.statusCode = 404;
      throw error;
    }

    if (account.balance < amount) {
      const error = new Error('Insufficient balance');
      error.statusCode = 400;
      throw error;
    }

    account.balance -= amount;
    await account.save();

    return account;
  }

  async transfer({ senderAccount, receiverAccount, amount, transactionId }) {
    const session = await mongoose.startSession();

    try {
      let result;

      await session.withTransaction(
        async () => {
          const [sender, receiver] = await Promise.all([
            Account.findOne({ accountNo: senderAccount }).session(session),
            Account.findOne({ accountNo: receiverAccount }).session(session),
          ]);

          if (!sender) {
            const error = new Error('Sender account not found');
            error.statusCode = 404;
            throw error;
          }

          if (!receiver) {
            const error = new Error('Receiver account not found');
            error.statusCode = 404;
            throw error;
          }

          if (!isValidPositiveNumber(amount)) {
            const error = new Error('Invalid transfer amount');
            error.statusCode = 400;
            throw error;
          }

          if (!sender.isKYCVerified) {
            const error = new Error('Sender not KYC verified');
            error.statusCode = 400;
            throw error;
          }

          if (!receiver.isKYCVerified) {
            const error = new Error('Receiver not KYC verified');
            error.statusCode = 400;
            throw error;
          }

          if (sender.balance < amount) {
            const error = new Error('Insufficient balance');
            error.statusCode = 400;
            throw error;
          }

          if (transactionId) {
            const existingTx = await Transaction.findOne({
              transactionId,
            }).session(session);

            if (existingTx) {
              const error = new Error('Duplicate transaction');
              error.statusCode = 400;
              throw error;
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

          result = { sender, receiver };
        },
        {
          readConcern: { level: 'snapshot' },
          writeConcern: { w: 'majority' },
          readPreference: 'primary',
        }
      );

      return result;
    } finally {
      session.endSession();
    }
  }
}

module.exports = new AccountService();

