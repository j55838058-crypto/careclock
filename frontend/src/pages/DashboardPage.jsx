import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, AlarmClock, Hourglass } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import AppLayout from '../components/layout/AppLayout.jsx';
import StatCard from '../components/dashboard/StatCard.jsx';
import StreakCard from '../components/dashboard/StreakCard.jsx';
import TodaySchedule from '../components/dashboard/TodaySchedule.jsx';
import StockAlerts from '../components/dashboard/StockAlerts.jsx';
import UpcomingEmails from '../components/dashboard/UpcomingEmails.jsx';
import Alert from '../components/common/Alert.jsx';
import { fetchDashboardSummary } from '../api/dashboard';
import { markDoseTaken, snoozeDose } from '../api/medicines';

const POLL_MS = 60_000;

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    try {
      const summary = await fetchDashboardSummary();
      setData(summary);
    } catch {
      setError('Could not load your dashboard. Pull-to-refresh or try again shortly.');
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  const handleTaken = async (id) => {
    setBusyId(id);
    try {
      await markDoseTaken(id);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const handleSnooze = async (id, minutes) => {
    setBusyId(id);
    try {
      await snoozeDose(id, minutes);
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const firstName = user?.name?.split(' ')[0] || '';
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <AppLayout title="Dashboard">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold text-ink">
          {`Good to see you, ${firstName}`}
        </h2>
        <p className="text-sm text-ink/60">{today}</p>
      </div>

      <Alert type="error" message={error} onDismiss={() => setError('')} />

      {!data ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-pine-500 border-t-transparent" />
        </div>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard icon={CheckCircle2} label="Taken today" value={data.stats.takenToday} tone="pine" />
            <StatCard icon={Hourglass} label="Still due today" value={data.stats.pendingToday} tone="amber" />
            <StatCard icon={AlarmClock} label="Missed today" value={data.stats.missedToday} tone="clay" />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="card p-5">
                <h3 className="mb-3 font-display text-lg font-semibold text-ink">Today's schedule</h3>
                <TodaySchedule
                  doses={data.todaySchedule}
                  onTaken={handleTaken}
                  onSnooze={handleSnooze}
                  busyId={busyId}
                />
              </div>
            </div>

            <div className="space-y-6">
              <StreakCard streak={data.streak} />

              <div className="card p-5">
                <h3 className="mb-3 font-display text-base font-semibold text-ink">Stock alerts</h3>
                <StockAlerts medicines={data.stockAlerts} />
              </div>

              <div className="card p-5">
                <h3 className="mb-3 font-display text-base font-semibold text-ink">Upcoming emails</h3>
                <UpcomingEmails tasks={data.upcomingEmails} />
              </div>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  );
}
