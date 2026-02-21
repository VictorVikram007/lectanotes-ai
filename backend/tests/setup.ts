// tests/setup.ts
// Test environment setup and teardown

import { config } from '../src/config/env';
import { getPool, closeDatabase, initializeDatabase } from '../src/config/database';

// Set test environment
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'lectanotes_test';

export async function setupTestDatabase(): Promise<void> {
  if (!config.server.isTest) {
    throw new Error('setupTestDatabase should only run in test environment');
  }

  try {
    await initializeDatabase();
  } catch (error) {
    console.error('Failed to setup test database:', error);
    throw error;
  }
}

export async function teardownTestDatabase(): Promise<void> {
  try {
    const pool = getPool();
    
    // Drop all tables
    const tables = ['lecture_sharing', 'processing_jobs', 'summaries', 'transcriptions', 'lectures', 'users'];
    for (const table of tables) {
      try {
        await pool.execute(`DROP TABLE IF EXISTS \`${table}\``);
      } catch (error) {
        // Ignore errors if table doesn't exist
      }
    }

    await closeDatabase();
  } catch (error) {
    console.error('Failed to teardown test database:', error);
  }
}

export async function cleanupDatabase(): Promise<void> {
  try {
    const pool = getPool();
    const tables = ['lecture_sharing', 'processing_jobs', 'summaries', 'transcriptions', 'lectures', 'users'];
    for (const table of tables) {
      try {
        await pool.execute(`TRUNCATE TABLE \`${table}\``);
      } catch (error) {
        // Ignore errors
      }
    }
  } catch (error) {
    console.error('Failed to cleanup database:', error);
  }
}

// Jest hooks
beforeAll(async () => {
  await setupTestDatabase();
});

afterAll(async () => {
  await teardownTestDatabase();
});

beforeEach(async () => {
  await cleanupDatabase();
});
