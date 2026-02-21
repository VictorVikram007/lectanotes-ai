// src/services/authService.ts
// Authentication service: password hashing, JWT generation, user validation

import bcryptjs from 'bcryptjs';
import { getPool } from '../config/database';
import { generateToken } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { User } from '../types';

const BCRYPT_ROUNDS = 10;

export class AuthService {
  async hashPassword(password: string): Promise<string> {
    return bcryptjs.hash(password, BCRYPT_ROUNDS);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcryptjs.compare(password, hash);
  }

  async register(email: string, password: string, fullName?: string): Promise<{ user: User; token: string }> {
    const pool = getPool();
    const connection = await pool.getConnection();

    try {
      // Check if email already exists
      const [existingUsers] = await connection.execute(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );

      if (Array.isArray(existingUsers) && existingUsers.length > 0) {
        throw new AppError('USER_EXISTS', 'Email already registered', 400);
      }

      // Hash password
      const passwordHash = await this.hashPassword(password);

      // Insert new user
      const [result] = await connection.execute(
        'INSERT INTO users (email, password_hash, full_name, education_level, is_active) VALUES (?, ?, ?, ?, ?)',
        [email, passwordHash, fullName || null, 'college', true]
      );

      const userId = (result as any).insertId;

      // Fetch created user
      const [users] = await connection.execute(
        'SELECT id, email, full_name, education_level, institution, created_at, is_active FROM users WHERE id = ?',
        [userId]
      );

      const user = (users as any[])[0];
      const token = generateToken(user.id, user.email);

      return {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          educationLevel: user.education_level,
          institution: user.institution,
          createdAt: user.created_at,
          updatedAt: user.created_at,
          isActive: user.is_active,
        },
        token,
      };
    } finally {
      connection.release();
    }
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const pool = getPool();
    const connection = await pool.getConnection();

    try {
      const [users] = await connection.execute(
        'SELECT id, email, password_hash, full_name, education_level, institution, created_at, is_active FROM users WHERE email = ? AND is_active = true',
        [email]
      );

      const user = (users as any[])[0];
      if (!user) {
        throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
      }

      // Verify password
      const isPasswordValid = await this.comparePassword(password, user.password_hash);
      if (!isPasswordValid) {
        throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
      }

      // Update last login
      await connection.execute('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

      const token = generateToken(user.id, user.email);

      return {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          educationLevel: user.education_level,
          institution: user.institution,
          createdAt: user.created_at,
          updatedAt: user.created_at,
          isActive: user.is_active,
        },
        token,
      };
    } finally {
      connection.release();
    }
  }

  async getUserById(userId: number): Promise<User> {
    const pool = getPool();
    const connection = await pool.getConnection();

    try {
      const [users] = await connection.execute(
        'SELECT id, email, full_name, education_level, institution, created_at, updated_at, last_login_at, is_active FROM users WHERE id = ? AND is_active = true',
        [userId]
      );

      const user = (users as any[])[0];
      if (!user) {
        throw new AppError('USER_NOT_FOUND', 'User not found', 404);
      }

      return {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        educationLevel: user.education_level,
        institution: user.institution,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        lastLoginAt: user.last_login_at,
        isActive: user.is_active,
      };
    } finally {
      connection.release();
    }
  }
}

export default new AuthService();
