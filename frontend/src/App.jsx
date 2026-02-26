import React, { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import AccountCreate from './pages/AccountCreate';
import Transactions from './pages/Transactions';
import AccountsList from './pages/AccountsList';
import OutputPanel from './components/OutputPanel';

function App() {
  const [apiResult, setApiResult] = useState(null);

  const handleApiResult = (result) => {
    setApiResult(result);
  };

  const navLinkClass = ({ isActive }) =>
    `px-4 py-2 rounded-full text-sm font-medium transition ${
      isActive
        ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/30'
        : 'text-slate-200 hover:bg-slate-800/80 hover:text-white'
    }`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <header className="pt-4 sm:pt-6">
        <div className="max-w-6xl mx-auto px-4">
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 shadow-xl shadow-slate-950/50 backdrop-blur">
            <div className="absolute inset-y-0 right-[-80px] w-64 bg-gradient-to-br from-cyan-500/30 via-sky-400/10 to-transparent blur-3xl" />
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-sky-400 text-slate-950 shadow-lg shadow-cyan-500/40">
                  <span className="text-lg font-black">SB</span>
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">
                    Symb Bank
                  </h1>
                  <p className="text-xs text-slate-300">
                    Manage accounts, transactions, and balances in real time.
                  </p>
                </div>
              </div>
              <nav className="flex flex-wrap gap-2 sm:justify-end">
                <NavLink className={navLinkClass} to="/">
                  Create Account
                </NavLink>
                <NavLink className={navLinkClass} to="/transactions">
                  Transactions
                </NavLink>
                <NavLink className={navLinkClass} to="/accounts">
                  Accounts
                </NavLink>
              </nav>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid gap-6 lg:grid-cols-[minmax(0,2fr),minmax(0,1.2fr)] items-start">
        <section className="space-y-4">
          <Routes>
            <Route
              path="/"
              element={<AccountCreate onApiResult={handleApiResult} />}
            />
            <Route
              path="/transactions"
              element={<Transactions onApiResult={handleApiResult} />}
            />
            <Route
              path="/accounts"
              element={<AccountsList onApiResult={handleApiResult} />}
            />
          </Routes>
        </section>
        <aside>
          <OutputPanel result={apiResult} />
        </aside>
      </main>
    </div>
  );
}

export default App;


