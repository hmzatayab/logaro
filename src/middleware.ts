import { Request, Response, NextFunction } from "express";
import logger from "./logger";

export const requestLogger = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const start = process.hrtime();

    res.on("finish", () => {
      const end = process.hrtime(start);

      const durationMs = (end[0] * 1000 + end[1] / 1000000).toFixed(2);

      const status = res.statusCode;
      const success = status >= 200 && status < 400;

      const logData = {
        method: req.method,
        endpoint: req.originalUrl,
        ip: req.ip || req.connection.remoteAddress,
        status: status,
        success: success,
        durationMs: durationMs,
      };

      if (status >= 500) {
        logger.error("Server Error Occurred", logData);
      } else if (status >= 400) {
        logger.warn("Client Request Failed", logData);
      } else {
        logger.info("Request Completed Successfully", logData);
      }
    });

    next();
  };
};
