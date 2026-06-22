import React from 'react';
import { format, parseISO } from 'date-fns';
import EmptyState from '../common/EmptyState.jsx';
import { History as HistoryIcon } from 'lucide-react';

const STATUS_STYLES = {
  taken: 'bg-pine-50 text-pine-600',
  missed: 'bg-clay-50 text-clay-600',
};

export default function DoseHistoryTable({ doses }) {
  if (!doses.length) {
    return <EmptyState icon={HistoryIcon} title="No history yet" description="Taken and missed doses will show up here." />;
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr className="border-b border-sand-300 text-left text-xs uppercase tracking-wide text-ink/50">
            <th className="px-4 py-3 font-semibold">Medicine</th>
            <th className="px-4 py-3 font-semibold">Scheduled</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Confirmed at</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-sand-300">
          {doses.map((d) => (
            <tr key={d.id}>
              <td className="px-4 py-3">
                <p className="font-medium text-ink">{d.medicine_name}</p>
                <p className="text-xs text-ink/50">{d.dosage}</p>
              </td>
              <td className="px-4 py-3 text-ink/70">{format(parseISO(d.scheduled_time), 'MMM d, h:mm a')}</td>
              <td className="px-4 py-3">
                <span className={`badge ${STATUS_STYLES[d.status]}`}>{d.status}</span>
              </td>
              <td className="px-4 py-3 text-ink/70">
                {d.taken_at ? format(parseISO(d.taken_at), 'MMM d, h:mm a') : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
