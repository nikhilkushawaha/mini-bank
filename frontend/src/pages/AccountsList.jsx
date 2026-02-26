import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getAccounts } from '../services/api';

function AccountsList({ onApiResult }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await getAccounts();
      onApiResult(res);
      if (res.success) {
        setAccounts(res.data || []);
      } else {
        toast.error(res.message || 'Failed to fetch accounts');
      }
    } catch (err) {
      onApiResult(err);
      toast.error(err.message || 'Failed to fetch accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/40 backdrop-blur-xl transition hover:-translate-y-0.5 hover:shadow-2xl">
      <div className="flex items-center justify-between mb-3 gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-50">Accounts</h2>
          <p className="text-xs text-slate-400">
            All accounts with balances and KYC status.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAccounts}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg bg-slate-100/5 px-3 py-1.5 text-xs font-medium text-slate-50 ring-1 ring-slate-600/70 hover:bg-slate-100/10 hover:ring-slate-400/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-950/40">
        <table className="min-w-full text-xs">
          <thead className="bg-slate-900/80 text-slate-300">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Account No</th>
              <th className="px-3 py-2 text-left font-semibold">
                Holder Name
              </th>
              <th className="px-3 py-2 text-right font-semibold">Balance</th>
              <th className="px-3 py-2 text-center font-semibold">KYC</th>
              <th className="px-3 py-2 text-left font-semibold">Created At</th>
            </tr>
          </thead>
          <tbody>
            {accounts.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-3 py-4 text-center text-slate-500"
                >
                  No accounts found.
                </td>
              </tr>
            ) : (
              accounts.map((acc) => (
                <tr
                  key={acc.accountNo}
                  className="border-t border-slate-800/70 hover:bg-slate-900/80 transition"
                >
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-100">
                    {acc.accountNo}
                  </td>
                  <td className="px-3 py-2 text-slate-100">
                    {acc.holderName}
                  </td>
                  <td className="px-3 py-2 text-right font-semibold text-slate-50">
                    ₹{Number(acc.balance || 0).toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        acc.isKYCVerified
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-400/40'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-400/40'
                      }`}
                    >
                      {acc.isKYCVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[11px] text-slate-400">
                    {acc.createdAt
                      ? new Date(acc.createdAt).toLocaleString()
                      : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AccountsList;


