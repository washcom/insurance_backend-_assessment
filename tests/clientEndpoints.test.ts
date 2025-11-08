import { describe, it, beforeAll, afterAll, beforeEach, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { connectInMemoryDb, disconnectInMemoryDb, clearDatabase } from './setupDb';

beforeAll(async () => {
  await connectInMemoryDb();
});

afterAll(async () => {
  await disconnectInMemoryDb();
});

beforeEach(async () => {
  await clearDatabase();
});

// Helper: generate date of birth for age >= 18
const getValidDOB = (): string => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 18);
  return date.toISOString().split('T')[0]!; // yyyy-mm-dd
};

describe('Client API', () => {
  it('creates a client successfully', async () => {
    const res = await request(app)
      .post('/api/clients/create-client')
      .send({
        name: 'John Test',
        email: 'john@test.com',
        dateOfBirth: getValidDOB(),
        address: '123 Main Street, Nairobi', 
      });

    if (res.status !== 201) {
      console.log('Create client response:', res.body);
    }

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.name).toBe('John Test');
    expect(res.body.email).toBe('john@test.com');
    expect(res.body.address).toBe('123 Main Street, Nairobi');
  });

  it('fails with invalid email', async () => {
    const res = await request(app)
      .post('/api/clients/create-client')
      .send({
        name: 'Jane Test',
        email: 'invalid-email',
        dateOfBirth: getValidDOB(),
        address: '456 Elm Street, Nairobi', 
      });

    if (res.status !== 400) {
      console.log('Invalid email response:', res.body);
    }

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message', 'Validation error');
    expect(res.body).toHaveProperty('details');
  });
});
