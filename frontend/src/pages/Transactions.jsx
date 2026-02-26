import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { deposit, withdraw, transfer } from '../services/api';

const TABS = ['Deposit', 'Withdraw', 'Transfer'];

function Transactions({ onApiResult }) {
  const [activeTab, setActiveTab] = useState('Deposit');

  const [depositForm, setDepositForm] = useState({
    accountNo: '',
    amount: '',
  });
  const [withdrawForm, setWithdrawForm] = useState({
    accountNo: '',
    amount: '',
  });
  const [transferForm, setTransferForm] = useState({
    senderAccount: '',
    receiverAccount: '',
    amount: '',
  });

  const [loading, setLoading] = useState(false);

  const parseAmount = (value) => {
    const num = Number(value);
    if (Number.isNaN(num)) return null;
    return num;
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    const amountNum = parseAmount(depositForm.amount);

    if (!depositForm.accountNo.trim()) {
      const result = {
        success: false,
        message: 'Account number is required',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    if (!amountNum || amountNum <= 0) {
      const result = {
        success: false,
        message: 'Amount must be a positive number',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    try {
      setLoading(true);
      const res = await deposit({
        accountNo: depositForm.accountNo.trim(),
        amount: amountNum,
      });
      onApiResult(res);
      if (res.success) {
        toast.success('Deposit successful');
      } else {
        toast.error(res.message || 'Deposit failed');
      }
    } catch (err) {
      onApiResult(err);
      toast.error(err.message || 'Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    const amountNum = parseAmount(withdrawForm.amount);

    if (!withdrawForm.accountNo.trim()) {
      const result = {
        success: false,
        message: 'Account number is required',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    if (!amountNum || amountNum <= 0) {
      const result = {
        success: false,
        message: 'Amount must be a positive number',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    try {
      setLoading(true);
      const res = await withdraw({
        accountNo: withdrawForm.accountNo.trim(),
        amount: amountNum,
      });
      onApiResult(res);
      if (res.success) {
        toast.success('Withdrawal successful');
      } else {
        toast.error(res.message || 'Withdrawal failed');
      }
    } catch (err) {
      onApiResult(err);
      toast.error(err.message || 'Withdrawal failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    const amountNum = parseAmount(transferForm.amount);

    if (!transferForm.senderAccount.trim()) {
      const result = {
        success: false,
        message: 'Sender account is required',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    if (!transferForm.receiverAccount.trim()) {
      const result = {
        success: false,
        message: 'Receiver account is required',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    if (transferForm.senderAccount.trim() === transferForm.receiverAccount.trim()) {
      const result = {
        success: false,
        message: 'Cannot transfer to the same account',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    if (!amountNum || amountNum <= 0) {
      const result = {
        success: false,
        message: 'Amount must be a positive number',
        data: null,
      };
      onApiResult(result);
      toast.error(result.message);
      return;
    }

    try {
      setLoading(true);
      const res = await transfer({
        senderAccount: transferForm.senderAccount.trim(),
        receiverAccount: transferForm.receiverAccount.trim(),
        amount: amountNum,
      });
      onApiResult(res);
      if (res.success) {
        toast.success('Transfer successful');
      } else {
        toast.error(res.message || 'Transfer failed');
      }
    } catch (err) {
      onApiResult(err);
      toast.error(err.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  const baseInputClass =
    'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
      <h2 className="text-lg font-semibold text-slate-800 mb-2">
        Transactions
      </h2>
      <p className="text-xs text-slate-500 mb-4">
        Deposit, withdraw, or transfer funds between accounts with full
        validation.
      </p>

      <div className="flex gap-2 mb-4">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium border ${
              activeTab === tab
                ? 'bg-blue-600 text-white border-blue-600 shadow'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Deposit' && (
        <form onSubmit={handleDeposit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Account Number
            </label>
            <input
              type="text"
              value={depositForm.accountNo}
              onChange={(e) =>
                setDepositForm((prev) => ({
                  ...prev,
                  accountNo: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="Enter account number"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Amount
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={depositForm.amount}
              onChange={(e) =>
                setDepositForm((prev) => ({
                  ...prev,
                  amount: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="0.00"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Deposit'}
          </button>
        </form>
      )}

      {activeTab === 'Withdraw' && (
        <form onSubmit={handleWithdraw} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Account Number
            </label>
            <input
              type="text"
              value={withdrawForm.accountNo}
              onChange={(e) =>
                setWithdrawForm((prev) => ({
                  ...prev,
                  accountNo: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="Enter account number"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Amount
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={withdrawForm.amount}
              onChange={(e) =>
                setWithdrawForm((prev) => ({
                  ...prev,
                  amount: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="0.00"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Withdraw'}
          </button>
        </form>
      )}

      {activeTab === 'Transfer' && (
        <form onSubmit={handleTransfer} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Sender Account
            </label>
            <input
              type="text"
              value={transferForm.senderAccount}
              onChange={(e) =>
                setTransferForm((prev) => ({
                  ...prev,
                  senderAccount: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="Sender account number"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Receiver Account
            </label>
            <input
              type="text"
              value={transferForm.receiverAccount}
              onChange={(e) =>
                setTransferForm((prev) => ({
                  ...prev,
                  receiverAccount: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="Receiver account number"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-700">
              Amount
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={transferForm.amount}
              onChange={(e) =>
                setTransferForm((prev) => ({
                  ...prev,
                  amount: e.target.value,
                }))
              }
              className={baseInputClass}
              placeholder="0.00"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : 'Transfer'}
          </button>
        </form>
      )}
    </div>
  );
}

export default Transactions;


