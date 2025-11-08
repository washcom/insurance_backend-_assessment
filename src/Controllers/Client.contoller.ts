import { Request, Response } from "express";
import mongoose from "mongoose";
import { Client } from "../Models/Client";
import { createClientSchema } from "../validation/schemas";

export const createClient = async (req: Request, res: Response) => {
  const { error, value } = createClientSchema.validate(req.body);

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  try {
    const existing = await Client.findOne({ email: value.email });
    if (existing) {
      return res.status(409).json({ error: "Client with this email already exists" });
    }

    const client = await Client.create(value);
    return res.status(201).json(client);
  } catch (err) {
    // Type guard for Error instances
    if (err instanceof Error) {
      return res.status(500).json({ error: err.message });
    }

    // Fallback for non-standard errors
    return res.status(500).json({ error: "An unknown error occurred" });
  }
};
