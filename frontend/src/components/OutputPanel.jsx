import React from 'react';

function OutputPanel({ result }) {
  const hasResult = !!result;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 h-full flex flex-col">
      <h2 className="text-sm font-semibold text-slate-700 mb-2">
        Output / API Response
      </h2>
      {!hasResult ? (
        <p className="text-xs text-slate-400">
          Interact with the forms to see API responses and error messages here.
        </p>
      ) : (
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-600">Status:</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                result.success
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {result.success ? 'SUCCESS' : 'ERROR'}
            </span>
          </div>
          <div>
            <p className="font-medium text-slate-600 mb-1">Message:</p>
            <p className="text-slate-700">{result.message}</p>
          </div>
          {result.data !== undefined && result.data !== null && (
            <div>
              <p className="font-medium text-slate-600 mb-1">Data:</p>
              <pre className="bg-slate-900 text-slate-100 rounded-md p-2 overflow-auto max-h-64 text-[11px]">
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


