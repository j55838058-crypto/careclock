import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function defaultState(medicine) {
  if (medicine) {
    return {
      name: medicine.name,
      dosage: medicine.dosage,
      frequencyType: medicine.frequency_type,
      daysOfWeek: medicine.days_of_week || [],
      intervalHours: medicine.interval_hours || 8,
      timeSlots: medicine.time_slots && medicine.time_slots.length ? medicine.time_slots : ['08:00'],
      stock: medicine.stock,
      lowStockThreshold: medicine.low_stock_threshold,
      notes: medicine.notes || '',
    };
  }
  return {
    name: '',
    dosage: '',
    frequencyType: 'daily',
    daysOfWeek: ['Mon', 'Wed', 'Fri'],
    intervalHours: 8,
    timeSlots: ['08:00'],
    stock: 30,
    lowStockThreshold: 5,
    notes: '',
  };
}

export default function MedicineForm({ medicine, onSubmit, onCancel, submitting }) {
  const [form, setForm] = useState(defaultState(medicine));
  const [error, setError] = useState('');

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const toggleDay = (day) => {
    setForm((f) => ({
      ...f,
      daysOfWeek: f.daysOfWeek.includes(day)
        ? f.daysOfWeek.filter((d) => d !== day)
        : [...f.daysOfWeek, day],
    }));
  };

  const updateSlot = (i, value) => {
    const slots = [...form.timeSlots];
    slots[i] = value;
    update('timeSlots', slots);
  };

  const addSlot = () => update('timeSlots', [...form.timeSlots, '08:00']);
  const removeSlot = (i) => update('timeSlots', form.timeSlots.filter((_, idx) => idx !== i));

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim() || !form.dosage.trim()) {
      setError('Medicine name and dosage are required.');
      return;
    }
    if (form.frequencyType === 'specific_days' && form.daysOfWeek.length === 0) {
      setError('Pick at least one day of the week.');
      return;
    }
    if (form.frequencyType === 'interval' && (!form.intervalHours || form.intervalHours < 1)) {
      setError('Enter a valid interval in hours.');
      return;
    }
    if (form.timeSlots.some((s) => !/^([01]\d|2[0-3]):([0-5]\d)$/.test(s))) {
      setError('All time slots must be valid times.');
      return;
    }

    onSubmit({
      ...form,
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold),
      intervalHours: form.frequencyType === 'interval' ? Number(form.intervalHours) : null,
      daysOfWeek: form.frequencyType === 'specific_days' ? form.daysOfWeek : [],
      timeSlots: form.frequencyType === 'interval' ? [form.timeSlots[0]] : form.timeSlots,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="rounded-lg border border-clay-400/40 bg-clay-50 px-3 py-2 text-sm text-clay-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Medicine name</label>
          <input
            className="input"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="e.g. Metformin"
          />
        </div>
        <div>
          <label className="label">Dosage</label>
          <input
            className="input"
            value={form.dosage}
            onChange={(e) => update('dosage', e.target.value)}
            placeholder="e.g. 1 tablet"
          />
        </div>
      </div>

      <div>
        <label className="label">Frequency</label>
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'daily', label: 'Daily' },
            { value: 'specific_days', label: 'Specific days' },
            { value: 'interval', label: 'Every X hours' },
          ].map((opt) => (
            <button
              type="button"
              key={opt.value}
              onClick={() => update('frequencyType', opt.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                form.frequencyType === opt.value
                  ? 'bg-pine-500 text-white'
                  : 'bg-sand-200 text-ink/70 hover:bg-sand-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {form.frequencyType === 'specific_days' && (
        <div>
          <label className="label">Days of the week</label>
          <div className="flex flex-wrap gap-1.5">
            {WEEKDAYS.map((day) => (
              <button
                type="button"
                key={day}
                onClick={() => toggleDay(day)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  form.daysOfWeek.includes(day)
                    ? 'bg-pine-500 text-white'
                    : 'bg-sand-200 text-ink/70 hover:bg-sand-300'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </div>
      )}

      {form.frequencyType === 'interval' ? (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Every (hours)</label>
            <input
              type="number"
              min={1}
              max={23}
              className="input"
              value={form.intervalHours}
              onChange={(e) => update('intervalHours', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Starting at</label>
            <input
              type="time"
              className="input"
              value={form.timeSlots[0]}
              onChange={(e) => updateSlot(0, e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div>
          <label className="label">Time slots</label>
          <div className="space-y-2">
            {form.timeSlots.map((slot, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="time"
                  className="input"
                  value={slot}
                  onChange={(e) => updateSlot(i, e.target.value)}
                />
                {form.timeSlots.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(i)}
                    className="rounded-lg p-2 text-clay-500 hover:bg-clay-50"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addSlot}
              className="btn-ghost !px-2 !py-1 text-xs text-pine-600"
            >
              <Plus size={14} /> Add another time
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Current stock (pills)</label>
          <input
            type="number"
            min={0}
            className="input"
            value={form.stock}
            onChange={(e) => update('stock', e.target.value)}
          />
        </div>
        <div>
          <label className="label">Low stock alert below</label>
          <input
            type="number"
            min={0}
            className="input"
            value={form.lowStockThreshold}
            onChange={(e) => update('lowStockThreshold', e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label">Notes (optional)</label>
        <textarea
          className="input"
          rows={2}
          value={form.notes}
          onChange={(e) => update('notes', e.target.value)}
          placeholder="e.g. Take with food"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Saving…' : medicine ? 'Save changes' : 'Add medicine'}
        </button>
      </div>
    </form>
  );
}
