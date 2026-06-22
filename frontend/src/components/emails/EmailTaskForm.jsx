import React, { useState } from 'react';

function toDatetimeLocal(iso) {
  if (!iso) return '';
  // "2026-06-19T08:00:00" -> "2026-06-19T08:00" for the input
  return iso.slice(0, 16);
}

// Formats a Date as a LOCAL "YYYY-MM-DDTHH:MM" wall-clock string - the same
// convention <input type="datetime-local"> uses, and the same naive-local
// convention the backend stores scheduled_time in. Deliberately NOT using
// toISOString() here, which would convert to UTC and shift the displayed/
// stored time by the browser's UTC offset.
function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

function defaultState(task) {
  if (task) {
    return {
      recipientEmail: task.recipient_email,
      subject: task.subject,
      messageBody: task.message_body,
      scheduledTime: toDatetimeLocal(task.scheduled_time),
      recurrenceType: task.recurrence_type,
    };
  }
  const inHour = new Date(Date.now() + 60 * 60 * 1000);
  inHour.setSeconds(0, 0);
  return {
    recipientEmail: '',
    subject: '',
    messageBody: '',
    scheduledTime: toLocalInputValue(inHour),
    recurrenceType: 'none',
  };
}

const RECURRENCE_OPTIONS = [
  { value: 'none', label: 'One-time' },
  { value: 'daily', label: 'Every day' },
  { value: 'weekly', label: 'Every week' },
  { value: 'monthly_end', label: 'Month-end' },
];

export default function EmailTaskForm({ task, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(defaultState(task));
  const [error, setError] = useState('');

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.recipientEmail.trim() || !form.subject.trim() || !form.messageBody.trim()) {
      setError('Recipient, subject, and message are all required.');
      return;
    }
    if (!form.scheduledTime) {
      setError('Pick a date and time to send.');
      return;
    }

    onSubmit({
      ...form,
      // form.scheduledTime is already "YYYY-MM-DDTHH:MM" local wall-clock
      // time straight from the datetime-local input. Append seconds only -
      // do NOT round-trip through new Date(...).toISOString(), which would
      // convert to UTC and shift the time by the browser's offset, while
      // the backend stores and compares scheduled_time as naive local time.
      scheduledTime: `${form.scheduledTime}:00`,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-lg border border-clay-400/40 bg-clay-50 px-3 py-2 text-sm text-clay-600">
          {error}
        </p>
      )}

      <div>
        <label className="label">Recipient email</label>
        <input
          type="email"
          className="input"
          value={form.recipientEmail}
          onChange={(e) => update('recipientEmail', e.target.value)}
          placeholder="someone@example.com"
        />
      </div>

      <div>
        <label className="label">Subject</label>
        <input
          className="input"
          value={form.subject}
          onChange={(e) => update('subject', e.target.value)}
          placeholder="e.g. Electricity bill due"
        />
      </div>

      <div>
        <label className="label">Message</label>
        <textarea
          className="input"
          rows={4}
          value={form.messageBody}
          onChange={(e) => update('messageBody', e.target.value)}
          placeholder="Write the email body…"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Send at</label>
          <input
            type="datetime-local"
            className="input"
            value={form.scheduledTime}
            onChange={(e) => update('scheduledTime', e.target.value)}
          />
        </div>
        <div>
          <label className="label">Repeats</label>
          <select
            className="input"
            value={form.recurrenceType}
            onChange={(e) => update('recurrenceType', e.target.value)}
          >
            {RECURRENCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Saving…' : task ? 'Save changes' : 'Schedule email'}
        </button>
      </div>
    </form>
  );
}
