import { Request, Response } from "express";
import { Policy } from "../Models/Policy";
import { Client } from "../Models/Client";
import { createPolicySchema } from "../validation/schemas";

export async function createPolicy(req: Request, res: Response) {
  console.log("Incoming request body:", req.body);

  // Validate request body
  const { error, value } = createPolicySchema.validate(req.body, { abortEarly: false });
  if (error) {
    console.log("Validation error:", error.details.map(d => d.message));
    return res.status(400).json({ error: error.message });
  }

  console.log("Validated value:", value);

  try {
    // Lookup client using UUID string
    const client = await Client.findOne({ clientId: value.clientId });
    console.log(" Client lookup result:", client);

    if (!client) {
      console.log("Client not found");
      return res.status(404).json({ error: "Client not found" });
    }

    // Debug: show the client ObjectId
    console.log("Client ObjectId (Mongo _id):", client._id);

    // Ensure unique policy number
    const existingPolicy = await Policy.findOne({ policyNumber: value.policyNumber });
    console.log("Existing policy check:", existingPolicy);

    if (existingPolicy) {
      console.log("Policy number already exists");
      return res.status(400).json({ error: "Policy number must be unique" });
    }

    // Replace clientId string with actual MongoDB ObjectId
    value.clientId = client._id;
    console.log(" Final value to create:", value);

    // Create the policy
    const policy = await Policy.create(value);
    console.log(" Policy created:", policy);

    return res.status(201).json(policy);
  } catch (err: any) {
    console.error("Server error:", err);
    return res.status(500).json({ error: err.message });
  }
}
