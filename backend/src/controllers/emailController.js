const EmailTask = require('../models/EmailTask');
const EmailLog = require('../models/EmailLog');

function list(req, res) {
  const tasks = EmailTask.findByUser(req.user.id);
  res.json({ tasks });
}

function create(req, res, next) {
  try {
    const task = EmailTask.create(req.user.id, req.body);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

function update(req, res, next) {
  try {
    const { id } = req.params;
    if (!EmailTask.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Scheduled email not found.' });
    }
    const task = EmailTask.update(id, req.body);
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

function remove(req, res, next) {
  try {
    const { id } = req.params;
    if (!EmailTask.belongsToUser(id, req.user.id)) {
      return res.status(404).json({ error: 'Scheduled email not found.' });
    }
    EmailTask.remove(id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

function history(req, res) {
  const logs = EmailLog.history(req.user.id, 200);
  res.json({ logs });
}

module.exports = { list, create, update, remove, history };
