import { createLogger, format, transports, Logger } from "winston";
import path from "path";

const { combine, timestamp, printf, colorize, json } = format;

const shouldSaveToFile = process.env.LOGARO_SAVE_LOGS === "true";

const logFolder = "Logaro";

const logLevel = process.env.LOG_LEVEL || "info";

const consoleFormat = printf(({ level, message, timestamp, ...metadata }) => {
  let logOutput = `${timestamp} ${level}: ${message}`;

  if (metadata.method && metadata.status) {
    const method = metadata.method;
    const status = metadata.status;
    const duration = metadata.durationMs ? `${metadata.durationMs}ms` : "";
    const url = metadata.endpoint || "";
    logOutput = `${timestamp} ${level}: \x1b[36m${method}\x1b[0m \x1b[33m${url}\x1b[0m \x1b[35m${status}\x1b[0m \x1b[32m${duration}\x1b[0m - ${message}`;
  }

  if (metadata.errorStack) {
    logOutput += `\n\x1b[31m${metadata.errorStack}\x1b[0m`;
  } else if (Object.keys(metadata).length > 0 && !metadata.method) {
    logOutput += ` \n${JSON.stringify(metadata, null, 2)}`;
  }

  return logOutput;
});

const logTransports: any[] = [
  new transports.Console({
    level: logLevel,
    format: combine(
      colorize({ all: true }),
      timestamp({ format: "HH:mm:ss" }),
      consoleFormat
    ),
  }),
];

if (shouldSaveToFile) {
  logTransports.push(
    new transports.File({
      filename: path.join(logFolder, "app-combined.log"),
      level: "info",
      format: combine(timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), json()),
      maxsize: 5242880,
      maxFiles: 5,
    })
  );
}

const exceptionHandlers = shouldSaveToFile
  ? [new transports.File({ filename: path.join(logFolder, "exceptions.log") })]
  : [];

const rejectionHandlers = shouldSaveToFile
  ? [new transports.File({ filename: path.join(logFolder, "rejections.log") })]
  : [];

const logger: Logger = createLogger({
  level: logLevel,
  transports: logTransports,
  exceptionHandlers: exceptionHandlers,
  rejectionHandlers: rejectionHandlers,
});

export default logger;
