import { describe, it, beforeAll, afterAll, beforeEach, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { connectInMemoryDb, disconnectInMemoryDb, clearDatabase } from './setupDb';

// Connect to in-memory MongoDB
beforeAll(async () => {
  await connectInMemoryDb();
});

afterAll(async () => {
  await disconnectInMemoryDb();
});

beforeEach(async () => {
  await clearDatabase();
});

// Helper: create a valid client to attach a policy
const createTestClient = async () => {
  const res = await request(app)
    .post('/api/clients/create-client')
    .send({
      name: 'Client Policy Test',
      email: 'client@test.com',
      dateOfBirth: '1990-01-01',
      address: 'Nairobi, Kenya',
    });

  return res.body; // includes _id and clientId
};

describe('Policy API', () => {
  it('creates a policy successfully for an existing client', async () => {
    const client = await createTestClient();

    const res = await request(app)
      .post('/api/policies/create-policy')
      .send({
        clientId: client.clientId,
        policyNumber: 'POL12345',
        policyType: 'health',
        startDate: '2024-01-01',
        endDate: '2025-01-01',
        premiumAmount: 1200,
        coverageAmount: 50000,
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.policyNumber).toBe('POL12345');
    expect(res.body.clientId).toBeDefined();
  });

  it('fails if client does not exist', async () => {
    const res = await request(app)
      .post('/api/policies/create-policy')
      .send({
        clientId: 'nonexistent12345',
        policyNumber: 'POL0001',
        policyType: 'auto',
        startDate: '2024-01-01',
        endDate: '2025-01-01',
        premiumAmount: 900,
        coverageAmount: 30000,
      });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error', 'Client not found');
  });

  it('fails if policy number already exists', async () => {
    const client = await createTestClient();

    // Create first policy
    await request(app)
      .post('/api/policies/create-policy')
      .send({
        clientId: client.clientId,
        policyNumber: 'POL111',
        policyType: 'home',
        startDate: '2024-01-01',
        endDate: '2025-01-01',
        premiumAmount: 1500,
        coverageAmount: 60000,
      });

    // Attempt to create a duplicate policy number
    const res = await request(app)
      .post('/api/policies/create-policy')
      .send({
        clientId: client.clientId,
        policyNumber: 'POL111',
        policyType: 'home',
        startDate: '2024-01-01',
        endDate: '2025-01-01',
        premiumAmount: 1500,
        coverageAmount: 60000,
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Policy number must be unique');
  });
});
