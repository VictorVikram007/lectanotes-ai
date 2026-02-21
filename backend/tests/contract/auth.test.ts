// tests/contract/auth.test.ts
// API contract tests for authentication endpoints

import request from 'supertest';
import { createApp } from '../../src/app';
import { getPool } from '../../src/config/database';

describe('POST /api/v1/auth/register', () => {
  const app = createApp();

  it('should successfully register a new user', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'newuser@example.com',
        password: 'SecurePassword123!',
        fullName: 'John Doe',
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('message');
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('token');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user).toHaveProperty('email', 'newuser@example.com');
    expect(response.body.user).toHaveProperty('educationLevel', 'college');
  });

  it('should return 400 for invalid email', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'invalid-email',
        password: 'SecurePassword123!',
      });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_EMAIL');
  });

  it('should return 400 for weak password', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'test@example.com',
        password: 'weak',
      });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('WEAK_PASSWORD');
  });

  it('should return 400 for duplicate email', async () => {
    const email = 'duplicate@example.com';
    
    // Register first user
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        email,
        password: 'SecurePassword123!',
      });

    // Try to register with same email
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email,
        password: 'SecurePassword456!',
      });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('USER_EXISTS');
  });
});

describe('POST /api/v1/auth/login', () => {
  const app = createApp();

  beforeEach(async () => {
    // Create a test user
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'testuser@example.com',
        password: 'SecurePassword123!',
      });
  });

  it('should successfully login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'SecurePassword123!',
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('message', 'Login successful');
    expect(response.body).toHaveProperty('user');
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.email).toBe('testuser@example.com');
  });

  it('should return 400 for missing credentials', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testuser@example.com',
      });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('MISSING_CREDENTIALS');
  });

  it('should return 401 for invalid password', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'WrongPassword123!',
      });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('should return 401 for non-existent email', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'SecurePassword123!',
      });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('token should be valid JWT', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'SecurePassword123!',
      });

    const token = response.body.token;
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(token.split('.').length).toBe(3); // JWT has 3 parts
  });
});

describe('GET /health', () => {
  const app = createApp();

  it('should return 200 with status ok', async () => {
    const response = await request(app)
      .get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('status', 'ok');
    expect(response.body).toHaveProperty('timestamp');
  });
});
