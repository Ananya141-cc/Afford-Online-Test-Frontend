export const logger = {
  log: (level, service, message, data = null, duration = null) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      service,
      message,
      ...(data && { data }),
      ...(duration !== null && { duration_ms: duration }),
    };

    const logString = JSON.stringify(logEntry);

    if (level === "ERROR") {
      process.stderr.write(logString + "\n");
    } else {
      process.stdout.write(logString + "\n");
    }
  },

  info: (message, service = "app", data = null, duration = null) => {
    logger.log("INFO", service, message, data, duration);
  },

  error: (message, service = "app", data = null) => {
    logger.log("ERROR", service, message, data);
  },

  warn: (message, service = "app", data = null) => {
    logger.log("WARN", service, message, data);
  },

  debug: (message, service = "app", data = null) => {
    logger.log("DEBUG", service, message, data);
  },
};
