import winston from "winston";

// (TP: ChatGPT) A nice logger that provides more features than console.log (e.g., timestamps, log levels).
// It is not necessary to use; it's just an alternative to consider to console.log.
export const logger = winston.createLogger({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: "HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.printf(({ level, message, timestamp, stack }) => {
      return stack ? `[${timestamp}] ${level}: ${stack}` : `[${timestamp}] ${level}: ${message}`;
    })
  ),
  transports: [new winston.transports.Console()],
});
