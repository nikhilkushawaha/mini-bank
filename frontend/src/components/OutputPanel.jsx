import React from 'react';

function OutputPanel({ result }) {
  const hasResult = !!result;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 h-full flex flex-col shadow-lg shadow-slate-950/40 backdrop-blur-xl">
      <h2 className="text-sm font-semibold text-slate-100 mb-2">
        Output / API Response
      </h2>
      {!hasResult ? (
        <p className="text-xs text-slate-500">
          Interact with the forms to see API responses and error messages here.
        </p>
      ) : (
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-300">Status:</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                result.success
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-400/40'
                  : 'bg-rose-500/10 text-rose-300 border border-rose-400/40'
              }`}
            >
              {result.success ? 'SUCCESS' : 'ERROR'}
            </span>
          </div>
          <div>
            <p className="font-medium text-slate-300 mb-1">Message:</p>
            <p className="text-slate-100">{result.message}</p>
          </div>
          {result.data !== undefined && result.data !== null && (
            <div>
              <p className="font-medium text-slate-300 mb-1">Data:</p>
              <pre className="bg-slate-950/90 text-slate-100 rounded-lg p-2 overflow-auto max-h-64 text-[11px] border border-slate-800/80">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default OutputPanel;


