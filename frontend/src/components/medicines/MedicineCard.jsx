import React, { useState } from 'react';
import { Pill, Pencil, Trash2, PackagePlus, Clock3 } from 'lucide-react';

function frequencySummary(m) {
  if (m.frequency_type === 'daily') return `Daily · ${m.time_slots.join(', ')}`;
  if (m.frequency_type === 'specific_days')
    return `${m.days_of_week.join(', ')} · ${m.time_slots.join(', ')}`;
  if (m.frequency_type === 'interval') return `Every ${m.interval_hours}h from ${m.time_slots[0]}`;
  return '';
}

export default function MedicineCard({ medicine, onEdit, onDelete, onRefill }) {
  const [refillAmount, setRefillAmount] = useState(30);
  const [showRefill, setShowRefill] = useState(false);

  const isLow = medicine.stock <= medicine.low_stock_threshold;
  const pct = Math.min(100, Math.round((medicine.stock / Math.max(medicine.low_stock_threshold * 4, 1)) * 100));

  return (
    <div className="card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-50 text-pine-600">
            <Pill size={18} />
          </div>
          <div>
            <p className="font-display text-base font-semibold text-ink">{medicine.name}</p>
            <p className="text-xs text-ink/60">{medicine.dosage}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(medicine)} className="rounded-lg p-1.5 text-ink/50 hover:bg-sand-200 hover:text-ink">
            <Pencil size={15} />
          </button>
          <button onClick={() => onDelete(medicine)} className="rounded-lg p-1.5 text-clay-500 hover:bg-clay-50">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-ink/60">
        <Clock3 size={13} /> {frequencySummary(medicine)}
      </p>

      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className={isLow ? 'font-semibold text-clay-500' : 'text-ink/60'}>
            {medicine.stock} pill{medicine.stock === 1 ? '' : 's'} left
          </span>
          {isLow && <span className="badge bg-clay-50 text-clay-600">Refill soon</span>}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-200">
          <div
            className={`h-full rounded-full ${isLow ? 'bg-clay-500' : 'bg-pine-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {showRefill ? (
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            className="input !py-1.5"
            value={refillAmount}
            onChange={(e) => setRefillAmount(e.target.value)}
          />
          <button
            className="btn-primary !px-3 !py-1.5 text-xs"
            onClick={() => {
              onRefill(medicine, Number(refillAmount));
              setShowRefill(false);
            }}
          >
            Confirm
          </button>
          <button className="btn-ghost !px-2 !py-1.5 text-xs" onClick={() => setShowRefill(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <button onClick={() => setShowRefill(true)} className="btn-secondary self-start !py-1.5 text-xs">
          <PackagePlus size={14} /> Refill stock
        </button>
      )}
    </div>
  );
}
