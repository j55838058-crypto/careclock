import React, { useEffect, useState } from 'react';
import AppLayout from '../components/layout/AppLayout.jsx';
import DoseHistoryTable from '../components/history/DoseHistoryTable.jsx';
import EmailHistoryTable from '../components/history/EmailHistoryTable.jsx';
import Alert from '../components/common/Alert.jsx';
import { fetchDoseHistory } from '../api/medicines';
import { fetchEmailHistory } from '../api/emails';

export default function HistoryPage() {
  const [tab, setTab] = useState('medicines');
  const [doses, setDoses] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchDoseHistory(), fetchEmailHistory()])
      .then(([d, l]) => {
        setDoses(d);
        setLogs(l);
      })
      .catch(() => setError('Could not load history.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title="History">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold text-ink">Activity log</h2>
        <p className="text-sm text-ink/60">A record of past medicine doses and sent emails.</p>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError('')} />

      <div className="mb-4 inline-flex rounded-full border border-sand-300 bg-white p-1">
        {[
          { id: 'medicines', label: 'Medicine log' },
          { id: 'emails', label: 'Email log' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              tab === t.id ? 'bg-pine-500 text-white' : 'text-ink/60 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-pine-500 border-t-transparent" />
        </div>
      ) : tab === 'medicines' ? (
        <DoseHistoryTable doses={doses} />
      ) : (
        <EmailHistoryTable logs={logs} />
      )}
    </AppLayout>
  );
}
