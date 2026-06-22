import React from 'react';
import { Mail, Pencil, Trash2, Repeat } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import EmptyState from '../common/EmptyState.jsx';

export default function EmailTaskList({ tasks, onEdit, onDelete, onAdd }) {
  if (!tasks.length) {
    return (
      <EmptyState
        icon={Mail}
        title="No scheduled emails"
        description="Schedule reminders for bills, check-ins, or anything else that needs to go out later."
        action={
          <button onClick={onAdd} className="btn-primary">
            Schedule an email
          </button>
        }
      />
    );
  }

  return (
    <div className="card divide-y divide-sand-300">
      {tasks.map((t) => (
        <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-50 text-pine-600">
              <Mail size={16} />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">{t.subject}</p>
              <p className="text-xs text-ink/60">to {t.recipient_email}</p>
              <p className="mt-0.5 text-xs text-ink/50">
                {format(parseISO(t.scheduled_time), 'MMM d, yyyy · h:mm a')}
                {t.recurrence_type !== 'none' && (
                  <span className="ml-2 inline-flex items-center gap-1 text-amber-600">
                    <Repeat size={11} /> {t.recurrence_type.replace('_', ' ')}
                  </span>
                )}
                {!t.active && <span className="ml-2 text-ink/40">· sent</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => onEdit(t)} className="rounded-lg p-1.5 text-ink/50 hover:bg-sand-200 hover:text-ink">
              <Pencil size={15} />
            </button>
            <button onClick={() => onDelete(t)} className="rounded-lg p-1.5 text-clay-500 hover:bg-clay-50">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
