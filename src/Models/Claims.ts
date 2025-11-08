import { Schema, model, Document, Types } from "mongoose";
import { v4 as uuidv4 } from "uuid";

export type Claimstatus = "submitted" | "approved" | "rejected" | "paid";

export interface IClaims extends Document {
  claimId: string;
  policyId: Types.ObjectId;
  clientId: Types.ObjectId;
  claimDate: Date;
  claimAmount: number;
  status: Claimstatus;
  description?: string;
  disbursementAmount?: number;
}

const claimSchema = new Schema<IClaims>({
  claimId: {
    type: String,
    default: uuidv4,
    unique: true,
  },
  policyId: {
    type: Schema.Types.ObjectId,
    ref: "Policy",
    required: true,
  },
  clientId: {
    type: Schema.Types.ObjectId,
    ref: "Client",
    required: true,
  },
  claimDate: {
    type: Date,
    required: true,
    default: Date.now,
  },
  claimAmount: {
    type: Number,
    required: true,
    min: [0, "Claim amount must be positive"],
  },
  status: {
    type: String,
    enum: ["submitted", "approved", "rejected", "paid"],
    default: "submitted",
  },
  description: {
    type: String,
    trim: true,
  },
  disbursementAmount: {
    type: Number,
    default: 0,
    min: [0, "Disbursement amount must be positive"],
  },
},
  {
    timestamps: true,
  }
);  

export const Claims = model<IClaims>("Claims", claimSchema); 
