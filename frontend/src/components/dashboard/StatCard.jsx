import React from 'react';

export default function StatCard({ icon: Icon, label, value, tone = 'pine' }) {
  const tones = {
    pine: 'bg-pine-50 text-pine-600',
    amber: 'bg-amber-50 text-amber-600',
    clay: 'bg-clay-50 text-clay-600',
  };

  return (
    <div className="card flex items-center gap-3 p-4">
      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${tones[tone]}`}>
        <Icon size={18} />
      </div>
      <div>
        <p className="font-display text-2xl font-semibold leading-tight text-ink">{value}</p>
        <p className="text-xs text-ink/60">{label}</p>
      </div>
    </div>
  );
}
