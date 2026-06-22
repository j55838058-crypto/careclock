const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const auth = require('../controllers/authController');

const router = express.Router();

router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('A valid email is required.').normalizeEmail(),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters.'),
  ],
  validate,
  auth.signup
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('A valid email is required.').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validate,
  auth.login
);

router.get('/me', requireAuth, auth.me);

router.put(
  '/caregiver',
  requireAuth,
  [
    body('caregiverName').optional({ checkFalsy: true }).trim(),
    body('caregiverEmail').optional({ checkFalsy: true }).isEmail().withMessage('Caregiver email must be valid.'),
  ],
  validate,
  auth.updateCaregiver
);

module.exports = router;
