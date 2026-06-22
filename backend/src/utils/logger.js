const COLORS = {
  info: '\x1b[36m',
  warn: '\x1b[33m',
  error: '\x1b[31m',
  success: '\x1b[32m',
  reset: '\x1b[0m',
};

function timestamp() {
  return new Date().toISOString();
}

function log(level, scope, message) {
  const color = COLORS[level] || '';
  console.log(`${color}[${timestamp()}] [${scope}] ${message}${COLORS.reset}`);
}

module.exports = {
  info: (scope, msg) => log('info', scope, msg),
  warn: (scope, msg) => log('warn', scope, msg),
  error: (scope, msg) => log('error', scope, msg),
  success: (scope, msg) => log('success', scope, msg),
};
