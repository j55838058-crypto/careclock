const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const EmailTask = require('../models/EmailTask');
const { computeStreak } = require('../services/adherenceService');
const { startOfDay, endOfDay, toMinuteIso } = require('../utils/time');

function summary(req, res) {
  const userId = req.user.id;

  const start = toMinuteIso(startOfDay());
  const end = toMinuteIso(endOfDay());

  const todaySchedule = DoseLog.findTodayForUser(userId, start, end);
  const streak = computeStreak(userId);
  const stockAlerts = Medicine.lowStock(userId);
  const upcomingEmails = EmailTask.upcomingForUser(userId, 5);

  const takenToday = todaySchedule.filter((d) => d.status === 'taken').length;
  const missedToday = todaySchedule.filter((d) => d.status === 'missed').length;
  const pendingToday = todaySchedule.filter(
    (d) => d.status === 'pending' || d.status === 'snoozed'
  ).length;

  res.json({
    todaySchedule,
    streak,
    stockAlerts,
    upcomingEmails,
    stats: {
      takenToday,
      missedToday,
      pendingToday,
      totalToday: todaySchedule.length,
    },
  });
}

module.exports = { summary };
