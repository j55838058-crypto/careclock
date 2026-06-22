import React, { useState } from 'react';
import { HeartHandshake, Save } from 'lucide-react';
import AppLayout from '../components/layout/AppLayout.jsx';
import Alert from '../components/common/Alert.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { updateCaregiver } from '../api/auth';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    caregiverName: user?.caregiver_name || '',
    caregiverEmail: user?.caregiver_email || '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateCaregiver(form);
      await refreshUser();
      setSuccess('Caregiver contact saved.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save caregiver contact.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout title="Settings">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold text-ink">Account settings</h2>
        <p className="text-sm text-ink/60">Manage your profile and emergency contact.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-3 font-display text-base font-semibold text-ink">Profile</h3>
          <div className="space-y-3 text-sm">
            <div>
              <span className="label !mb-0.5">Name</span>
              <p className="text-ink">{user?.name}</p>
            </div>
            <div>
              <span className="label !mb-0.5">Email</span>
              <p className="text-ink">{user?.email}</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <HeartHandshake size={18} className="text-pine-500" />
            <h3 className="font-display text-base font-semibold text-ink">Caregiver alert contact</h3>
          </div>
          <p className="mb-4 text-sm text-ink/60">
            If a dose isn't confirmed as taken within 30 minutes, CareClock can automatically notify
            this person by email.
          </p>

          <Alert type="error" message={error} onDismiss={() => setError('')} />
          <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Caregiver name</label>
              <input
                className="input"
                value={form.caregiverName}
                onChange={(e) => setForm((f) => ({ ...f, caregiverName: e.target.value }))}
                placeholder="e.g. Sam Lee"
              />
            </div>
            <div>
              <label className="label">Caregiver email</label>
              <input
                type="email"
                className="input"
                value={form.caregiverEmail}
                onChange={(e) => setForm((f) => ({ ...f, caregiverEmail: e.target.value }))}
                placeholder="caregiver@example.com"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save size={16} /> {saving ? 'Saving…' : 'Save contact'}
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
