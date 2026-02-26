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
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Accounts
          </h2>
          <p className="text-xs text-slate-500">
            All accounts with balances and KYC status.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchAccounts}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-900 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">
                Account No
              </th>
              <th className="px-3 py-2 text-left font-semibold">
                Holder Name
              </th>
              <th className="px-3 py-2 text-right font-semibold">
                Balance
              </th>
              <th className="px-3 py-2 text-center font-semibold">
                KYC
              </th>
              <th className="px-3 py-2 text-left font-semibold">
                Created At
              </th>
            </tr>
          </thead>
          <tbody>
            {accounts.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-3 py-4 text-center text-slate-400"
                >
                  No accounts found.
                </td>
              </tr>
            ) : (
              accounts.map((acc) => (
                <tr
                  key={acc.accountNo}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="px-3 py-2 font-mono text-[11px]">
                    {acc.accountNo}
                  </td>
                  <td className="px-3 py-2">{acc.holderName}</td>
                  <td className="px-3 py-2 text-right font-semibold">
                    ₹{Number(acc.balance || 0).toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span
                      className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        acc.isKYCVerified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {acc.isKYCVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[11px] text-slate-500">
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


