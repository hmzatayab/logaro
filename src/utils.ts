import { Request } from "express";
import logger from "./logger";

/**
 * @param error
 * @param req
 */
export const logError = (error: Error, req?: Request): void => {
  const errorDetails = {
    errorMessage: error.message,
    errorStack: error.stack,
    source: "Application Error Handler",

    route: req ? `${req.method} ${req.originalUrl}` : "N/A",
    ip: req ? req.ip || req.connection.remoteAddress : "N/A",
  };

  logger.error("Custom Application Error:", errorDetails);
};
