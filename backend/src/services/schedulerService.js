const cron = require('node-cron');
const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const EmailTask = require('../models/EmailTask');
const EmailLog = require('../models/EmailLog');
const { sendEmail, reminderEmailBody, caregiverAlertBody } = require('./emailService');
const {
  nowIso,
  weekdayShortName,
  minutesAgoIso,
  combineDateAndTime,
  toMinuteIso,
} = require('../utils/time');
const logger = require('../utils/logger');

const GRACE_MINUTES = Number(process.env.MISSED_DOSE_GRACE_MINUTES) || 30;

/** Step 1: make sure today's expected dose occurrences exist as 'pending' rows. */
function generateTodaysDoseLogs() {
  const medicines = Medicine.findAllActive();
  const today = new Date();
  const todayShort = weekdayShortName(today);

  medicines.forEach((med) => {
    const slots = [];

    if (med.frequency_type === 'daily') {
      slots.push(...med.time_slots);
    } else if (med.frequency_type === 'specific_days') {
      if (med.days_of_week.includes(todayShort)) slots.push(...med.time_slots);
    } else if (med.frequency_type === 'interval') {
      const anchor = med.time_slots[0] || '08:00';
      const [h, m] = anchor.split(':').map(Number);
      const step = med.interval_hours || 8;
      for (let t = h * 60 + m; t < 24 * 60; t += step * 60) {
        const hh = String(Math.floor(t / 60)).padStart(2, '0');
        const mm = String(t % 60).padStart(2, '0');
        slots.push(`${hh}:${mm}`);
      }
    }

    slots.forEach((slot) => {
      const scheduledIso = combineDateAndTime(today, slot);
      DoseLog.createIfMissing(med.id, med.user_id, scheduledIso);
    });
  });
}

/** Step 2: doses whose time has arrived "consume" stock, win or lose confirmation. */
function processStockDecrements() {
  const due = DoseLog.findPendingDueForStockDecrement(nowIso());
  due.forEach((log) => {
    Medicine.adjustStock(log.medicine_id, -1);
    DoseLog.markStockDecremented(log.id);
  });
  if (due.length) logger.info('scheduler', `Decremented stock for ${due.length} dose(s) due.`);
}

/** Step 3: doses still unconfirmed past the grace window become 'missed' + trigger a caregiver alert. */
async function processMissedAndCaregiverAlerts() {
  const cutoff = minutesAgoIso(GRACE_MINUTES);
  const overdue = DoseLog.findOverduePending(cutoff);

  for (const log of overdue) {
    DoseLog.markMissed(log.id);

    if (log.caregiver_email) {
      const body = caregiverAlertBody({
        caregiverName: log.caregiver_name,
        userName: log.user_name,
        medicineName: log.medicine_name,
        time: log.scheduled_time,
      });
      const result = await sendEmail({
        to: log.caregiver_email,
        subject: `CareClock alert: missed dose for ${log.user_name}`,
        text: body,
      });
      EmailLog.create({
        emailTaskId: null,
        userId: log.user_id,
        recipientEmail: log.caregiver_email,
        subject: `CareClock alert: missed dose for ${log.user_name}`,
        status: result.status,
        errorMessage: result.errorMessage,
      });
      logger.warn(
        'scheduler',
        `Caregiver alert sent to ${log.caregiver_email} for missed dose #${log.id} (${log.medicine_name}).`
      );
    } else {
      logger.warn(
        'scheduler',
        `Dose #${log.id} (${log.medicine_name}) marked missed - no caregiver contact on file.`
      );
    }

    DoseLog.markCaregiverAlerted(log.id);
  }
}

function computeNextOccurrence(task) {
  const current = new Date(task.scheduled_time);

  if (task.recurrence_type === 'daily') {
    const next = new Date(current);
    next.setDate(next.getDate() + 1);
    return next;
  }

  if (task.recurrence_type === 'weekly') {
    const next = new Date(current);
    next.setDate(next.getDate() + 7);
    return next;
  }

  if (task.recurrence_type === 'monthly_end') {
    // Last day of the month *after* the current scheduled month, same time of day.
    const next = new Date(current.getFullYear(), current.getMonth() + 2, 0);
    next.setHours(current.getHours(), current.getMinutes(), 0, 0);
    return next;
  }

  return null; // 'none' -> no further occurrence
}

/** Step 4: dispatch due one-off / recurring emails (bill reminders, custom tasks, etc). */
async function processEmailTasks() {
  const due = EmailTask.findDuePending(nowIso());

  for (const task of due) {
    const result = await sendEmail({
      to: task.recipient_email,
      subject: task.subject,
      text: task.message_body,
    });

    EmailLog.create({
      emailTaskId: task.id,
      userId: task.user_id,
      recipientEmail: task.recipient_email,
      subject: task.subject,
      status: result.status,
      errorMessage: result.errorMessage,
    });

    const next = computeNextOccurrence(task);
    if (next) {
      const nextIso = toMinuteIso(next);
      EmailTask.reschedule(task.id, nextIso);
      logger.info('scheduler', `Email task #${task.id} sent, rescheduled for ${nextIso}`);
    } else {
      EmailTask.deactivate(task.id);
      logger.info('scheduler', `Email task #${task.id} sent (one-time), deactivated.`);
    }
  }
}

/** Runs the full reminder pipeline once. Exported for the cron tick and for manual/testing calls. */
async function runReminderCycle() {
  try {
    generateTodaysDoseLogs();
    processStockDecrements();
    await processMissedAndCaregiverAlerts();
    await processEmailTasks();
  } catch (err) {
    logger.error('scheduler', `Reminder cycle failed: ${err.stack || err.message}`);
  }
}

function startScheduler() {
  const expression = process.env.REMINDER_CHECK_CRON || '* * * * *';
  logger.info('scheduler', `Starting reminder scheduler with cron expression "${expression}"`);

  // Run once immediately on boot so the dashboard isn't empty until the first tick.
  runReminderCycle();

  cron.schedule(expression, () => {
    runReminderCycle();
  });
}

module.exports = { startScheduler, runReminderCycle };
