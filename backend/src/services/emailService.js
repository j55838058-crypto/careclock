const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter = null;
const MOCK_MODE = !process.env.SMTP_HOST;

if (!MOCK_MODE) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });
} else {
  logger.warn(
    'email',
    'SMTP_HOST not set - running in MOCK MODE. Emails will be logged instead of sent. ' +
      'Set SMTP_HOST/SMTP_USER/SMTP_PASS in .env to send real email.'
  );
}

/**
 * Sends an email (or simulates one in mock mode).
 * Always resolves with { status: 'sent' | 'failed', errorMessage? }
 * so callers can persist the outcome without try/catching at every call site.
 */
async function sendEmail({ to, subject, text, html }) {
  if (MOCK_MODE) {
    logger.info('email:mock', `Would send to=${to} subject="${subject}"`);
    return { status: 'sent' };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || '"CareClock" <no-reply@careclock.app>',
      to,
      subject,
      text,
      html: html || `<p>${text}</p>`,
    });
    logger.success('email', `Sent to=${to} subject="${subject}"`);
    return { status: 'sent' };
  } catch (err) {
    logger.error('email', `Failed to=${to} subject="${subject}" - ${err.message}`);
    return { status: 'failed', errorMessage: err.message };
  }
}

function reminderEmailBody({ userName, medicineName, dosage, time }) {
  return (
    `Hi ${userName},\n\n` +
    `This is a reminder that you haven't confirmed taking ${medicineName} (${dosage}), ` +
    `scheduled for ${time}.\n\nStay on track,\nCareClock`
  );
}

function caregiverAlertBody({ caregiverName, userName, medicineName, time }) {
  return (
    `Hi ${caregiverName || 'there'},\n\n` +
    `${userName} did not confirm taking their medication (${medicineName}) scheduled for ${time}, ` +
    `more than 30 minutes ago. You're receiving this because you're listed as their CareClock caregiver contact.\n\n` +
    `- CareClock`
  );
}

module.exports = { sendEmail, reminderEmailBody, caregiverAlertBody, MOCK_MODE };
