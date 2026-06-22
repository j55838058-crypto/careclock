import React from 'react';
import { format, parseISO } from 'date-fns';
import EmptyState from '../common/EmptyState.jsx';
import { MailCheck } from 'lucide-react';

const STATUS_STYLES = {
  sent: 'bg-pine-50 text-pine-600',
  failed: 'bg-clay-50 text-clay-600',
};

export default function EmailHistoryTable({ logs }) {
  if (!logs.length) {
    return <EmptyState icon={MailCheck} title="No emails sent yet" description="Sent reminder and scheduled emails will show up here." />;
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr className="border-b border-sand-300 text-left text-xs uppercase tracking-wide text-ink/50">
            <th className="px-4 py-3 font-semibold">Subject</th>
            <th className="px-4 py-3 font-semibold">Recipient</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Sent at</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-sand-300">
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="px-4 py-3 font-medium text-ink">{l.subject}</td>
              <td className="px-4 py-3 text-ink/70">{l.recipient_email}</td>
              <td className="px-4 py-3">
                <span className={`badge ${STATUS_STYLES[l.status]}`}>{l.status}</span>
              </td>
              <td className="px-4 py-3 text-ink/70">{format(parseISO(l.sent_at), 'MMM d, h:mm a')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
