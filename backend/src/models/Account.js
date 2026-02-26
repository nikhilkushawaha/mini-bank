const mongoose = require('mongoose');

const AccountSchema = new mongoose.Schema(
  {
    accountNo: {
      type: String,
      unique: true,
      required: true,
      trim: true,
    },
    holderName: {
      type: String,
      required: true,
      trim: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: [0, 'Balance can never be negative'],
    },
    isKYCVerified: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

// Helper to generate a random 8-10 digit account number
function generateRandomAccountNo() {
  const length = Math.floor(Math.random() * 3) + 8; // 8, 9, or 10
  let result = '';
  for (let i = 0; i < length; i += 1) {
    const digit = Math.floor(Math.random() * 10);
    // Avoid leading zero
    if (i === 0 && digit === 0) {
      i -= 1;
      // eslint-disable-next-line no-continue
      continue;
    }
    result += digit.toString();
  }
  return result;
}

AccountSchema.statics.generateUniqueAccountNo = async function generateUniqueAccountNo() {
  let unique = false;
  let accountNo;

  while (!unique) {
    accountNo = generateRandomAccountNo();
    // eslint-disable-next-line no-await-in-loop
    const existing = await this.findOne({ accountNo });
    if (!existing) {
      unique = true;
    }
  }

  return accountNo;
};

const Account = mongoose.model('Account', AccountSchema);

module.exports = Account;


