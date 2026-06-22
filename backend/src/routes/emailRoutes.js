const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/emailController');

const router = express.Router();
router.use(requireAuth);

const taskValidators = [
  body('recipientEmail').isEmail().withMessage('A valid recipient email is required.'),
  body('subject').trim().notEmpty().withMessage('Subject is required.'),
  body('messageBody').trim().notEmpty().withMessage('Message body is required.'),
  body('scheduledTime').isISO8601().withMessage('A valid scheduled date/time is required.'),
  body('recurrenceType')
    .optional()
    .isIn(['none', 'daily', 'weekly', 'monthly_end'])
    .withMessage('Recurrence type must be none, daily, weekly, or monthly_end.'),
];

router.get('/', ctrl.list);
router.get('/history', ctrl.history);
router.post('/', taskValidators, validate, ctrl.create);
router.put('/:id', [param('id').isInt(), ...taskValidators], validate, ctrl.update);
router.delete('/:id', [param('id').isInt()], validate, ctrl.remove);

module.exports = router;
