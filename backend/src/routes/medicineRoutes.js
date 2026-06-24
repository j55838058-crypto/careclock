const express = require('express');
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/medicineController');
const { isValidTimeSlot } = require('../utils/time');

const router = express.Router();
router.use(requireAuth);

const medicineValidators = [
  body('name').trim().notEmpty().withMessage('Medicine name is required.'),
  body('dosage').trim().notEmpty().withMessage('Dosage is required.'),
  body('frequencyType')
    .isIn(['daily', 'specific_days', 'interval'])
    .withMessage('Frequency type must be daily, specific_days, or interval.'),
  body('timeSlots')
    .isArray({ min: 1 })
    .withMessage('At least one time slot is required.')
    .custom((slots) => slots.every(isValidTimeSlot))
    .withMessage('Time slots must be in HH:MM 24-hour format.'),
  body('daysOfWeek').optional().isArray(),
body('intervalHours')
  .optional({ nullable: true, checkFalsy: true })
  .isInt({ min: 1, max: 23 }),
  body('stock').optional().isInt({ min: 0 }),
  body('lowStockThreshold').optional().isInt({ min: 0 }),
];

router.get('/', ctrl.list);
router.post('/', medicineValidators, validate, ctrl.create);
router.put('/:id', [param('id').isInt(), ...medicineValidators], validate, ctrl.update);
router.delete('/:id', [param('id').isInt()], validate, ctrl.remove);
router.post(
  '/:id/refill',
  [param('id').isInt(), body('amount').isInt({ min: 1 }).withMessage('Refill amount must be a positive number.')],
  validate,
  ctrl.refill
);

module.exports = router;
