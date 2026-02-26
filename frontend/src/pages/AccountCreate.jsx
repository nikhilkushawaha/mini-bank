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
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/40 backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-2xl">
      <h2 className="text-lg font-semibold text-slate-50 mb-1">
        Create New Account
      </h2>
      <p className="text-xs text-slate-400 mb-4">
        Open a customer account and optionally mark KYC as already verified.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label
            htmlFor="holderName"
            className="block text-xs font-medium text-slate-200"
          >
            Holder Name
          </label>
          <input
            id="holderName"
            type="text"
            value={holderName}
            onChange={(e) => setHolderName(e.target.value)}
            placeholder="e.g. John Doe"
            className="w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2.5 text-sm text-slate-50 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            id="kyc"
            type="checkbox"
            checked={isKYCVerified}
            onChange={(e) => setIsKYCVerified(e.target.checked)}
            className="h-4 w-4 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
          />
          <label
            htmlFor="kyc"
            className="text-xs font-medium text-slate-200"
          >
            Mark as KYC Verified
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-500 to-sky-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/30 hover:from-cyan-400 hover:to-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Creating...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}

export default AccountCreate;


