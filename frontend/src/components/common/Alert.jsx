import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Alert({ type = 'success', message, onDismiss }) {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <div
      className={`mb-4 flex items-start gap-2 rounded-lg border px-4 py-3 text-sm ${
        isError
          ? 'border-clay-400/40 bg-clay-50 text-clay-600'
          : 'border-pine-400/40 bg-pine-50 text-pine-600'
      }`}
    >
      {isError ? <AlertTriangle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button onClick={onDismiss} className="text-xs font-semibold underline">
          Dismiss
        </button>
      )}
    </div>
  );
}
