import React from 'react';
import { Mail, Repeat } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function UpcomingEmails({ tasks }) {
  if (!tasks.length) {
    return <p className="py-4 text-center text-sm text-ink/50">No upcoming scheduled emails.</p>;
  }

  return (
    <ul className="space-y-3">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-start justify-between gap-3 rounded-lg border border-sand-300 px-3 py-2.5">
          <div className="flex items-start gap-2.5">
            <Mail size={16} className="mt-0.5 text-pine-500" />
            <div>
              <p className="text-sm font-semibold text-ink">{t.subject}</p>
              <p className="text-xs text-ink/60">to {t.recipient_email}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-ink/70">
              {format(parseISO(t.scheduled_time), 'MMM d, h:mm a')}
            </p>
            {t.recurrence_type !== 'none' && (
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-600">
                <Repeat size={11} /> {t.recurrence_type.replace('_', ' ')}
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
