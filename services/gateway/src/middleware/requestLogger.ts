/**
 * Request logging middleware
 * Logs method, path, status code, and response duration
 */

import type { Request, Response, NextFunction } from 'express';

export interface RequestLog {
  method: string;
  path: string;
  statusCode: number;
  duration: number;
  timestamp: string;
  ip: string;
}

export type LogFunction = (log: RequestLog) => void;

const defaultLogger: LogFunction = (log) => {
  const statusColor = log.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
  const reset = '\x1b[0m';
  console.log(
    `${log.method} ${log.path} ${statusColor}${log.statusCode}${reset} ${log.duration}ms`
  );
};

export function createRequestLoggerMiddleware(logger: LogFunction = defaultLogger) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      const log: RequestLog = {
        method: req.method,
        path: req.originalUrl || req.path,
        statusCode: res.statusCode,
        duration,
        timestamp: new Date().toISOString(),
        ip: req.ip || req.socket.remoteAddress || 'unknown',
      };
      logger(log);
    });

    next();
  };
}
