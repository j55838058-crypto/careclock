require('dotenv').config();

const app = require('./app');
const { initSchema } = require('./config/db');
const { startScheduler } = require('./services/schedulerService');
const logger = require('./utils/logger');

initSchema();
logger.success('boot', 'Database schema ready.');

startScheduler();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  logger.success('boot', `CareClock API listening on http://localhost:${PORT}`);
});

process.on('unhandledRejection', (reason) => {
  logger.error('process', `Unhandled rejection: ${reason}`);
});
