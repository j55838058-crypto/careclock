import React from 'react';
import { PackageOpen } from 'lucide-react';

export default function StockAlerts({ medicines }) {
  if (!medicines.length) {
    return <p className="py-4 text-center text-sm text-ink/50">All your medicines are well stocked.</p>;
  }

  return (
    <ul className="space-y-3">
      {medicines.map((m) => (
        <li
          key={m.id}
          className="flex items-center justify-between rounded-lg border border-clay-400/30 bg-clay-50 px-3 py-2.5"
        >
          <div className="flex items-center gap-2.5">
            <PackageOpen size={16} className="text-clay-500" />
            <div>
              <p className="text-sm font-semibold text-ink">{m.name}</p>
              <p className="text-xs text-ink/60">{m.dosage}</p>
            </div>
          </div>
          <span className="badge bg-clay-100 text-clay-600">{m.stock} left</span>
        </li>
      ))}
    </ul>
  );
}
