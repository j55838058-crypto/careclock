const Medicine = require('../models/Medicine');
const DoseLog = require('../models/DoseLog');
const { startOfDay, endOfDay, addMinutesIso, toMinuteIso } = require('../utils/time');

function list(req, res) {
  const medicines = Medicine.findByUser(req.user.id);
  res.json({ medicines });
}

function create(req, res, next) {
  try {
    const medicine = Medicine.create(req.user.id, req.body);
    res.status(201).json({ medicine });
  } catch (err) {
    next(err);
  }
}

function update(req, res, next) {
  try {
    const { id } = req.params;
    if (!Medicine.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Medicine not found.' });
    }
    const medicine = Medicine.update(id, req.body);
    res.json({ medicine });
  } catch (err) {
    next(err);
  }
}

function remove(req, res, next) {
  try {
    const { id } = req.params;
    if (!Medicine.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Medicine not found.' });
    }
    Medicine.remove(id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

function refill(req, res, next) {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    if (!Medicine.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Medicine not found.' });
    }
    const medicine = Medicine.adjustStock(id, Math.abs(Number(amount) || 0));
    res.json({ medicine });
  } catch (err) {
    next(err);
  }
}

/** Today's dose schedule for the dashboard, with the parent medicine joined in. */
function todayDoses(req, res) {
  const start = toMinuteIso(startOfDay());
  const end = toMinuteIso(endOfDay());
  const doses = DoseLog.findTodayForUser(req.user.id, start, end);
  res.json({ doses });
}

function markTaken(req, res, next) {
  try {
    const { id } = req.params;
    if (!DoseLog.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Dose log not found.' });
    }
    const dose = DoseLog.markTaken(id);
    res.json({ dose });
  } catch (err) {
    next(err);
  }
}

function snooze(req, res, next) {
  try {
    const { id } = req.params;
    const minutes = Number(req.body.minutes) || 10;
    if (!DoseLog.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Dose log not found.' });
    }
    const until = addMinutesIso(new Date(), minutes);
    const dose = DoseLog.snooze(id, until);
    res.json({ dose });
  } catch (err) {
    next(err);
  }
}

function history(req, res) {
  const doses = DoseLog.history(req.user.id, 200);
  res.json({ doses });
}

module.exports = {
  list,
  create,
  update,
  remove,
  refill,
  todayDoses,
  markTaken,
  snooze,
  history,
};
