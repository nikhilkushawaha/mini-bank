import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { createAccount } from '../services/api';

function AccountCreate({ onApiResult }) {
  const [holderName, setHolderName] = useState('');
  const [isKYCVerified, setIsKYCVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!holderName.trim()) {
      const errorResult = {
        success: false,
        message: 'Holder name is required',
        data: null,
      };
      onApiResult(errorResult);
      toast.error(errorResult.message);
      return;
    }

    try {
      setLoading(true);
      const payload = {
        holderName: holderName.trim(),
        isKYCVerified,
      };
      const res = await createAccount(payload);
      onApiResult(res);
      if (res.success) {
        toast.success('Account created successfully');
        setHolderName('');
        setIsKYCVerified(false);
      } else {
        toast.error(res.message || 'Failed to create account');
      }
    } catch (err) {
      onApiResult(err);
      toast.error(err.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
      <h2 className="text-lg font-semibold text-slate-800 mb-2">
        Create Account
      </h2>
      <p className="text-xs text-slate-500 mb-4">
        Create a new bank account with optional KYC verification.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor="holderName"
            className="block text-xs font-medium text-slate-700"
          >
            Holder Name
          </label>
          <input
            id="holderName"
            type="text"
            value={holderName}
            onChange={(e) => setHolderName(e.target.value)}
            placeholder="John Doe"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            id="kyc"
            type="checkbox"
            checked={isKYCVerified}
            onChange={(e) => setIsKYCVerified(e.target.checked)}
            className="h-4 w-4 text-blue-600 border-slate-300 rounded"
          />
          <label
            htmlFor="kyc"
            className="text-xs font-medium text-slate-700"
          >
            KYC Verified
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}

export default AccountCreate;


