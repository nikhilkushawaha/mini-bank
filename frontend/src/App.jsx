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
    `px-4 py-2 rounded-md text-sm font-medium ${
      isActive
        ? 'bg-blue-600 text-white shadow'
        : 'text-blue-700 hover:bg-blue-100'
    }`;

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">
              Online Bank Mini System
            </h1>
            <p className="text-xs text-slate-500">
              Demo banking app with secure validation and transaction handling
            </p>
          </div>
          <nav className="flex gap-2">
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
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid gap-6 lg:grid-cols-[2fr,1fr]">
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


