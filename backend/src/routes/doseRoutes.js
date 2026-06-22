const express = require('express');
const { param, body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/medicineController');

const router = express.Router();
router.use(requireAuth);

router.get('/today', ctrl.todayDoses);
router.get('/history', ctrl.history);
router.post('/:id/taken', [param('id').isInt()], validate, ctrl.markTaken);
router.post(
  '/:id/snooze',
  [param('id').isInt(), body('minutes').optional().isInt({ min: 1, max: 180 })],
  validate,
  ctrl.snooze
);

module.exports = router;
