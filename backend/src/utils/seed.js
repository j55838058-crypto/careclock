/**
 * Optional convenience script: creates a demo account pre-loaded with a
 * couple of medicines (one already low on stock) and a scheduled email, so
 * you can see the dashboard, refill tracker, and scheduler in action right
 * away. Safe to re-run - it skips creation if the demo account already
 * exists.
 *
 * Usage: npm run seed
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { initSchema } = require('../config/db');
const User = require('../models/User');
const Medicine = require('../models/Medicine');
const EmailTask = require('../models/EmailTask');
const { toMinuteIso } = require('../utils/time');
const logger = require('./logger');

const DEMO_EMAIL = 'demo@careclock.app';
const DEMO_PASSWORD = 'demo12345';

async function seed() {
  initSchema();

  let user = User.findByEmail(DEMO_EMAIL);
  if (user) {
    logger.warn('seed', `Demo account already exists (${DEMO_EMAIL}). Nothing to do.`);
    return;
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  user = User.create({ name: 'Jordan Demo', email: DEMO_EMAIL, passwordHash });
  User.updateCaregiver(user.id, {
    caregiverName: 'Sam (caregiver)',
    caregiverEmail: 'caregiver-demo@careclock.app',
  });

  Medicine.create(user.id, {
    name: 'Metformin',
    dosage: '1 tablet',
    frequencyType: 'daily',
    timeSlots: ['08:00', '20:00'],
    stock: 30,
    lowStockThreshold: 5,
    notes: 'Take with food',
  });

  Medicine.create(user.id, {
    name: 'Vitamin D3',
    dosage: '1 capsule',
    frequencyType: 'specific_days',
    daysOfWeek: ['Mon', 'Wed', 'Fri'],
    timeSlots: ['09:00'],
    stock: 4, // intentionally low, so the refill alert shows up immediately
    lowStockThreshold: 5,
  });

  Medicine.create(user.id, {
    name: 'Amoxicillin',
    dosage: '500mg',
    frequencyType: 'interval',
    intervalHours: 8,
    timeSlots: ['07:00'],
    stock: 15,
    lowStockThreshold: 3,
    notes: '7-day course',
  });

  const inThreeDays = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  inThreeDays.setHours(9, 0, 0, 0);
  EmailTask.create(user.id, {
    recipientEmail: 'billing@example.com',
    subject: 'Electricity bill due soon',
    messageBody: 'Reminder: the electricity bill is due at the end of the month.',
    scheduledTime: toMinuteIso(inThreeDays),
    recurrenceType: 'monthly_end',
  });

  logger.success(
    'seed',
    `Demo account ready - log in with ${DEMO_EMAIL} / ${DEMO_PASSWORD}`
  );
}

seed()
  .catch((err) => {
    logger.error('seed', err.stack || err.message);
    process.exitCode = 1;
  });
