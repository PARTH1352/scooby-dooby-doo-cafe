const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', 'logs');
const logFilePath = path.join(logsDir, 'app.log');
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

/**
 * Writes a structured log line with the current real runtime timestamp.
 * File logging is skipped automatically on read-only serverless environments (e.g., Vercel).
 */
function writeLog(category, message, isError = false) {
  const timestamp = new Date().toISOString();
  const formatted = isError
    ? `[${timestamp}] [${category}] ERROR: ${message}`
    : `[${timestamp}] [${category}] ${message}`;

  if (isError) {
    console.error(formatted);
  } else {
    console.log(formatted);
  }

  if (isServerless) return;

  try {
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }
    fs.appendFileSync(logFilePath, formatted + '\n', 'utf8');
  } catch (_) {
    // Ignore file write errors in restricted environments
  }
}

module.exports = {
  info: (category, message) => writeLog(category, message, false),
  error: (category, message) => writeLog(category, message, true)
};
