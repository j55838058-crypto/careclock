import React, { useState } from 'react';
import { Check, Clock3, AlarmClockOff } from 'lucide-react';
import { format, parseISO } from 'date-fns';

const STATUS_STYLES = {
  taken: 'bg-pine-50 text-pine-600',
  missed: 'bg-clay-50 text-clay-600',
  snoozed: 'bg-amber-50 text-amber-600',
  pending: 'bg-sand-200 text-ink/70',
};

const STATUS_LABEL = {
  taken: 'Taken',
  missed: 'Missed',
  snoozed: 'Snoozed',
  pending: 'Upcoming',
};

function safeFormat(iso, fmt) {
  try {
    return format(parseISO(iso), fmt);
  } catch {
    return iso;
  }
}

export default function TodaySchedule({ doses, onTaken, onSnooze, busyId }) {
  const [snoozeMenuFor, setSnoozeMenuFor] = useState(null);

  if (!doses.length) {
    return (
      <p className="py-6 text-center text-sm text-ink/50">
        No doses scheduled for today yet. Add a medicine to get started.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-sand-300">
      {doses.map((dose) => {
        const actionable = dose.status === 'pending' || dose.status === 'snoozed';
        return (
          <li key={dose.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-pine-50 text-pine-600">
                <Clock3 size={16} />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">{dose.medicine_name}</p>
                <p className="text-xs text-ink/60">
                  {dose.dosage} · {safeFormat(dose.scheduled_time, 'h:mm a')}
                  {dose.status === 'snoozed' && dose.snoozed_until && (
                    <> · snoozed to {safeFormat(dose.snoozed_until, 'h:mm a')}</>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`badge ${STATUS_STYLES[dose.status]}`}>{STATUS_LABEL[dose.status]}</span>
              {dose.status === 'missed' && dose.caregiver_alerted ? (
                <span className="badge bg-amber-50 text-amber-600">Family notified</span>
              ) : null}

              {actionable && (
                <>
                  <button
                    onClick={() => onTaken(dose.id)}
                    disabled={busyId === dose.id}
                    className="btn-primary !px-3 !py-1.5 text-xs"
                  >
                    <Check size={14} /> Taken
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setSnoozeMenuFor(snoozeMenuFor === dose.id ? null : dose.id)}
                      disabled={busyId === dose.id}
                      className="btn-secondary !px-3 !py-1.5 text-xs"
                    >
                      <AlarmClockOff size={14} /> Snooze
                    </button>
                    {snoozeMenuFor === dose.id && (
                      <div className="absolute right-0 z-10 mt-1 w-32 overflow-hidden rounded-lg border border-sand-300 bg-white shadow-card">
                        {[10, 30, 60].map((m) => (
                          <button
                            key={m}
                            onClick={() => {
                              onSnooze(dose.id, m);
                              setSnoozeMenuFor(null);
                            }}
                            className="block w-full px-3 py-2 text-left text-xs hover:bg-sand-200"
                          >
                            {m} minutes
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
