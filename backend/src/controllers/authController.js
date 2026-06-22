const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

async function signup(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const existing = User.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }

    const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const passwordHash = await bcrypt.hash(password, rounds);
    const user = User.create({ name, email, passwordHash });
    const token = signToken(user);

    res.status(201).json({ token, user: User.toSafeJSON(user) });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    res.json({ token, user: User.toSafeJSON(user) });
  } catch (err) {
    next(err);
  }
}

function me(req, res) {
  res.json({ user: req.user });
}

function updateCaregiver(req, res, next) {
  try {
    const { caregiverName, caregiverEmail } = req.body;
    const updated = User.updateCaregiver(req.user.id, { caregiverName, caregiverEmail });
    res.json({ user: User.toSafeJSON(updated) });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login, me, updateCaregiver };
