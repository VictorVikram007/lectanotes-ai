// src/middleware/logging.ts
// Structured logging middleware

import { Request, Response, NextFunction } from 'express';

interface RequestLog {
  timestamp: string;
  method: string;
  url: string;
  statusCode?: number;
  responseTime?: number;
  userId?: number;
}

export function loggingMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();
  const log: RequestLog = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.path,
    userId: req.userId,
  };

  // Capture response
  const originalSend = res.send;
  res.send = function (data: unknown) {
    log.statusCode = res.statusCode;
    log.responseTime = Date.now() - startTime;
    console.log('[HTTP]', JSON.stringify(log));
    return originalSend.call(this, data);
  };

  next();
}

export default { loggingMiddleware };
