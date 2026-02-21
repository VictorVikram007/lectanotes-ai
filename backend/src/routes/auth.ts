// src/routes/auth.ts
// Authentication endpoints: POST /auth/register, POST /auth/login

import { Router, Request, Response, NextFunction } from 'express';
import authService from '../services/authService';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// POST /auth/register
router.post('/register', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, fullName } = req.body;

    // Validation
    if (!email || typeof email !== 'string' || !email.match(/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/)) {
      throw new AppError('INVALID_EMAIL', 'Valid email is required', 400);
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      throw new AppError('WEAK_PASSWORD', 'Password must be at least 8 characters', 400);
    }

    const result = await authService.register(email, password, fullName);

    res.status(201).json({
      message: 'User registered successfully',
      user: result.user,
      token: result.token,
    });
  } catch (error) {
    next(error);
  }
});

// POST /auth/login
router.post('/login', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('MISSING_CREDENTIALS', 'Email and password are required', 400);
    }

    const result = await authService.login(email, password);

    res.status(200).json({
      message: 'Login successful',
      user: result.user,
      token: result.token,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
