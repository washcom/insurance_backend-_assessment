import { describe, it, beforeAll, afterAll, beforeEach, expect } from "vitest";
import request from "supertest";
import app from "../src/app";
import { connectInMemoryDb, disconnectInMemoryDb, clearDatabase } from "./setupDb";

// Connect / disconnect / clear in-memory DB
beforeAll(async () => {
  await connectInMemoryDb();
});
afterAll(async () => {
  await disconnectInMemoryDb();
});
beforeEach(async () => {
  await clearDatabase();
});

// Helper: create a valid client
const createTestClient = async () => {
  const res = await request(app)
    .post("/api/clients/create-client")
    .send({
      name: "Claim Test Client",
      email: "claim@test.com",
      dateOfBirth: "1990-01-01",
      address: "Nairobi, Kenya",
    });
  return res.body;
};

// Helper: create a policy for the client
const createTestPolicy = async (clientId: string) => {
  const res = await request(app)
    .post("/api/policies/create-policy")
    .send({
      clientId,
      policyNumber: "POLTEST123",
      policyType: "health",
      startDate: "2024-01-01",
      endDate: "2025-01-01",
      premiumAmount: 1000,
      coverageAmount: 50000,
    });
  return res.body;
};

describe("Claims API", () => {
  it("submits a claim successfully", async () => {
    const client = await createTestClient();
    const policy = await createTestPolicy(client.clientId);

    const res = await request(app)
      .post("/api/claims/submit-claim")
      .send({
        policyId: policy.policyId,
        claimDate: "2024-06-01",
        claimAmount: 2000,
        description: "Medical expense",
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("_id");
    expect(res.body.claimAmount).toBe(2000);
    expect(res.body.status).toBe("submitted");
  });

  it("fails to submit a claim for non-existent policy", async () => {
    const res = await request(app)
      .post("/api/claims/submit-claim")
      .send({
        policyId: "nonexistent123",
        claimDate: "2024-06-01",
        claimAmount: 1000,
      });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty("error", "Policy not found or does not belong to client");
  });

  it("fails to submit a claim exceeding coverage amount", async () => {
    const client = await createTestClient();
    const policy = await createTestPolicy(client.clientId);

    const res = await request(app)
      .post("/api/claims/submit-claim")
      .send({
        policyId: policy.policyId,
        claimDate: "2024-06-01",
        claimAmount: 100000, // exceeds coverage
      });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty("error", "Claim amount exceeds policy coverage");
  });

  it("processes a claim correctly (approve/reject)", async () => {
    const client = await createTestClient();
    const policy = await createTestPolicy(client.clientId);

    // Submit a claim
    const claimRes = await request(app)
      .post("/api/claims/submit-claim")
      .send({
        policyId: policy.policyId,
        claimDate: "2024-06-01",
        claimAmount: 2000,
      });

    const claimId = claimRes.body.claimId;

    // Process claim
    const processRes = await request(app).post(`/api/claims/process-claim/${claimId}`);

    expect(processRes.status).toBe(200);
    expect(processRes.body.status).toBe("approved");
    expect(processRes.body.disbursementAmount).toBe(2000);
  });

  it("gets claims by clientId", async () => {
    const client = await createTestClient();
    const policy = await createTestPolicy(client.clientId);

    // Submit a claim
    await request(app)
      .post("/api/claims/submit-claim")
      .send({
        policyId: policy.policyId,
        claimDate: "2024-06-01",
        claimAmount: 2000,
      });

    const res = await request(app).get(`/api/claims/client/${client._id}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty("claims");
  });
});
