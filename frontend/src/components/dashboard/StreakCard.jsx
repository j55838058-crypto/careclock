import React from 'react';
import { Flame } from 'lucide-react';

const CHAIN_LENGTH = 10;

function streakMessage(streak) {
  if (streak === 0) return 'Take your first dose today to start a streak.';
  if (streak < 3) return `${streak} day${streak === 1 ? '' : 's'} in — nice start.`;
  if (streak < 7) return `${streak} days running. Keep it going.`;
  return `${streak} days running — that's real consistency.`;
}

export default function StreakCard({ streak = 0 }) {
  const filled = Math.min(streak, CHAIN_LENGTH);

  return (
    <div className="card p-5">
      <div className="mb-3 flex items-center justify-between">
        <span className="label !mb-0">Adherence streak</span>
        <Flame size={16} className="text-amber-500" />
      </div>

      <div className="flex items-end gap-2">
        <span className="font-display text-4xl font-semibold text-ink">{streak}</span>
        <span className="mb-1 text-sm text-ink/60">day{streak === 1 ? '' : 's'}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" aria-hidden="true">
        {Array.from({ length: CHAIN_LENGTH }).map((_, i) => (
          <span
            key={i}
            className="capsule"
            style={{
              background: i < filled ? '#1F6F5C' : '#EFEAE0',
              border: i < filled ? '1px solid #185A4A' : '1px solid #E7E2D9',
            }}
          />
        ))}
        {streak > CHAIN_LENGTH && (
          <span className="badge bg-pine-50 text-pine-600">+{streak - CHAIN_LENGTH}</span>
        )}
      </div>

      <p className="mt-3 text-sm text-ink/70">{streakMessage(streak)}</p>
    </div>
  );
}
