// src/middleware/auth.ts
// JWT authentication and token verification

import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';
import { config } from '../config/env';
import { ApiError, AuthTokenPayload } from '../types';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
      userEmail?: string;
      user?: AuthTokenPayload;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const error: ApiError = {
        code: 'UNAUTHORIZED',
        message: 'Missing or invalid authorization header',
        statusCode: 401,
      };
      res.status(401).json(error);
      return;
    }

    const token = authHeader.slice(7);
    const decoded = jwt.verify(token, config.jwt.secret) as AuthTokenPayload;

    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    req.user = decoded;

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      const err: ApiError = {
        code: 'TOKEN_EXPIRED',
        message: 'JWT token has expired',
        statusCode: 401,
      };
      res.status(401).json(err);
    } else if (error instanceof jwt.JsonWebTokenError) {
      const err: ApiError = {
        code: 'INVALID_TOKEN',
        message: 'Invalid JWT token',
        statusCode: 401,
      };
      res.status(401).json(err);
    } else {
      const err: ApiError = {
        code: 'AUTH_ERROR',
        message: 'Authentication failed',
        statusCode: 401,
      };
      res.status(401).json(err);
    }
  }
}

export function generateToken(userId: number, email: string): string {
  const payload: AuthTokenPayload = { userId, email };
  return jwt.sign(payload, config.jwt.secret || 'dev-secret-key', {
    expiresIn: (config.jwt.expiresIn as any) || '7d',
  });
}

export default { authMiddleware, generateToken };
